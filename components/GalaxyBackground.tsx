import React, { useEffect, useMemo, useRef } from 'react';

type Quality = 'auto' | 'high' | 'balanced' | 'battery';
type Variant = 'milkyway' | 'andromeda' | 'neon' | 'ice';

type GalaxyBackgroundProps = {
  variant?: Variant;
  intensity?: number;        // overall glow/contrast
  speed?: number;            // animation speed
  warp?: number;             // star warp factor (radial stretch / sense of travel)
  stars?: number;            // star density 0..1
  nebula?: number;           // nebula intensity 0..2
  galaxies?: number;         // galaxy glow 0..2
  debris?: number;           // drifting streaks
  roll?: number;             // camera roll in radians
  center?: [number, number]; // visual center, normalized (default 0.5, 0.5)
  quality?: Quality;
  className?: string;
  paused?: boolean;
};

const palettes: Record<Variant, {
  bgTop: [number, number, number];
  bgBot: [number, number, number];
  starCool: [number, number, number];
  starWarm: [number, number, number];
  nebula1: [number, number, number];
  nebula2: [number, number, number];
  galCore: [number, number, number];
  galAccent1: [number, number, number];
  galAccent2: [number, number, number];
}> = {
  milkyway: {
    bgTop: [0.015, 0.025, 0.06],
    bgBot: [0.0, 0.0, 0.0],
    starCool: [0.65, 0.85, 1.0],
    starWarm: [1.0, 0.95, 0.85],
    nebula1: [0.25, 0.45, 0.95],
    nebula2: [0.85, 0.35, 0.95],
    galCore: [1.0, 0.95, 0.85],
    galAccent1: [0.65, 0.8, 1.0],
    galAccent2: [1.0, 0.55, 0.75],
  },
  andromeda: {
    bgTop: [0.02, 0.02, 0.05],
    bgBot: [0.0, 0.0, 0.0],
    starCool: [0.7, 0.85, 1.0],
    starWarm: [1.0, 0.85, 0.55],
    nebula1: [0.95, 0.55, 0.3],
    nebula2: [0.5, 0.7, 1.0],
    galCore: [1.0, 0.9, 0.75],
    galAccent1: [0.95, 0.55, 0.35],
    galAccent2: [0.55, 0.75, 1.0],
  },
  neon: {
    bgTop: [0.02, 0.01, 0.05],
    bgBot: [0.0, 0.0, 0.0],
    starCool: [0.7, 0.9, 1.0],
    starWarm: [1.0, 0.6, 1.0],
    nebula1: [0.7, 0.4, 1.0],
    nebula2: [0.2, 0.9, 1.0],
    galCore: [1.0, 0.9, 1.0],
    galAccent1: [0.45, 0.9, 1.0],
    galAccent2: [1.0, 0.5, 0.9],
  },
  ice: {
    bgTop: [0.01, 0.03, 0.06],
    bgBot: [0.0, 0.0, 0.0],
    starCool: [0.8, 0.95, 1.0],
    starWarm: [0.9, 0.95, 1.0],
    nebula1: [0.5, 0.9, 1.0],
    nebula2: [0.65, 0.85, 1.0],
    galCore: [0.92, 0.98, 1.0],
    galAccent1: [0.65, 0.9, 1.0],
    galAccent2: [0.8, 0.95, 1.0],
  },
};

const vertexShaderSrc = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const fragmentShaderSrc = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_speed;
uniform float u_intensity;
uniform float u_warp;
uniform float u_starDensity;
uniform float u_nebula;
uniform float u_galaxies;
uniform float u_debris;
uniform float u_roll;
uniform vec2 u_center;

uniform vec3 u_bgTop;
uniform vec3 u_bgBot;
uniform vec3 u_starCool;
uniform vec3 u_starWarm;
uniform vec3 u_nebula1;
uniform vec3 u_nebula2;
uniform vec3 u_galCore;
uniform vec3 u_gal1;
uniform vec3 u_gal2;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  float n = hash21(p);
  return vec2(fract(n * 37.2), fract(n * 91.7));
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, -1.2, 1.2, 1.6);
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = m * p * 1.18;
    a *= 0.5;
  }
  return v;
}

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

