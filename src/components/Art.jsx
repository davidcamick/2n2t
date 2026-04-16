import React from 'react';

// Stylized SVG illustrations used as cutscene "art".
// Each returns a full-bleed SVG positioned inside the .cut-stage.

const base = {
  width: '100%',
  height: '100%',
  display: 'block',
};

// ===== 1. The Hospital / Separation at Birth =====
export function ArtHospital() {
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="hosp-bg" cx="50%" cy="40%">
          <stop offset="0%" stopColor="#2a2040" />
          <stop offset="100%" stopColor="#0a0a14" />
        </radialGradient>
        <filter id="blur1"><feGaussianBlur stdDeviation="2" /></filter>
      </defs>
      <rect width="900" height="500" fill="url(#hosp-bg)" />
      {/* floor */}
      <rect y="380" width="900" height="120" fill="#14141f" />
      <line x1="0" y1="380" x2="900" y2="380" stroke="#2a2a3a" strokeWidth="1" />
      {/* cribs */}
      <g transform="translate(180,300)">
        <rect x="-60" y="0" width="120" height="60" fill="#1e1e2e" stroke="#3a3a4e" />
        <rect x="-60" y="0" width="120" height="8" fill="#2a2a3a" />
        {/* baby N */}
        <text x="0" y="40" textAnchor="middle" fontFamily="Fraunces" fontWeight="900" fontSize="34" fill="#ff6b6b">n</text>
      </g>
      <g transform="translate(340,300)">
        <rect x="-60" y="0" width="120" height="60" fill="#1e1e2e" stroke="#3a3a4e" />
        <rect x="-60" y="0" width="120" height="8" fill="#2a2a3a" />
        <text x="0" y="40" textAnchor="middle" fontFamily="Fraunces" fontWeight="900" fontSize="34" fill="#ff6b6b" opacity="0.9">n</text>
      </g>
      <g transform="translate(540,300)">
        <rect x="-60" y="0" width="120" height="60" fill="#1e1e2e" stroke="#3a3a4e" />
        <rect x="-60" y="0" width="120" height="8" fill="#2a2a3a" />
        <text x="0" y="40" textAnchor="middle" fontFamily="Fraunces" fontWeight="900" fontSize="34" fill="#4ecdc4">t</text>
      </g>
      <g transform="translate(700,300)">
        <rect x="-60" y="0" width="120" height="60" fill="#1e1e2e" stroke="#3a3a4e" />
        <rect x="-60" y="0" width="120" height="8" fill="#2a2a3a" />
        <text x="0" y="40" textAnchor="middle" fontFamily="Fraunces" fontWeight="900" fontSize="34" fill="#4ecdc4" opacity="0.9">t</text>
      </g>
      {/* ceiling light */}
      <circle cx="450" cy="20" r="30" fill="#ffd166" opacity="0.6" filter="url(#blur1)" />
      <ellipse cx="450" cy="260" rx="300" ry="80" fill="#ffd166" opacity="0.05" />
      {/* stork silhouette */}
      <g transform="translate(780,80)" opacity="0.5">
        <path d="M0,0 Q20,-10 40,0 L50,20 L30,20 Z" fill="#555" />
      </g>
    </svg>
  );
}

// ===== 2. Separated — hands reaching =====
export function ArtSeparation() {
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sep-bg" x1="0" x2="1">
          <stop offset="0%" stopColor="#3a1a2a" />
          <stop offset="50%" stopColor="#0a0a14" />
          <stop offset="100%" stopColor="#1a2a3a" />
        </linearGradient>
      </defs>
      <rect width="900" height="500" fill="url(#sep-bg)" />
      {/* crack down middle */}
      <path d="M450,0 L455,100 L440,180 L460,260 L445,340 L455,500" stroke="#ffd166" strokeWidth="2" fill="none" opacity="0.7" />
      {/* left: two Ns reaching right */}
      <text x="150" y="320" fontFamily="Fraunces" fontWeight="900" fontSize="180" fill="#ff6b6b">n</text>
      <text x="280" y="320" fontFamily="Fraunces" fontWeight="900" fontSize="120" fill="#ff6b6b" opacity="0.4">n</text>
      {/* right: two Ts */}
      <text x="540" y="320" fontFamily="Fraunces" fontWeight="900" fontSize="120" fill="#4ecdc4" opacity="0.4">t</text>
      <text x="650" y="320" fontFamily="Fraunces" fontWeight="900" fontSize="180" fill="#4ecdc4">t</text>
      {/* sparse stars */}
      {[...Array(30)].map((_, i) => (
        <circle key={i} cx={(i * 89) % 900} cy={(i * 53) % 400} r="1" fill="#fff" opacity="0.4" />
      ))}
    </svg>
  );
}

