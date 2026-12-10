import React, { useEffect, useMemo, useRef } from 'react';

type Vec3 = [number, number, number];
interface Palette {
    bgTop: Vec3;
    bgBot: Vec3;
    tint1: Vec3;
    tint2: Vec3;
}

const palettes: Record<'prism' | 'ocean' | 'amethyst' | 'ember', Palette> = {
  prism: {
    bgTop: [0.02, 0.03, 0.08],
    bgBot: [0.0, 0.0, 0.0],
    tint1: [0.95, 0.98, 1.00], // cool white
    tint2: [0.45, 0.85, 1.00], // cyan-blue
  },
  ocean: {
    bgTop: [0.01, 0.04, 0.06],
    bgBot: [0.0, 0.0, 0.0],
    tint1: [0.80, 1.00, 0.90], // seafoam
    tint2: [0.20, 0.70, 0.95], // aqua
  },
  amethyst: {
    bgTop: [0.03, 0.02, 0.07],
    bgBot: [0.0, 0.0, 0.0],
    tint1: [0.90, 0.80, 1.00],
    tint2: [0.55, 0.45, 0.95],
  },
  ember: {
    bgTop: [0.05, 0.02, 0.02],
    bgBot: [0.0, 0.0, 0.0],
    tint1: [1.00, 0.92, 0.70],
    tint2: [1.00, 0.55, 0.25],
  },
};

const vertexShaderSrc = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

const fragmentShaderSrc = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_speed;
uniform float u_intensity;
uniform float u_dispersion; // 0..1
uniform float u_beams;      // 0..1
uniform float u_angle;      // beam angle in radians

uniform vec3 u_bgTop;
uniform vec3 u_bgBot;
uniform vec3 u_tint1;
uniform vec3 u_tint2;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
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
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p * 1.15;
    a *= 0.5;
  }
  return v;
}

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

// Oscillating multi-wave height field (liquid glass)
float heightfield(vec2 p, float t) {
  // domain warp
  vec2 w = vec2(fbm(p * 0.75 + vec2(0.0, t * 0.08)),
                fbm(p * 0.75 + vec2(4.5, -t * 0.07)));
  p += (w - 0.5) * 0.6;

  float h = 0.0;
  vec2 d1 = normalize(vec2( 0.80,  0.60));
  vec2 d2 = normalize(vec2(-0.60,  0.80));
  vec2 d3 = normalize(vec2( 0.30, -0.95));
  vec2 d4 = normalize(vec2(-0.95, -0.30));

  h += sin(dot(p, d1) * 6.0 + t * 1.20);
  h += 0.85 * sin(dot(p, d2) * 5.2 - t * 1.05);
  h += 0.75 * sin(dot(p, d3) * 7.0 + t * 1.32);
  h += 0.65 * sin(dot(p, d4) * 4.6 - t * 0.92);

  return h / 4.0;
}

vec2 gradHeight(vec2 p, float t) {
  // finite difference gradient
  float px = 1.2 / u_resolution.y; // resolution-aware for stability
  float h0x1 = heightfield(p + vec2(px, 0.0), t);
  float h0x2 = heightfield(p - vec2(px, 0.0), t);
  float h0y1 = heightfield(p + vec2(0.0, px), t);
  float h0y2 = heightfield(p - vec2(0.0, px), t);
  return vec2(h0x1 - h0x2, h0y1 - h0y2) / (2.0 * px);
}

// Convert gradient magnitude to caustic brightness
float causticFromGrad(vec2 g) {
  float d2 = dot(g, g);
  // Focus approximation: tight where slopes differ (caustic lines)
  float focus = 1.0 / (0.35 + d2 * 8.5);
  // Gentle shaping
  return pow(focus, 1.25);
}