// Layered starfield with radial warp and twinkle
vec3 starLayer(vec2 p, float scale, float density, float t, float warp, vec3 cool, vec3 warm) {
  vec2 id = floor(p * scale);
  vec2 gv = fract(p * scale) - 0.5;
  float n = hash21(id);

  // Randomized star position inside the cell
  vec2 rnd = hash22(id);
  vec2 starOff = (rnd - 0.5) * 0.8;

  // Radial direction for streaking/warp
  vec2 dir = normalize(p + vec2(1e-4, 0.0));
  vec2 perp = vec2(-dir.y, dir.x);

  // Animate star apparent elongation radially to fake "travel"
  float elong = 1.0 + warp * 12.0;
  vec2 dv = vec2(dot(gv - starOff, dir) / elong, dot(gv - starOff, perp));

  // Star size scales inversely with layer scale
  float baseSize = mix(0.45, 1.2, pow(fract(n * 17.13), 6.0)) / scale;
  float d2 = (dv.x * dv.x + dv.y * dv.y) / (baseSize * baseSize + 1e-4);
  float glow = exp(-d2 * 24.0);

  // Gate actual presence by density
  float gate = step(1.0 - density, n);

  // Soft twinkle
  float tw = 0.7 + 0.3 * sin(n * 6.2831 + t * (2.5 + fract(n * 91.7) * 4.0));

  vec3 scol = mix(cool, warm, smoothstep(0.25, 1.0, fract(n * 93.2)));
  return scol * glow * tw * gate;
}

vec3 stars(vec2 p, float t, float warp, float density, vec3 cool, vec3 warm) {
  // Multi-scale layers
  vec3 col = vec3(0.0);
  col += starLayer(p + t * 0.01, 80.0, clamp(density + 0.0, 0.0, 1.0), t, warp, cool, warm) * 1.2;
  col += starLayer(p + t * 0.02, 120.0, clamp(density - 0.03, 0.0, 1.0), t, warp, cool, warm) * 1.0;
  col += starLayer(p + t * 0.035, 180.0, clamp(density - 0.08, 0.0, 1.0), t, warp, cool, warm) * 0.85;
  return col;
}

// Nebula using domain-warped fbm with color blend
vec3 nebulaField(vec2 p, float t, vec3 c1, vec3 c2, float gain) {
  vec2 q = p * 1.6;
  vec2 w = vec2(fbm(q + vec2(0.0, t * 0.07)), fbm(q + vec2(3.7, -t * 0.065)));
  q += (w - 0.5) * 0.7;

  float f = fbm(q * 2.3 - vec2(0.0, t * 0.03));
  f = pow(smoothstep(0.35, 1.0, f), 1.45);

  // Height-based color shift
  vec3 base = mix(c2, c1, clamp((p.y * 0.5 + 0.5), 0.0, 1.0));
  vec3 col = mix(base * 0.4, base, f);
  return col * gain * (0.65 + 0.35 * fbm(q * 3.0 + vec2(0.0, t * 0.02)));
}

// Simple analytic spiral galaxies
vec3 galaxy(vec2 uv, vec2 center, float arms, float spin, float t, vec3 coreCol, vec3 a1, vec3 a2, float glowScale) {
  vec2 g = uv - center;
  float aspect = u_resolution.x / u_resolution.y;
  g.x *= aspect;

  // Swirl
  g = rot(spin) * g;

  float r = length(g) + 1e-5;
  float a = atan(g.y, g.x);

  float armPattern = 0.5 + 0.5 * cos(a * arms - r * (10.0 + 3.0 * sin(t * 0.07)) - t * 0.15);
  armPattern *= exp(-r * (5.0 + 1.5 * sin(t * 0.09)));

  float core = exp(-r * r * (40.0 + 10.0 * sin(t * 0.03))) * 1.8;

  vec3 armCol = mix(a1, a2, smoothstep(0.0, 1.0, armPattern));
  vec3 col = armCol * armPattern * 0.9 + coreCol * core;

  // Soft halo
  float halo = exp(-r * (6.0 + 2.0 * sin(t * 0.05))) * 0.35;
  col += (coreCol * 0.6 + armCol * 0.4) * halo;

  return col * glowScale;
}

// Drifting space debris / streaks
float debrisField(vec2 uv, float t) {
  float s = 0.0;
  // Three scales for variety
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float scale = 52.0 + fi * 28.0;
    vec2 P = uv * scale + vec2(t * (0.4 + fi * 0.18), 0.0);
    vec2 id = floor(P);
    vec2 gv = fract(P) - 0.5;
    float n = hash21(id * (3.1 + fi * 1.7));
    float ang = fract(n * 77.7) * 6.2831;
    vec2 dir = vec2(cos(ang), sin(ang));
    vec2 off = (vec2(fract(n * 21.7), fract(n * 48.1)) - 0.5) * 0.65;
    float prog = fract(t * (0.35 + fi * 0.12) + n) - 0.5;
    vec2 q = gv - off - dir * prog * 0.85;

    float width = mix(0.015, 0.045, fract(n * 13.3));
    float d = abs(dot(q, vec2(-dir.y, dir.x)));
    float l = 1.0 - smoothstep(width, width * 0.2, width - d);
    float fall = smoothstep(0.5, 0.0, length(q));
    s += l * fall * step(0.985, n); // rare streaks
  }
  return s;
}