// ===== 3. Growing up — small words as clouds =====
export function ArtChildhood() {
  const words = ['not', 'two', 'tilt', 'tan', 'nut', 'ton', 'in', 'it'];
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ch-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1a1a2e" />
          <stop offset="100%" stopColor="#0a0a14" />
        </linearGradient>
      </defs>
      <rect width="900" height="500" fill="url(#ch-bg)" />
      {/* floating small words */}
      {words.map((w, i) => {
        const x = 80 + (i * 103) % 780;
        const y = 80 + (i * 67) % 340;
        const size = 28 + (i % 3) * 8;
        return (
          <text key={w} x={x} y={y} fontFamily="Fraunces" fontStyle="italic" fontSize={size} fill="#a9a39a" opacity={0.5 + (i % 3) * 0.15}>
            {w}
          </text>
        );
      })}
      {/* The yearning kids in center */}
      <text x="380" y="290" fontFamily="Fraunces" fontWeight="900" fontSize="100" fill="#ff6b6b">n</text>
      <text x="470" y="290" fontFamily="Fraunces" fontWeight="900" fontSize="100" fill="#4ecdc4">t</text>
      <text x="350" y="340" textAnchor="start" fontFamily="Fraunces" fontStyle="italic" fontSize="20" fill="#ffd166">little...</text>
      <text x="460" y="365" fontFamily="Fraunces" fontStyle="italic" fontSize="20" fill="#ffd166">funny...</text>
    </svg>
  );
}

// ===== 4. Young adult — staring at horizon =====
export function ArtAdult() {
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ad-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ff6b6b" stopOpacity="0.3" />
          <stop offset="30%" stopColor="#ffd166" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#4ecdc4" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0a0a14" />
        </linearGradient>
      </defs>
      <rect width="900" height="500" fill="url(#ad-bg)" />
      {/* sun */}
      <circle cx="450" cy="260" r="80" fill="#ffd166" opacity="0.6" />
      {/* horizon */}
      <rect y="330" width="900" height="170" fill="#0a0a14" />
      <rect y="330" width="900" height="2" fill="#ffd166" opacity="0.5" />
      {/* silhouettes */}
      <text x="200" y="330" fontFamily="Fraunces" fontWeight="900" fontSize="90" fill="#0a0a14">n</text>
      <text x="640" y="330" fontFamily="Fraunces" fontWeight="900" fontSize="90" fill="#0a0a14">t</text>
      {/* birds */}
      <path d="M380,120 q10,-10 20,0 q10,-10 20,0" stroke="#fff" fill="none" strokeWidth="2" opacity="0.6" />
      <path d="M520,140 q10,-10 20,0 q10,-10 20,0" stroke="#fff" fill="none" strokeWidth="2" opacity="0.4" />
    </svg>
  );
}