// Tiny twinkly specks (dust/bokeh)
float speck(vec2 uv, float scale) {
  vec2 p = uv * scale;
  vec2 id = floor(p);
  vec2 gv = fract(p) - 0.5;
  float n = hash21(id);
  vec2 off = (vec2(fract(n * 347.3), fract(n * 951.7)) - 0.5) * 0.85;
  float d = length(gv - off);
  float glow = smoothstep(0.03, 0.0, d);
  float gate = step(0.996, n);
  float tw = 0.5 + 0.5 * sin(n * 6.2831 + u_time * 0.7);
  return glow * gate * tw;
}

float speckField(vec2 uv) {
  float s = 0.0;
  s += speck(uv, 110.0) * 0.9;
  s += speck(uv, 60.0) * 0.6;
  return s;
}

void main() {
  vec2 res = u_resolution;
  vec2 uv = gl_FragCoord.xy / res;

  // Aspect-aware coordinate for the heightfield
  vec2 st = uv;
  st.x *= res.x / res.y;

  float t = u_time * u_speed;

  // Background gradient
  vec3 col = mix(u_bgBot, u_bgTop, smoothstep(0.0, 1.0, uv.y));

  // Base gradient colors for tinting
  vec3 tint = mix(u_tint2, u_tint1, clamp((uv.y - 0.08) * 1.3, 0.0, 1.0));

  // Compute gradient and caustics at current point
  vec2 g = gradHeight(st * 1.8, t);
  float baseC = causticFromGrad(g);

  // Chromatic dispersion: offset along gradient direction
  float gl = length(g) + 1e-5;
  vec2 gdir = g / gl;
  float d = u_dispersion * 0.006;

  // Re-evaluate nearby for RGB split
  float cR = causticFromGrad(gradHeight(st * 1.8 + gdir * d, t));
  float cG = baseC;
  float cB = causticFromGrad(gradHeight(st * 1.8 - gdir * d, t));
  vec3 ca = vec3(cR, cG, cB);

  // Subtle structure boost from ridged fbm
  float ridge = pow(1.0 - abs(2.0 * fbm(st * 3.0 + vec2(0.0, t * 0.25)) - 1.0), 3.0);
  ca *= 0.85 + 0.15 * ridge;

  // Volumetric beams (directional accumulation of soft noise)
  vec2 dir = vec2(cos(u_angle), sin(u_angle));
  float beam = 0.0;
  float stepLen = 0.02;
  float acc = 0.0;
  for (int i = 0; i < 10; i++) {
    float fi = float(i + 1);
    vec2 sp = uv - dir * stepLen * fi;
    float dens = fbm(sp * 3.0 + vec2(0.0, t * 0.06));
    beam += smoothstep(0.58, 1.0, dens) / fi;
    acc += 1.0 / fi;
  }
  beam = (beam / acc) * u_beams;

  // Dust/specks for depth
  float specks = speckField(uv + vec2(0.0, t * 0.01)) * 0.7;

  // Compose: tint caustics, add beams and specks
  vec3 caCol = ca * (tint * 1.15);
  col += u_intensity * (caCol * 1.25 + beam * tint * 0.6 + vec3(specks) * 0.35);

  // Subtle vignette for readability
  float aspect = res.x / res.y;
  vec2 q = (uv - 0.5) * vec2(aspect, 1.0);
  float vign = smoothstep(0.95, 0.35, length(q));
  col *= vign;

  // Tone mapping + mild gamma
  col = col / (1.0 + col);
  col = pow(col, vec3(0.95));

  gl_FragColor = vec4(col, 1.0);
}
`;

function createShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("Could not create shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader compile error: ${info || 'unknown'}`);
  }
  return sh;
}

function createProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = createShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const program = gl.createProgram();
  if (!program) throw new Error("Could not create program");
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

interface PrismBackgroundProps {
  variant?: 'prism' | 'ocean' | 'amethyst' | 'ember';
  intensity?: number;
  speed?: number;
  dispersion?: number;
  beams?: number;
  angle?: number;
  quality?: 'auto' | 'high' | 'balanced' | 'battery';
  className?: string;
  paused?: boolean;
}

