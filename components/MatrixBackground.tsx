import React, { useEffect, useMemo, useRef } from 'react';

type Quality = 'auto' | 'high' | 'balanced' | 'battery';
type Variant = 'classic' | 'emerald' | 'amber' | 'cyber' | 'mono';

type MatrixBackgroundProps = {
  variant?: Variant;
  speed?: number;        // global speed multiplier
  density?: number;      // 0..1 overall number of columns
  intensity?: number;    // 0.7..1.4 brightness/glow
  bokeh?: number;        // 0..1 near-layer blur/glow
  glitch?: number;       // 0..1 occasional glitch sweep frequency
  roll?: number;         // radians, subtle camera roll
  quality?: Quality;     // DPR scaling
  className?: string;
  paused?: boolean;
};

type RGB = { r: number; g: number; b: number };

type LayerConfig = {
  fontSize: number;
  density: number;         // 0..1 density per layer
  speedMin: number;
  speedMax: number;
  tailMin: number;
  tailMax: number;
  glow: number;            // shadow blur radius
  headBoost: number;       // head alpha boost
  alpha: number;           // overall layer alpha
  wind: number;            // horizontal sway
  jitter: number;          // per-column jitter range
};

type Column = {
  baseX: number;
  x: number;
  y: number;
  speed: number;
  tail: number;
  chars: string[];
  switchRate: number; // per-second chance a glyph flips
  seed: number;
  step: number;       // column step in px (grid width)
};

const PALETTES: Record<Variant, {
  bgTop: RGB;
  bgBot: RGB;
  code: RGB;
  head: RGB;
  glow: RGB;
}> = {
  classic: {
    bgTop: { r: 2, g: 6, b: 12 },
    bgBot: { r: 0, g: 0, b: 0 },
    code:  { r: 0, g: 255, b: 170 },
    head:  { r: 200, g: 255, b: 210 },
    glow:  { r: 0, g: 255, b: 160 },
  },
  emerald: {
    bgTop: { r: 2, g: 12, b: 8 },
    bgBot: { r: 0, g: 0, b: 0 },
    code:  { r: 60, g: 255, b: 180 },
    head:  { r: 220, g: 255, b: 220 },
    glow:  { r: 60, g: 255, b: 180 },
  },
  amber: {
    bgTop: { r: 10, g: 6, b: 0 },
    bgBot: { r: 0, g: 0, b: 0 },
    code:  { r: 255, g: 210, b: 60 },
    head:  { r: 255, g: 245, b: 200 },
    glow:  { r: 255, g: 210, b: 60 },
  },
  cyber: {
    bgTop: { r: 5, g: 8, b: 16 },
    bgBot: { r: 0, g: 0, b: 0 },
    code:  { r: 0, g: 230, b: 255 },
    head:  { r: 220, g: 255, b: 255 },
    glow:  { r: 0, g: 230, b: 255 },
  },
  mono: {
    bgTop: { r: 8, g: 8, b: 8 },
    bgBot: { r: 0, g: 0, b: 0 },
    code:  { r: 220, g: 220, b: 220 },
    head:  { r: 255, g: 255, b: 255 },
    glow:  { r: 200, g: 200, b: 200 },
  },
};

const GLYPHS = (() => {
  // Katakana + ASCII combos (Matrix-esque)
  const katakana =
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヰヱヲン';
  const ascii = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const misc = '/*+-<>={}[]()#$%&@';
  return (katakana + ascii + misc).split('');
})();

function pickGlyph(): string {
  return GLYPHS[(Math.random() * GLYPHS.length) | 0];
}

