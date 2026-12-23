import { useEffect, useRef, useState } from 'react';
import { BUSINESS_INFO } from '../data/processServingData';

interface AmbientStream {
  nx: number;
  nyStart: number;
  speed: number;
  length: number;
  alpha: number;
  seed: number;
  direction: 1 | -1;
}

interface FloorSpark {
  nx: number;
  ny: number;
  speed: number;
  seed: number;
  warm: boolean;
}

function bitAt(timeSec: number, speed: number, seed: number): '0' | '1' {
  const tick = Math.floor(timeSec * speed + seed);
  const h = Math.sin(tick * 12.9898 + seed * 78.233) * 43758.5453;
  return h - Math.floor(h) > 0.48 ? '1' : '0';
}

function seededRand(seed: number, offset: number): number {
  const s = Math.sin(seed * 91.7 + offset * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Preserves the exact original AI-law digital Scales of Justice photo while
 * animating live, moving & flipping binary code (0 & 1) aligned to the scales'
 * column, crossbeam, chains, weighing pans, pedestal, and ambient space.
 */
export function ScalesBinaryOverlay() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 1600, h: 960 });
  const hoverBoostRef = useRef({ target: 0, current: 0, pulseAt: -10 });

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let animFrame = 0;
    let width = 390;
    let height = 365;
    let lastTime = 0;

    // Ambient binary streams drifting in the surrounding dark space of the photo
    const ambientStreams: AmbientStream[] = Array.from({ length: 16 }, (_, idx) => {
      // Concentrate streams around the visible crop window (nx ~ 0.45..0.98)
      const nx = 0.44 + (idx / 15) * 0.54 + (seededRand(idx + 5, 1) - 0.5) * 0.025;
      return {
        nx,
        nyStart: seededRand(idx + 5, 2),
        speed: 0.045 + seededRand(idx + 5, 3) * 0.06,
        length: 4 + Math.floor(seededRand(idx + 5, 4) * 5),
        alpha: 0.14 + seededRand(idx + 5, 5) * 0.18,
        seed: (idx + 1) * 43.7,
        direction: idx % 3 === 0 ? -1 : 1,
      };
    });

    // Subtle moving binary glints along the perspective digital floor
    const floorSparks: FloorSpark[] = Array.from({ length: 14 }, (_, idx) => ({
      nx: 0.44 + seededRand(idx + 23, 1) * 0.54,
      ny: 0.84 + seededRand(idx + 23, 2) * 0.14,
      speed: 0.06 + seededRand(idx + 23, 3) * 0.08,
      seed: (idx + 1) * 29.1,
      warm: idx % 3 === 0,
    }));

    // Exact normalized coordinates matching AI-law_01131b39.webp
    const leftHook = { nx: 0.62, ny: 0.238 };
    const rightHook = { nx: 0.818, ny: 0.198 };
    const chains = [
      // Left pan 3 chains
      { start: leftHook, end: { nx: 0.558, ny: 0.745 }, side: -1 },
      { start: leftHook, end: { nx: 0.622, ny: 0.715 }, side: -1 },
      { start: leftHook, end: { nx: 0.674, ny: 0.745 }, side: -1 },
      // Right pan 3 chains
      { start: rightHook, end: { nx: 0.755, ny: 0.648 }, side: 1 },
      { start: rightHook, end: { nx: 0.817, ny: 0.622 }, side: 1 },
      { start: rightHook, end: { nx: 0.874, ny: 0.648 }, side: 1 },
    ];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(240, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(container);

    const draw = (timeMs: number) => {
      const dt = lastTime ? Math.min(0.05, (timeMs - lastTime) / 1000) : 0.016;
      lastTime = timeMs;
      const t = timeMs * 0.001;

      const hover = hoverBoostRef.current;
      hover.current += (hover.target - hover.current) * Math.min(1, dt * 5);
      const boost = 1 + hover.current * 0.45;
      const clickPulseAge = t - hover.pulseAt;
      const hasClickPulse = clickPulseAge >= 0 && clickPulseAge < 1.3;

      ctx.clearRect(0, 0, width, height);

      // Compute exact CSS object-cover + object-[72%_50%] coordinate mapping
      const coverScale = Math.max(width / imgSize.w, height / imgSize.h);
      const drawW = imgSize.w * coverScale;
      const drawH = imgSize.h * coverScale;
      const offsetX = (width - drawW) * 0.72;
      const offsetY = (height - drawH) * 0.5;

      const toScreen = (nx: number, ny: number) => ({
        x: offsetX + nx * drawW,
        y: offsetY + ny * drawH,
      });

      const unit = Math.min(width, height) / 360;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // 1. Subtle ambient vertical binary streams in the background depth
      const bgFont = Math.max(7, Math.round(8.2 * unit));
      ctx.font = `500 ${bgFont}px "IBM Plex Mono", monospace`;

      ambientStreams.forEach((s) => {
        const headNy =
          s.direction === 1
            ? ((s.nyStart + t * s.speed) % 1.05) - 0.08
            : 0.92 - ((s.nyStart + t * s.speed) % 1.05);
        for (let k = 0; k < s.length; k += 1) {
          const ny = headNy - s.direction * k * 0.026;
          if (ny < 0.08 || ny > 0.88) continue;
          const pt = toScreen(s.nx, ny);
          if (pt.x < 6 || pt.x > width - 6 || pt.y < 24 || pt.y > height - 24) continue;
          const fade = (1 - k / s.length) * s.alpha * boost;
          const ch = bitAt(t, 3.6, s.seed + k * 6.3);
          ctx.fillStyle =
            k === 0
              ? `rgba(186, 230, 253, ${Math.min(0.6, fade * 1.9)})`
              : `rgba(56, 189, 248, ${Math.min(0.45, fade)})`;
          ctx.fillText(ch, pt.x, pt.y);
        }
      });

      // 2. Central pillar scrolling & flipping binary code (flowing upward toward the crown)
      const pillarFont = Math.max(6, Math.round(7.4 * unit));
      ctx.font = `700 ${pillarFont}px "IBM Plex Mono", monospace`;
      const pillarTopNy = 0.165;
      const pillarBotNy = 0.825;
      const pillarRows = 24;
      const rowNyStep = (pillarBotNy - pillarTopNy) / pillarRows;
      const scrollRows = t * 4.2;
      const scrollFrac = scrollRows % 1;
      const scrollWhole = Math.floor(scrollRows);
      const waveNy = pillarBotNy - ((t * 0.42) % 1) * (pillarBotNy - pillarTopNy);
      const clickWaveNy = hasClickPulse
        ? pillarBotNy - (clickPulseAge / 1.3) * (pillarBotNy - 0.08)
        : -1;

      for (let r = 0; r < pillarRows; r += 1) {
        const ny = pillarTopNy + (r + 1 - scrollFrac) * rowNyStep;
        if (ny < pillarTopNy || ny > pillarBotNy) continue;
        const nearWave =
          Math.abs(ny - waveNy) < 0.055 ||
          (hasClickPulse && Math.abs(ny - clickWaveNy) < 0.075);

        for (let col = -1; col <= 1; col += 1) {
          // Slight taper wider near bottom of pillar
          const spread = 0.0065 + ((ny - pillarTopNy) / (pillarBotNy - pillarTopNy)) * 0.004;
          const pt = toScreen(0.721 + col * spread, ny);
          const ch = bitAt(t, 6.2, (scrollWhole + r) * 19.7 + col * 37.3);
          const alpha = (nearWave ? 0.92 : col === 0 ? 0.62 : 0.44) * boost;
          ctx.fillStyle = nearWave
            ? `rgba(224, 242, 254, ${Math.min(0.95, alpha)})`
            : `rgba(103, 232, 249, ${Math.min(0.75, alpha)})`;
          ctx.fillText(ch, pt.x, pt.y);
        }
      }

      // 3. Crossbeam binary digits marching outward from central fulcrum to both hooks
      const beamFont = Math.max(6, Math.round(7.2 * unit));
      ctx.font = `700 ${beamFont}px "IBM Plex Mono", monospace`;
      const beamSteps = 8;
      const beamShift = (t * 2.6) % 1;

      // Left arm (0.722, 0.148 -> 0.620, 0.238)
      for (let i = 0; i < beamSteps; i += 1) {
        const u = (i + beamShift) / beamSteps;
        const nx = 0.722 + (leftHook.nx - 0.722) * u;
        const ny = 0.148 + (leftHook.ny - 0.148) * u - Math.sin(u * Math.PI) * 0.015;
        const pt = toScreen(nx, ny);
        const ch = bitAt(t, 6.5, 100 + i * 13.1);
        ctx.fillStyle =
          u > 0.78
            ? `rgba(224, 242, 254, ${Math.min(0.92, 0.78 * boost)})`
            : `rgba(103, 232, 249, ${Math.min(0.8, 0.58 * boost)})`;
        ctx.fillText(ch, pt.x, pt.y);
      }

      // Right arm (0.722, 0.148 -> 0.818, 0.198)
      for (let i = 0; i < beamSteps; i += 1) {
        const u = (i + beamShift) / beamSteps;
        const nx = 0.722 + (rightHook.nx - 0.722) * u;
        const ny = 0.148 + (rightHook.ny - 0.148) * u - Math.sin(u * Math.PI) * 0.014;
        const pt = toScreen(nx, ny);
        const ch = bitAt(t, 6.5, 220 + i * 15.7);
        ctx.fillStyle =
          u > 0.78
            ? `rgba(224, 242, 254, ${Math.min(0.92, 0.78 * boost)})`
            : `rgba(103, 232, 249, ${Math.min(0.8, 0.58 * boost)})`;
        ctx.fillText(ch, pt.x, pt.y);
      }

      // 4. Cascading binary digits streaming down all 6 hanging chains
      const chainFont = Math.max(5.5, Math.round(6.6 * unit));
      ctx.font = `700 ${chainFont}px "IBM Plex Mono", monospace`;

      chains.forEach((chain, cIdx) => {
        const links = 10;
        const cShift = (t * 2.1 + cIdx * 0.27) % 1;
        const pulseU = (t * 0.55 + (chain.side === -1 ? 0 : 0.5)) % 1;
        for (let l = 0; l < links; l += 1) {
          const u = (l + cShift) / links;
          const nx = chain.start.nx + (chain.end.nx - chain.start.nx) * u;
          const ny = chain.start.ny + (chain.end.ny - chain.start.ny) * u;
          const pt = toScreen(nx, ny);
          const ch = bitAt(t, 5.8, cIdx * 71 + l * 11.3);
          const isSpark = Math.abs(u - pulseU) < 0.1;
          ctx.fillStyle = isSpark
            ? `rgba(255, 255, 255, ${Math.min(0.95, 0.85 * boost)})`
            : `rgba(125, 211, 252, ${Math.min(0.68, 0.45 * boost)})`;
          ctx.fillText(ch, pt.x, pt.y);
        }
      });

      // 5. Shimmering binary digits moving across both weighing pans & pedestal base
      const panFont = Math.max(6, Math.round(7.1 * unit));
      ctx.font = `700 ${panFont}px "IBM Plex Mono", monospace`;

      const pans = [
        { cx: 0.616, cy: 0.785, rx: 0.056, ry: 0.018, dir: 1, seed: 400 },
        { cx: 0.815, cy: 0.676, rx: 0.056, ry: 0.016, dir: -1, seed: 600 },
        { cx: 0.718, cy: 0.892, rx: 0.072, ry: 0.022, dir: 1, seed: 800 },
      ];

      pans.forEach((pan) => {
        const count = 12;
        for (let i = 0; i < count; i += 1) {
          const ang = (i / count) * Math.PI * 2 + t * 0.42 * pan.dir;
          const front = Math.sin(ang);
          if (front < -0.25) continue; // emphasize digits across the visible glowing front curve
          const nx = pan.cx + Math.cos(ang) * pan.rx;
          const ny = pan.cy + front * pan.ry;
          const pt = toScreen(nx, ny);
          const ch = bitAt(t, 5.4, pan.seed + i * 17.3);
          const alpha = (0.35 + Math.max(0, front) * 0.55) * boost;
          ctx.fillStyle =
            front > 0.72
              ? `rgba(224, 242, 254, ${Math.min(0.95, alpha)})`
              : `rgba(56, 189, 248, ${Math.min(0.75, alpha)})`;
          ctx.fillText(ch, pt.x, pt.y);
        }
      });

      // 6. Soft pulsing glow glints on crown peak & beam hooks + floor binary sparks
      const crownPt = toScreen(0.722, 0.082);
      const crownPulse = 0.5 + 0.5 * Math.sin(t * 2.8);
      const crownGrad = ctx.createRadialGradient(
        crownPt.x,
        crownPt.y,
        0.5,
        crownPt.x,
        crownPt.y,
        (11 + crownPulse * 6) * unit
      );
      crownGrad.addColorStop(0, `rgba(224, 242, 254, ${0.42 + crownPulse * 0.35})`);
      crownGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = crownGrad;
      ctx.beginPath();
      ctx.arc(crownPt.x, crownPt.y, (11 + crownPulse * 6) * unit, 0, Math.PI * 2);
      ctx.fill();

      const floorFont = Math.max(5.5, Math.round(6.5 * unit));
      ctx.font = `600 ${floorFont}px "IBM Plex Mono", monospace`;
      floorSparks.forEach((sp) => {
        const nx = 0.44 + ((sp.nx - 0.44 + t * sp.speed) % 0.54);
        const pt = toScreen(nx, sp.ny);
        if (pt.x < 8 || pt.x > width - 8 || pt.y > height - 20) return;
        const ch = bitAt(t, 4.4, sp.seed);
        const twinkle = 0.35 + 0.45 * Math.sin(t * 2.4 + sp.seed);
        ctx.fillStyle = sp.warm
          ? `rgba(251, 113, 133, ${twinkle * 0.55})`
          : `rgba(103, 232, 249, ${twinkle * 0.65})`;
        ctx.fillText(ch, pt.x, pt.y);
      });

      ctx.restore();

      animFrame = window.requestAnimationFrame(draw);
    };

    animFrame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animFrame);
      resizeObserver?.disconnect();
    };
  }, [imgSize]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        hoverBoostRef.current.target = 1;
      }}
      onMouseLeave={() => {
        hoverBoostRef.current.target = 0;
      }}
      onClick={() => {
        hoverBoostRef.current.pulseAt = performance.now() * 0.001;
      }}
      className="relative w-full h-full cursor-pointer"
    >
      <img
        ref={imgRef}
        src={BUSINESS_INFO.assets.scalesHero}
        alt="Digital binary Scales of Justice representing legal precision and modern process serving"
        onLoad={(e) => {
          const el = e.currentTarget;
          if (el.naturalWidth > 0 && el.naturalHeight > 0) {
            setImgSize({ w: el.naturalWidth, h: el.naturalHeight });
          }
        }}
        className="w-full h-full object-cover object-[72%_50%] select-none"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full block"
      />
    </div>
  );
}
