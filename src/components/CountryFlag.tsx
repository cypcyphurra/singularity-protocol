import React from 'react';

interface CountryFlagProps {
  countryCode?: string | null;
  countryName?: string | null;
  className?: string;
}

/**
 * 100 % offline inline SVG country flags so Windows, macOS, iOS & Android
 * always render crisp, colorful flags (Windows does not render flag emojis).
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({
  countryCode,
  countryName,
  className = 'w-5 h-3.5',
}) => {
  const code = (countryCode || 'UN').trim().toUpperCase().slice(0, 2);
  const label = countryName ? `${countryName} (${code})` : code;

  const renderSvg = () => {
    switch (code) {
      case 'CH': // Switzerland
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#D52B1E" />
            <rect x="10.2" y="3.2" width="3.6" height="9.6" fill="#FFFFFF" />
            <rect x="7.2" y="6.2" width="9.6" height="3.6" fill="#FFFFFF" />
          </svg>
        );
      case 'DE': // Germany
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#111111" />
            <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
            <rect y="10.66" width="24" height="5.34" fill="#FFCE00" />
          </svg>
        );
      case 'AT': // Austria
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#ED2939" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#ED2939" />
          </svg>
        );
      case 'US': // USA
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#FFFFFF" />
            {[0, 2.46, 4.92, 7.38, 9.84, 12.3, 14.76].map((y, i) => (
              <rect key={i} y={y} width="24" height="1.24" fill="#B22234" />
            ))}
            <rect width="10.5" height="8.6" fill="#3C3B6E" />
            <circle cx="2.5" cy="2.2" r="0.7" fill="#FFF" />
            <circle cx="5.2" cy="2.2" r="0.7" fill="#FFF" />
            <circle cx="8.0" cy="2.2" r="0.7" fill="#FFF" />
            <circle cx="3.8" cy="4.3" r="0.7" fill="#FFF" />
            <circle cx="6.6" cy="4.3" r="0.7" fill="#FFF" />
            <circle cx="2.5" cy="6.4" r="0.7" fill="#FFF" />
            <circle cx="5.2" cy="6.4" r="0.7" fill="#FFF" />
            <circle cx="8.0" cy="6.4" r="0.7" fill="#FFF" />
          </svg>
        );
      case 'GB': // United Kingdom
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#012169" />
            <path d="M0,0 L24,16 M24,0 L0,16" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1.4" />
            <path d="M12,0 V16 M0,8 H24" stroke="#FFFFFF" strokeWidth="4.6" />
            <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="2.6" />
          </svg>
        );
      case 'FR': // France
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="8" height="16" fill="#002395" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#ED2939" />
          </svg>
        );
      case 'IT': // Italy
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="8" height="16" fill="#009246" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#CE2B37" />
          </svg>
        );
      case 'ES': // Spain
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="4" fill="#AA151B" />
            <rect y="4" width="24" height="8" fill="#F1BF00" />
            <rect y="12" width="24" height="4" fill="#AA151B" />
            <rect x="5.5" y="6.2" width="2.4" height="3.6" fill="#AA151B" />
          </svg>
        );
      case 'NL': // Netherlands
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#AE1C28" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#21468B" />
          </svg>
        );
      case 'BE': // Belgium
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="8" height="16" fill="#111111" />
            <rect x="8" width="8" height="16" fill="#FAE042" />
            <rect x="16" width="8" height="16" fill="#ED2939" />
          </svg>
        );
      case 'LU': // Luxembourg
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#EF3340" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#00A3E0" />
          </svg>
        );
      case 'LI': // Liechtenstein
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="8" fill="#002B7F" />
            <rect y="8" width="24" height="8" fill="#CE1126" />
            <circle cx="5.5" cy="4.2" r="1.8" fill="#FCD116" />
          </svg>
        );
      case 'SE': // Sweden
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#006AA7" />
            <rect x="7" width="3" height="16" fill="#FECC00" />
            <rect y="6.5" width="24" height="3" fill="#FECC00" />
          </svg>
        );
      case 'NO': // Norway
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#BA0C2F" />
            <rect x="6.5" width="4" height="16" fill="#FFFFFF" />
            <rect y="6" width="24" height="4" fill="#FFFFFF" />
            <rect x="7.5" width="2" height="16" fill="#00205B" />
            <rect y="7" width="24" height="2" fill="#00205B" />
          </svg>
        );
      case 'DK': // Denmark
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#C60C30" />
            <rect x="7" width="2.8" height="16" fill="#FFFFFF" />
            <rect y="6.6" width="24" height="2.8" fill="#FFFFFF" />
          </svg>
        );
      case 'FI': // Finland
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect x="7" width="3.2" height="16" fill="#003580" />
            <rect y="6.4" width="24" height="3.2" fill="#003580" />
          </svg>
        );
      case 'IS': // Iceland
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#02529C" />
            <rect x="6.5" width="4" height="16" fill="#FFFFFF" />
            <rect y="6" width="24" height="4" fill="#FFFFFF" />
            <rect x="7.5" width="2" height="16" fill="#DC1E35" />
            <rect y="7" width="24" height="2" fill="#DC1E35" />
          </svg>
        );
      case 'PL': // Poland
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="8" fill="#FFFFFF" />
            <rect y="8" width="24" height="8" fill="#DC143C" />
          </svg>
        );
      case 'CZ': // Czechia
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="8" fill="#FFFFFF" />
            <rect y="8" width="24" height="8" fill="#D7141A" />
            <polygon points="0,0 11,8 0,16" fill="#11457E" />
          </svg>
        );
      case 'PT': // Portugal
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="9.5" height="16" fill="#006600" />
            <rect x="9.5" width="14.5" height="16" fill="#FF0000" />
            <circle cx="9.5" cy="8" r="3" fill="#FFCC00" />
          </svg>
        );
      case 'IE': // Ireland
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="8" height="16" fill="#169B62" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#FF883E" />
          </svg>
        );
      case 'CA': // Canada
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="6" height="16" fill="#FF0000" />
            <rect x="6" width="12" height="16" fill="#FFFFFF" />
            <rect x="18" width="6" height="16" fill="#FF0000" />
            <polygon points="12,3.5 13.4,7 16,6.5 14,9 14.8,11.5 12,10.5 9.2,11.5 10,9 8,6.5 10.6,7" fill="#FF0000" />
          </svg>
        );
      case 'AU': // Australia
      case 'NZ':
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#00008B" />
            <rect width="11" height="8" fill="#012169" />
            <path d="M5.5,0 V8 M0,4 H11" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M5.5,0 V8 M0,4 H11" stroke="#C8102E" strokeWidth="1.2" />
            <circle cx="17.5" cy="4.5" r="1.1" fill={code === 'NZ' ? '#EF4444' : '#FFFFFF'} />
            <circle cx="19.5" cy="8.5" r="1.0" fill={code === 'NZ' ? '#EF4444' : '#FFFFFF'} />
            <circle cx="16.5" cy="11.8" r="1.2" fill={code === 'NZ' ? '#EF4444' : '#FFFFFF'} />
          </svg>
        );
      case 'JP': // Japan
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="4.5" fill="#BC002D" />
          </svg>
        );
      case 'KR': // South Korea
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="3.8" fill="#CD2E3A" />
            <path d="M8.2,8 A3.8,3.8 0 0,0 15.8,8 Z" fill="#0047A0" />
          </svg>
        );
      case 'CN': // China
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#DE2910" />
            <circle cx="5.2" cy="4.8" r="2.1" fill="#FFDE00" />
            <circle cx="9.2" cy="2.6" r="0.7" fill="#FFDE00" />
            <circle cx="10.2" cy="4.6" r="0.7" fill="#FFDE00" />
            <circle cx="9.2" cy="6.8" r="0.7" fill="#FFDE00" />
          </svg>
        );
      case 'IN': // India
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#FF9933" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#138808" />
            <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.9" />
          </svg>
        );
      case 'BR': // Brazil
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#009C3B" />
            <polygon points="12,2 21.5,8 12,14 2.5,8" fill="#FFDF00" />
            <circle cx="12" cy="8" r="3.1" fill="#002776" />
          </svg>
        );
      case 'AR': // Argentina
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#74ACDF" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#74ACDF" />
            <circle cx="12" cy="8" r="1.7" fill="#F6B40E" />
          </svg>
        );
      case 'MX': // Mexico
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="8" height="16" fill="#006847" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#CE1126" />
            <circle cx="12" cy="8" r="1.7" fill="#78350F" />
          </svg>
        );
      case 'RU': // Russia
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#FFFFFF" />
            <rect y="5.33" width="24" height="5.34" fill="#0039A6" />
            <rect y="10.66" width="24" height="5.34" fill="#D52B1E" />
          </svg>
        );
      case 'UA': // Ukraine
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="8" fill="#005BBB" />
            <rect y="8" width="24" height="8" fill="#FFD500" />
          </svg>
        );
      case 'TR': // Turkey
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#E30A17" />
            <circle cx="9.8" cy="8" r="3.6" fill="#FFFFFF" />
            <circle cx="10.9" cy="8" r="2.9" fill="#E30A17" />
            <circle cx="14.5" cy="8" r="1.2" fill="#FFFFFF" />
          </svg>
        );
      case 'SG': // Singapore
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="8" fill="#EF3340" />
            <rect y="8" width="24" height="8" fill="#FFFFFF" />
            <circle cx="5.5" cy="4.2" r="2.3" fill="#FFFFFF" />
            <circle cx="6.5" cy="4.2" r="2.0" fill="#EF3340" />
          </svg>
        );
      case 'AE': // UAE
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#00732F" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#111111" />
            <rect width="6" height="16" fill="#FF0000" />
          </svg>
        );
      case 'GR': // Greece
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#0D5EAF" />
            <rect y="2.6" width="24" height="2" fill="#FFFFFF" />
            <rect y="6.6" width="24" height="2" fill="#FFFFFF" />
            <rect y="10.6" width="24" height="2" fill="#FFFFFF" />
            <rect width="9" height="9" fill="#0D5EAF" />
            <rect x="3.5" width="2" height="9" fill="#FFFFFF" />
            <rect y="3.5" width="9" height="2" fill="#FFFFFF" />
          </svg>
        );
      case 'HU': // Hungary
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="5.34" fill="#CE2939" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#477050" />
          </svg>
        );
      case 'RO': // Romania
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="8" height="16" fill="#002B7F" />
            <rect x="8" width="8" height="16" fill="#FCD116" />
            <rect x="16" width="8" height="16" fill="#CE1126" />
          </svg>
        );
      case 'IL': // Israel
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect y="1.8" width="24" height="2" fill="#0038B8" />
            <rect y="12.2" width="24" height="2" fill="#0038B8" />
            <polygon points="12,5 14.6,9.8 9.4,9.8" fill="none" stroke="#0038B8" strokeWidth="0.9" />
            <polygon points="12,11 14.6,6.2 9.4,6.2" fill="none" stroke="#0038B8" strokeWidth="0.9" />
          </svg>
        );
      case 'ZA': // South Africa
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="8" fill="#E03C31" />
            <rect y="8" width="24" height="8" fill="#001489" />
            <polygon points="0,0 10,8 0,16" fill="#007749" />
            <polygon points="0,2.5 7,8 0,13.5" fill="#111111" />
            <rect x="8" y="6.2" width="16" height="3.6" fill="#007749" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 24 16" className="w-full h-full">
            <rect width="24" height="16" fill="#0f2942" />
            <text
              x="12"
              y="10.8"
              textAnchor="middle"
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#67e8f9"
            >
              {code}
            </text>
          </svg>
        );
    }
  };

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex shrink-0 overflow-hidden rounded-[2px] border border-white/25 shadow-sm align-middle ${className}`}
    >
      {renderSvg()}
    </span>
  );
};
