import type { CircuitPart } from '../types/project';
import type { ScopeReading } from '../lib/circuitSim';

export function ExtraPartGraphics({
  part,
  motorActive = false,
  relayActive = false,
  multimeterVolts,
  scopeReading,
  onToggleSupply,
  sevenSegMask = 0,
  shiftBits = 0,
  stepperAngle = 0,
  driverState,
  rtcText,
  sdBytes = 0,
  oledLines,
  onKeypadPress,
}: {
  part: CircuitPart;
  motorActive?: boolean;
  relayActive?: boolean;
  multimeterVolts?: number;
  scopeReading?: ScopeReading;
  onToggleSupply?: (partId: string) => void;
  sevenSegMask?: number;
  shiftBits?: number;
  stepperAngle?: number;
  driverState?: { dir: -1 | 0 | 1; speed: number };
  rtcText?: string;
  sdBytes?: number;
  oledLines?: [string, string, string];
  onKeypadPress?: (partId: string, key: string) => void;
}) {
  switch (part.type) {
    case 'esp32-devkit':
      return (
        <g>
          <rect x={14} y={8} width={148} height={168} rx={7} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          {/* Metal RF Shield */}
          <rect x={44} y={24} width={88} height={64} rx={3} fill="#cbd5e1" stroke="#64748b" strokeWidth={1.2} />
          <text x={88} y={53} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={700} fontFamily="JetBrains Mono, monospace">ESP-WROOM</text>
          <text x={88} y={66} textAnchor="middle" fill="#475569" fontSize={8} fontFamily="JetBrains Mono, monospace">32 · Wi-Fi/BT</text>
          {/* PCB Antenna meander */}
          <path d="M 52 24 V 14 H 64 V 20 H 76 V 14 H 88 V 20 H 100 V 14 H 112 V 20 H 124 V 24" fill="none" stroke="#eab308" strokeWidth={1.6} />
          {/* Micro USB */}
          <rect x={68} y={160} width={40} height={22} rx={3} fill="#94a3b8" stroke="#475569" strokeWidth={1} />
          {/* Pins label */}
          <text x={24} y={41} fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">3V3</text>
          <text x={24} y={61} fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={24} y={81} fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">D13</text>
          <text x={24} y={101} fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">D12</text>
          <text x={24} y={121} fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">D14</text>
          <text x={24} y={141} fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">D27</text>
          <text x={24} y={161} fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">A34</text>
          <text x={152} y={41} textAnchor="end" fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">VIN</text>
          <text x={152} y={61} textAnchor="end" fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={152} y={81} textAnchor="end" fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">D23</text>
          <text x={152} y={101} textAnchor="end" fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">SCL</text>
          <text x={152} y={121} textAnchor="end" fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">SDA</text>
          <text x={152} y={141} textAnchor="end" fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">TX</text>
          <text x={152} y={161} textAnchor="end" fill="#e2e8f0" fontSize={7} fontFamily="JetBrains Mono, monospace">RX</text>
          <text x={88} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            ESP32 · {part.label}
          </text>
        </g>
      );

    case 'dc-motor':
      return (
        <g>
          <line x1={28} y1={56} x2={28} y2={74} stroke="#dc2626" strokeWidth={2.8} strokeLinecap="round" />
          <line x1={60} y1={56} x2={60} y2={74} stroke="#475569" strokeWidth={2.8} strokeLinecap="round" />
          <circle cx={44} cy={34} r={26} fill={motorActive ? '#e2e8f0' : '#cbd5e1'} stroke={motorActive ? '#0284c7' : '#64748b'} strokeWidth={motorActive ? 2 : 1.6} />
          <circle cx={44} cy={34} r={19} fill="#94a3b8" />
          {motorActive && (
            <path d="M 32 22 A 16 16 0 0 1 56 22 M 56 46 A 16 16 0 0 1 32 46" fill="none" stroke="#0369a1" strokeWidth={2.2} strokeLinecap="round" />
          )}
          <circle cx={44} cy={34} r={6} fill="#334155" />
          <text x={44} y={38} textAnchor="middle" fill="#f8fafc" fontSize={10} fontWeight={700} fontFamily="JetBrains Mono, monospace">M</text>
          <text x={20} y={71} fill="#dc2626" fontSize={8} fontWeight={700} fontFamily="JetBrains Mono, monospace">+</text>
          <text x={66} y={71} fill="#334155" fontSize={8} fontWeight={700} fontFamily="JetBrains Mono, monospace">-</text>
          <text x={44} y={0} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label}{motorActive ? ' · ON' : ''}
          </text>
        </g>
      );

    case 'relay':
      return (
        <g>
          <rect x={10} y={6} width={96} height={64} rx={5} fill="#0f766e" stroke={relayActive ? '#22c55e' : '#115e59'} strokeWidth={relayActive ? 2 : 1.4} />
          {/* Blue relay cube */}
          <rect x={44} y={14} width={44} height={48} rx={3} fill={relayActive ? '#0369a1' : '#0284c7'} stroke="#0369a1" strokeWidth={1.2} />
          <circle cx={34} cy={18} r={3.5} fill={relayActive ? '#4ade80' : '#1e293b'} />
          <text x={66} y={36} textAnchor="middle" fill="#e0f2fe" fontSize={7.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">RELAY</text>
          <text x={66} y={48} textAnchor="middle" fill="#bae6fd" fontSize={7} fontFamily="JetBrains Mono, monospace">{relayActive ? 'CLOSED' : '5V 10A'}</text>
          <text x={20} y={23} fill="#ccfbf1" fontSize={6.5} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={20} y={41} fill="#ccfbf1" fontSize={6.5} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={20} y={59} fill="#ccfbf1" fontSize={6.5} fontFamily="JetBrains Mono, monospace">IN</text>
          <text x={98} y={23} textAnchor="end" fill="#ccfbf1" fontSize={6.5} fontFamily="JetBrains Mono, monospace">NO</text>
          <text x={98} y={41} textAnchor="end" fill="#ccfbf1" fontSize={6.5} fontFamily="JetBrains Mono, monospace">COM</text>
          <text x={98} y={59} textAnchor="end" fill="#ccfbf1" fontSize={6.5} fontFamily="JetBrains Mono, monospace">NC</text>
          <text x={58} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'oled':
      return (
        <g>
          <rect x={8} y={8} width={104} height={80} rx={5} fill="#0f172a" stroke="#334155" strokeWidth={1.4} />
          <rect x={16} y={24} width={88} height={52} rx={2} fill="#020617" stroke="#38bdf8" strokeWidth={0.8} />
          <rect x={16} y={24} width={88} height={14} rx={1} fill="#0c4a6e" opacity={0.8} />
          <text x={60} y={34} textAnchor="middle" fill="#facc15" fontSize={7.5} fontFamily="JetBrains Mono, monospace">
            {oledLines?.[0] || 'OLED 0.96"'}
          </text>
          <text x={60} y={52} textAnchor="middle" fill="#38bdf8" fontSize={8} fontFamily="JetBrains Mono, monospace">
            {oledLines?.[1] || 'ElectroLab'}
          </text>
          <text x={60} y={66} textAnchor="middle" fill="#7dd3fc" fontSize={7} fontFamily="JetBrains Mono, monospace">
            {oledLines?.[2] || '128×64 I2C'}
          </text>
          <text x={24} y={20} textAnchor="middle" fill="#cbd5e1" fontSize={6} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={48} y={20} textAnchor="middle" fill="#cbd5e1" fontSize={6} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={72} y={20} textAnchor="middle" fill="#cbd5e1" fontSize={6} fontFamily="JetBrains Mono, monospace">SCL</text>
          <text x={96} y={20} textAnchor="middle" fill="#cbd5e1" fontSize={6} fontFamily="JetBrains Mono, monospace">SDA</text>
          <text x={60} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'battery-9v':
      return (
        <g>
          <rect x={14} y={18} width={56} height={86} rx={6} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          <rect x={14} y={18} width={56} height={24} rx={4} fill="#b45309" />
          <text x={42} y={34} textAnchor="middle" fill="#fef3c7" fontSize={10} fontWeight={700} fontFamily="Bricolage Grotesque, sans-serif">9V</text>
          <text x={42} y={66} textAnchor="middle" fill="#e2e8f0" fontSize={8} fontFamily="JetBrains Mono, monospace">DC CELL</text>
          <text x={42} y={82} textAnchor="middle" fill="#94a3b8" fontSize={7} fontFamily="JetBrains Mono, monospace">Alkaline</text>
          <line x1={28} y1={8} x2={28} y2={18} stroke="#dc2626" strokeWidth={3} />
          <line x1={56} y1={8} x2={56} y2={18} stroke="#475569" strokeWidth={3} />
          <text x={42} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'ir-sensor':
      return (
        <g>
          <line x1={30} y1={52} x2={30} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <line x1={54} y1={52} x2={54} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <line x1={78} y1={52} x2={78} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <rect x={14} y={16} width={80} height={38} rx={4} fill="#0369a1" stroke="#0c4a6e" strokeWidth={1.3} />
          {/* IR Emitter & Receiver LEDs */}
          <rect x={30} y={2} width={16} height={20} rx={7} fill="#f8fafc" stroke="#64748b" strokeWidth={1.2} />
          <rect x={62} y={2} width={16} height={20} rx={7} fill="#0f172a" stroke="#475569" strokeWidth={1.2} />
          {/* Trimpot */}
          <rect x={44} y={26} width={20} height={16} rx={2} fill="#38bdf8" stroke="#0284c7" strokeWidth={1} />
          <circle cx={54} cy={34} r={4} fill="#e0f2fe" />
          {/* Status indicator */}
          <circle cx={26} cy={30} r={3} fill={part.props?.detected ? '#22c55e' : '#334155'} />
          <text x={30} y={50} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={54} y={50} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={78} y={50} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontFamily="JetBrains Mono, monospace">OUT</text>
          <text x={54} y={-6} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label}{part.props?.detected ? ' · Obj' : ''}
          </text>
        </g>
      );

    case 'dht22':
      return (
        <g>
          <line x1={22} y1={66} x2={22} y2={84} stroke="#64748b" strokeWidth={2.5} />
          <line x1={42} y1={66} x2={42} y2={84} stroke="#64748b" strokeWidth={2.5} />
          <line x1={62} y1={66} x2={62} y2={84} stroke="#64748b" strokeWidth={2.5} />
          <rect x={12} y={8} width={60} height={60} rx={5} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1.4} />
          {/* Vented Grid */}
          {[20, 28, 36, 44, 52].map((y) => (
            <line key={y} x1={22} y1={y} x2={62} y2={y} stroke="#cbd5e1" strokeWidth={2.4} strokeLinecap="round" />
          ))}
          <text x={42} y={63} textAnchor="middle" fill="#475569" fontSize={7} fontWeight={600} fontFamily="JetBrains Mono, monospace">
            {part.props?.tempC ?? 24}°C {part.props?.humidityPct ?? 55}%
          </text>
          <text x={42} y={0} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'pir':
      return (
        <g>
          <line x1={23} y1={68} x2={23} y2={84} stroke="#64748b" strokeWidth={2.5} />
          <line x1={47} y1={68} x2={47} y2={84} stroke="#64748b" strokeWidth={2.5} />
          <line x1={71} y1={68} x2={71} y2={84} stroke="#64748b" strokeWidth={2.5} />
          <rect x={11} y={10} width={72} height={60} rx={5} fill="#15803d" stroke="#14532d" strokeWidth={1.3} />
          {/* White Fresnel Dome */}
          <circle cx={47} cy={40} r={24} fill={part.props?.detected ? '#fef08a' : '#f1f5f9'} stroke="#cbd5e1" strokeWidth={1.5} />
          <path d="M 32 28 L 62 52 M 32 52 L 62 28 M 47 16 V 64 M 23 40 H 71" stroke="#cbd5e1" strokeWidth={0.9} />
          <text x={47} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label}{part.props?.detected ? ' · Motion' : ''}
          </text>
        </g>
      );

    case 'mq2':
      return (
        <g>
          <line x1={18} y1={60} x2={18} y2={78} stroke="#64748b" strokeWidth={2.5} />
          <line x1={38} y1={60} x2={38} y2={78} stroke="#64748b" strokeWidth={2.5} />
          <line x1={58} y1={60} x2={58} y2={78} stroke="#64748b" strokeWidth={2.5} />
          <line x1={78} y1={60} x2={78} y2={78} stroke="#64748b" strokeWidth={2.5} />
          <rect x={8} y={14} width={80} height={48} rx={5} fill="#0369a1" stroke="#0c4a6e" strokeWidth={1.3} />
          {/* Silver mesh cylinder */}
          <circle cx={48} cy={32} r={20} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.6} />
          <circle cx={48} cy={32} r={14} fill="#94a3b8" stroke="#475569" strokeWidth={1} />
          <text x={48} y={35} textAnchor="middle" fill="#0f172a" fontSize={7.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">MQ-2</text>
          <text x={18} y={58} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={38} y={58} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={58} y={58} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">DO</text>
          <text x={78} y={58} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">AO</text>
          <text x={48} y={4} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · {part.props?.gasPpm ?? 120}ppm
          </text>
        </g>
      );

    case 'soil-moisture':
      return (
        <g>
          <line x1={18} y1={8} x2={18} y2={22} stroke="#64748b" strokeWidth={2.5} />
          <line x1={39} y1={8} x2={39} y2={22} stroke="#64748b" strokeWidth={2.5} />
          <line x1={60} y1={8} x2={60} y2={22} stroke="#64748b" strokeWidth={2.5} />
          <rect x={10} y={18} width={58} height={28} rx={4} fill="#0369a1" stroke="#0c4a6e" strokeWidth={1.2} />
          {/* Two metallic soil fork probes */}
          <path d="M 18 46 L 18 82 L 26 92 L 34 82 L 34 46 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth={1.1} />
          <path d="M 44 46 L 44 82 L 52 92 L 60 82 L 60 46 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth={1.1} />
          <text x={39} y={36} textAnchor="middle" fill="#e0f2fe" fontSize={7.5} fontFamily="JetBrains Mono, monospace">
            {part.props?.moisturePct ?? 45}%
          </text>
          <text x={39} y={0} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'flame-sensor':
      return (
        <g>
          <line x1={24} y1={52} x2={24} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <line x1={48} y1={52} x2={48} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <line x1={72} y1={52} x2={72} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <rect x={10} y={16} width={76} height={38} rx={4} fill="#b91c1c" stroke="#7f1d1d" strokeWidth={1.3} />
          <rect x={40} y={2} width={16} height={22} rx={8} fill="#0f172a" stroke="#475569" strokeWidth={1.2} />
          <circle cx={26} cy={32} r={4} fill={part.props?.detected ? '#f97316' : '#450a0a'} />
          <text x={24} y={49} textAnchor="middle" fill="#fee2e2" fontSize={6.5} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={48} y={49} textAnchor="middle" fill="#fee2e2" fontSize={6.5} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={72} y={49} textAnchor="middle" fill="#fee2e2" fontSize={6.5} fontFamily="JetBrains Mono, monospace">DO</text>
          <text x={48} y={-6} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label}{part.props?.detected ? ' · Fire' : ''}
          </text>
        </g>
      );

    case 'mpu6050':
      return (
        <g>
          <line x1={21} y1={52} x2={21} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <line x1={43} y1={52} x2={43} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <line x1={65} y1={52} x2={65} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <line x1={87} y1={52} x2={87} y2={66} stroke="#64748b" strokeWidth={2.5} />
          <rect x={8} y={10} width={92} height={44} rx={5} fill="#0369a1" stroke="#0c4a6e" strokeWidth={1.3} />
          <rect x={42} y={18} width={24} height={20} rx={2} fill="#0f172a" />
          <text x={54} y={31} textAnchor="middle" fill="#cbd5e1" fontSize={5.5} fontFamily="JetBrains Mono, monospace">MPU</text>
          <text x={21} y={49} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={43} y={49} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={65} y={49} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">SCL</text>
          <text x={87} y={49} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">SDA</text>
          <text x={54} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'gsm-sim800l':
      return (
        <g>
          <line x1={24} y1={76} x2={24} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <line x1={48} y1={76} x2={48} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <line x1={72} y1={76} x2={72} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <line x1={96} y1={76} x2={96} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <rect x={8} y={14} width={104} height={64} rx={5} fill="#be123c" stroke="#881337" strokeWidth={1.5} />
          {/* Helical spring antenna stub */}
          <path d="M 96 14 L 102 4 L 108 12" fill="none" stroke="#eab308" strokeWidth={2} strokeLinecap="round" />
          {/* SIM chip metal shield */}
          <rect x={22} y={24} width={56} height={34} rx={3} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.1} />
          <text x={50} y={40} textAnchor="middle" fill="#0f172a" fontSize={7.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">SIM800L</text>
          <text x={50} y={51} textAnchor="middle" fill="#475569" fontSize={6.5} fontFamily="JetBrains Mono, monospace">GSM/GPRS</text>
          {/* Signal ring */}
          <circle cx={92} cy={40} r={5} fill="#fde047" opacity={0.8} />
          <text x={24} y={72} textAnchor="middle" fill="#ffe4e6" fontSize={6} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={48} y={72} textAnchor="middle" fill="#ffe4e6" fontSize={6} fontFamily="JetBrains Mono, monospace">TXD</text>
          <text x={72} y={72} textAnchor="middle" fill="#ffe4e6" fontSize={6} fontFamily="JetBrains Mono, monospace">RXD</text>
          <text x={96} y={72} textAnchor="middle" fill="#ffe4e6" fontSize={6} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={60} y={6} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'gps-neo6m':
      return (
        <g>
          <line x1={26} y1={74} x2={26} y2={88} stroke="#64748b" strokeWidth={2.5} />
          <line x1={50} y1={74} x2={50} y2={88} stroke="#64748b" strokeWidth={2.5} />
          <line x1={74} y1={74} x2={74} y2={88} stroke="#64748b" strokeWidth={2.5} />
          <line x1={98} y1={74} x2={98} y2={88} stroke="#64748b" strokeWidth={2.5} />
          <rect x={8} y={10} width={108} height={66} rx={5} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={1.4} />
          {/* Ceramic GPS patch antenna */}
          <rect x={36} y={16} width={52} height={42} rx={4} fill="#e7e5e4" stroke="#78716c" strokeWidth={1.2} />
          <circle cx={62} cy={37} r={6} fill="#a8a29e" />
          <text x={62} y={54} textAnchor="middle" fill="#44403c" fontSize={6.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">NEO-6M GPS</text>
          <text x={26} y={70} textAnchor="middle" fill="#dbeafe" fontSize={6} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={50} y={70} textAnchor="middle" fill="#dbeafe" fontSize={6} fontFamily="JetBrains Mono, monospace">RX</text>
          <text x={74} y={70} textAnchor="middle" fill="#dbeafe" fontSize={6} fontFamily="JetBrains Mono, monospace">TX</text>
          <text x={98} y={70} textAnchor="middle" fill="#dbeafe" fontSize={6} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={62} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'hc05':
      return (
        <g>
          <line x1={20} y1={60} x2={20} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <line x1={44} y1={60} x2={44} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <line x1={68} y1={60} x2={68} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <line x1={92} y1={60} x2={92} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <rect x={8} y={10} width={96} height={52} rx={5} fill="#0284c7" stroke="#0369a1" strokeWidth={1.3} />
          <rect x={20} y={16} width={72} height={28} rx={3} fill="#15803d" stroke="#14532d" strokeWidth={1} />
          <text x={56} y={33} textAnchor="middle" fill="#dcfce7" fontSize={8.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">HC-05 BT</text>
          <text x={20} y={56} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">VCC</text>
          <text x={44} y={56} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={68} y={56} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">TXD</text>
          <text x={92} y={56} textAnchor="middle" fill="#e0f2fe" fontSize={6} fontFamily="JetBrains Mono, monospace">RXD</text>
          <text x={56} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'esp8266':
      return (
        <g>
          <line x1={18} y1={60} x2={18} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <line x1={42} y1={60} x2={42} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <line x1={66} y1={60} x2={66} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <line x1={90} y1={60} x2={90} y2={74} stroke="#64748b" strokeWidth={2.5} />
          <rect x={8} y={10} width={94} height={52} rx={5} fill="#0f172a" stroke="#334155" strokeWidth={1.3} />
          <path d="M 24 22 H 34 V 16 H 44 V 22 H 54 V 16 H 64" fill="none" stroke="#eab308" strokeWidth={1.6} />
          <text x={55} y={40} textAnchor="middle" fill="#e2e8f0" fontSize={8} fontWeight={700} fontFamily="JetBrains Mono, monospace">ESP8266</text>
          <text x={18} y={56} textAnchor="middle" fill="#94a3b8" fontSize={6} fontFamily="JetBrains Mono, monospace">3V3</text>
          <text x={42} y={56} textAnchor="middle" fill="#94a3b8" fontSize={6} fontFamily="JetBrains Mono, monospace">TX</text>
          <text x={66} y={56} textAnchor="middle" fill="#94a3b8" fontSize={6} fontFamily="JetBrains Mono, monospace">RX</text>
          <text x={90} y={56} textAnchor="middle" fill="#94a3b8" fontSize={6} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={55} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'rfid-rc522':
      return (
        <g>
          <line x1={18} y1={76} x2={18} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <line x1={38} y1={76} x2={38} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <line x1={58} y1={76} x2={58} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <line x1={78} y1={76} x2={78} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <line x1={98} y1={76} x2={98} y2={90} stroke="#64748b" strokeWidth={2.5} />
          <rect x={8} y={10} width={108} height={68} rx={5} fill="#0369a1" stroke="#0c4a6e" strokeWidth={1.4} />
          {/* Concentric PCB RFID Antenna Coil */}
          <rect x={24} y={18} width={76} height={42} rx={8} fill="none" stroke="#bae6fd" strokeWidth={1.6} />
          <rect x={31} y={23} width={62} height={32} rx={6} fill="none" stroke="#bae6fd" strokeWidth={1.2} />
          <text x={62} y={42} textAnchor="middle" fill="#ffffff" fontSize={8} fontWeight={700} fontFamily="JetBrains Mono, monospace">RC522 RFID</text>
          <text x={18} y={72} textAnchor="middle" fill="#e0f2fe" fontSize={5.5} fontFamily="JetBrains Mono, monospace">3V3</text>
          <text x={38} y={72} textAnchor="middle" fill="#e0f2fe" fontSize={5.5} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={58} y={72} textAnchor="middle" fill="#e0f2fe" fontSize={5.5} fontFamily="JetBrains Mono, monospace">SS</text>
          <text x={78} y={72} textAnchor="middle" fill="#e0f2fe" fontSize={5.5} fontFamily="JetBrains Mono, monospace">SCK</text>
          <text x={98} y={72} textAnchor="middle" fill="#e0f2fe" fontSize={5.5} fontFamily="JetBrains Mono, monospace">MOSI</text>
          <text x={62} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{part.label}</text>
        </g>
      );

    case 'multimeter': {
      const volts = multimeterVolts ?? 0;
      return (
        <g>
          {/* Yellow DMM Body */}
          <rect x={8} y={6} width={96} height={106} rx={10} fill="#eab308" stroke="#a16207" strokeWidth={1.6} />
          <rect x={14} y={12} width={84} height={94} rx={7} fill="#facc15" />
          {/* LCD Screen */}
          <rect x={18} y={18} width={76} height={30} rx={3} fill="#dce3d5" stroke="#475569" strokeWidth={1.2} />
          <text
            x={88}
            y={39}
            textAnchor="end"
            fill="#0f172a"
            fontSize={14}
            fontWeight={700}
            fontFamily="JetBrains Mono, monospace"
          >
            {volts.toFixed(2)}V
          </text>
          <text x={22} y={28} fill="#475569" fontSize={6.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">DC</text>
          {/* Rotary Dial */}
          <circle cx={56} cy={74} r={18} fill="#334155" stroke="#0f172a" strokeWidth={1.2} />
          <rect x={53} y={58} width={6} height={32} rx={2} fill="#94a3b8" transform="rotate(-25, 56, 74)" />
          <text x={56} y={99} textAnchor="middle" fill="#422006" fontSize={6.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">VOLTMETER</text>
          {/* Probe Leads */}
          <line x1={34} y1={106} x2={34} y2={120} stroke="#dc2626" strokeWidth={3} strokeLinecap="round" />
          <line x1={78} y1={106} x2={78} y2={120} stroke="#0f172a" strokeWidth={3} strokeLinecap="round" />
          <text x={24} y={118} fill="#dc2626" fontSize={7.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">V+</text>
          <text x={85} y={118} fill="#0f172a" fontSize={7} fontWeight={700} fontFamily="JetBrains Mono, monospace">COM</text>
          <text x={56} y={-4} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label}
          </text>
        </g>
      );
    }

    case 'power-supply': {
      const supplyVolts = part.props?.supplyVolts ?? 5;
      const isOn = part.props?.supplyOn !== false;
      return (
        <g>
          {/* Bench DC Supply Chassis */}
          <rect x={6} y={8} width={116} height={84} rx={8} fill="#334155" stroke="#0f172a" strokeWidth={1.5} />
          <rect x={14} y={16} width={72} height={38} rx={4} fill="#0f172a" stroke="#475569" strokeWidth={1} />
          <text
            x={50}
            y={39}
            textAnchor="middle"
            fill={isOn ? '#38bdf8' : '#475569'}
            fontSize={13.5}
            fontWeight={700}
            fontFamily="JetBrains Mono, monospace"
          >
            {isOn ? `${supplyVolts.toFixed(1)}V` : 'OFF'}
          </text>
          <text x={50} y={49} textAnchor="middle" fill={isOn ? '#7dd3fc' : '#475569'} fontSize={6.5} fontFamily="JetBrains Mono, monospace">
            {isOn ? 'OUTPUT ON' : 'STANDBY'}
          </text>
          {/* Clickable Power Switch */}
          <g
            className="cursor-pointer"
            onClick={(e) => {
              if (onToggleSupply) {
                e.stopPropagation();
                onToggleSupply(part.id);
              }
            }}
          >
            <rect
              x={16}
              y={62}
              width={44}
              height={20}
              rx={4}
              fill={isOn ? '#15803d' : '#475569'}
              stroke="#0f172a"
              strokeWidth={1}
            />
            <text x={38} y={75} textAnchor="middle" fill="#ffffff" fontSize={7.5} fontWeight={700} fontFamily="DM Sans, sans-serif">
              {isOn ? 'ON' : 'OFF'}
            </text>
          </g>
          {/* Status LED */}
          <circle cx={74} cy={72} r={4.5} fill={isOn ? '#4ade80' : '#1e293b'} stroke="#0f172a" strokeWidth={0.8} />
          {/* Output Binding Posts */}
          <line x1={118} y1={34} x2={128} y2={34} stroke="#dc2626" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={118} y1={66} x2={128} y2={66} stroke="#0f172a" strokeWidth={3.5} strokeLinecap="round" />
          <text x={112} y={37} textAnchor="end" fill="#fca5a5" fontSize={7} fontWeight={700} fontFamily="JetBrains Mono, monospace">+V</text>
          <text x={112} y={69} textAnchor="end" fill="#cbd5e1" fontSize={7} fontWeight={700} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={64} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · DC Supply
          </text>
        </g>
      );
    }

    case 'logic-probe': {
      const v = scopeReading?.voltage ?? 0;
      const hz = scopeReading?.freqHz ?? 0;
      const duty = scopeReading?.duty ?? 0;
      let wavePath = 'M 18 58 H 128'; // 0V flat
      if (hz > 0) {
        wavePath = 'M 18 58 V 28 H 36 V 58 H 54 V 28 H 72 V 58 H 90 V 28 H 108 V 58 H 128';
      } else if (duty > 0.05 && duty < 0.95) {
        const hi = Math.max(4, Math.round(duty * 28));
        wavePath = `M 18 58 V 28 H ${18 + hi} V 58 H 48 V 28 H ${48 + hi} V 58 H 78 V 28 H ${78 + hi} V 58 H 108 V 28 H ${Math.min(128, 108 + hi)} V 58 H 128`;
      } else if (v > 0.2) {
        const y = Math.max(24, Math.min(58, 58 - (v / 5) * 30));
        wavePath = `M 18 ${y} H 128`;
      }
      return (
        <g>
          <rect x={8} y={8} width={130} height={74} rx={7} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          {/* Dark Scope Screen */}
          <rect x={16} y={16} width={114} height={48} rx={3} fill="#020617" stroke="#334155" strokeWidth={1} />
          {/* Subtle graticule */}
          <line x1={16} y1={40} x2={130} y2={40} stroke="#1e293b" strokeWidth={0.8} strokeDasharray="2 2" />
          <line x1={73} y1={16} x2={73} y2={64} stroke="#1e293b" strokeWidth={0.8} strokeDasharray="2 2" />
          {/* Waveform trace */}
          <path d={wavePath} fill="none" stroke="#22c55e" strokeWidth={2} strokeLinejoin="round" />
          <text x={20} y={26} fill="#86efac" fontSize={7} fontFamily="JetBrains Mono, monospace">
            {v.toFixed(1)}V {hz > 0 ? `${hz}Hz` : duty > 0.05 && duty < 0.95 ? `${Math.round(duty * 100)}% PWM` : 'DC'}
          </text>
          {/* Probe Leads */}
          <line x1={36} y1={82} x2={36} y2={90} stroke="#22c55e" strokeWidth={3} strokeLinecap="round" />
          <line x1={110} y1={82} x2={110} y2={90} stroke="#475569" strokeWidth={3} strokeLinecap="round" />
          <text x={36} y={76} textAnchor="middle" fill="#86efac" fontSize={6.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">CH1</text>
          <text x={110} y={76} textAnchor="middle" fill="#cbd5e1" fontSize={6.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">GND</text>
          <text x={73} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · Scope
          </text>
        </g>
      );
    }

    case 'seven-seg': {
      const on = (bit: number) => ((sevenSegMask >> bit) & 1) === 1;
      const segColor = (bit: number) => (on(bit) ? '#ef4444' : '#334155');
      const segGlow = (bit: number) => (on(bit) ? 1 : 0.45);
      return (
        <g>
          <rect x={8} y={14} width={80} height={86} rx={6} fill="#0f172a" stroke="#334155" strokeWidth={1.6} />
          <rect x={14} y={20} width={68} height={74} rx={3} fill="#020617" />
          {/* A (bit 0) */}
          <rect x={30} y={26} width={30} height={5} rx={2.5} fill={segColor(0)} opacity={segGlow(0)} />
          {/* B (bit 1) */}
          <rect x={60} y={31} width={5} height={24} rx={2.5} fill={segColor(1)} opacity={segGlow(1)} />
          {/* C (bit 2) */}
          <rect x={60} y={60} width={5} height={24} rx={2.5} fill={segColor(2)} opacity={segGlow(2)} />
          {/* D (bit 3) */}
          <rect x={30} y={84} width={30} height={5} rx={2.5} fill={segColor(3)} opacity={segGlow(3)} />
          {/* E (bit 4) */}
          <rect x={25} y={60} width={5} height={24} rx={2.5} fill={segColor(4)} opacity={segGlow(4)} />
          {/* F (bit 5) */}
          <rect x={25} y={31} width={5} height={24} rx={2.5} fill={segColor(5)} opacity={segGlow(5)} />
          {/* G (bit 6) */}
          <rect x={30} y={55} width={30} height={5} rx={2.5} fill={segColor(6)} opacity={segGlow(6)} />
          {/* DP (bit 7) */}
          <circle cx={73} cy={86} r={3.2} fill={segColor(7)} opacity={segGlow(7)} />
          <text x={48} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · 7-Seg
          </text>
        </g>
      );
    }

    case 'keypad4x4': {
      const keys = ['1', '2', '3', 'A', '4', '5', '6', 'B', '7', '8', '9', 'C', '*', '0', '#', 'D'];
      const activeKey = part.props?.pressedKey ?? '';
      return (
        <g>
          <rect x={6} y={6} width={104} height={110} rx={6} fill="#1e293b" stroke="#0f172a" strokeWidth={1.6} />
          {keys.map((k, idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const x = 14 + col * 23;
            const y = 14 + row * 23;
            const isAct = activeKey === k;
            const isLetter = ['A', 'B', 'C', 'D', '*', '#'].includes(k);
            return (
              <g
                key={k}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onKeypadPress?.(part.id, k);
                }}
              >
                <rect
                  x={x}
                  y={y}
                  width={19}
                  height={19}
                  rx={3}
                  fill={isAct ? '#0284c7' : isLetter ? '#b91c1c' : '#334155'}
                  stroke={isAct ? '#bae6fd' : '#475569'}
                  strokeWidth={1}
                />
                <text
                  x={x + 9.5}
                  y={y + 13}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={9}
                  fontWeight={700}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {k}
                </text>
              </g>
            );
          })}
          <text x={58} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label}{activeKey ? ` · Key ${activeKey}` : ' · 4×4 Keypad'}
          </text>
        </g>
      );
    }

    case 'shift-74hc595':
      return (
        <g>
          <rect x={8} y={14} width={120} height={60} rx={5} fill="#0f172a" stroke="#334155" strokeWidth={1.6} />
          <circle cx={18} cy={44} r={3.5} fill="#475569" />
          <text x={68} y={39} textAnchor="middle" fill="#e2e8f0" fontSize={9.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">
            74HC595
          </text>
          <text x={68} y={51} textAnchor="middle" fill="#94a3b8" fontSize={6.5} fontFamily="JetBrains Mono, monospace">
            8-BIT SHIFT REG
          </text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((b) => {
            const lit = ((shiftBits >> b) & 1) === 1;
            return (
              <circle
                key={b}
                cx={16 + b * 15}
                cy={65}
                r={3}
                fill={lit ? '#22c55e' : '#334155'}
              />
            );
          })}
          <text x={68} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · 0b{(shiftBits & 0xff).toString(2).padStart(8, '0')}
          </text>
        </g>
      );

    case 'l298n': {
      const dir = driverState?.dir ?? 0;
      const spd = driverState?.speed ?? 0;
      const status = dir === 1 ? `FWD ${spd}%` : dir === -1 ? `REV ${spd}%` : 'STOP';
      return (
        <g>
          <rect x={8} y={14} width={112} height={70} rx={6} fill="#b91c1c" stroke="#7f1d1d" strokeWidth={1.6} />
          {/* Heatsink */}
          <rect x={38} y={22} width={52} height={32} rx={3} fill="#334155" stroke="#0f172a" strokeWidth={1} />
          <line x1={48} y1={22} x2={48} y2={54} stroke="#64748b" strokeWidth={2} />
          <line x1={58} y1={22} x2={58} y2={54} stroke="#64748b" strokeWidth={2} />
          <line x1={68} y1={22} x2={68} y2={54} stroke="#64748b" strokeWidth={2} />
          <line x1={78} y1={22} x2={78} y2={54} stroke="#64748b" strokeWidth={2} />
          <rect x={22} y={59} width={84} height={17} rx={3} fill="#0f172a" />
          <text x={64} y={70.5} textAnchor="middle" fill={dir !== 0 ? '#4ade80' : '#cbd5e1'} fontSize={8} fontWeight={700} fontFamily="JetBrains Mono, monospace">
            {status}
          </text>
          <text x={64} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · L298N
          </text>
        </g>
      );
    }

    case 'stepper-28byj': {
      const rad = (stepperAngle * Math.PI) / 180;
      const sx = 46 + Math.cos(rad) * 18;
      const sy = 45 + Math.sin(rad) * 18;
      return (
        <g>
          {/* Stepper motor body */}
          <circle cx={46} cy={45} r={30} fill="#cbd5e1" stroke="#475569" strokeWidth={1.8} />
          <circle cx={46} cy={45} r={22} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={1} />
          <line x1={46} y1={45} x2={sx} y2={sy} stroke="#0369a1" strokeWidth={4} strokeLinecap="round" />
          <circle cx={46} cy={45} r={5} fill="#1e293b" />
          {/* ULN2003 mini PCB */}
          <rect x={82} y={20} width={44} height={58} rx={4} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={1.4} />
          <text x={104} y={44} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">ULN</text>
          <text x={104} y={54} textAnchor="middle" fill="#bae6fd" fontSize={6.5} fontFamily="JetBrains Mono, monospace">2003</text>
          <text x={66} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · {Math.round(((stepperAngle % 360) + 360) % 360)}°
          </text>
        </g>
      );
    }

    case 'ds3231':
      return (
        <g>
          <rect x={8} y={10} width={96} height={60} rx={6} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={1.6} />
          {/* Coin cell battery */}
          <circle cx={34} cy={40} r={18} fill="#cbd5e1" stroke="#64748b" strokeWidth={1.4} />
          <text x={34} y={43} textAnchor="middle" fill="#334155" fontSize={6} fontWeight={700} fontFamily="JetBrains Mono, monospace">CR2032</text>
          {/* Clock readout */}
          <rect x={57} y={26} width={42} height={26} rx={3} fill="#0f172a" />
          <text x={78} y={38} textAnchor="middle" fill="#4ade80" fontSize={6.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">
            {rtcText || 'RTC'}
          </text>
          <text x={78} y={48} textAnchor="middle" fill="#94a3b8" fontSize={5.5} fontFamily="JetBrains Mono, monospace">
            0x68
          </text>
          <text x={56} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · DS3231
          </text>
        </g>
      );

    case 'microsd':
      return (
        <g>
          <rect x={8} y={10} width={106} height={64} rx={5} fill="#0369a1" stroke="#0c4a6e" strokeWidth={1.6} />
          {/* Metal card slot */}
          <rect x={22} y={18} width={78} height={38} rx={3} fill="#cbd5e1" stroke="#64748b" strokeWidth={1.4} />
          <text x={61} y={36} textAnchor="middle" fill="#0f172a" fontSize={8} fontWeight={700} fontFamily="JetBrains Mono, monospace">
            microSD
          </text>
          <text x={61} y={48} textAnchor="middle" fill="#334155" fontSize={6.5} fontFamily="JetBrains Mono, monospace">
            {sdBytes > 0 ? `${sdBytes} B logged` : 'SPI Ready'}
          </text>
          <circle cx={15} cy={22} r={3} fill={sdBytes > 0 ? '#4ade80' : '#1e293b'} />
          <text x={61} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
            {part.label} · SD Card
          </text>
        </g>
      );

    default:
      return null;
  }
}