function rgba({ r, g, b }: RGB, a = 1): string {
  return `rgba(${r},${g},${b},${a})`;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

const MatrixBackground: React.FC<MatrixBackgroundProps> = ({
  variant = 'classic',
  speed = 1.0,
  density = 1.0,
  intensity = 1.0,
  bokeh = 0.7,
  glitch = 0.35,
  roll = 0,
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
      return Math.min(1.75, sys);
    };

    const pal = PALETTES[variant] || PALETTES.classic;

    const ctx = canvas.getContext('2d')!;
    const offGlow = document.createElement('canvas');
    const og = offGlow.getContext('2d')!;

    let W = 0, H = 0, DPR = getDpr();

    const layers: { cfg: LayerConfig; cols: Column[] }[] = [];

    const LAYER_SET: LayerConfig[] = [
      // Far layer: tiny, dense, slow
      { fontSize: 12, density: 0.85, speedMin: 35, speedMax: 60, tailMin: 14, tailMax: 20, glow: 2, headBoost: 0.6, alpha: 0.45, wind: 6,  jitter: 2 },
      // Mid layer: medium
      { fontSize: 16, density: 0.75, speedMin: 70, speedMax: 110, tailMin: 16, tailMax: 24, glow: 6, headBoost: 0.8, alpha: 0.65, wind: 10, jitter: 3 },
      // Near layer: big, fewer, fast, with bokeh bloom
      { fontSize: 22, density: 0.55, speedMin: 110, speedMax: 160, tailMin: 18, tailMax: 26, glow: 14, headBoost: 1.0, alpha: 0.85, wind: 18, jitter: 4 },
    ];

    // Apply overall density scaling
    LAYER_SET.forEach(l => (l.density = clamp(l.density * density, 0.2, 1)));

    // Build columns per layer based on canvas size
    const buildLayers = () => {
      layers.length = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      DPR = getDpr();

      const w = Math.max(1, Math.floor(window.innerWidth));
      const h = Math.max(1, Math.floor(window.innerHeight));
      W = w;
      H = h;
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      offGlow.width = canvas.width;
      offGlow.height = canvas.height;

      // Draw in CSS pixel space
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      og.setTransform(DPR, 0, 0, DPR, 0, 0);

      const fontFamily = `700 14px "IBM Plex Mono","JetBrains Mono","SFMono-Regular",Menlo,Consolas,monospace`;

      for (const cfg of LAYER_SET) {
        // Measure monospace width
        ctx.font = `700 ${cfg.fontSize}px ${fontFamily}`;
        const test = ctx.measureText('Ｍ'); // full-width to ensure generous width
        const charW = Math.max(8, test.width * 0.62);
        const step = Math.round(charW + 4); // column grid step

        const cols: Column[] = [];
        const nCols = Math.ceil(W / step);
        for (let i = 0; i < nCols; i++) {
          if (Math.random() > cfg.density) continue;
          const tail = (cfg.tailMin + Math.random() * (cfg.tailMax - cfg.tailMin)) | 0;
          const y = -Math.random() * H;
          const sp = lerp(cfg.speedMin, cfg.speedMax, Math.random());
          const seed = Math.random() * 1000;
          const chars = Array.from({ length: tail }, pickGlyph);
          const baseX = Math.round(i * step + (Math.random() * 2 - 1) * cfg.jitter);
          cols.push({
            baseX,
            x: baseX,
            y,
            speed: sp,
            tail,
            chars,
            switchRate: 0.07 + Math.random() * 0.12,
            seed,
            step,
          });
        }
        layers.push({ cfg, cols });
      }
    };

    const resize = () => buildLayers();
    resize();
    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    // Background gradient painter
    const paintBackground = () => {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, rgba(pal.bgTop, 1));
      grad.addColorStop(1, rgba(pal.bgBot, 1));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    };

    // Glitch scheduling
    let nextGlitchTime = 1 + Math.random() * 2.5;
    let glitchTimeLeft = 0;

    let last = performance.now();

    const loop = (now: number) => {
      const dtRaw = (now - last) / 1000;
      last = now;
      const slow = reduceMotion ? 0.15 : 1.0;
      const globalSpeed = paused ? 0 : speed * slow;
      const dt = clamp(dtRaw, 0, 0.05); // clamp dt for stability

      // roll transform around center
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      if (roll) ctx.rotate(roll);
      ctx.translate(-W / 2, -H / 2);

      paintBackground();

      // Prepare offscreen for glow/bokeh
      og.setTransform(DPR, 0, 0, DPR, 0, 0);
      og.clearRect(0, 0, W, H);

      // Composite order: far -> mid -> near
      for (let li = 0; li < layers.length; li++) {
        const { cfg, cols } = layers[li];
        const layerAlpha = clamp(cfg.alpha * intensity, 0, 1);
        const fontFamily = `"IBM Plex Mono","JetBrains Mono","SFMono-Regular",Menlo,Consolas,monospace`;
        ctx.font = `700 ${cfg.fontSize}px ${fontFamily}`;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'center';

        // Glow settings per layer
        ctx.shadowColor = rgba(pal.glow, clamp(0.35 + 0.4 * (cfg.glow / 14), 0.2, 0.8));
        ctx.shadowBlur = cfg.glow * lerp(0.6, 1.0, intensity);

        const lineH = Math.round(cfg.fontSize * 1.12);
        const headCol = rgba(pal.head, 1);
        const baseCol = rgba(pal.code, 1);

        for (let c = 0; c < cols.length; c++) {
          const col = cols[c];
          // Update
          col.y += col.speed * globalSpeed * dt;

          // Wind sway
          const sway = Math.sin((col.seed + col.y) * 0.002 + now * 0.0008) * cfg.wind;
          col.x = col.baseX + sway;

          // Wrap
          const tailPx = col.tail * lineH;
          if (col.y - tailPx > H + 20) {
            col.y = -Math.random() * H * 0.5;
          }

          // Glyph flipping
          const flipChance = col.switchRate * dt;
          for (let j = 0; j < col.tail; j++) {
            if (Math.random() < flipChance * (j === 0 ? 1.8 : 0.7)) {
              col.chars[j] = pickGlyph();
            }
          }

          // Draw tail from head->down
          for (let j = 0; j < col.tail; j++) {
            const py = col.y - j * lineH;
            if (py < -lineH || py > H + lineH) continue;

            const t = j / (col.tail - 1 || 1);
            // Tail falloff, slightly steeper for longer tails
            const alpha = layerAlpha * Math.pow(1 - t, 1.35) * (j === 0 ? cfg.headBoost : 1);

            if (alpha <= 0.02) continue;

            ctx.globalAlpha = clamp(alpha, 0, 1);

            // Head gets brighter hue
            ctx.fillStyle = j === 0 ? headCol : baseCol;

            // Draw character centered within column step
            ctx.fillText(col.chars[j], Math.round(col.x), Math.round(py));
          }
        }
      }

      // Optional cinematic bokeh/bloom for near layer
      if (bokeh > 0.01) {
        // copy main canvas to offscreen, blur, and add
        og.globalCompositeOperation = 'source-over';
        og.drawImage(canvas, 0, 0);
        og.filter = `blur(${Math.round(3 + 9 * bokeh)}px)`;
        ctx.globalAlpha = 0.18 * clamp(intensity, 0.5, 1.4);
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(offGlow, 0, 0);
        og.filter = 'none';
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }

      // Random glitch sweep (rare, short)
      if (!paused && glitch > 0.02 && !reduceMotion) {
        nextGlitchTime -= dt;
        if (nextGlitchTime <= 0) {
          glitchTimeLeft = 0.08 + Math.random() * 0.14;
          nextGlitchTime = lerp(2.0, 7.0, 1 - glitch) + Math.random() * 2.0;
        }
        if (glitchTimeLeft > 0) {
          glitchTimeLeft -= dt;
          const bands = 1 + (Math.random() * 2) | 0;
          for (let i = 0; i < bands; i++) {
            const y = Math.random() * H;
            const h = 10 + Math.random() * 40;
            const xOff = (Math.random() * 2 - 1) * lerp(30, 6, glitch);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.6;
            ctx.drawImage(canvas, 0, y, W, h, xOff, y, W, h);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
          }
        }
      }

      // CRT scanlines overlay
      // Thin repeating lines; very subtle to keep glass UI readable
      const scanAlpha = 0.06;
      if (scanAlpha > 0) {
        const scanGrad = ctx.createLinearGradient(0, 0, 0, 3);
        scanGrad.addColorStop(0, `rgba(255,255,255,${scanAlpha})`);
        scanGrad.addColorStop(1, `rgba(0,0,0,0)`);
        ctx.fillStyle = ctx.createPattern((() => {
          const pat = document.createElement('canvas');
          pat.width = 1;
          pat.height = 3;
          const pctx = pat.getContext('2d')!;
          pctx.fillStyle = scanGrad;
          pctx.fillRect(0, 0, 1, 3);
          return pat;
        })(), 'repeat')!;
        ctx.globalAlpha = 1;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [variant, speed, density, intensity, bokeh, glitch, roll, quality, paused, reduceMotion]);

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className || ''}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ pointerEvents: 'none' }}
      />
      {/* Legibility overlays for glass UI */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/22 to-black/55 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.32) 100%)',
        }}
      />
    </div>
  );
};

export default MatrixBackground;
