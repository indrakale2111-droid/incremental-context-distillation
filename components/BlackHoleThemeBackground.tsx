'use client';

import React, { useEffect, useMemo, useRef } from 'react';

type Vec3 = [number, number, number];
type Palette = {
  hot: Vec3;
  warm: Vec3;
  cool: Vec3;
  skyTop: Vec3;
  skyBot: Vec3;
};

const palettes: Record<'interstellar' | 'neon' | 'obsidian', Palette> = {
  interstellar: {
    hot: [1.0, 0.98, 0.92],
    warm: [1.0, 0.62, 0.2],
    cool: [0.6, 0.85, 1.0],
    skyTop: [0.02, 0.03, 0.06],
    skyBot: [0.0, 0.0, 0.0],
  },
  neon: {
    hot: [1.0, 1.0, 1.0],
    warm: [1.0, 0.35, 0.75],
    cool: [0.35, 0.85, 1.0],
    skyTop: [0.02, 0.04, 0.1],
    skyBot: [0.0, 0.0, 0.0],
  },
  obsidian: {
    hot: [0.95, 0.95, 0.95],
    warm: [0.85, 0.55, 0.25],
    cool: [0.5, 0.7, 0.95],
    skyTop: [0.01, 0.02, 0.04],
    skyBot: [0.0, 0.0, 0.0],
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
uniform vec2 u_center;
uniform float u_radius;
uniform float u_tilt;

uniform vec3 u_hot;
uniform vec3 u_warm;
uniform vec3 u_cool;
uniform vec3 u_skyTop;
uniform vec3 u_skyBot;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f*f*(3.0 - 2.0*f);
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
  for (int i = 0; i < 4; i++) {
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

float star(vec2 uv, float scale) {
  vec2 p = uv * scale;
  vec2 id = floor(p);
  vec2 gv = fract(p) - 0.5;
  float n = hash21(id);
  vec2 off = (vec2(fract(n * 347.3), fract(n * 951.7)) - 0.5) * 0.85;
  float d = length(gv - off);
  float glow = smoothstep(0.03, 0.0, d);
  float gate = step(0.995, n);
  float tw = 0.6 + 0.4 * sin(n * 6.2831 + u_time * 0.6);
  return glow * gate * tw;
}

float starfield(vec2 uv) {
  float s = 0.0;
  s += star(uv, 100.0) * 0.9;
  s += star(uv, 60.0) * 0.6;
  return s;
}

void main() {
  vec2 res = u_resolution;
  vec2 uv = gl_FragCoord.xy / res;
  float aspect = res.x / res.y;

  vec2 c = u_center;
  vec2 p = uv - c;
  p.x *= aspect;

  float r = length(p);
  float t = u_time * u_speed;

  vec3 col = mix(u_skyBot, u_skyTop, smoothstep(0.0, 1.0, uv.y));

  float lensStrength = 0.085;
  float lens = 1.0 + lensStrength / (r * r + 0.02);
  float swirl = 0.28 / (r * r + 0.12);
  vec2 ps = rot(swirl * 0.35) * p * lens;

  vec2 drift = vec2(0.0, t * 0.02);
  float stars = starfield(ps * 1.7 + drift);
  col += vec3(stars * 0.9);

  float Rs = u_radius;
  float Rp = Rs * 1.45;
  float wRing = 0.006;
  float ringSharp = 1.0;

  vec2 pr = rot(-u_tilt) * p;

  float bend = 0.065 / (r * r + 0.035);
  float yDisk = pr.y - sign(pr.y) * bend;

  float thickness = 0.017 + 0.010 * fbm(vec2(pr.x * 3.0, t * 0.45));
  float dy = yDisk / (thickness + 1e-4);
  float band = exp(-dy * dy * 1.8);
  float turb = 0.65 + 0.35 * fbm(vec2(pr.x * 12.0 + t * 0.8, yDisk * 40.0 + t * 0.35));

  float phi = atan(pr.y, pr.x);
  float doppler = 0.55 + 0.45 * cos(phi - 1.5707963);
  float innerHeat = 1.0 - smoothstep(Rs * 1.05, Rs * 1.6, r);

  vec3 diskCol = mix(u_warm, u_cool, doppler);
  diskCol = mix(diskCol, u_hot, innerHeat);

  float outsideHorizon = smoothstep(Rs, Rs + 0.002, r);
  vec3 disk = diskCol * band * turb * outsideHorizon * 1.25;

  float ring = exp(-pow((r - Rp) / wRing, 2.0) * (4.0 * ringSharp));
  float halo = exp(-pow((r - Rp) / (wRing * 3.0), 2.0)) * 0.35;
  float ringDoppler = 0.5 + 0.5 * cos(phi - u_tilt - 1.5707963);
  vec3 ringCol = mix(u_warm, (u_hot + u_cool) * 0.5, ringDoppler);
  vec3 ringGlow = ringCol * (ring * 1.8 + halo * 0.9);

  col += (disk + ringGlow) * u_intensity;

  float inside = 1.0 - smoothstep(Rs * 0.98, Rs, r);
  col = mix(vec3(0.0), col, 1.0 - inside);

  vec2 q = (uv - 0.5) * vec2(aspect, 1.0);
  float vign = smoothstep(0.95, 0.35, length(q));
  col *= vign;

  col = col / (1.0 + col);
  col = pow(col, vec3(0.95));

  gl_FragColor = vec4(col, 1.0);
}
`;

function createShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Could not create shader');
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
  if (!program) throw new Error('Could not create program');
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

export interface BlackHoleBackgroundProps {
  variant?: 'interstellar' | 'neon' | 'obsidian';
  intensity?: number;
  speed?: number;
  quality?: 'auto' | 'high' | 'balanced' | 'battery';
  center?: [number, number];
  radius?: number;
  tilt?: number;
  className?: string;
  paused?: boolean;
}

const BlackHoleBackground: React.FC<BlackHoleBackgroundProps> = ({
  variant = 'interstellar',
  intensity = 1.0,
  speed = 1.0,
  quality = 'auto',
  center = [0.5, 0.52],
  radius = 0.18,
  tilt = -0.25,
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

    // Fallback 2D gradient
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
          const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
          g.addColorStop(0, '#061024');
          g.addColorStop(0.5, '#0a1430');
          g.addColorStop(1, '#000000');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          // Simple hole silhouette
          const r = Math.min(canvas.width, canvas.height) * radius;
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.arc(canvas.width * center[0], canvas.height * center[1], r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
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
    const uCenter = gl.getUniformLocation(program, 'u_center');
    const uRadius = gl.getUniformLocation(program, 'u_radius');
    const uTilt = gl.getUniformLocation(program, 'u_tilt');
    const uHot = gl.getUniformLocation(program, 'u_hot');
    const uWarm = gl.getUniformLocation(program, 'u_warm');
    const uCool = gl.getUniformLocation(program, 'u_cool');
    const uSkyTop = gl.getUniformLocation(program, 'u_skyTop');
    const uSkyBot = gl.getUniformLocation(program, 'u_skyBot');

    // Fullscreen triangle
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    gl.useProgram(program);
    if (aPos >= 0) {
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    } else {
      console.warn('a_position attribute not found');
    }

    // Palette uniforms
    const pal = palettes[variant] || palettes.interstellar;
    gl.uniform3fv(uHot, new Float32Array(pal.hot));
    gl.uniform3fv(uWarm, new Float32Array(pal.warm));
    gl.uniform3fv(uCool, new Float32Array(pal.cool));
    gl.uniform3fv(uSkyTop, new Float32Array(pal.skyTop));
    gl.uniform3fv(uSkyBot, new Float32Array(pal.skyBot));

    // DPR/quality
    const pickDpr = () => {
      const sys = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      if (quality === 'high') return Math.min(2.0, sys);
      if (quality === 'balanced') return Math.min(1.5, sys);
      if (quality === 'battery') return 1.0;
      return Math.min(1.75, sys);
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

    // Optional: handle context loss so it doesn’t freeze if GPU hiccups
    const onLost = (e: Event) => {
      e.preventDefault();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    const onRestored = () => {
      // simplest: reload the page or re-run effect by forcing a remount
      // location.reload();
      // or you could rebuild the GL pipeline here
    };
    canvas.addEventListener('webglcontextlost', onLost as EventListener, false);
    canvas.addEventListener('webglcontextrestored', onRestored as EventListener, false);

    const start = performance.now();

    const loop = (now: number) => {
      if (!gl) return;
      const elapsed = (now - start) / 1000;
      const s = reduceMotion ? 0.15 * speed : speed;
      const effectiveSpeed = paused ? 0.0 : s;

      gl.useProgram(program);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uSpeed, effectiveSpeed);
      gl.uniform1f(uIntensity, intensity);
      gl.uniform2f(uCenter, center[0], center[1]);
      gl.uniform1f(uRadius, radius);
      gl.uniform1f(uTilt, tilt);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onLost as EventListener);
      canvas.removeEventListener('webglcontextrestored', onRestored as EventListener);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
      glRef.current = null;
    };
  }, [variant, intensity, speed, quality, center, radius, tilt, paused, reduceMotion]);

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ pointerEvents: 'none' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/55 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.30) 100%)',
        }}
      />
    </div>
  );
};

export default BlackHoleBackground;