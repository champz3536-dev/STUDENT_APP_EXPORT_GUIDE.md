import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  BREADBOARD_COL_SPACING,
  BREADBOARD_COLS,
  BREADBOARD_START_X,
  formatOhms,
  getResistorBands,
  LED_COLORS,
  PART_DEFINITIONS,
} from '../lib/parts';
import type { CircuitPart } from '../types/project';
import type { ScopeReading } from '../lib/circuitSim';
import { ExtraPartGraphics } from './ExtraPartGraphics';

interface CircuitPartGraphicProps {
  part: CircuitPart;
  isSelected: boolean;
  hasWarning: boolean;
  hasError: boolean;
  activeWirePin: { partId: string; pinId: string } | null;
  hoveredPin: { partId: string; pinId: string } | null;
  onPartPointerDown: (e: ReactPointerEvent<SVGGElement>, part: CircuitPart) => void;
  onPinClick: (partId: string, pinId: string) => void;
  onPinHover: (pin: { partId: string; pinId: string } | null) => void;
  ledBrightness?: number;
  rgbLevel?: { r: number; g: number; b: number };
  buzzerFreq?: number;
  motorActive?: boolean;
  relayActive?: boolean;
  unoLed13?: number;
  unoTxActive?: boolean;
  servoAngleOverride?: number;
  lcdLines?: [string, string];
  isPressed?: boolean;
  isSwitchClosed?: boolean;
  onButtonPressChange?: (partId: string, pressed: boolean) => void;
  onToggleSwitch?: (partId: string) => void;
  multimeterVolts?: number;
  scopeReading?: ScopeReading;
  onToggleSupply?: (partId: string) => void;
  onDirectPropChange?: (partId: string, patch: Partial<NonNullable<CircuitPart['props']>>) => void;
  sevenSegMask?: number;
  shiftBits?: number;
  stepperAngle?: number;
  driverState?: { dir: -1 | 0 | 1; speed: number };
  rtcText?: string;
  sdBytes?: number;
  oledLines?: [string, string, string];
  onKeypadPress?: (partId: string, key: string) => void;
}

