import type { ComponentLessonCard } from '../../types/learning';

export function PartIllustration({
  partType,
  large = false,
}: {
  partType: ComponentLessonCard['partType'];
  large?: boolean;
}) {
  const sizeClass = large ? 'w-32 h-24' : 'w-24 h-20';

  switch (partType) {
    case 'arduino-uno':
      return (
        <svg viewBox="0 0 140 96" className={sizeClass} aria-hidden="true">
          <rect x="8" y="8" width="124" height="80" rx="6" fill="#006d77" stroke="#004d54" strokeWidth="2" />
          <rect x="2" y="22" width="22" height="20" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
          <rect x="4" y="56" width="20" height="16" rx="2" fill="#1e293b" />
          <rect x="44" y="10" width="80" height="8" rx="1.5" fill="#1e293b" />
          <rect x="48" y="78" width="76" height="8" rx="1.5" fill="#1e293b" />
          <rect x="64" y="50" width="44" height="16" rx="2" fill="#1e293b" />
          <text x="72" y="39" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="DM Sans, sans-serif">UNO</text>
          <circle cx="114" cy="34" r="3" fill="#86efac" />
          <circle cx="102" cy="26" r="2.5" fill="#facc15" />
          <text x="84" y="28" fill="#ccfbf1" fontSize="6" fontFamily="JetBrains Mono, monospace">D13..D2</text>
          <text x="86" y="74" fill="#ccfbf1" fontSize="6" fontFamily="JetBrains Mono, monospace">5V GND A0</text>
        </svg>
      );

    case 'led':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <line x1="48" y1="54" x2="48" y2="86" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="72" y1="54" x2="72" y2="76" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <rect x="34" y="46" width="52" height="10" rx="3" fill="#dc2626" />
          <path d="M 38 46 L 38 28 A 22 22 0 0 1 82 28 L 82 46 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
          <path d="M 46 34 Q 47 18 58 16" fill="none" stroke="#fecaca" strokeWidth="3.5" strokeLinecap="round" />
          <text x="36" y="84" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">+ long</text>
          <text x="86" y="78" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">- short</text>
        </svg>
      );

    case 'resistor':
      return (
        <svg viewBox="0 0 140 80" className={sizeClass} aria-hidden="true">
          <line x1="8" y1="40" x2="132" y2="40" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          <rect x="32" y="22" width="76" height="36" rx="14" fill="#e7cfa6" stroke="#b49263" strokeWidth="2" />
          <rect x="46" y="22.5" width="7" height="35" fill="#dc2626" />
          <rect x="60" y="22.5" width="7" height="35" fill="#dc2626" />
          <rect x="74" y="22.5" width="7" height="35" fill="#78350f" />
          <rect x="92" y="22.5" width="5" height="35" fill="#d97706" />
          <text x="70" y="72" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">220 Ω</text>
        </svg>
      );

    case 'button':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <line x1="20" y1="32" x2="100" y2="32" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          <line x1="20" y1="64" x2="100" y2="64" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          <rect x="30" y="18" width="60" height="60" rx="8" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <rect x="38" y="26" width="44" height="44" rx="4" fill="#334155" />
          <circle cx="60" cy="48" r="15" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
          <circle cx="55" cy="43" r="5" fill="#fca5a5" opacity="0.55" />
        </svg>
      );

    case 'rgb-led':
      return (
        <svg viewBox="0 0 130 96" className={sizeClass} aria-hidden="true">
          <line x1="34" y1="54" x2="34" y2="82" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="54" y1="54" x2="54" y2="88" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="74" y1="54" x2="74" y2="82" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="94" y1="54" x2="94" y2="82" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="28" y="46" width="74" height="10" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
          <path d="M 34 46 L 34 28 A 31 31 0 0 1 96 28 L 96 46 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.6" />
          <circle cx="50" cy="30" r="7" fill="#ef4444" opacity="0.85" />
          <circle cx="65" cy="24" r="7" fill="#22c55e" opacity="0.85" />
          <circle cx="80" cy="30" r="7" fill="#3b82f6" opacity="0.85" />
          <text x="34" y="94" textAnchor="middle" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">R</text>
          <text x="54" y="95" textAnchor="middle" fill="#0f172a" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GND</text>
          <text x="74" y="94" textAnchor="middle" fill="#16a34a" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">G</text>
          <text x="94" y="94" textAnchor="middle" fill="#2563eb" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">B</text>
        </svg>
      );

    case 'breadboard':
      return (
        <svg viewBox="0 0 140 90" className={sizeClass} aria-hidden="true">
          <rect x="6" y="10" width="128" height="70" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          <line x1="14" y1="18" x2="126" y2="18" stroke="#dc2626" strokeWidth="2" />
          <line x1="14" y1="72" x2="126" y2="72" stroke="#2563eb" strokeWidth="2" />
          <rect x="14" y="41" width="112" height="8" rx="2" fill="#e2e8f0" />
          {[24, 38, 52, 66, 80, 94, 108].map((x) => (
            <g key={x} fill="#334155">
              <circle cx={x} cy={27} r={2} />
              <circle cx={x} cy={35} r={2} />
              <circle cx={x} cy={55} r={2} />
              <circle cx={x} cy={63} r={2} />
            </g>
          ))}
        </svg>
      );

    case 'buzzer':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <line x1="46" y1="62" x2="46" y2="86" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          <line x1="74" y1="62" x2="74" y2="86" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="40" r="28" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <circle cx="60" cy="40" r="20" fill="#334155" />
          <circle cx="60" cy="40" r="7" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
          <text x="41" y="34" fill="#fca5a5" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
          <text x="34" y="88" textAnchor="middle" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
          <text x="86" y="88" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">-</text>
        </svg>
      );

    case 'slide-switch':
      return (
        <svg viewBox="0 0 130 90" className={sizeClass} aria-hidden="true">
          <line x1="35" y1="54" x2="35" y2="78" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="65" y1="54" x2="65" y2="78" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <line x1="95" y1="54" x2="95" y2="78" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <rect x="20" y="24" width="90" height="32" rx="6" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <rect x="30" y="31" width="70" height="18" rx="4" fill="#1e293b" />
          <rect x="34" y="28" width="26" height="24" rx="4" fill="#0284c7" stroke="#075985" strokeWidth="1.5" />
          <text x="35" y="88" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">1</text>
          <text x="65" y="88" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">COM</text>
          <text x="95" y="88" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">2</text>
        </svg>
      );

    case 'potentiometer':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <line x1="34" y1="62" x2="34" y2="86" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="60" y1="62" x2="60" y2="86" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="86" y1="62" x2="86" y2="86" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="26" y="18" width="68" height="46" rx="10" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2" />
          <circle cx="60" cy="40" r="18" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <line x1="60" y1="40" x2="72" y2="28" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <text x="34" y="94" textAnchor="middle" fill="#dc2626" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x="60" y="94" textAnchor="middle" fill="#0284c7" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">SIG</text>
          <text x="86" y="94" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">GND</text>
        </svg>
      );

    case 'ldr':
      return (
        <svg viewBox="0 0 120 92" className={sizeClass} aria-hidden="true">
          <line x1="46" y1="54" x2="46" y2="82" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="74" y1="54" x2="74" y2="82" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="36" r="22" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          <path d="M 44 36 C 50 26, 56 46, 62 30 C 66 22, 70 42, 76 34" fill="none" stroke="#991b1b" strokeWidth="3" strokeLinecap="round" />
          <text x="60" y="88" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">LDR</text>
        </svg>
      );

    case 'dht22':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <line x1="38" y1="68" x2="38" y2="88" stroke="#dc2626" strokeWidth="3.5" />
          <line x1="60" y1="68" x2="60" y2="88" stroke="#0284c7" strokeWidth="3.5" />
          <line x1="82" y1="68" x2="82" y2="88" stroke="#0f172a" strokeWidth="3.5" />
          <rect x="28" y="10" width="64" height="60" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          <rect x="36" y="18" width="48" height="36" rx="3" fill="#e2e8f0" />
          <text x="60" y="40" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">DHT22</text>
          <text x="38" y="95" textAnchor="middle" fill="#dc2626" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x="60" y="95" textAnchor="middle" fill="#0284c7" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">DAT</text>
          <text x="82" y="95" textAnchor="middle" fill="#0f172a" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GND</text>
        </svg>
      );

    case 'hcsr04':
      return (
        <svg viewBox="0 0 140 90" className={sizeClass} aria-hidden="true">
          <rect x="10" y="14" width="120" height="52" rx="6" fill="#0284c7" stroke="#075985" strokeWidth="2" />
          <circle cx="40" cy="40" r="18" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <circle cx="40" cy="40" r="10" fill="#334155" />
          <circle cx="100" cy="40" r="18" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <circle cx="100" cy="40" r="10" fill="#334155" />
          <rect x="64" y="28" width="12" height="24" rx="2" fill="#e2e8f0" />
          <text x="34" y="80" textAnchor="middle" fill="#dc2626" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x="58" y="80" textAnchor="middle" fill="#0369a1" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">TRG</text>
          <text x="82" y="80" textAnchor="middle" fill="#15803d" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">ECH</text>
          <text x="106" y="80" textAnchor="middle" fill="#0f172a" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GND</text>
        </svg>
      );

    case 'pir':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <rect x="18" y="14" width="84" height="58" rx="8" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <circle cx="60" cy="43" r="22" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <text x="60" y="46" textAnchor="middle" fill="#334155" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">PIR</text>
          <text x="34" y="86" textAnchor="middle" fill="#dc2626" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x="60" y="86" textAnchor="middle" fill="#0284c7" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">OUT</text>
          <text x="86" y="86" textAnchor="middle" fill="#0f172a" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GND</text>
        </svg>
      );

    case 'ir-sensor':
      return (
        <svg viewBox="0 0 130 92" className={sizeClass} aria-hidden="true">
          <rect x="22" y="16" width="86" height="48" rx="6" fill="#0f766e" stroke="#115e59" strokeWidth="2" />
          <circle cx="44" cy="36" r="10" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
          <circle cx="86" cy="36" r="10" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <rect x="58" y="28" width="14" height="14" rx="2" fill="#38bdf8" />
          <text x="38" y="80" textAnchor="middle" fill="#dc2626" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x="65" y="80" textAnchor="middle" fill="#0f172a" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GND</text>
          <text x="92" y="80" textAnchor="middle" fill="#0284c7" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">OUT</text>
        </svg>
      );

    case 'servo':
      return (
        <svg viewBox="0 0 130 94" className={sizeClass} aria-hidden="true">
          <rect x="24" y="26" width="82" height="40" rx="6" fill="#0284c7" stroke="#075985" strokeWidth="2" />
          <circle cx="80" cy="46" r="10" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
          <rect x="76" y="14" width="8" height="32" rx="4" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
          <text x="38" y="82" textAnchor="middle" fill="#0f172a" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GND</text>
          <text x="65" y="82" textAnchor="middle" fill="#dc2626" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">5V</text>
          <text x="92" y="82" textAnchor="middle" fill="#d97706" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">SIG</text>
        </svg>
      );

    case 'lcd16x2':
      return (
        <svg viewBox="0 0 150 90" className={sizeClass} aria-hidden="true">
          <rect x="10" y="12" width="130" height="62" rx="6" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <rect x="22" y="22" width="106" height="42" rx="4" fill="#bef264" stroke="#4d7c0f" strokeWidth="1.5" />
          <text x="75" y="40" textAnchor="middle" fill="#1a2e05" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">Hello World!</text>
          <text x="75" y="54" textAnchor="middle" fill="#365314" fontSize="8" fontFamily="JetBrains Mono, monospace">16x2 I2C LCD</text>
        </svg>
      );

    case 'oled':
      return (
        <svg viewBox="0 0 130 92" className={sizeClass} aria-hidden="true">
          <rect x="20" y="14" width="90" height="62" rx="6" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2" />
          <rect x="28" y="24" width="74" height="42" rx="3" fill="#0f172a" />
          <text x="65" y="48" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">OLED I2C</text>
        </svg>
      );

    case 'dc-motor':
      return (
        <svg viewBox="0 0 120 92" className={sizeClass} aria-hidden="true">
          <rect x="28" y="22" width="64" height="46" rx="14" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <line x1="92" y1="45" x2="112" y2="45" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <text x="60" y="48" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">M</text>
          <text x="42" y="84" textAnchor="middle" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
          <text x="78" y="84" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">-</text>
        </svg>
      );

    case 'relay':
      return (
        <svg viewBox="0 0 130 90" className={sizeClass} aria-hidden="true">
          <rect x="16" y="14" width="98" height="60" rx="6" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2" />
          <rect x="38" y="24" width="54" height="40" rx="4" fill="#0284c7" stroke="#075985" strokeWidth="1.5" />
          <text x="65" y="47" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">5V RLY</text>
        </svg>
      );

    case 'rfid-rc522':
      return (
        <svg viewBox="0 0 130 92" className={sizeClass} aria-hidden="true">
          <rect x="18" y="14" width="94" height="60" rx="6" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2" />
          <rect x="32" y="26" width="66" height="36" rx="4" fill="none" stroke="#93c5fd" strokeWidth="2" />
          <text x="65" y="47" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">RFID</text>
        </svg>
      );

    case 'seven-seg':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <rect x="28" y="10" width="64" height="76" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <rect x="44" y="20" width="32" height="5" rx="2.5" fill="#ef4444" />
          <rect x="74" y="25" width="5" height="20" rx="2.5" fill="#ef4444" />
          <rect x="74" y="50" width="5" height="20" rx="2.5" fill="#ef4444" />
          <rect x="44" y="70" width="32" height="5" rx="2.5" fill="#ef4444" />
          <rect x="40" y="25" width="5" height="20" rx="2.5" fill="#334155" />
          <rect x="40" y="50" width="5" height="20" rx="2.5" fill="#334155" />
          <rect x="44" y="45" width="32" height="5" rx="2.5" fill="#ef4444" />
          <circle cx="84" cy="73" r="3" fill="#ef4444" />
        </svg>
      );

    case 'keypad4x4':
      return (
        <svg viewBox="0 0 120 96" className={sizeClass} aria-hidden="true">
          <rect x="22" y="10" width="76" height="76" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={30 + c * 16}
                y={18 + r * 16}
                width={12}
                height={12}
                rx={2}
                fill={c === 3 ? '#b91c1c' : '#334155'}
              />
            ))
          )}
        </svg>
      );

    case 'shift-74hc595':
      return (
        <svg viewBox="0 0 140 86" className={sizeClass} aria-hidden="true">
          <rect x="18" y="20" width="104" height="46" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <text x="70" y="47" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">74HC595</text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              <rect x={24 + i * 12} y="12" width="5" height="8" fill="#94a3b8" />
              <rect x={24 + i * 12} y="66" width="5" height="8" fill="#94a3b8" />
            </g>
          ))}
        </svg>
      );

    case 'l298n':
      return (
        <svg viewBox="0 0 130 92" className={sizeClass} aria-hidden="true">
          <rect x="16" y="14" width="98" height="64" rx="6" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2" />
          <rect x="40" y="22" width="50" height="34" rx="3" fill="#334155" />
          <text x="65" y="70" textAnchor="middle" fill="#fef2f2" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">L298N</text>
        </svg>
      );

    case 'stepper-28byj':
      return (
        <svg viewBox="0 0 136 92" className={sizeClass} aria-hidden="true">
          <circle cx="46" cy="46" r="28" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <line x1="46" y1="46" x2="64" y2="34" stroke="#0369a1" strokeWidth="5" strokeLinecap="round" />
          <circle cx="46" cy="46" r="6" fill="#1e293b" />
          <rect x="82" y="20" width="42" height="52" rx="4" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.8" />
          <text x="103" y="49" textAnchor="middle" fill="#e0f2fe" fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">ULN2003</text>
        </svg>
      );

    case 'ds3231':
      return (
        <svg viewBox="0 0 130 92" className={sizeClass} aria-hidden="true">
          <rect x="14" y="18" width="102" height="56" rx="6" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2" />
          <circle cx="44" cy="46" r="18" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.8" />
          <rect x="68" y="34" width="38" height="24" rx="3" fill="#0f172a" />
          <text x="87" y="49" textAnchor="middle" fill="#4ade80" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">RTC</text>
        </svg>
      );

    case 'microsd':
      return (
        <svg viewBox="0 0 130 92" className={sizeClass} aria-hidden="true">
          <rect x="16" y="14" width="98" height="64" rx="6" fill="#0369a1" stroke="#0c4a6e" strokeWidth="2" />
          <rect x="28" y="22" width="74" height="38" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
          <text x="65" y="44" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">microSD</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 120 70" className={sizeClass} aria-hidden="true">
          <path d="M 16 44 C 34 10, 86 60, 104 26" fill="none" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" />
          <circle cx="16" cy="44" r="6" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
          <circle cx="104" cy="26" r="6" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
        </svg>
      );
  }
}