const PrismBackground: React.FC<PrismBackgroundProps> = ({
  variant = 'prism',
  intensity = 1.0,
  speed = 1.0,
  dispersion = 0.8,
  beams = 0.6,
  angle = -0.9,
  quality = 'auto',
  className = '',
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const reduceMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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

    if (!gl) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const resize2d = () => {
          const dpr = window.devicePixelRatio || 1;
          const w = window.innerWidth;
          const h = window.innerHeight;
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          canvas.style.width = w + 'px';
          canvas.style.height = h + 'px';

          const pal = palettes[variant] || palettes.prism;
          const toRGB = (v: Vec3) => `rgb(${Math.round(v[0] * 255)},${Math.round(v[1] * 255)},${Math.round(v[2] * 255)})`;

          const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
          g.addColorStop(0, toRGB(pal.bgTop));
          g.addColorStop(1, toRGB(pal.bgBot));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          const rg = ctx.createRadialGradient(
            canvas.width * 0.3,
            canvas.height * 0.25,
            0,
            canvas.width * 0.3,
            canvas.height * 0.25,
            Math.max(canvas.width, canvas.height) * 0.8
          );
          rg.addColorStop(0, 'rgba(255,255,255,0.06)');
          rg.addColorStop(1, 'rgba(255,255,255,0.0)');
          ctx.fillStyle = rg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        };
        resize2d();
        const onResize = () => resize2d();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
      }
      return;
    }

    glRef.current = gl;

    let program: WebGLProgram;
    try {
      program = createProgram(gl, vertexShaderSrc, fragmentShaderSrc);
    } catch (e) {
      console.error(e);
      return;
    }

    const aPos = gl.getAttribLocation(program, 'a_position');
    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uSpeed = gl.getUniformLocation(program, 'u_speed');
    const uIntensity = gl.getUniformLocation(program, 'u_intensity');
    const uDisp = gl.getUniformLocation(program, 'u_dispersion');
    const uBeams = gl.getUniformLocation(program, 'u_beams');
    const uAngle = gl.getUniformLocation(program, 'u_angle');

    const uBgTop = gl.getUniformLocation(program, 'u_bgTop');
    const uBgBot = gl.getUniformLocation(program, 'u_bgBot');
    const uTint1 = gl.getUniformLocation(program, 'u_tint1');
    const uTint2 = gl.getUniformLocation(program, 'u_tint2');

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const pal = palettes[variant] || palettes.prism;
    gl.uniform3fv(uBgTop, new Float32Array(pal.bgTop));
    gl.uniform3fv(uBgBot, new Float32Array(pal.bgBot));
    gl.uniform3fv(uTint1, new Float32Array(pal.tint1));
    gl.uniform3fv(uTint2, new Float32Array(pal.tint2));

    const pickDpr = () => {
      const sys = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      if (quality === 'high') return Math.min(2.0, sys);
      if (quality === 'balanced') return Math.min(1.5, sys);
      if (quality === 'battery') return 1.0;
      return Math.min(1.75, sys); // auto
    };

    let dpr = pickDpr();

    const resize = () => {
      if (!gl) return;
      dpr = pickDpr();
      const w = Math.max(1, Math.floor(window.innerWidth));
      const h = Math.max(1, Math.floor(window.innerHeight));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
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

      gl.useProgram(program);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uSpeed, effectiveSpeed);
      gl.uniform1f(uIntensity, intensity);
      gl.uniform1f(uDisp, dispersion);
      gl.uniform1f(uBeams, beams);
      gl.uniform1f(uAngle, angle);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if(rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      if(gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
      glRef.current = null;
    };
  }, [variant, intensity, speed, dispersion, beams, angle, quality, paused, reduceMotion]);

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ pointerEvents: 'none' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/50 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.28) 100%)',
        }}
      />
    </div>
  );
};

export default PrismBackground;
