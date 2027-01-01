import type { ComponentLessonCard } from '../types/learning';

export interface ComponentDefinition {
  /** Plain-language definition for Standard mode (what the component is). */
  what: string;
  /** Simple kid-friendly definition for Junior mode. */
  juniorWhat: string;
}

/**
 * Plain-language definitions ("What it is") for every electronic component
 * in ElectroLab 360 so learners understand what a part is before seeing how
 * it is used in a specific experiment.
 */
export const COMPONENT_DEFINITIONS: Record<ComponentLessonCard['partType'], ComponentDefinition> = {
  'arduino-uno': {
    what: 'A small programmable microcontroller board (the "brain" of the circuit) built around the ATmega328P chip. You upload code to it so it can read inputs and control lights, sounds, and motors.',
    juniorWhat: 'A mini computer board that acts like the brain of your project. It follows your blocks to turn lights on, play sounds, and read sensors.',
  },
  'esp32-devkit': {
    what: 'A fast 3.3V microcontroller development board with built-in Wi-Fi and Bluetooth, used for smart and wireless electronics projects.',
    juniorWhat: 'A super smart mini computer board that can talk over Wi-Fi and Bluetooth to connect your project wirelessly.',
  },
  breadboard: {
    what: 'A reusable plastic board with hidden metal strips inside its holes that lets you plug in parts and build circuits without soldering.',
    juniorWhat: 'A plug-in board with tiny holes that connect parts together safely—no glue or soldering needed!',
  },
  led: {
    what: 'A Light-Emitting Diode — a tiny electronic light bulb that glows when electric current flows through it in one direction, from the longer leg (+) to the shorter leg (−).',
    juniorWhat: 'A tiny glowing light that only works one way: electricity goes in the long leg (+) and out the short leg (−).',
  },
  'rgb-led': {
    what: 'A special LED that combines three tiny lights — Red, Green, and Blue — inside one clear dome so you can mix almost any color.',
    juniorWhat: 'Three tiny lights (Red, Green, and Blue) packed into one bulb so you can mix them to make rainbow colors!',
  },
  resistor: {
    what: 'A passive component that slows down (resists) the flow of electric current, measured in ohms (Ω). Its colored stripes tell you how strongly it limits current.',
    juniorWhat: 'A tiny helper part that slows down electricity so delicate parts like LEDs do not get too much power and break.',
  },
  capacitor: {
    what: 'A component that stores a small amount of electric charge temporarily and releases it smoothly, helping keep voltage steady in a circuit.',
    juniorWhat: 'A tiny electricity sponge that holds a little energy and lets it out smoothly when the circuit needs it.',
  },
  button: {
    what: 'A momentary tactile switch that closes the circuit only while you press it down, and springs open again as soon as you let go.',
    juniorWhat: 'A push switch that connects the wires only while your finger holds it down, then pops back open.',
  },
  'slide-switch': {
    what: 'A mechanical toggle switch with a sliding knob that stays in whichever position you move it to, routing current to one side or the other.',
    juniorWhat: 'A little sliding knob that clicks left or right and stays there until you slide it again.',
  },
  potentiometer: {
    what: 'A variable resistor with a turning knob (like a volume dial). Rotating it smoothly changes the output voltage the Arduino reads.',
    juniorWhat: 'A turning dial like a volume knob that lets you smoothly turn a value up or down.',
  },
  'battery-9v': {
    what: 'A portable 9-volt DC power source that supplies electricity to circuits when they are not plugged into USB power.',
    juniorWhat: 'A portable power pack that gives your circuit electricity without needing a USB cable.',
  },
  buzzer: {
    what: 'A small electronic speaker (piezo buzzer) that turns electrical signals into beeps, alarms, or musical tones.',
    juniorWhat: 'A tiny electronic beeper that makes sounds, alarms, and simple music tunes.',
  },
  'dc-motor': {
    what: 'A rotary actuator that converts direct-current (DC) electricity into continuous spinning motion for fans, wheels, and small machines.',
    juniorWhat: 'A spinning motor that uses electricity to turn shafts, wheels, or fan blades.',
  },
  relay: {
    what: 'An electrically controlled switch that uses a tiny low-voltage signal from the Arduino to safely turn a much higher-power circuit on or off.',
    juniorWhat: 'A clever switch flipped by a tiny electric signal so the Arduino can safely control bigger devices.',
  },
  hcsr04: {
    what: 'An ultrasonic distance sensor that sends out high-pitched sound waves (too high for humans to hear) and times the echo to measure how far away an object is.',
    juniorWhat: 'A sensor that uses invisible sound echoes—just like a bat—to measure how close something is.',
  },
  'ir-sensor': {
    what: 'An infrared proximity sensor that shines invisible IR light and detects when it bounces back off a nearby object or surface.',
    juniorWhat: 'An invisible-light sensor that spots objects right in front of it when light bounces back.',
  },
  dht22: {
    what: 'A digital environmental sensor that measures both air temperature (in °C/°F) and relative humidity (moisture in the air).',
    juniorWhat: 'A mini weather sensor that tells your project how warm the room is and how damp the air feels.',
  },
  pir: {
    what: 'A Passive Infrared (PIR) motion sensor that detects changes in body heat moving across its white dome lens.',
    juniorWhat: 'A motion detector with a white dome that notices when a person or pet walks past.',
  },
  mq2: {
    what: 'A gas and smoke sensor whose internal resistance changes when it detects combustible gases or smoke in the air.',
    juniorWhat: 'An electronic nose that can sniff out smoke or certain gases in the air.',
  },
  'soil-moisture': {
    what: 'A probe sensor that measures how wet or dry soil is by checking how easily electricity flows between its two metal legs.',
    juniorWhat: 'A plant helper probe that dips into dirt to check if a plant is thirsty or freshly watered.',
  },
  ldr: {
    what: 'A Light-Dependent Resistor (photoresistor) — a sensor whose electrical resistance drops when bright light hits it and rises in the dark.',
    juniorWhat: 'A tiny light eye that changes its signal depending on whether the room is bright or dark.',
  },
  'flame-sensor': {
    what: 'An optical sensor tuned to detect the special infrared glow produced by an open flame or fire.',
    juniorWhat: 'A safety sensor that watches for the special glow of a flame.',
  },
  mpu6050: {
    what: 'A 6-axis motion chip combining an accelerometer (tilt and shaking) and a gyroscope (rotation speed).',
    juniorWhat: 'A tiny balance sensor that feels which way your project tilts, shakes, or turns.',
  },
  servo: {
    what: 'A precision motor with a built-in feedback gear that rotates its arm to an exact angle (usually 0° to 180°) and holds it there.',
    juniorWhat: 'A smart motor arm that swings to the exact angle you tell it—great for gates and robot arms!',
  },
  lcd16x2: {
    what: 'A Liquid Crystal Display screen that shows 2 rows of 16 letters, numbers, or symbols so your project can display readable messages.',
    juniorWhat: 'A small text screen with 2 lines that prints words and numbers from your project.',
  },
  oled: {
    what: 'An Organic LED mini display made of tiny self-lit pixels, capable of showing crisp text, icons, and simple graphics over I2C wires.',
    juniorWhat: 'A sharp little glowing screen that can show clear words, numbers, and tiny drawings.',
  },
  'gsm-sim800l': {
    what: 'A cellular communication module that lets a microcontroller send SMS text messages, make calls, or connect using a mobile SIM card.',
    juniorWhat: 'A mini mobile-phone chip that lets a project send text messages using a SIM card.',
  },
  'gps-neo6m': {
    what: 'A satellite receiver module that listens to GPS satellites overhead to calculate latitude, longitude, speed, and time.',
    juniorWhat: 'A satellite tracker that figures out where on Earth your project is located.',
  },
  hc05: {
    what: 'A classic Bluetooth serial module that creates a wireless link between an Arduino and a phone or computer.',
    juniorWhat: 'A wireless Bluetooth chip that lets your Arduino chat with a phone or tablet nearby.',
  },
  esp8266: {
    what: 'A compact Wi-Fi microchip that gives an Arduino or standalone project access to wireless networks and the internet.',
    juniorWhat: 'A tiny Wi-Fi chip that helps electronics connect to the internet wirelessly.',
  },
  'rfid-rc522': {
    what: 'A Radio-Frequency Identification reader that wirelessly reads the unique ID code stored inside compatible key fobs and tap cards.',
    juniorWhat: 'A tap-card reader that recognizes secret ID cards and key tags when you hold them close.',
  },
  multimeter: {
    what: 'A test instrument used to measure electrical values such as voltage (V), current (A), and resistance (Ω) while troubleshooting circuits.',
    juniorWhat: 'A measuring tool that checks how much electricity is flowing in your wires.',
  },
  'power-supply': {
    what: 'A bench power source that delivers a steady, adjustable DC voltage so you can safely test circuits.',
    juniorWhat: 'A steady power box that gives your circuit the exact voltage it needs.',
  },
  'logic-probe': {
    what: 'A diagnostic tool that tests whether a digital pin is HIGH (1), LOW (0), or pulsing on and off.',
    juniorWhat: 'A checker pen that tells you if a pin is turned ON, OFF, or blinking fast.',
  },
  'seven-seg': {
    what: 'A numeric LED display made of 7 bar-shaped LED segments arranged in a figure-8 so it can light up digits 0–9.',
    juniorWhat: 'A glowing number block made of 7 little light bars that form the numbers 0 to 9.',
  },
  keypad4x4: {
    what: 'A 16-button grid (4 rows by 4 columns) of push buttons, like a calculator or door lock pad, that scans which key you pressed.',
    juniorWhat: 'A 16-button number pad like a calculator or secret passcode lock.',
  },
  'shift-74hc595': {
    what: 'An 8-bit shift register chip that lets just 3 Arduino pins control 8 separate output pins — expanding your board when you run low on pins.',
    juniorWhat: 'A clever pin-stretcher chip that turns 3 Arduino wires into 8 extra outputs!',
  },
  l298n: {
    what: 'A dual H-bridge motor driver board that lets an Arduino control the speed and forward/reverse direction of DC motors using a separate power source.',
    juniorWhat: 'A strong motor helper board that lets the Arduino spin motors forward, backward, fast, or slow.',
  },
  'stepper-28byj': {
    what: 'A geared stepper motor paired with a ULN2003 driver board that moves in tiny, exact steps instead of spinning freely.',
    juniorWhat: 'A careful motor that moves one tiny step at a time—like the hands on a clock!',
  },
  ds3231: {
    what: 'A Real-Time Clock (RTC) module with a backup coin battery that keeps accurate time, date, and day of the week even when the Arduino is unplugged.',
    juniorWhat: 'A tiny calendar clock with its own battery so your project never forgets the time.',
  },
  microsd: {
    what: 'A memory card adapter module that lets the Arduino save and read files (such as sensor logs) on a removable microSD card.',
    juniorWhat: 'A memory-card holder that saves your project measurements like a tiny notebook.',
  },
  'jumper-wire': {
    what: 'An insulated flexible wire with metal pins on the ends, used to carry electricity and signals between parts in a circuit.',
    juniorWhat: 'A colorful bendy wire that carries electricity from one part to another.',
  },
};

export function getComponentDefinition(
  partType: ComponentLessonCard['partType']
): ComponentDefinition {
  return (
    COMPONENT_DEFINITIONS[partType] ?? {
      what: 'An electronic component used in this circuit to sense, process, connect, or produce an output.',
      juniorWhat: 'A helpful electronic part that does a special job inside your circuit.',
    }
  );
}
