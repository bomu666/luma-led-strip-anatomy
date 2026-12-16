export default function PartGlyph({ part, size = 32, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className,
    'aria-hidden': 'true',
  };

  if (part === 'pcb') {
    return (
      <svg {...common}>
        <rect x="4" y="14" width="40" height="20" rx="5" fill="#C77735" />
        <rect x="4" y="14" width="40" height="20" rx="5" stroke="#FFC27A" strokeOpacity=".55" />
        <path d="M8 21h10l4 4h8l3-4h7M8 29h16l3-3h13" stroke="#FFE0AC" strokeOpacity=".8" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="21" r="2" fill="#FFE9BC" />
        <circle cx="8" cy="29" r="2" fill="#FFE9BC" />
        <circle cx="40" cy="21" r="2" fill="#FFE9BC" />
        <circle cx="40" cy="29" r="2" fill="#FFE9BC" />
        <rect x="20" y="19" width="8" height="10" rx="2" fill="#272D25" stroke="#FFD091" strokeWidth=".8" />
        <circle cx="24" cy="24" r="2.2" fill="#FFBE6B" />
      </svg>
    );
  }

  if (part === 'led') {
    return (
      <svg {...common}>
        <rect x="11" y="11" width="26" height="26" rx="6" fill="#EDE1CC" />
        <rect x="15" y="15" width="18" height="18" rx="4" fill="#FFB554" />
        <rect x="18" y="18" width="12" height="12" rx="3" fill="#FFF0C6" />
        <circle cx="24" cy="24" r="5" fill="#FF8A2A" />
        <circle cx="22.5" cy="22.5" r="1.7" fill="#FFF7E1" />
        <path d="M8 24h3M37 24h3M24 8v3M24 37v3" stroke="#FFD18A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (part === 'ic') {
    return (
      <svg {...common}>
        <path d="M15 10v6M21 10v6M27 10v6M33 10v6M15 32v6M21 32v6M27 32v6M33 32v6" stroke="#CDD4C8" strokeWidth="2" strokeLinecap="round" />
        <rect x="11" y="15" width="26" height="18" rx="4" fill="#242C27" stroke="#6B7A6C" strokeWidth="1.2" />
        <path d="M16 21h7M16 25h12" stroke="#AFC3AE" strokeOpacity=".75" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="31.5" cy="20" r="1.6" fill="#FF9B4D" />
      </svg>
    );
  }

  if (part === 'resistor') {
    return (
      <svg {...common}>
        <rect x="4" y="18" width="40" height="12" rx="3" fill="#D7DBCF" />
        <rect x="10" y="18" width="28" height="12" fill="#2C3632" />
        <path d="M14 18v12M23 18v12M32 18v12" stroke="#7D8D7F" strokeOpacity=".7" strokeWidth="1" />
        <rect x="4" y="18" width="7" height="12" rx="2" fill="#EEF0E5" />
        <rect x="37" y="18" width="7" height="12" rx="2" fill="#EEF0E5" />
        <path d="M15 24h5l2-3 3 6 2-3h4" stroke="#FFB661" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (part === 'solder') {
    return (
      <svg {...common}>
        <rect x="7" y="10" width="34" height="9" rx="3" fill="#BB783C" />
        <rect x="7" y="20" width="34" height="9" rx="3" fill="#D2934F" />
        <rect x="7" y="30" width="34" height="9" rx="3" fill="#E3A860" />
        <ellipse cx="24" cy="24.5" rx="6" ry="4.6" fill="#A7B6AC" />
        <ellipse cx="22.5" cy="23.2" rx="2.7" ry="1.6" fill="#F4FFF5" fillOpacity=".7" />
        <circle cx="12" cy="24.5" r="2.1" fill="#FFE1A8" />
      </svg>
    );
  }

  if (part === 'wire') {
    return (
      <svg {...common}>
        <path d="M4 15c9 0 11 8 20 8s11-8 20-8" stroke="#F46B55" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M4 24c9 0 11 0 20 0s11 0 20 0" stroke="#869487" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M4 24c9 0 11 0 20 0s11 0 20 0" stroke="#2D3933" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M4 33c9 0 11-8 20-8s11 8 20 8" stroke="#FFD16B" strokeWidth="3.4" strokeLinecap="round" />
        <rect x="2" y="12" width="5" height="6" rx="1.7" fill="#FFB78A" />
        <rect x="2" y="21" width="5" height="6" rx="1.7" fill="#D2DBD3" />
        <rect x="2" y="30" width="5" height="6" rx="1.7" fill="#FFE8A4" />
        <rect x="41" y="12" width="5" height="6" rx="1.7" fill="#FFB78A" />
        <rect x="41" y="21" width="5" height="6" rx="1.7" fill="#D2DBD3" />
        <rect x="41" y="30" width="5" height="6" rx="1.7" fill="#FFE8A4" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="4" y="13" width="40" height="22" rx="10" fill="#B5E6D9" fillOpacity=".19" stroke="#CDF6EA" strokeOpacity=".72" />
      <path d="M10 19c6-3 13-3 19 0" stroke="#F0FFF9" strokeOpacity=".72" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="24" cy="25" rx="9" ry="6" fill="#FFCA7D" fillOpacity=".35" />
      <circle cx="24" cy="25" r="3.1" fill="#FFE5B8" />
      <path d="M34 31c3 0 5 1 6 3" stroke="#C8F7EB" strokeOpacity=".5" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="14" cy="30" r="1.2" fill="#E7FFF8" fillOpacity=".55" />
      <circle cx="37" cy="19" r="1" fill="#E7FFF8" fillOpacity=".55" />
    </svg>
  );
}
