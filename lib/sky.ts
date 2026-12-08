// A sky is a short list of flat colors. The shader never blends them inside a frame: every cell
// is exactly one of these, and ordered dithering makes the steps between them. The page runs
// through one day, so the sky is mixed between a few named skies by the time of day.

export type Sky = {
  /** Horizon first, zenith last. Always 8. */
  stops: string[];
  /** Bends height before it picks a stop. Below 1 brings the zenith colors down. */
  gamma: number;
  /** Cloud colors: the shaded side, the body, the lit side. */
  clouds: [string, string, string];
  /** Where the light on the clouds comes from: 1 from above (day), -1 from below (a low sun). */
  lightFrom: number;
  /** Clouds gather around `at` (0 is the bottom of the sky, 1 the top) and thin out `spread` away. */
  cloudBand: { at: number; spread: number; cover: number };
  /** A sun disc with a glow. x and y run 0 to 1 from the bottom left. Radius 0 hides it. */
  sun: { x: number; y: number; radius: number; glow: number; color: string };
  /** How many stars show near the top. 0 is none. */
  stars: number;
};

// White text sits on stop 5 and above: #3470d0 is the lightest blue that keeps it at 4.5:1 (4.8:1).
export const DAY: Sky = {
  stops: ["#f6eee3", "#dcebf6", "#b5d5f6", "#8abdf2", "#5f9de9", "#3470d0", "#285fc8", "#1d4db3"],
  gamma: 0.42,
  clouds: ["#8fb4e6", "#d9e8f9", "#ffffff"],
  lightFrom: 1,
  cloudBand: { at: 0.16, spread: 0.3, cover: 0.6 },
  sun: { x: 0.2, y: 0.5, radius: 0, glow: 0, color: "#fff3df" },
  stars: 0,
};

export const GOLDEN: Sky = {
  stops: ["#fdebc8", "#fbd3a0", "#f5b78c", "#e3a094", "#b993b4", "#8387c6", "#5269b8", "#33499a"],
  gamma: 0.5,
  clouds: ["#b0779a", "#f3c3a0", "#fff0d8"],
  lightFrom: 0,
  cloudBand: { at: 0.26, spread: 0.32, cover: 0.56 },
  sun: { x: 0.2, y: 0.26, radius: 0.04, glow: 0.12, color: "#fff3df" },
  stars: 0,
};

export const DUSK: Sky = {
  stops: ["#fbe3c0", "#f9d2a4", "#f4a373", "#dd6c4b", "#a8425a", "#63305f", "#33234f", "#17152e"],
  gamma: 0.62,
  clouds: ["#2a1d3f", "#5a2f5c", "#f08a5c"],
  lightFrom: -1,
  cloudBand: { at: 0.42, spread: 0.3, cover: 0.5 },
  sun: { x: 0.2, y: 0.08, radius: 0.045, glow: 0.2, color: "#fff3df" },
  stars: 0.8,
};

export const NIGHT: Sky = {
  stops: ["#453a72", "#382f66", "#2c2659", "#221f4c", "#1a1940", "#151535", "#11112b", "#0c0c22"],
  gamma: 0.7,
  clouds: ["#15142c", "#252348", "#4a4580"],
  lightFrom: 1,
  cloudBand: { at: 0.3, spread: 0.3, cover: 0.44 },
  sun: { x: 0.2, y: -0.25, radius: 0.045, glow: 0, color: "#fff3df" },
  stars: 1.2,
};

/** Minutes after midnight, and the sky at that time. Between two entries the sky is mixed. */
const DAY_KEYS: Array<[number, Sky]> = [
  [8 * 60, DAY],
  [16 * 60 + 30, DAY],
  [19 * 60 + 30, GOLDEN],
  [21 * 60 + 20, DUSK],
  [22 * 60 + 30, NIGHT],
];

export function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** A sky as the numbers the shader takes. */
export type SkyNumbers = {
  stops: number[];
  clouds: number[];
  gamma: number;
  lightFrom: number;
  band: [number, number, number];
  sun: [number, number, number, number];
  sunColor: number[];
  stars: number;
};

function toNumbers(sky: Sky): SkyNumbers {
  return {
    stops: sky.stops.flatMap(hexToRgb),
    clouds: sky.clouds.flatMap(hexToRgb),
    gamma: sky.gamma,
    lightFrom: sky.lightFrom,
    band: [sky.cloudBand.at, sky.cloudBand.spread, sky.cloudBand.cover],
    sun: [sky.sun.x, sky.sun.y, sky.sun.radius, sky.sun.glow],
    sunColor: hexToRgb(sky.sun.color),
    stars: sky.stars,
  };
}

const KEY_NUMBERS = DAY_KEYS.map(([minutes, sky]) => [minutes, toNumbers(sky)] as const);

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const mixAll = <T extends number[]>(from: T, to: T, amount: number) => from.map((value, index) => mix(value, to[index], amount)) as T;

/** The sky at a time of day. Before the first key or after the last, it is that key's sky. */
export function skyAt(minutes: number): SkyNumbers {
  const last = KEY_NUMBERS.length - 1;
  if (minutes <= KEY_NUMBERS[0][0]) return KEY_NUMBERS[0][1];
  if (minutes >= KEY_NUMBERS[last][0]) return KEY_NUMBERS[last][1];
  const next = KEY_NUMBERS.findIndex(([at]) => at > minutes);
  const [fromAt, from] = KEY_NUMBERS[next - 1];
  const [toAt, to] = KEY_NUMBERS[next];
  const amount = (minutes - fromAt) / (toAt - fromAt);
  return {
    stops: mixAll(from.stops, to.stops, amount),
    clouds: mixAll(from.clouds, to.clouds, amount),
    gamma: mix(from.gamma, to.gamma, amount),
    lightFrom: mix(from.lightFrom, to.lightFrom, amount),
    band: mixAll(from.band, to.band, amount),
    sun: mixAll(from.sun, to.sun, amount),
    sunColor: mixAll(from.sunColor, to.sunColor, amount),
    stars: mix(from.stars, to.stars, amount),
  };
}

/** The morning sky as a plain gradient: what shows before the shader's first frame, or without WebGL. */
export function skyGradient(sky: Sky): string {
  const last = sky.stops.length - 1;
  const steps = sky.stops.map((color, index) => {
    // The shader bends height by gamma before it picks a stop; undo that here.
    const height = Math.pow(index / last, 1 / sky.gamma) * 100;
    return `${color} ${height.toFixed(1)}%`;
  });
  return `linear-gradient(to top, ${steps.join(", ")})`;
}