export function CircuitPartGraphic({
  part,
  isSelected,
  hasWarning,
  hasError,
  activeWirePin,
  hoveredPin,
  onPartPointerDown,
  onPinClick,
  onPinHover,
  ledBrightness = 0,
  rgbLevel,
  buzzerFreq = 0,
  motorActive = false,
  relayActive = false,
  unoLed13 = 0,
  unoTxActive = false,
  servoAngleOverride,
  lcdLines,
  isPressed = false,
  isSwitchClosed = false,
  onButtonPressChange,
  onToggleSwitch,
  multimeterVolts,
  scopeReading,
  onToggleSupply,
  onDirectPropChange,
  sevenSegMask,
  shiftBits,
  stepperAngle,
  driverState,
  rtcText,
  sdBytes,
  oledLines,
  onKeypadPress,
}: CircuitPartGraphicProps) {
  const def = PART_DEFINITIONS[part.type];
  const ledSpec =
    LED_COLORS.find((c) => c.value === part.props?.ledColor) ?? LED_COLORS[0];
  const resistanceOhms = part.props?.resistanceOhms ?? 220;
  const bands = getResistorBands(resistanceOhms);

  const highlightStroke = hasError
    ? '#dc2626'
    : hasWarning
      ? '#d97706'
      : isSelected
        ? '#0369a1'
        : null;

  return (
    <g
      transform={`translate(${part.x}, ${part.y})`}
      className="select-none"
      role="group"
      aria-label={`${def.name} ${part.label}`}
    >
      {/* Selection or warning halo */}
      {highlightStroke && (
        <rect
          x={-5}
          y={-5}
          width={def.width + 10}
          height={def.height + 10}
          rx={10}
          fill="none"
          stroke={highlightStroke}
          strokeWidth={isSelected ? 2 : 1.75}
          strokeDasharray={isSelected ? undefined : '5 3'}
          opacity={0.9}
          pointerEvents="none"
        />
      )}

      {/* Draggable Part Body */}
      <g
        onPointerDown={(e) => onPartPointerDown(e, part)}
        onClick={(e) => e.stopPropagation()}
        className="cursor-grab active:cursor-grabbing"
      >
        {part.type === 'breadboard' && (
          <g>
            {/* Outer Breadboard Body */}
            <rect
              x={0}
              y={0}
              width={def.width}
              height={def.height}
              rx={8}
              fill="#f8fafc"
              stroke="#94a3b8"
              strokeWidth={1.5}
            />
            {/* Top & Bottom Power Rail Stripes */}
            <line x1={22} y1={10} x2={def.width - 22} y2={10} stroke="#dc2626" strokeWidth={1.5} />
            <line x1={22} y1={39} x2={def.width - 22} y2={39} stroke="#2563eb" strokeWidth={1.5} />
            <line x1={22} y1={164} x2={def.width - 22} y2={164} stroke="#dc2626" strokeWidth={1.5} />
            <line x1={22} y1={194} x2={def.width - 22} y2={194} stroke="#2563eb" strokeWidth={1.5} />
            {/* Rail +/- Symbols */}
            <text x={14} y={21} textAnchor="middle" fill="#dc2626" fontSize={10} fontWeight={700} fontFamily="JetBrains Mono, monospace">+</text>
            <text x={14} y={35} textAnchor="middle" fill="#2563eb" fontSize={11} fontWeight={700} fontFamily="JetBrains Mono, monospace">-</text>
            <text x={14} y={175} textAnchor="middle" fill="#dc2626" fontSize={10} fontWeight={700} fontFamily="JetBrains Mono, monospace">+</text>
            <text x={14} y={189} textAnchor="middle" fill="#2563eb" fontSize={11} fontWeight={700} fontFamily="JetBrains Mono, monospace">-</text>
            {/* Row Labels */}
            <text x={14} y={57} textAnchor="middle" fill="#64748b" fontSize={8} fontFamily="JetBrains Mono, monospace">A</text>
            <text x={14} y={73} textAnchor="middle" fill="#64748b" fontSize={8} fontFamily="JetBrains Mono, monospace">B</text>
            <text x={14} y={89} textAnchor="middle" fill="#64748b" fontSize={8} fontFamily="JetBrains Mono, monospace">C</text>
            <text x={14} y={121} textAnchor="middle" fill="#64748b" fontSize={8} fontFamily="JetBrains Mono, monospace">F</text>
            <text x={14} y={137} textAnchor="middle" fill="#64748b" fontSize={8} fontFamily="JetBrains Mono, monospace">G</text>
            <text x={14} y={153} textAnchor="middle" fill="#64748b" fontSize={8} fontFamily="JetBrains Mono, monospace">H</text>
            {/* Center DIP Ravine */}
            <rect x={24} y={96} width={def.width - 44} height={12} rx={3} fill="#e2e8f0" />
            {/* Column numbers */}
            {Array.from({ length: BREADBOARD_COLS }, (_, idx) => {
              const col = idx + 1;
              const x = BREADBOARD_START_X + idx * BREADBOARD_COL_SPACING;
              return (
                <text
                  key={`col_${col}`}
                  x={x}
                  y={105}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize={7.5}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {col}
                </text>
              );
            })}
            {/* Label above board */}
            <text
              x={def.width / 2}
              y={-6}
              textAnchor="middle"
              fill="#334155"
              fontSize={10}
              fontWeight={600}
              fontFamily="DM Sans, sans-serif"
            >
              Breadboard · {part.label}
            </text>
          </g>
        )}

        {part.type === 'arduino-uno' && (
          <g>
            {/* PCB Base */}
            <rect
              x={0}
              y={0}
              width={def.width}
              height={def.height}
              rx={8}
              fill="#006d77"
              stroke="#004d54"
              strokeWidth={1.5}
            />
            {/* Inner subtle PCB trace accents */}
            <path
              d="M 48 60 H 92 L 106 46 H 168 M 48 134 H 104 L 122 152 H 210 M 214 68 H 256 V 130"
              fill="none"
              stroke="#0a8590"
              strokeWidth={1.5}
              opacity={0.7}
            />
            {/* Mounting holes */}
            <circle cx={14} cy={14} r={4.5} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5} />
            <circle cx={274} cy={14} r={4.5} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5} />
            <circle cx={14} cy={182} r={4.5} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5} />
            <circle cx={274} cy={182} r={4.5} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5} />

            {/* USB-B Port */}
            <rect x={-8} y={32} width={52} height={42} rx={3} fill="#cbd5e1" stroke="#64748b" strokeWidth={1.2} />
            <rect x={-6} y={40} width={34} height={26} rx={2} fill="#e2e8f0" />

            {/* Barrel Jack */}
            <rect x={-6} y={128} width={48} height={34} rx={3} fill="#1e293b" stroke="#0f172a" strokeWidth={1.2} />
            <rect x={4} y={136} width={18} height={18} rx={2} fill="#334155" />

            {/* Reset button */}
            <rect x={24} y={12} width={18} height={14} rx={2} fill="#e2e8f0" stroke="#64748b" strokeWidth={1} />
            <circle cx={33} cy={19} r={4} fill="#dc2626" />

            {/* Top Digital Header Bar */}
            <rect x={78} y={4} width={196} height={16} rx={2} fill="#1e293b" />
            {/* Bottom Power/Analog Header Bar */}
            <rect x={82} y={176} width={192} height={16} rx={2} fill="#1e293b" />

            {/* ATmega328P DIP IC */}
            <rect x={118} y={114} width={114} height={32} rx={3} fill="#1e293b" stroke="#0f172a" strokeWidth={1} />
            <path d="M 118 125 A 5 5 0 0 1 118 135" fill="#475569" />
            <text
              x={175}
              y={133}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize={9}
              fontFamily="JetBrains Mono, monospace"
            >
              ATMEGA328P
            </text>

            {/* Crystal oscillator */}
            <rect x={70} y={96} width={30} height={14} rx={6} fill="#cbd5e1" stroke="#64748b" strokeWidth={1} />

            {/* Silkscreen Branding */}
            <text
              x={144}
              y={74}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={16}
              fontWeight={700}
              fontFamily="Bricolage Grotesque, sans-serif"
            >
              ARDUINO
            </text>
            <text
              x={144}
              y={90}
              textAnchor="middle"
              fill="#ccfbf1"
              fontSize={10}
              fontWeight={600}
              letterSpacing={1.5}
              fontFamily="DM Sans, sans-serif"
            >
              UNO R3 · {part.label}
            </text>

            {/* Onboard PWR, L (D13) & TX LEDs */}
            <rect x={236} y={76} width={8} height={5} rx={1} fill="#86efac" />
            <text x={240} y={68} textAnchor="middle" fill="#ccfbf1" fontSize={7} fontFamily="JetBrains Mono, monospace">
              ON
            </text>
            {unoLed13 > 0.05 && (
              <circle cx={216} cy={46} r={9} fill="#facc15" opacity={0.45 * unoLed13} pointerEvents="none" />
            )}
            <rect
              x={212}
              y={43}
              width={8}
              height={5}
              rx={1}
              fill={unoLed13 > 0.05 ? '#facc15' : '#475569'}
            />
            <text x={216} y={39} textAnchor="middle" fill="#ccfbf1" fontSize={7} fontFamily="JetBrains Mono, monospace">
              L
            </text>
            <rect
              x={106}
              y={43}
              width={7}
              height={5}
              rx={1}
              fill={unoTxActive ? '#fb923c' : '#475569'}
            />
            <text x={96} y={48} textAnchor="middle" fill="#ccfbf1" fontSize={6.5} fontFamily="JetBrains Mono, monospace">
              TX
            </text>

            {/* Pin Silkscreen Labels */}
            {def.pins.map((pin) => (
              <text
                key={`lbl_${pin.id}`}
                x={pin.x}
                y={pin.side === 'top' ? 31 : 170}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize={7.5}
                fontFamily="JetBrains Mono, monospace"
              >
                {pin.label}
              </text>
            ))}
          </g>
        )}

        {part.type === 'led' && (
          <g>
            {/* Leads */}
            <line x1={18} y1={42} x2={18} y2={74} stroke="#94a3b8" strokeWidth={3} strokeLinecap="round" />
            <line x1={38} y1={42} x2={38} y2={74} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            {/* Live Glow Halo when driven HIGH / PWM */}
            {ledBrightness > 0.02 && (
              <>
                <circle
                  cx={28}
                  cy={24}
                  r={24 + ledBrightness * 10}
                  fill={ledSpec.hex}
                  opacity={0.28 * ledBrightness}
                  pointerEvents="none"
                />
                <circle
                  cx={28}
                  cy={24}
                  r={15}
                  fill={ledSpec.glow}
                  opacity={0.55 * ledBrightness}
                  pointerEvents="none"
                />
              </>
            )}
            {/* LED Rim + Flat cathode edge */}
            <rect x={8} y={36} width={40} height={10} rx={3} fill={ledSpec.hex} opacity={ledBrightness > 0.02 ? 1 : 0.72} stroke="#334155" strokeWidth={0.8} />
            <line x1={43} y1={37} x2={43} y2={45} stroke="#ffffff" strokeWidth={1.5} opacity={0.6} />
            {/* Translucent Dome */}
            <path
              d="M 12 36 L 12 22 A 16 16 0 0 1 44 22 L 44 36 Z"
              fill={ledBrightness > 0.05 ? ledSpec.glow : ledSpec.hex}
              fillOpacity={ledBrightness > 0.05 ? 0.55 + ledBrightness * 0.45 : 0.8}
              stroke={ledBrightness > 0.05 ? ledSpec.hex : '#0f172a'}
              strokeWidth={ledBrightness > 0.05 ? 1.5 : 1.1}
              strokeOpacity={ledBrightness > 0.05 ? 0.9 : 0.25}
            />
            {/* Glossy highlight */}
            <path
              d="M 18 28 Q 18 14 26 12"
              fill="none"
              stroke="#ffffff"
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.55}
            />
            {/* Polarity indicators */}
            <text x={11} y={62} textAnchor="middle" fill="#475569" fontSize={9} fontWeight={600} fontFamily="JetBrains Mono, monospace">+</text>
            <text x={45} y={62} textAnchor="middle" fill="#475569" fontSize={9} fontWeight={600} fontFamily="JetBrains Mono, monospace">-</text>
            <text x={28} y={-8} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label}
            </text>
          </g>
        )}

        {part.type === 'resistor' && (
          <g>
            {/* Leads */}
            <line x1={6} y1={18} x2={24} y2={18} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <line x1={80} y1={18} x2={98} y2={18} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            {/* Ceramic Body */}
            <rect
              x={22}
              y={7}
              width={60}
              height={22}
              rx={9}
              fill="#e7cfa6"
              stroke="#b49263"
              strokeWidth={1.2}
            />
            {/* Color Bands */}
            <rect x={32} y={7.5} width={5.5} height={21} fill={bands[0]} />
            <rect x={42} y={7.5} width={5.5} height={21} fill={bands[1]} />
            <rect x={52} y={7.5} width={5.5} height={21} fill={bands[2]} />
            <rect x={68} y={7.5} width={4.5} height={21} fill={bands[3]} />
            {/* Label + Value */}
            <text x={52} y={-4} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label} · {formatOhms(resistanceOhms)}
            </text>
          </g>
        )}

        {part.type === 'button' && (
          <g>
            {/* Corner metal legs */}
            <line x1={8} y1={18} x2={16} y2={18} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <line x1={52} y1={18} x2={60} y2={18} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <line x1={8} y1={50} x2={16} y2={50} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <line x1={52} y1={50} x2={60} y2={50} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            {/* Switch Housing */}
            <rect
              x={14}
              y={10}
              width={40}
              height={48}
              rx={5}
              fill="#e2e8f0"
              stroke="#64748b"
              strokeWidth={1.2}
            />
            <rect x={18} y={14} width={32} height={40} rx={3} fill="#334155" />
            {/* Corner rivets */}
            <circle cx={21} cy={17} r={1.8} fill="#94a3b8" />
            <circle cx={47} cy={17} r={1.8} fill="#94a3b8" />
            <circle cx={21} cy={51} r={1.8} fill="#94a3b8" />
            <circle cx={47} cy={51} r={1.8} fill="#94a3b8" />
            {/* Interactive Actuator Cap (press & hold during simulation) */}
            <g
              className="cursor-pointer"
              onPointerDown={(e) => {
                if (onButtonPressChange) {
                  e.stopPropagation();
                  onButtonPressChange(part.id, true);
                }
              }}
              onPointerUp={(e) => {
                if (onButtonPressChange) {
                  e.stopPropagation();
                  onButtonPressChange(part.id, false);
                }
              }}
              onPointerLeave={() => {
                if (isPressed && onButtonPressChange) {
                  onButtonPressChange(part.id, false);
                }
              }}
            >
              <circle
                cx={34}
                cy={34}
                r={isPressed ? 9 : 10.5}
                fill={isPressed ? '#991b1b' : '#dc2626'}
                stroke={isPressed ? '#fef2f2' : '#991b1b'}
                strokeWidth={isPressed ? 1.8 : 1.2}
              />
              <circle cx={32} cy={32} r={isPressed ? 3 : 4} fill="#fca5a5" opacity={isPressed ? 0.55 : 0.35} />
            </g>
            <text x={34} y={0} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label}{isPressed ? ' · ON' : ''}
            </text>
          </g>
        )}

        {part.type === 'buzzer' && (
          <g>
            {/* Leads */}
            <line x1={24} y1={54} x2={24} y2={70} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <line x1={48} y1={54} x2={48} y2={70} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            {/* Sound Waves when sounding */}
            {buzzerFreq > 0 && (
              <g pointerEvents="none" fill="none" stroke="#7c3aed" strokeWidth={1.8} strokeLinecap="round">
                <path d="M 65 20 A 18 18 0 0 1 65 44" opacity={0.85} />
                <path d="M 71 14 A 26 26 0 0 1 71 50" opacity={0.5} />
                <path d="M 7 20 A 18 18 0 0 0 7 44" opacity={0.85} />
              </g>
            )}
            {/* Cylindrical Body */}
            <circle cx={36} cy={32} r={26} fill={buzzerFreq > 0 ? '#312e81' : '#1e293b'} stroke={buzzerFreq > 0 ? '#7c3aed' : '#0f172a'} strokeWidth={buzzerFreq > 0 ? 2 : 1.5} />
            <circle cx={36} cy={32} r={20} fill="#334155" />
            {/* Sound Aperture */}
            <circle cx={36} cy={32} r={6} fill="#0f172a" />
            {/* Plus Marking */}
            <text x={20} y={24} textAnchor="middle" fill="#e2e8f0" fontSize={10} fontWeight={700} fontFamily="JetBrains Mono, monospace">
              +
            </text>
            <text x={15} y={66} textAnchor="middle" fill="#475569" fontSize={9} fontWeight={600} fontFamily="JetBrains Mono, monospace">+</text>
            <text x={57} y={66} textAnchor="middle" fill="#475569" fontSize={9} fontWeight={600} fontFamily="JetBrains Mono, monospace">-</text>
            <text x={36} y={-2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label}{buzzerFreq > 0 ? ` · ${buzzerFreq}Hz` : ''}
            </text>
          </g>
        )}

        {part.type === 'rgb-led' && (
          <g>
            {/* 4 Leads */}
            <line x1={14} y1={44} x2={14} y2={78} stroke="#94a3b8" strokeWidth={2.6} strokeLinecap="round" />
            <line x1={30} y1={44} x2={30} y2={78} stroke="#64748b" strokeWidth={2.6} strokeLinecap="round" />
            <line x1={46} y1={44} x2={46} y2={78} stroke="#94a3b8" strokeWidth={2.6} strokeLinecap="round" />
            <line x1={62} y1={44} x2={62} y2={78} stroke="#94a3b8" strokeWidth={2.6} strokeLinecap="round" />
            {/* Base */}
            <rect x={10} y={38} width={56} height={10} rx={3} fill="#e2e8f0" stroke="#64748b" strokeWidth={1} />
            {/* Translucent white dome with live RGB color mixing */}
            {rgbLevel && (rgbLevel.r > 0.02 || rgbLevel.g > 0.02 || rgbLevel.b > 0.02) && (
              <circle
                cx={38}
                cy={24}
                r={30}
                fill={`rgb(${Math.round(rgbLevel.r * 255)}, ${Math.round(rgbLevel.g * 255)}, ${Math.round(rgbLevel.b * 255)})`}
                opacity={0.35}
                pointerEvents="none"
              />
            )}
            <path
              d="M 16 38 L 16 24 A 22 22 0 0 1 60 24 L 60 38 Z"
              fill={
                rgbLevel && (rgbLevel.r > 0.02 || rgbLevel.g > 0.02 || rgbLevel.b > 0.02)
                  ? `rgb(${Math.round(rgbLevel.r * 255)}, ${Math.round(rgbLevel.g * 255)}, ${Math.round(rgbLevel.b * 255)})`
                  : '#f1f5f9'
              }
              stroke="#94a3b8"
              strokeWidth={1.2}
            />
            <circle cx={29} cy={27} r={4.5} fill="#ef4444" opacity={rgbLevel ? 0.35 + rgbLevel.r * 0.65 : 0.75} />
            <circle cx={38} cy={22} r={4.5} fill="#22c55e" opacity={rgbLevel ? 0.35 + rgbLevel.g * 0.65 : 0.75} />
            <circle cx={47} cy={27} r={4.5} fill="#3b82f6" opacity={rgbLevel ? 0.35 + rgbLevel.b * 0.65 : 0.75} />
            <text x={14} y={66} textAnchor="middle" fill="#dc2626" fontSize={7.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">R</text>
            <text x={30} y={66} textAnchor="middle" fill="#0f172a" fontSize={7} fontWeight={700} fontFamily="JetBrains Mono, monospace">-</text>
            <text x={46} y={66} textAnchor="middle" fill="#16a34a" fontSize={7.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">G</text>
            <text x={62} y={66} textAnchor="middle" fill="#2563eb" fontSize={7.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">B</text>
            <text x={38} y={-4} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label}
            </text>
          </g>
        )}

        {part.type === 'capacitor' && (
          <g>
            <line x1={20} y1={52} x2={20} y2={74} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={40} y1={52} x2={40} y2={74} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            {/* Electrolytic cylinder */}
            <rect x={12} y={10} width={36} height={44} rx={5} fill="#1e3a8a" stroke="#172554" strokeWidth={1.2} />
            {/* Negative stripe */}
            <rect x={36} y={10.5} width={11.5} height={43} rx={3} fill="#93c5fd" />
            <text x={42} y={25} textAnchor="middle" fill="#1e3a8a" fontSize={10} fontWeight={700} fontFamily="JetBrains Mono, monospace">-</text>
            <text x={42} y={40} textAnchor="middle" fill="#1e3a8a" fontSize={10} fontWeight={700} fontFamily="JetBrains Mono, monospace">-</text>
            <text x={24} y={36} textAnchor="middle" fill="#dbeafe" fontSize={8} fontFamily="JetBrains Mono, monospace">
              {part.props?.capacitanceUf ?? 100}µF
            </text>
            <text x={12} y={68} textAnchor="middle" fill="#475569" fontSize={9} fontWeight={600} fontFamily="JetBrains Mono, monospace">+</text>
            <text x={48} y={68} textAnchor="middle" fill="#475569" fontSize={9} fontWeight={600} fontFamily="JetBrains Mono, monospace">-</text>
            <text x={30} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label}
            </text>
          </g>
        )}

        {part.type === 'slide-switch' && (
          <g>
            <line x1={21} y1={34} x2={21} y2={50} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <line x1={41} y1={34} x2={41} y2={50} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <line x1={61} y1={34} x2={61} y2={50} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            <rect x={8} y={14} width={66} height={24} rx={4} fill="#cbd5e1" stroke="#475569" strokeWidth={1.2} />
            <rect x={16} y={20} width={50} height={12} rx={2} fill="#1e293b" />
            {/* Slider knob (clickable toggle) */}
            <g
              className="cursor-pointer"
              onClick={(e) => {
                if (onToggleSwitch) {
                  e.stopPropagation();
                  onToggleSwitch(part.id);
                }
              }}
            >
              <rect
                x={isSwitchClosed ? 44 : 22}
                y={8}
                width={16}
                height={20}
                rx={2}
                fill={isSwitchClosed ? '#0369a1' : '#475569'}
                stroke="#0f172a"
                strokeWidth={1}
              />
              <line x1={isSwitchClosed ? 49 : 27} y1={11} x2={isSwitchClosed ? 49 : 27} y2={25} stroke="#e2e8f0" strokeWidth={1.2} />
              <line x1={isSwitchClosed ? 55 : 33} y1={11} x2={isSwitchClosed ? 55 : 33} y2={25} stroke="#e2e8f0" strokeWidth={1.2} />
            </g>
            <text x={41} y={2} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label}{isSwitchClosed ? ' · POS 2' : ' · POS 1'}
            </text>
          </g>
        )}

        {part.type === 'potentiometer' && (
          <g>
            <line x1={17} y1={56} x2={17} y2={74} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={37} y1={56} x2={37} y2={74} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={57} y1={56} x2={57} y2={74} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            {/* Blue trimpot body */}
            <rect x={9} y={8} width={56} height={50} rx={7} fill="#0284c7" stroke="#0369a1" strokeWidth={1.4} />
            {/* Directly draggable rotary dial (drag up/down to adjust 0-100%) */}
            <g
              className="cursor-ns-resize"
              onPointerDown={(e) => {
                if (e.button !== 0 || !onDirectPropChange) return;
                e.stopPropagation();
                const startY = e.clientY;
                const startPct = part.props?.potPercent ?? 50;
                const handleMove = (ev: PointerEvent) => {
                  const delta = Math.round((startY - ev.clientY) * 0.8);
                  const nextPct = Math.max(0, Math.min(100, startPct + delta));
                  onDirectPropChange(part.id, { potPercent: nextPct });
                };
                const handleUp = () => {
                  window.removeEventListener('pointermove', handleMove);
                  window.removeEventListener('pointerup', handleUp);
                };
                window.addEventListener('pointermove', handleMove);
                window.addEventListener('pointerup', handleUp);
              }}
            >
              <title>Drag knob up/down to adjust {part.label}</title>
              <circle cx={37} cy={32} r={19} fill="#f1f5f9" stroke="#64748b" strokeWidth={1.2} />
              <circle cx={37} cy={32} r={13} fill="#cbd5e1" />
              {/* Pointer line based on potPercent */}
              <g transform={`rotate(${((part.props?.potPercent ?? 50) / 100) * 260 - 130}, 37, 32)`}>
                <line x1={37} y1={32} x2={37} y2={16} stroke="#0f172a" strokeWidth={2.6} strokeLinecap="round" />
              </g>
            </g>
            <text x={37} y={-12} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label} · {part.props?.potPercent ?? 50}%
            </text>
          </g>
        )}

        {part.type === 'hcsr04' && (
          <g>
            {/* Pins */}
            <line x1={26} y1={52} x2={26} y2={68} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={50} y1={52} x2={50} y2={68} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={74} y1={52} x2={74} y2={68} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={98} y1={52} x2={98} y2={68} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            {/* Blue PCB */}
            <rect x={4} y={6} width={116} height={50} rx={5} fill="#0369a1" stroke="#0c4a6e" strokeWidth={1.4} />
            {/* Left & Right Ultrasonic Transducers */}
            <circle cx={32} cy={30} r={19} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.4} />
            <circle cx={32} cy={30} r={14} fill="#334155" stroke="#94a3b8" strokeWidth={1} />
            <circle cx={32} cy={30} r={6} fill="#94a3b8" />
            <circle cx={92} cy={30} r={19} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.4} />
            <circle cx={92} cy={30} r={14} fill="#334155" stroke="#94a3b8" strokeWidth={1} />
            <circle cx={92} cy={30} r={6} fill="#94a3b8" />
            {/* Center Crystal */}
            <rect x={55} y={32} width={14} height={6} rx={3} fill="#cbd5e1" />
            {/* Pin Labels */}
            <text x={26} y={53} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontFamily="JetBrains Mono, monospace">VCC</text>
            <text x={50} y={53} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontFamily="JetBrains Mono, monospace">TRG</text>
            <text x={74} y={53} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontFamily="JetBrains Mono, monospace">ECH</text>
            <text x={98} y={53} textAnchor="middle" fill="#e0f2fe" fontSize={6.5} fontFamily="JetBrains Mono, monospace">GND</text>
            <text x={62} y={-30} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label} · {part.props?.distanceCm ?? 100} cm
            </text>
            {/* Interactive draggable obstacle range bar above sensor */}
            {(() => {
              const d = Math.max(2, Math.min(400, part.props?.distanceCm ?? 100));
              const frac = Math.min(1, d / 200);
              const color = d < 25 ? '#dc2626' : d < 60 ? '#d97706' : '#0284c7';
              const trackX1 = 12;
              const trackWidth = 100;
              const trackY = -15;
              const handleTrackDrag = (e: ReactPointerEvent<SVGGElement>) => {
                if (e.button !== 0 || !onDirectPropChange) return;
                e.stopPropagation();
                const svgEl = e.currentTarget.ownerSVGElement;
                const rect = e.currentTarget.getBoundingClientRect();
                const scaleX = svgEl ? rect.width / trackWidth : 1;
                const updateFromClientX = (clientX: number) => {
                  const localX = (clientX - rect.left) / (scaleX || 1);
                  const nextFrac = Math.max(0, Math.min(1, localX / trackWidth));
                  const nextCm = Math.max(2, Math.round(2 + nextFrac * 198));
                  onDirectPropChange(part.id, { distanceCm: nextCm });
                };
                updateFromClientX(e.clientX);
                const handleMove = (ev: PointerEvent) => updateFromClientX(ev.clientX);
                const handleUp = () => {
                  window.removeEventListener('pointermove', handleMove);
                  window.removeEventListener('pointerup', handleUp);
                };
                window.addEventListener('pointermove', handleMove);
                window.addEventListener('pointerup', handleUp);
              };
              return (
                <g className="cursor-ew-resize" onPointerDown={handleTrackDrag}>
                  <title>Drag obstacle puck left/right (2–200 cm)</title>
                  <rect x={trackX1 - 4} y={trackY - 10} width={trackWidth + 8} height={20} fill="transparent" />
                  <line x1={trackX1} y1={trackY} x2={trackX1 + trackWidth} y2={trackY} stroke="#cbd5e1" strokeWidth={4} strokeLinecap="round" />
                  <rect x={trackX1} y={trackY - 3} width={Math.max(4, frac * trackWidth)} height={6} rx={3} fill={color} opacity={0.28} />
                  <circle cx={trackX1 + frac * trackWidth} cy={trackY} r={6} fill={color} stroke="#ffffff" strokeWidth={1.6} />
                </g>
              );
            })()}
          </g>
        )}

        {part.type === 'ldr' && (
          <g>
            <line x1={22} y1={48} x2={22} y2={70} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={46} y1={48} x2={46} y2={70} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            {/* Ceramic sensor disc */}
            <circle cx={34} cy={30} r={22} fill="#f59e0b" stroke="#b45309" strokeWidth={1.4} />
            <circle cx={34} cy={30} r={17} fill="#fef3c7" stroke="#d97706" strokeWidth={1} />
            {/* Zigzag CdS trace */}
            <path
              d="M 22 26 H 46 V 30 H 22 V 34 H 46"
              fill="none"
              stroke="#b45309"
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <text x={34} y={0} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label}
            </text>
          </g>
        )}

        {part.type === 'servo' && (
          <g>
            {/* 3 wires/leads */}
            <line x1={32} y1={56} x2={32} y2={74} stroke="#475569" strokeWidth={3} strokeLinecap="round" />
            <line x1={56} y1={56} x2={56} y2={74} stroke="#dc2626" strokeWidth={3} strokeLinecap="round" />
            <line x1={80} y1={56} x2={80} y2={74} stroke="#ea580c" strokeWidth={3} strokeLinecap="round" />
            {/* Translucent blue SG90 body */}
            <rect x={14} y={18} width={84} height={40} rx={5} fill="#0284c7" stroke="#0369a1" strokeWidth={1.4} />
            <rect x={4} y={24} width={104} height={8} rx={2} fill="#0369a1" />
            {/* Gearbox */}
            <circle cx={72} cy={30} r={18} fill="#0ea5e9" stroke="#0369a1" strokeWidth={1.2} />
            {/* Servo Horn rotating by simulated or manual servoAngle */}
            <g transform={`rotate(${(servoAngleOverride ?? part.props?.servoAngle ?? 90) - 90}, 72, 30)`}>
              <rect x={67} y={4} width={10} height={32} rx={5} fill="#f8fafc" stroke="#64748b" strokeWidth={1.1} />
              <circle cx={72} cy={30} r={4} fill="#334155" />
            </g>
            <text x={56} y={-14} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label} · {servoAngleOverride ?? part.props?.servoAngle ?? 90}°
            </text>
          </g>
        )}

        {part.type === 'lcd16x2' && (
          <g>
            {/* Outer green PCB */}
            <rect x={14} y={4} width={178} height={84} rx={6} fill="#15803d" stroke="#14532d" strokeWidth={1.5} />
            {/* Mounting holes */}
            <circle cx={22} cy={12} r={3} fill="#f8fafc" />
            <circle cx={184} cy={12} r={3} fill="#f8fafc" />
            <circle cx={22} cy={80} r={3} fill="#f8fafc" />
            <circle cx={184} cy={80} r={3} fill="#f8fafc" />
            {/* Black bezel */}
            <rect x={36} y={14} width={144} height={64} rx={4} fill="#0f172a" />
            {/* Backlit 16x2 LCD screen */}
            <rect
              x={44}
              y={22}
              width={128}
              height={48}
              rx={2}
              fill={lcdLines ? '#a3e635' : '#84cc16'}
              stroke="#4d7c0f"
              strokeWidth={1}
            />
            <text
              x={49}
              y={42}
              fill="#1a2e05"
              fontSize={9.6}
              fontWeight={600}
              fontFamily="JetBrains Mono, monospace"
              style={{ whiteSpace: 'pre' }}
            >
              {lcdLines ? lcdLines[0].slice(0, 16) : 'ElectroLab 360'}
            </text>
            <text
              x={49}
              y={60}
              fill="#1a2e05"
              fontSize={9.6}
              fontFamily="JetBrains Mono, monospace"
              style={{ whiteSpace: 'pre' }}
            >
              {lcdLines ? lcdLines[1].slice(0, 16) : 'I2C 16x2 Ready'}
            </text>
            {/* I2C Header labels */}
            <text x={24} y={29} fill="#dcfce7" fontSize={6.5} fontFamily="JetBrains Mono, monospace">GND</text>
            <text x={24} y={43} fill="#dcfce7" fontSize={6.5} fontFamily="JetBrains Mono, monospace">5V</text>
            <text x={24} y={57} fill="#dcfce7" fontSize={6.5} fontFamily="JetBrains Mono, monospace">SDA</text>
            <text x={24} y={71} fill="#dcfce7" fontSize={6.5} fontFamily="JetBrains Mono, monospace">SCL</text>
            <text x={104} y={-3} textAnchor="middle" fill="#334155" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">
              {part.label} · 16×2 LCD
            </text>
          </g>
        )}

        <ExtraPartGraphics
          part={part}
          motorActive={motorActive}
          relayActive={relayActive}
          multimeterVolts={multimeterVolts}
          scopeReading={scopeReading}
          onToggleSupply={onToggleSupply}
          sevenSegMask={sevenSegMask}
          shiftBits={shiftBits}
          stepperAngle={stepperAngle}
          driverState={driverState}
          rtcText={rtcText}
          sdBytes={sdBytes}
          oledLines={oledLines}
          onKeypadPress={onKeypadPress}
        />
      </g>

      {/* Interactive Pin Terminals */}
      {def.pins.map((pin) => {
        const isBreadboard = part.type === 'breadboard';
        const isActiveSource =
          activeWirePin?.partId === part.id && activeWirePin?.pinId === pin.id;
        const isHovered =
          hoveredPin?.partId === part.id && hoveredPin?.pinId === pin.id;
        const showRing = isActiveSource || isHovered;
        const ringColor = isActiveSource ? '#0284c7' : '#0f172a';
        const pinFill = isBreadboard
          ? isActiveSource
            ? '#0284c7'
            : '#334155'
          : isActiveSource
            ? '#0284c7'
            : pin.kind === 'ground'
              ? '#0f172a'
              : pin.kind === 'power'
                ? '#dc2626'
                : '#facc15';

        return (
          <g
            key={pin.id}
            transform={`translate(${pin.x}, ${pin.y})`}
            className="cursor-crosshair"
            onClick={(e) => {
              e.stopPropagation();
              onPinClick(part.id, pin.id);
            }}
            onPointerEnter={() => onPinHover({ partId: part.id, pinId: pin.id })}
            onPointerLeave={() => onPinHover(null)}
          >
            {/* Transparent click hitbox */}
            <circle cx={0} cy={0} r={isBreadboard ? 7 : 9} fill="transparent" />
            {showRing && (
              <circle
                cx={0}
                cy={0}
                r={isBreadboard ? 6 : 7.5}
                fill="none"
                stroke={ringColor}
                strokeWidth={2}
              />
            )}
            {isBreadboard ? (
              <rect
                x={-3.5}
                y={-3.5}
                width={7}
                height={7}
                rx={1.5}
                fill={pinFill}
                stroke={isHovered ? '#0284c7' : '#cbd5e1'}
                strokeWidth={0.9}
              />
            ) : (
              <circle
                cx={0}
                cy={0}
                r={4.2}
                fill={pinFill}
                stroke="#ffffff"
                strokeWidth={1.3}
              />
            )}
            {isHovered && (
              <g pointerEvents="none">
                <rect
                  x={-24}
                  y={pin.side === 'bottom' ? 10 : -26}
                  width={48}
                  height={16}
                  rx={4}
                  fill="#0f172a"
                />
                <text
                  x={0}
                  y={pin.side === 'bottom' ? 21 : -15}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={9}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pin.label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
