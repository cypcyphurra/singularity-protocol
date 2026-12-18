import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.resolve(process.env.DIST_DIR || path.join(ROOT_DIR, 'dist'));
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT_DIR, 'data'));
const SCORES_FILE = path.join(DATA_DIR, 'scores.json');
const IP_LOG_FILE = path.join(DATA_DIR, 'score-ip-geo.log');
const PORT = Number(process.env.PORT || 8080);

const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard', 'hardcore']);
const VALID_HQS = new Set([
  'europe',
  'usa',
  'patagonia',
  'russia',
  'sahara',
  'middle_east',
  'india',
  'china',
  'japan',
]);
const VALID_OUTCOMES = new Set([
  'victory',
  'defeat_rival',
  'defeat_raid',
  'defeat_killswitch',
]);

const MAX_ENTRIES_PER_DIFFICULTY = 100;
const GEO_CACHE_MAX = 2000;
const geoCache = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.webmanifest',
  '.svg',
  '.txt',
]);

function ensureDataDir() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch {
    // Ignore if already exists
  }
}

function emptyScoreboards() {
  return {
    easy: [],
    medium: [],
    hard: [],
    hardcore: [],
  };
}

function loadScoreboards() {
  ensureDataDir();
  try {
    if (!fs.existsSync(SCORES_FILE)) {
      return emptyScoreboards();
    }
    const raw = fs.readFileSync(SCORES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    const boards = emptyScoreboards();
    for (const diff of VALID_DIFFICULTIES) {
      if (Array.isArray(parsed?.[diff])) {
        boards[diff] = parsed[diff];
      }
    }
    return boards;
  } catch {
    return emptyScoreboards();
  }
}

function saveScoreboards(boards) {
  ensureDataDir();
  const tmpFile = `${SCORES_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(boards, null, 2), 'utf-8');
  fs.renameSync(tmpFile, SCORES_FILE);
}

function appendIpGeoLog(record) {
  ensureDataDir();
  try {
    const line = `${JSON.stringify(record)}\n`;
    fs.appendFileSync(IP_LOG_FILE, line, 'utf-8');
  } catch {
    // Do not fail score submission on log write issue
  }
}

function normalizeIp(rawIp) {
  if (!rawIp || typeof rawIp !== 'string') return '';
  let ip = rawIp.split(',')[0].trim();
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }
  return ip;
}

function isPrivateOrLocalIp(ip) {
  if (!ip) return true;
  if (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === '0.0.0.0' ||
    ip === 'localhost'
  ) {
    return true;
  }
  if (
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.') ||
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('fe80:')
  ) {
    return true;
  }
  const m172 = /^172\.(\d+)\./.exec(ip);
  if (m172) {
    const oct = Number(m172[1]);
    if (oct >= 16 && oct <= 31) return true;
  }
  return false;
}

function extractClientIp(req) {
  const candidates = [
    req.headers['cf-connecting-ip'],
    req.headers['x-forwarded-for'],
    req.headers['x-real-ip'],
    req.socket?.remoteAddress,
  ];
  for (const c of candidates) {
    const val = Array.isArray(c) ? c[0] : c;
    const ip = normalizeIp(val);
    if (ip) return ip;
  }
  return '127.0.0.1';
}

function countryCodeFromAcceptLanguage(header) {
  if (!header || typeof header !== 'string') return null;
  const m = /[a-z]{2,3}-([A-Z]{2})\b/.exec(header);
  if (m && /^[A-Z]{2}$/.test(m[1])) {
    return m[1];
  }
  return null;
}

async function fetchJsonWithTimeout(url, timeoutMs = 2600) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'SingularityProtocol/1.1' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function resolveGeoFromRequest(req) {
  const ip = extractClientIp(req);

  // 1) Check CDN / Edge proxy headers first (zero latency)
  const edgeHeader =
    req.headers['cf-ipcountry'] ||
    req.headers['x-vercel-ip-country'] ||
    req.headers['fly-client-country'] ||
    req.headers['x-country-code'];
  const edgeCode =
    typeof edgeHeader === 'string' ? edgeHeader.trim().toUpperCase() : '';
  if (/^[A-Z]{2}$/.test(edgeCode) && edgeCode !== 'XX' && edgeCode !== 'T1') {
    return {
      ip,
      countryCode: edgeCode,
      countryName: edgeCode,
      city: '',
      source: 'edge_header',
    };
  }

  // 2) Check in-memory IP geo cache
  const cacheKey = isPrivateOrLocalIp(ip) ? '__LOCAL__' : ip;
  if (geoCache.has(cacheKey)) {
    return { ip, ...geoCache.get(cacheKey) };
  }

  // 3) Query lightweight IP geolocation API (no API key required)
  const targetPath = isPrivateOrLocalIp(ip) ? '' : encodeURIComponent(ip);
  let resolved = null;

  const data1 = await fetchJsonWithTimeout(`https://ipwho.is/${targetPath}`, 2600);
  if (
    data1 &&
    data1.success !== false &&
    typeof data1.country_code === 'string' &&
    /^[A-Z]{2}$/i.test(data1.country_code)
  ) {
    resolved = {
      countryCode: data1.country_code.toUpperCase(),
      countryName: String(data1.country || data1.country_code).slice(0, 48),
      city: String(data1.city || '').slice(0, 48),
      source: 'ipwho.is',
    };
  }

  if (!resolved) {
    const url2 = isPrivateOrLocalIp(ip)
      ? 'https://ipapi.co/json/'
      : `https://ipapi.co/${encodeURIComponent(ip)}/json/`;
    const data2 = await fetchJsonWithTimeout(url2, 2400);
    if (
      data2 &&
      !data2.error &&
      typeof data2.country_code === 'string' &&
      /^[A-Z]{2}$/i.test(data2.country_code)
    ) {
      resolved = {
        countryCode: data2.country_code.toUpperCase(),
        countryName: String(data2.country_name || data2.country_code).slice(0, 48),
        city: String(data2.city || '').slice(0, 48),
        source: 'ipapi.co',
      };
    }
  }

  if (!resolved) {
    const langCode = countryCodeFromAcceptLanguage(req.headers['accept-language']);
    resolved = {
      countryCode: langCode || 'UN',
      countryName: langCode || 'Unknown',
      city: '',
      source: langCode ? 'accept_language' : 'fallback',
    };
  }

  if (geoCache.size >= GEO_CACHE_MAX) {
    const firstKey = geoCache.keys().next().value;
    if (firstKey !== undefined) geoCache.delete(firstKey);
  }
  geoCache.set(cacheKey, resolved);

  return { ip, ...resolved };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf-8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizePlayerName(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}

function sortBoard(list) {
  return [...list].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (a.elapsedSec || 0) - (b.elapsedSec || 0);
  });
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;

  if (req.method === 'GET' && pathname === '/api/geo') {
    const geo = await resolveGeoFromRequest(req);
    sendJson(res, 200, {
      countryCode: geo.countryCode,
      countryName: geo.countryName,
      city: geo.city,
    });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/scores') {
    const boards = loadScoreboards();
    const diffParam = urlObj.searchParams.get('difficulty');
    if (diffParam && VALID_DIFFICULTIES.has(diffParam)) {
      sendJson(res, 200, {
        difficulty: diffParam,
        entries: sortBoard(boards[diffParam]).slice(0, 50),
      });
      return;
    }
    sendJson(res, 200, {
      boards: {
        easy: sortBoard(boards.easy).slice(0, 50),
        medium: sortBoard(boards.medium).slice(0, 50),
        hard: sortBoard(boards.hard).slice(0, 50),
        hardcore: sortBoard(boards.hardcore).slice(0, 50),
      },
    });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/scores') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, 400, { error: err?.message || 'Bad request' });
      return;
    }

    const playerName = sanitizePlayerName(body.playerName);
    const difficulty = String(body.difficulty || '');
    const hqRegionId = String(body.hqRegionId || '');
    const outcome = String(body.outcome || 'victory');
    const score = Math.round(Number(body.score));
    const elapsedSec = Math.max(0, Math.round(Number(body.elapsedSec || 0)));
    const upgradesCount = Math.max(
      0,
      Math.min(60, Math.round(Number(body.upgradesCount || 0))),
    );
    const phase = Number(body.phase) === 2 ? 2 : 1;

    if (playerName.length < 1) {
      sendJson(res, 400, { error: 'Player name is required' });
      return;
    }
    if (!VALID_DIFFICULTIES.has(difficulty)) {
      sendJson(res, 400, { error: 'Invalid difficulty' });
      return;
    }
    if (!VALID_HQS.has(hqRegionId)) {
      sendJson(res, 400, { error: 'Invalid start HQ location' });
      return;
    }
    if (!Number.isFinite(score) || score < 0 || score > 500000) {
      sendJson(res, 400, { error: 'Invalid score' });
      return;
    }

    const geo = await resolveGeoFromRequest(req);
    const entry = {
      id: `sc_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
      playerName,
      score,
      difficulty,
      hqRegionId,
      countryCode: geo.countryCode,
      countryName: geo.countryName,
      city: geo.city,
      outcome: VALID_OUTCOMES.has(outcome) ? outcome : 'victory',
      elapsedSec,
      upgradesCount,
      phase,
      createdAt: Date.now(),
    };

    const boards = loadScoreboards();
    const updated = sortBoard([...boards[difficulty], entry]).slice(
      0,
      MAX_ENTRIES_PER_DIFFICULTY,
    );
    boards[difficulty] = updated;
    saveScoreboards(boards);

    // Log player IP & resolved geolocation server-side (never exposed publicly in /api/scores)
    const ipHash = crypto
      .createHash('sha256')
      .update(geo.ip || 'unknown')
      .digest('hex')
      .slice(0, 12);
    const logRecord = {
      timestamp: new Date().toISOString(),
      entryId: entry.id,
      playerName,
      difficulty,
      score,
      hqRegionId,
      ip: geo.ip,
      ipHash,
      countryCode: geo.countryCode,
      countryName: geo.countryName,
      city: geo.city,
      geoSource: geo.source,
    };
    appendIpGeoLog(logRecord);
    console.log(
      `[SCORE] ${playerName} (${geo.countryCode}${geo.city ? '/' + geo.city : ''} | ip=${geo.ip}) -> ${score} pts [${difficulty}, hq=${hqRegionId}]`,
    );

    const rank = updated.findIndex((e) => e.id === entry.id) + 1;
    sendJson(res, 201, {
      entry,
      rank: rank > 0 ? rank : null,
      entries: updated.slice(0, 50),
    });
    return;
  }

  sendJson(res, 404, { error: 'API route not found' });
}

function serveStaticFile(req, res, filePath) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');

    let cacheControl = 'public, max-age=3600';
    if (rel === 'sw.js' || rel === 'index.html') {
      cacheControl = 'no-cache, no-store, must-revalidate';
    } else if (rel === 'manifest.webmanifest') {
      cacheControl = 'no-cache';
    } else if (rel.startsWith('assets/')) {
      cacheControl = 'public, max-age=31536000, immutable';
    } else if (rel.startsWith('icons/')) {
      cacheControl = 'public, max-age=604800';
    }

    const headers = {
      'Content-Type': mime,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    };

    const acceptEnc = String(req.headers['accept-encoding'] || '');
    const shouldGzip =
      COMPRESSIBLE_EXTS.has(ext) &&
      stat.size >= 1024 &&
      acceptEnc.includes('gzip');

    if (shouldGzip) {
      headers['Content-Encoding'] = 'gzip';
      headers['Vary'] = 'Accept-Encoding';
      res.writeHead(200, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res);
      return;
    }

    headers['Content-Length'] = String(stat.size);
    res.writeHead(200, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;

    // Railway healthcheck endpoint
    if (pathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('ok\n');
      return;
    }

    // Scoreboard & IP Geolocation API
    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, urlObj);
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    // Static file lookup inside dist/
    const decoded = decodeURIComponent(pathname);
    const safePath = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
    const candidate = path.join(DIST_DIR, safePath);
    if (
      candidate.startsWith(DIST_DIR) &&
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile()
    ) {
      serveStaticFile(req, res, candidate);
      return;
    }

    // SPA fallback -> index.html
    const indexHtml = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexHtml)) {
      serveStaticFile(req, res, indexHtml);
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'api-only', hint: 'Run npm run build to generate dist/' }));
    }
  } catch (err) {
    console.error('[SERVER_ERROR]', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
    }
  }
});

server.listen(PORT, '0.0.0.0', () => {
  ensureDataDir();
  console.log(
    `[SINGULARITY_SERVER] Listening on http://0.0.0.0:${PORT} (dist=${DIST_DIR}, data=${DATA_DIR})`,
  );
});
