"use client";

import { useEffect, useRef } from "react";
import { watchDay } from "@/lib/day";
import { DAY, skyAt, skyGradient, type SkyNumbers } from "@/lib/sky";

// One cell of the sky, in CSS pixels. Big enough to read as a pixel, small enough to read as a sky.
const CELL = 4;
// How many cells one unit of cloud noise spans. Fixed in cells, so clouds are the same size on a phone.
const CELLS_PER_UNIT = 96;
// The clouds move about two cells a second, so more frames than this would redraw the same picture.
const FRAMES_PER_SECOND = 12;
// The sky starts from the same moment on every load, so the first screen always looks the same.
const START_SECONDS = 37;

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;

uniform vec2 uCells;
uniform float uUnit;
uniform float uTime;
uniform vec3 uSky[8];
uniform float uGamma;
uniform vec3 uCloud[3];
uniform float uLightFrom;
uniform vec3 uBand;
uniform vec4 uSun;
uniform vec3 uSunColor;
uniform float uStars;

// Ordered (Bayer) thresholds, built up from the 2x2 pattern. 0 to 1.
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a) + 1.0 / 128.0; }

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 uv = (cell + 0.5) / uCells;
  vec2 p = cell / uUnit;
  float threshold = bayer8(cell);

  // The sky: height picks a place on the ramp, and the threshold picks one of the two stops around it.
  float height = pow(clamp(uv.y, 0.0, 1.0), uGamma);
  // A little slow noise, so the bands between stops wander instead of lying dead level.
  height += (fbm(p * 0.3 + 40.0) - 0.5) * 0.09;

  float sunDistance = length((uv - uSun.xy) * vec2(uCells.x / uCells.y, 1.0));
  // Near the sun the sky takes the horizon's colors.
  height -= uSun.w * exp(-sunDistance * sunDistance / 0.05);

  float place = clamp(height, 0.0, 1.0) * 7.0;
  int below = min(int(place), 6);
  vec3 sky = (place - float(below)) > threshold ? uSky[below + 1] : uSky[below];

  if (uStars > 0.0 && hash(cell + 7.0) > 1.0 - 0.0035 * uStars * smoothstep(0.35, 0.95, uv.y)) {
    sky = uSunColor;
  }
  if (sunDistance < uSun.z) {
    sky = uSunColor;
  }

  // Clouds: stretched noise, thickest in one band of the sky.
  vec2 q = vec2(p.x * 0.5 + uTime * 0.011, p.y * 1.35 + uTime * 0.002);
  float density = fbm(q);
  float inBand = 1.0 - smoothstep(0.0, 1.0, abs(uv.y - uBand.x) / uBand.y);
  float cloud = smoothstep(0.5, 0.56, density + (inBand - 1.0) * 0.4 + (uBand.z - 0.5));

  // Light: compare with the density a step toward the light. Thinner that way means this side is lit.
  float toward = fbm(q + vec2(-0.05, 0.085 * uLightFrom));
  float lit = clamp(0.5 + (density - toward) * 5.5, 0.0, 1.0);

  // A second threshold pattern, shifted, so cloud edges don't line up with the sky's bands.
  float edge = bayer8(cell + vec2(3.0, 5.0));
  if (cloud > edge) {
    sky = lit < 0.5
      ? (lit * 2.0 > threshold ? uCloud[1] : uCloud[0])
      : ((lit - 0.5) * 2.0 > threshold ? uCloud[2] : uCloud[1]);
  }

  color = vec4(sky, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`sky shader: ${gl.getShaderInfoLog(shader)}`);
  }
  return shader;
}

const toHex = (channel: number) => Math.round(channel * 255).toString(16).padStart(2, "0");

/** Starts drawing the day's sky into `canvas`. Returns how to stop, or null when WebGL 2 isn't there. */
function startSky(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`sky shader: ${gl.getProgramInfoLog(program)}`);
  }
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    cells: uniform("uCells"),
    time: uniform("uTime"),
    sky: uniform("uSky"),
    gamma: uniform("uGamma"),
    cloud: uniform("uCloud"),
    lightFrom: uniform("uLightFrom"),
    band: uniform("uBand"),
    sun: uniform("uSun"),
    sunColor: uniform("uSunColor"),
    stars: uniform("uStars"),
  };
  gl.uniform1f(uniform("uUnit"), CELLS_PER_UNIT);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const started = performance.now();
  let lastDrawn = -Infinity;
  let frame = 0;
  let sky: SkyNumbers = skyAt(8 * 60);
  let zenith = "";

  const draw = () => {
    const seconds = still.matches ? 0 : (performance.now() - started) / 1000;
    gl.uniform1f(at.time, START_SECONDS + seconds);
    gl.uniform3fv(at.sky, sky.stops);
    gl.uniform1f(at.gamma, sky.gamma);
    gl.uniform3fv(at.cloud, sky.clouds);
    gl.uniform1f(at.lightFrom, sky.lightFrom);
    gl.uniform3f(at.band, ...sky.band);
    gl.uniform4f(at.sun, ...sky.sun);
    gl.uniform3fv(at.sunColor, sky.sunColor);
    gl.uniform1f(at.stars, sky.stars);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.drawn = "true";
    lastDrawn = performance.now();

    // The page behind the canvas shows when a phone's page is pulled past its ends: keep it the zenith's color.
    const top = `#${toHex(sky.stops[21])}${toHex(sky.stops[22])}${toHex(sky.stops[23])}`;
    if (top !== zenith) {
      zenith = top;
      document.documentElement.style.backgroundColor = top;
    }
  };

  const fit = () => {
    const box = canvas.parentElement!.getBoundingClientRect();
    // A cell is a whole number of device pixels, or its edges go soft at 125% and 150% scaling.
    const ratio = window.devicePixelRatio || 1;
    const cell = Math.max(1, Math.round(CELL * ratio)) / ratio;
    const across = Math.max(1, Math.ceil(box.width / cell));
    const down = Math.max(1, Math.ceil(box.height / cell));
    if (canvas.width !== across || canvas.height !== down) {
      canvas.width = across;
      canvas.height = down;
    }
    canvas.style.width = `${across * cell}px`;
    canvas.style.height = `${down * cell}px`;
    gl.viewport(0, 0, across, down);
    gl.uniform2f(at.cells, across, down);
    draw();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (document.hidden || still.matches || now - lastDrawn < 1000 / FRAMES_PER_SECOND) return;
    draw();
  };

  const stopWatching = watchDay(({ minutes }) => {
    sky = skyAt(minutes);
    // Scrolling changes the colors, so draw now instead of waiting for the next cloud frame.
    draw();
  });
  const resizes = new ResizeObserver(fit);
  resizes.observe(canvas.parentElement!);
  fit();
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    resizes.disconnect();
    stopWatching();
  };
}

/** The sky behind the whole page. It stays put while the page scrolls, and the time of day changes its colors. */
export function DaySky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      return startSky(canvas) ?? undefined;
    } catch (error) {
      // The gradient behind the canvas is the sky when the shader can't run.
      console.error(error);
    }
  }, []);

  return (
    <div className="sky" style={{ background: skyGradient(DAY) }} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