// ===== 5. Past love — heartbreak =====
export function ArtPastLove() {
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <rect width="900" height="500" fill="#1a0a14" />
      <g transform="translate(450,250)">
        {/* broken heart */}
        <path
          d="M-80,-30 C-120,-80 -40,-100 0,-40 L-5,-35 Z"
          fill="#ff6b6b"
          opacity="0.85"
        />
        <path
          d="M80,-30 C120,-80 40,-100 5,-40 L5,-30 L40,40 Z"
          fill="#ff6b6b"
          opacity="0.85"
          transform="translate(10,0)"
        />
        {/* crack */}
        <path d="M-5,-35 L10,-10 L-5,15 L10,40" stroke="#0a0a14" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
      {/* falling letters */}
      <text x="200" y="100" fontFamily="Fraunces" fontStyle="italic" fontSize="30" fill="#a9a39a" opacity="0.4" transform="rotate(-20 200 100)">we never</text>
      <text x="600" y="150" fontFamily="Fraunces" fontStyle="italic" fontSize="30" fill="#a9a39a" opacity="0.4" transform="rotate(15 600 150)">felt whole</text>
      <text x="150" y="430" fontFamily="Fraunces" fontStyle="italic" fontSize="26" fill="#a9a39a" opacity="0.3" transform="rotate(-8 150 430)">they left.</text>
      <text x="640" y="450" fontFamily="Fraunces" fontStyle="italic" fontSize="26" fill="#a9a39a" opacity="0.3">again.</text>
    </svg>
  );
}

// ===== 6. The storm — tragedy =====
export function ArtStorm() {
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="st-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1a1a2e" />
          <stop offset="100%" stopColor="#3a1a2a" />
        </linearGradient>
      </defs>
      <rect width="900" height="500" fill="url(#st-bg)" />
      {/* lightning */}
      <path d="M400,0 L420,160 L380,170 L440,340 L410,170 L450,160 Z" fill="#ffd166" opacity="0.9" />
      {/* rain */}
      {[...Array(60)].map((_, i) => (
        <line
          key={i}
          x1={(i * 37) % 900}
          y1={(i * 23) % 500}
          x2={(i * 37) % 900 - 10}
          y2={((i * 23) % 500) + 20}
          stroke="#4ecdc4"
          strokeWidth="1"
          opacity="0.3"
        />
      ))}
      {/* tiny letter figures */}
      <text x="200" y="400" fontFamily="Fraunces" fontWeight="900" fontSize="60" fill="#ff6b6b">n</text>
      <text x="660" y="400" fontFamily="Fraunces" fontWeight="900" fontSize="60" fill="#4ecdc4">t</text>
    </svg>
  );
}

// ===== 7. The journey — road =====
export function ArtJourney() {
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="jr-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#2a1a3a" />
          <stop offset="60%" stopColor="#3a2a1a" />
          <stop offset="100%" stopColor="#0a0a14" />
        </linearGradient>
      </defs>
      <rect width="900" height="500" fill="url(#jr-bg)" />
      <circle cx="450" cy="260" r="60" fill="#ffd166" opacity="0.5" />
      {/* road vanishing */}
      <polygon points="380,500 520,500 470,280 430,280" fill="#1a1a2a" />
      <line x1="450" y1="280" x2="450" y2="500" stroke="#ffd166" strokeWidth="2" strokeDasharray="10,15" opacity="0.7" />
      {/* walker */}
      <text x="435" y="470" fontFamily="Fraunces" fontWeight="900" fontSize="40" fill="#fff">?</text>
    </svg>
  );
}

// ===== 8. Reunion =====
export function ArtReunion() {
  return (
    <svg viewBox="0 0 900 500" style={base} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="re-bg" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#ffd166" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#1a1a2e" />
          <stop offset="100%" stopColor="#0a0a14" />
        </radialGradient>
      </defs>
      <rect width="900" height="500" fill="url(#re-bg)" />
      {/* radiant burst */}
      {[...Array(12)].map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <line
            key={i}
            x1="450"
            y1="250"
            x2={450 + Math.cos(a) * 400}
            y2={250 + Math.sin(a) * 400}
            stroke="#ffd166"
            strokeWidth="1"
            opacity="0.2"
          />
        );
      })}
      <text x="320" y="300" fontFamily="Fraunces" fontWeight="900" fontSize="140" fill="#ff6b6b">n</text>
      <text x="420" y="300" fontFamily="Fraunces" fontWeight="900" fontSize="140" fill="#ff6b6b">n</text>
      <text x="520" y="300" fontFamily="Fraunces" fontWeight="900" fontSize="140" fill="#4ecdc4">t</text>
      <text x="600" y="300" fontFamily="Fraunces" fontWeight="900" fontSize="140" fill="#4ecdc4">t</text>
    </svg>
  );
}