void main() {
  vec2 res = u_resolution;
  vec2 uv = gl_FragCoord.xy / res;

  // Aspect-aware and rolled space coords centered at u_center
  vec2 p = uv - u_center;
  p.x *= res.x / res.y;
  p = rot(u_roll) * p;

  float t = u_time * u_speed;

  // Background gradient
  vec3 col = mix(u_bgBot, u_bgTop, smoothstep(0.0, 1.0, uv.y));

  // Nebula (volumetric feel via layered fbm)
  vec3 neb = nebulaField(p * 1.2 + vec2(0.0, t * 0.01), t, u_nebula1, u_nebula2, u_nebula);
  col += neb;

  // Distant spiral galaxies (two tasteful instances)
  vec3 gals = vec3(0.0);
  gals += galaxy(uv, vec2(0.74, 0.34), 4.0, 0.15 + 0.05 * sin(t * 0.1), t, u_galCore, u_gal1, u_gal2, u_galaxies * 0.8);
  gals += galaxy(uv, vec2(0.28, 0.70), 3.0, -0.12 + 0.04 * sin(t * 0.07), t, u_galCore * 0.9, u_gal2, u_gal1, u_galaxies * 0.6);
  col += gals;

  // Stars with radial warp (travel sensation)
  float warp = u_warp;
  vec3 starCol = stars(p + vec2(0.0, t * 0.005), t, warp, u_starDensity, u_starCool, u_starWarm);
  col += starCol;

  // Rare drifting streaks / debris
  float debris = debrisField(uv + vec2(0.0, t * 0.02), t) * u_debris;
  col += vec3(1.0, 0.95, 0.85) * debris * 0.8;

  // Gentle vignette for foreground readability
  float aspect = res.x / res.y;
  vec2 q = (uv - 0.5) * vec2(aspect, 1.0);
  float vign = smoothstep(0.97, 0.40, length(q));
  col *= vign;

  // Subtle bloom-ish lift from bright areas
  vec3 lifted = col + pow(col, vec3(2.0)) * 0.1 * u_intensity;

  // Tone mapping + mild gamma
  lifted = lifted / (1.0 + lifted);
  lifted = pow(lifted, vec3(0.95));

  gl_FragColor = vec4(lifted, 1.0);
}
`;

function createShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info || 'unknown'}`);
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = createShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error: ${info || 'unknown'}`);
  }
  return program;
}

const GalaxyBackground: React.FC<GalaxyBackgroundProps> = ({
  variant = 'milkyway',
  intensity = 1.0,
  speed = 0.9,
  warp = 0.35,
  stars = 0.96,
  nebula = 1.0,
  galaxies = 0.9,
  debris = 0.35,
  roll = -0.08,
  center = [0.5, 0.5],
  quality = 'auto',
  className = '',
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const reduceMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getDpr = () => {
      const sys = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      if (quality === 'high') return Math.min(2.0, sys);
      if (quality === 'balanced') return Math.min(1.5, sys);
      if (quality === 'battery') return 1.0;
      return Math.min(1.75, sys); // auto
    };

    let gl: WebGLRenderingContext | null =
      canvas.getContext('webgl', {
        antialias: false,
        depth: false,
        stencil: false,
        alpha: false,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      }) || (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    // Fallback to 2D static gradient if WebGL is unavailable
    if (!gl) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const resize2d = () => {
          const dpr = getDpr();
          const w = Math.max(1, Math.floor(window.innerWidth));
          const h = Math.max(1, Math.floor(window.innerHeight));
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;

          const pal = palettes[variant] || palettes.milkyway;
          const toRGB = (v: [number, number, number]) =>
            `rgb(${Math.round(v[0] * 255)},${Math.round(v[1] * 255)},${Math.round(v[2] * 255)})`;

          const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
          g.addColorStop(0, toRGB(pal.bgTop));
          g.addColorStop(1, toRGB(pal.bgBot));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Gentle radial lift
          const rg = ctx.createRadialGradient(
            canvas.width * center[0],
            canvas.height * center[1],
            0,
            canvas.width * 0.5,
            canvas.height * 0.6,
            Math.max(canvas.width, canvas.height) * 0.9
          );
          rg.addColorStop(0, 'rgba(255,255,255,0.05)');
          rg.addColorStop(1, 'rgba(255,255,255,0.0)');
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = rg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.globalCompositeOperation = 'source-over';
        };
        resize2d();
        const onResize = () => resize2d();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
      }
      return;
    }

    const glx = gl as WebGLRenderingContext;
    let program: WebGLProgram | null = null;

    try {
      program = createProgram(glx, vertexShaderSrc, fragmentShaderSrc);
    } catch (e) {
      console.error(e);
      return;
    }

    const aPos = glx.getAttribLocation(program, 'a_position');

    const uRes = glx.getUniformLocation(program, 'u_resolution')!;
    const uTime = glx.getUniformLocation(program, 'u_time')!;
    const uSpeed = glx.getUniformLocation(program, 'u_speed')!;
    const uIntensity = glx.getUniformLocation(program, 'u_intensity')!;
    const uWarp = glx.getUniformLocation(program, 'u_warp')!;
    const uStars = glx.getUniformLocation(program, 'u_starDensity')!;
    const uNeb = glx.getUniformLocation(program, 'u_nebula')!;
    const uGals = glx.getUniformLocation(program, 'u_galaxies')!;
    const uDebris = glx.getUniformLocation(program, 'u_debris')!;
    const uRoll = glx.getUniformLocation(program, 'u_roll')!;
    const uCenter = glx.getUniformLocation(program, 'u_center')!;

    const uBgTop = glx.getUniformLocation(program, 'u_bgTop')!;
    const uBgBot = glx.getUniformLocation(program, 'u_bgBot')!;
    const uStarCool = glx.getUniformLocation(program, 'u_starCool')!;
    const uStarWarm = glx.getUniformLocation(program, 'u_starWarm')!;
    const uNeb1 = glx.getUniformLocation(program, 'u_nebula1')!;
    const uNeb2 = glx.getUniformLocation(program, 'u_nebula2')!;
    const uGalCore = glx.getUniformLocation(program, 'u_galCore')!;
    const uGal1 = glx.getUniformLocation(program, 'u_gal1')!;
    const uGal2 = glx.getUniformLocation(program, 'u_gal2')!;

    // Fullscreen triangle
    const buffer = glx.createBuffer();
    glx.bindBuffer(glx.ARRAY_BUFFER, buffer);
    glx.bufferData(glx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), glx.STATIC_DRAW);

    glx.useProgram(program);
    glx.enableVertexAttribArray(aPos);
    glx.vertexAttribPointer(aPos, 2, glx.FLOAT, false, 0, 0);

    // Load palette
    const pal = palettes[variant] || palettes.milkyway;
    glx.uniform3fv(uBgTop, new Float32Array(pal.bgTop));
    glx.uniform3fv(uBgBot, new Float32Array(pal.bgBot));
    glx.uniform3fv(uStarCool, new Float32Array(pal.starCool));
    glx.uniform3fv(uStarWarm, new Float32Array(pal.starWarm));
    glx.uniform3fv(uNeb1, new Float32Array(pal.nebula1));
    glx.uniform3fv(uNeb2, new Float32Array(pal.nebula2));
    glx.uniform3fv(uGalCore, new Float32Array(pal.galCore));
    glx.uniform3fv(uGal1, new Float32Array(pal.galAccent1));
    glx.uniform3fv(uGal2, new Float32Array(pal.galAccent2));

    // DPR + resize
    const resize = () => {
      const dpr = getDpr();
      const w = Math.max(1, Math.floor(window.innerWidth));
      const h = Math.max(1, Math.floor(window.innerHeight));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      glx.viewport(0, 0, canvas.width, canvas.height);
      glx.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    let start = performance.now();

    const loop = (now: number) => {
      if (!gl) return;
      const elapsed = (now - start) / 1000;
      const s = reduceMotion ? 0.15 * speed : speed;
      const effectiveSpeed = paused ? 0.0 : s;

      glx.useProgram(program!);
      glx.uniform1f(uTime, elapsed);
      glx.uniform1f(uSpeed, effectiveSpeed);
      glx.uniform1f(uIntensity, intensity);
      glx.uniform1f(uWarp, warp);
      glx.uniform1f(uStars, stars);
      glx.uniform1f(uNeb, nebula);
      glx.uniform1f(uGals, galaxies);
      glx.uniform1f(uDebris, debris);
      glx.uniform1f(uRoll, roll);
      glx.uniform2f(uCenter, center[0], center[1]);

      glx.drawArrays(glx.TRIANGLES, 0, 3);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      if (buffer) glx.deleteBuffer(buffer);
      if (program) glx.deleteProgram(program);
    };
  }, [
    variant,
    intensity,
    speed,
    warp,
    stars,
    nebula,
    galaxies,
    debris,
    roll,
    center,
    quality,
    paused,
    reduceMotion,
  ]);

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className || ''}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ pointerEvents: 'none' }}
      />
      {/* Legibility overlays for glass panels */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/22 to-black/55 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.30) 100%)',
        }}
      />
    </div>
  );
};

export default GalaxyBackground;
