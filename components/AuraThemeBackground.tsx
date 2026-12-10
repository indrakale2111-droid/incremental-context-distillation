import React, { useEffect, useRef, useMemo } from 'react';

const presets = {
  classic: {
    // Green -> Teal -> Violet
    col1: [0.30, 0.95, 0.55],
    col2: [0.25, 0.85, 1.00],
    col3: [0.85, 0.55, 1.00],
  },
  arctic: {
    // Cool ice-toned
    col1: [0.40, 1.00, 0.80],
    col2: [0.20, 0.75, 1.00],
    col3: [0.65, 0.60, 1.00],
  },
  violet: {
    // Purple-forward
    col1: [0.55, 0.75, 1.00],
    col2: [0.45, 0.90, 1.00],
    col3: [1.00, 0.60, 1.00],
  },
};

const vertexShaderSrc = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// High-quality aurora + stars fragment shader
const fragmentShaderSrc = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_intensity;
uniform float u_speed;
uniform vec3 u_col1;
uniform vec3 u_col2;
uniform vec3 u_col3;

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

float ridged(vec2 p) {
  float n = fbm(p);
  return 1.0 - abs(2.0 * n - 1.0);
}

float star(vec2 uv, float scale) {
  vec2 p = uv * scale;
  vec2 id = floor(p);
  vec2 gv = fract(p) - 0.5;

  float n = hash21(id);
  vec2 off = (vec2(fract(n * 347.3), fract(n * 951.7)) - 0.5) * 0.8;
  float d = length(gv - off);
  float glow = smoothstep(0.03, 0.0, d);
  float gate = step(0.996, n); // rarity
  float tw = 0.5 + 0.5 * sin(n * 6.2831 + u_time * 0.8);
  return glow * gate * tw;
}

float starfield(vec2 uv) {
  // Subtle multi-scale stars
  float s = 0.0;
  s += star(uv, 120.0) * 0.8;
  s += star(uv, 60.0) * 0.5;
  return s;
}

vec3 aurora(vec2 uv) {
  // Normalize coordinates and aspect
  vec2 res = u_resolution;
  vec2 st = uv;
  st.x *= res.x / res.y;

  // Slight rotation for a natural belt angle
  float ang = radians(-10.0);
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  st = R * (st - vec2(0.5 * res.x / res.y, 0.5)) + vec2(0.5 * res.x / res.y, 0.5);

  float t = u_time * u_speed;

  // Domain warping for organic flow
  vec2 q = st * 1.4;
  vec2 warp = vec2(fbm(q + vec2(0.0, t * 0.12)), fbm(q + vec2(5.2, -t * 0.10)));
  st += (warp - 0.5) * 0.25;

  vec3 col = vec3(0.0);
  float acc = 0.0;

  // Multiple ribbons layered
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float base = 0.55 + 0.14 * sin(st.x * (1.2 + 0.08 * fi) + t * (0.35 + 0.05 * fi) + fi * 1.7);
    float curv = fbm(st * (1.8 + 0.2 * fi) + vec2(fi * 3.1, t * 0.25)) - 0.5;
    float d = (st.y - base) - curv * (0.22 + 0.03 * fi);

    // Core glow (gaussian-ish falloff)
    float glow = exp(-abs(d) * (12.0 + fi * 3.0));

    // Vertical striations: ridged fbm with higher y-frequency to form curtains
    float drape = ridged(vec2(st.x * (6.0 + 0.7 * fi), st.y * (30.0 + 6.0 * fi) + t * (2.0 + fi)));
    drape = pow(drape, 4.0);

    float intensity = glow * (0.6 + 0.9 * drape);

    // Height-based color blend with striation accent
    vec3 grad = mix(u_col1, u_col2, clamp((st.y - 0.20) * 1.4, 0.0, 1.0));
    grad = mix(grad, u_col3, clamp(drape * 0.7 + (1.0 - st.y) * 0.35, 0.0, 1.0));

    col += grad * intensity;
    acc += intensity;
  }

  // Soft, wide arc glow to unify the belt
  float arch = 0.55 + 0.10 * sin(st.x * 0.8 + t * 0.20);
  float d2 = st.y - arch;
  float wide = exp(-d2 * d2 * 5.0);
  col += wide * vec3(0.10, 0.18, 0.24);

  // Highlights
  col += pow(acc, 2.0) * 0.05;

  // Slight boost
  col *= 1.15;

  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  // Night sky gradient (dark, glass-friendly)
  vec3 skyTop = vec3(0.02, 0.03, 0.07);
  vec3 skyBot = vec3(0.0, 0.0, 0.0);
  vec3 col = mix(skyBot, skyTop, smoothstep(0.0, 1.0, uv.y));

  // Aurora
  vec3 a = aurora(uv) * u_intensity;
  col += a;

  // Subtle stars
  float s = starfield(uv);
  col += vec3(s) * 0.9;

  // Gentle vignette for depth and to help foreground readability
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float vign = smoothstep(0.95, 0.35, length(p));
  col *= vign;

  // Tone mapping + mild gamma
  col = col / (1.0 + col);
  col = pow(col, vec3(0.95));

  gl_FragColor = vec4(col, 1.0);
}
`;

function createShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create shader");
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

interface AuraThemeBackgroundProps {
  variant?: 'classic' | 'arctic' | 'violet';
  intensity?: number;
  speed?: number;
  quality?: 'auto' | 'high' | 'balanced' | 'battery';
  className?: string;
  paused?: boolean;
}

const AuraThemeBackground: React.FC<AuraThemeBackgroundProps> = ({
  variant = 'classic',
  intensity = 1.0,
  speed = 1.0,
  quality = 'auto',
  className = '',
  paused = false,
} = {}) => {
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
      // Fallback: render a static gradient if WebGL is not available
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
          g.addColorStop(0.5, '#081a34');
          g.addColorStop(1, '#02040a');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        };
        resize2d();
        const ro = new ResizeObserver(resize2d);
        ro.observe(document.documentElement);
        return () => ro.disconnect();
      }
      return;
    }

    glRef.current = gl;

    // Setup program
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
    const uIntensity = gl.getUniformLocation(program, 'u_intensity');
    const uSpeed = gl.getUniformLocation(program, 'u_speed');
    const uCol1 = gl.getUniformLocation(program, 'u_col1');
    const uCol2 = gl.getUniformLocation(program, 'u_col2');
    const uCol3 = gl.getUniformLocation(program, 'u_col3');

    // Fullscreen triangle
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    // Colors from preset
    const { col1, col2, col3 } = presets[variant] || presets.classic;
    gl.uniform3fv(uCol1, new Float32Array(col1));
    gl.uniform3fv(uCol2, new Float32Array(col2));
    gl.uniform3fv(uCol3, new Float32Array(col3));

    // Pixel ratio management for performance
    const pickDpr = () => {
      const sys = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      if (quality === 'high') return Math.min(2.0, sys);
      if (quality === 'balanced') return Math.min(1.5, sys);
      if (quality === 'battery') return 1.0;
      // auto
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

    let start = performance.now();
    let last = start;

    const loop = (now: number) => {
      if (!gl) return;
      last = now;
      const elapsed = (now - start) / 1000;

      // Respect reduced motion
      const s = reduceMotion ? 0.15 * speed : speed;
      const pausedSpeed = paused ? 0.0 : s;

      gl.useProgram(program);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uIntensity, intensity);
      gl.uniform1f(uSpeed, pausedSpeed);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
      glRef.current = null;
    };
  }, [variant, intensity, speed, quality, paused, reduceMotion]);

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ pointerEvents: 'none' }}
      />
      {/* Subtle bottom darkening for glass panel readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/50 pointer-events-none" />
      {/* Optional soft vignette (extra subtle) */}
      <div className="absolute inset-0 pointer-events-none"
           style={{
             background:
               'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.3) 100%)'
           }} />
    </div>
  );
};

export default AuraThemeBackground;
