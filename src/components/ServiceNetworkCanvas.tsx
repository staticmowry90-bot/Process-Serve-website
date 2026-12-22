import { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { COVERAGE_COUNTIES, type CountyCoverage } from '../data/processServingData';

interface ServiceNetworkCanvasProps {
  selectedCountyId: string | null;
  onSelectCounty: (countyId: string | null) => void;
  onResetSelection?: () => void;
  onJumpToZips?: () => void;
}

type LonLat = [number, number];

interface ClusterGeoStyle {
  id: string;
  color: string;
  glow: string;
  lon: number;
  lat: number;
  labelOffsetX: number;
  labelOffsetY: number;
}

// Real geographic coordinates (lon, lat) for Hollis Center, Portland, and all 7 covered counties
const HUB_GEO: LonLat = [-70.59, 43.62];
const PORTLAND_GEO: LonLat = [-70.25, 43.66];

const CLUSTER_LAYOUT: Record<string, ClusterGeoStyle> = {
  'york-me': {
    id: 'york-me',
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.55)',
    lon: -70.66,
    lat: 43.39,
    labelOffsetX: 16,
    labelOffsetY: 18,
  },
  'cumberland-me': {
    id: 'cumberland-me',
    color: '#60A5FA',
    glow: 'rgba(96, 165, 250, 0.55)',
    lon: -70.37,
    lat: 43.83,
    labelOffsetX: 8,
    labelOffsetY: -15,
  },
  'oxford-me': {
    id: 'oxford-me',
    color: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.55)',
    lon: -70.76,
    lat: 44.08,
    labelOffsetX: 0,
    labelOffsetY: -15,
  },
  'androscoggin-me': {
    id: 'androscoggin-me',
    color: '#22D3EE',
    glow: 'rgba(34, 211, 238, 0.55)',
    lon: -70.18,
    lat: 44.09,
    labelOffsetX: 4,
    labelOffsetY: -15,
  },
  'strafford-nh': {
    id: 'strafford-nh',
    color: '#34D399',
    glow: 'rgba(52, 211, 153, 0.55)',
    lon: -70.98,
    lat: 43.28,
    labelOffsetX: -12,
    labelOffsetY: -14,
  },
  'rockingham-nh': {
    id: 'rockingham-nh',
    color: '#2DD4BF',
    glow: 'rgba(45, 212, 191, 0.55)',
    lon: -70.91,
    lat: 42.98,
    labelOffsetX: 0,
    labelOffsetY: 19,
  },
  'carroll-nh': {
    id: 'carroll-nh',
    color: '#A78BFA',
    glow: 'rgba(167, 139, 250, 0.55)',
    lon: -71.18,
    lat: 43.76,
    labelOffsetX: -4,
    labelOffsetY: -15,
  },
};

// Accurate geographic vector map underlay for Southern Maine & New Hampshire
const ME_NH_BORDER: LonLat[] = [
  [-70.71, 43.07], // Piscataqua mouth (Portsmouth / Kittery)
  [-70.79, 43.13], // Dover Point / Eliot
  [-70.82, 43.22], // Rollinsford / South Berwick
  [-70.87, 43.27], // Somersworth / Berwick
  [-70.92, 43.35], // Rochester / East Lebanon
  [-70.97, 43.47], // Milton / Acton
  [-70.98, 43.62], // Wakefield / Newfield
  [-70.99, 43.79], // Effingham / Parsonsfield
  [-70.99, 43.92], // Freedom / Porter / Brownfield
  [-71.0, 44.08], // Conway / Fryeburg
  [-71.01, 44.55], // White Mountains border north
];

const MAINE_LAND_POLY: LonLat[] = [
  [-71.01, 44.55],
  [-69.25, 44.55],
  [-69.25, 43.95],
  [-69.56, 43.84], // Boothbay / Midcoast
  [-69.72, 43.82], // Phippsburg
  [-69.83, 43.91], // Bath / Merrymeeting Bay
  [-69.92, 43.87], // Brunswick
  [-69.98, 43.75], // Harpswell Neck
  [-70.07, 43.83], // Freeport
  [-70.17, 43.79], // Yarmouth
  [-70.22, 43.73], // Falmouth
  [-70.24, 43.66], // Portland Harbor
  [-70.2, 43.56], // Cape Elizabeth
  [-70.31, 43.55], // Scarborough Marsh
  [-70.37, 43.51], // Old Orchard Beach
  [-70.37, 43.47], // Saco Bay
  [-70.34, 43.44], // Biddeford Pool
  [-70.44, 43.36], // Kennebunkport
  [-70.55, 43.31], // Wells Bay
  [-70.58, 43.24], // Ogunquit
  [-70.59, 43.17], // Cape Neddick
  [-70.64, 43.12], // York Harbor
  [-70.71, 43.07], // Kittery Point
  ...ME_NH_BORDER.slice(1),
];

const NH_LAND_POLY: LonLat[] = [
  [-72.45, 44.55],
  [-71.01, 44.55],
  ...[...ME_NH_BORDER].reverse().slice(1), // Down ME/NH border to Piscataqua mouth
  [-70.74, 43.01], // Rye / Odiorne Point
  [-70.8, 42.91], // Hampton Beach
  [-70.82, 42.87], // Seabrook / MA border
  [-70.95, 42.87], // Amesbury / South Hampton border
  [-71.19, 42.79], // Haverhill / Plaistow border
  [-71.36, 42.71], // Salem / Pelham border
  [-72.45, 42.71], // Western NH / MA border
];

const ATLANTIC_COASTLINE: LonLat[] = [
  [-70.82, 42.87],
  [-70.8, 42.91],
  [-70.74, 43.01],
  [-70.71, 43.07],
  [-70.64, 43.12],
  [-70.59, 43.17],
  [-70.58, 43.24],
  [-70.55, 43.31],
  [-70.44, 43.36],
  [-70.34, 43.44],
  [-70.37, 43.47],
  [-70.37, 43.51],
  [-70.31, 43.55],
  [-70.2, 43.56],
  [-70.24, 43.66],
  [-70.22, 43.73],
  [-70.17, 43.79],
  [-70.07, 43.83],
  [-69.98, 43.75],
  [-69.92, 43.87],
  [-69.83, 43.91],
  [-69.72, 43.82],
  [-69.56, 43.84],
];

// Recognizable inland lakes (Sebago Lake ME, Lake Winnipesaukee NH, Ossipee Lake NH)
const SEBAGO_LAKE: LonLat[] = [
  [-70.63, 43.89],
  [-70.55, 43.91],
  [-70.48, 43.85],
  [-70.51, 43.78],
  [-70.58, 43.79],
  [-70.64, 43.84],
];

const WINNIPESAUKEE_EAST: LonLat[] = [
  [-71.42, 43.67],
  [-71.25, 43.69],
  [-71.18, 43.59],
  [-71.22, 43.52],
  [-71.35, 43.54],
  [-71.44, 43.61],
];

const OSSIPEE_LAKE: LonLat[] = [
  [-71.17, 43.81],
  [-71.11, 43.82],
  [-71.09, 43.78],
  [-71.15, 43.77],
];

// Subtle major highway corridors (I-95, I-295, NH-16 Spaulding, US-302)
const HIGHWAYS: Array<{ name: string; points: LonLat[] }> = [
  {
    name: 'I-95',
    points: [
      [-70.87, 42.84],
      [-70.84, 42.93],
      [-70.78, 43.07],
      [-70.72, 43.12],
      [-70.62, 43.23],
      [-70.53, 43.36],
      [-70.45, 43.49],
      [-70.35, 43.64],
      [-70.33, 43.88],
      [-70.25, 44.08],
      [-70.11, 44.23],
    ],
  },
  {
    name: 'I-295',
    points: [
      [-70.34, 43.6],
      [-70.26, 43.67],
      [-70.23, 43.75],
      [-70.12, 43.85],
      [-69.96, 43.92],
      [-69.85, 44.08],
    ],
  },
  {
    name: 'RT-16',
    points: [
      [-70.78, 43.07],
      [-70.87, 43.2],
      [-70.98, 43.31],
      [-71.02, 43.49],
      [-71.12, 43.72],
      [-71.13, 43.98],
    ],
  },
  {
    name: 'US-302',
    points: [
      [-70.27, 43.67],
      [-70.44, 43.8],
      [-70.61, 43.96],
      [-70.72, 44.05],
      [-70.98, 44.02],
    ],
  },
];

// Subtle geographic city landmarks for map orientation (Portland is rendered as a primary glowing node)
const MAP_LANDMARKS: Array<{ label: string; lon: number; lat: number }> = [
  { label: 'Biddeford', lon: -70.45, lat: 43.49 },
  { label: 'Portsmouth', lon: -70.76, lat: 43.07 },
  { label: 'Dover', lon: -70.87, lat: 43.19 },
  { label: 'Brunswick', lon: -69.96, lat: 43.91 },
];

function getCountyZipCount(county: CountyCoverage): number {
  if (county.additionalZips) {
    return Object.keys(county.additionalZips).length;
  }
  const unique = new Set<string>();
  for (const t of county.towns) {
    for (const z of t.zips) unique.add(z);
  }
  return unique.size;
}

function createMapProjector(width: number, height: number, zoom: number) {
  // Center shifted slightly west so the desktop left legend doesn't crowd NH nodes
  const centerLon = width >= 640 ? -70.82 : -70.66;
  const centerLat = 43.56;
  const lonCos = Math.cos((43.56 * Math.PI) / 180);
  // Fit ~1.65 deg lat and ~2.3 deg lon nicely inside canvas
  const baseScale = Math.min(width / 1.95, height / 1.48) * zoom;

  return (lon: number, lat: number) => ({
    x: width * 0.5 + (lon - centerLon) * lonCos * baseScale,
    y: height * 0.5 - (lat - centerLat) * baseScale,
  });
}

export function ServiceNetworkCanvas({
  selectedCountyId,
  onSelectCounty,
  onResetSelection,
  onJumpToZips,
}: ServiceNetworkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [hoveredCountyId, setHoveredCountyId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const activeCountyId = hoveredCountyId ?? selectedCountyId;

  const countyStats = useMemo(
    () =>
      COVERAGE_COUNTIES.map((c) => ({
        county: c,
        zipCount: getCountyZipCount(c),
        style: CLUSTER_LAYOUT[c.id],
      })),
    []
  );

  const totalZips = useMemo(
    () => countyStats.reduce((sum, item) => sum + item.zipCount, 0),
    [countyStats]
  );

  const activeCountyObj = useMemo(
    () => countyStats.find((s) => s.county.id === activeCountyId) ?? null,
    [countyStats, activeCountyId]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animFrame = 0;
    let width = 640;
    let height = 360;

    // Pre-build deterministic satellite angles per county
    const satellites = countyStats.map(({ county }, cIdx) => {
      const satCount = Math.min(county.towns.length, 7);
      return Array.from({ length: satCount }, (_, sIdx) => {
        const angle = (sIdx / satCount) * Math.PI * 2 + cIdx * 0.7;
        const dist = 20 + (sIdx % 3) * 8;
        return {
          angle,
          dist,
          phase: cIdx * 1.1 + sIdx * 0.65,
          radius: sIdx % 2 === 0 ? 2.8 : 2.1,
        };
      });
    });

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(300, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(wrapper);

    const drawPolygon = (
      points: LonLat[],
      project: (lon: number, lat: number) => { x: number; y: number }
    ) => {
      if (points.length === 0) return;
      ctx.beginPath();
      points.forEach(([lon, lat], idx) => {
        const pt = project(lon, lat);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
    };

    const drawPolyline = (
      points: LonLat[],
      project: (lon: number, lat: number) => { x: number; y: number }
    ) => {
      if (points.length === 0) return;
      ctx.beginPath();
      points.forEach(([lon, lat], idx) => {
        const pt = project(lon, lat);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
    };

    const draw = (timeMs: number) => {
      const t = prefersReducedMotion ? 0 : timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      const project = createMapProjector(width, height, zoom);

      // 1. Deep ocean background atmosphere
      const oceanGrad = ctx.createRadialGradient(
        width * 0.56,
        height * 0.5,
        14,
        width * 0.56,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      oceanGrad.addColorStop(0, '#071B34');
      oceanGrad.addColorStop(0.55, '#041022');
      oceanGrad.addColorStop(1, '#020711');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle geographic lat/lon graticule grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.lineWidth = 1;
      for (let lon = -72.0; lon <= -69.5; lon += 0.25) {
        const p1 = project(lon, 42.65);
        const p2 = project(lon, 44.55);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      for (let lat = 42.75; lat <= 44.5; lat += 0.25) {
        const p1 = project(-72.4, lat);
        const p2 = project(-69.3, lat);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // 3. New Hampshire landmass underlay
      drawPolygon(NH_LAND_POLY, project);
      const nhGrad = ctx.createLinearGradient(0, 0, width * 0.55, height);
      nhGrad.addColorStop(0, 'rgba(14, 42, 66, 0.56)');
      nhGrad.addColorStop(1, 'rgba(9, 32, 52, 0.44)');
      ctx.fillStyle = nhGrad;
      ctx.fill();

      // 4. Southern Maine landmass underlay
      drawPolygon(MAINE_LAND_POLY, project);
      const meGrad = ctx.createLinearGradient(width * 0.45, 0, width, height);
      meGrad.addColorStop(0, 'rgba(18, 52, 92, 0.62)');
      meGrad.addColorStop(1, 'rgba(10, 34, 66, 0.48)');
      ctx.fillStyle = meGrad;
      ctx.fill();

      // 5. Recognizable inland lakes (Sebago, Winnipesaukee, Ossipee)
      [SEBAGO_LAKE, WINNIPESAUKEE_EAST, OSSIPEE_LAKE].forEach((lake) => {
        drawPolygon(lake, project);
        ctx.fillStyle = 'rgba(4, 15, 32, 0.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // 6. Luminous Atlantic coastline edge
      drawPolyline(ATLANTIC_COASTLINE, project);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Soft outer coastal glow
      drawPolyline(ATLANTIC_COASTLINE, project);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 6;
      ctx.stroke();

      // 7. Distinct Maine / New Hampshire state border line
      drawPolyline(ME_NH_BORDER, project);
      ctx.strokeStyle = 'rgba(229, 192, 123, 0.62)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 8. Major highway corridors (I-95, I-295, NH-16, US-302)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 1.1;
      HIGHWAYS.forEach((hwy) => {
        drawPolyline(hwy.points, project);
        ctx.stroke();
      });

      // 9. Cartographic state & ocean watermark labels
      ctx.textAlign = 'center';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      const meLabel = project(-70.05, 44.27);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.32)';
      ctx.fillText('M A I N E', meLabel.x, meLabel.y);

      const nhLabel = project(-71.48, 43.36);
      ctx.fillStyle = 'rgba(110, 231, 183, 0.28)';
      ctx.fillText('NEW HAMPSHIRE', nhLabel.x, nhLabel.y);

      const oceanLabel = project(-70.1, 43.16);
      ctx.font = 'italic 600 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
      ctx.fillText('ATLANTIC OCEAN', oceanLabel.x, oceanLabel.y);

      const sebagoLabel = project(-70.56, 43.84);
      ctx.font = '500 9px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.fillText('Sebago Lake', sebagoLabel.x, sebagoLabel.y + 3);

      // Subtle city reference markers on map underlay
      ctx.font = '500 9px "IBM Plex Mono", monospace';
      MAP_LANDMARKS.forEach((lm) => {
        const pt = project(lm.lon, lm.lat);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
        ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(203, 213, 225, 0.5)';
        ctx.fillText(lm.label, pt.x + 4, pt.y + 3);
      });

      // 10. 90-Minute Flat-Rate Radius Range Rings centered on Hollis Center
      const hub = project(HUB_GEO[0], HUB_GEO[1]);
      const radiusEdge = project(HUB_GEO[0], HUB_GEO[1] + 0.66); // ~45–50 miles radius
      const ninetyMinPx = Math.abs(hub.y - radiusEdge.y);

      [ninetyMinPx * 0.38, ninetyMinPx * 0.72, ninetyMinPx].forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, r, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 2 ? 'rgba(229, 192, 123, 0.28)' : 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = idx === 2 ? 1.3 : 1;
        ctx.setLineDash(idx === 2 ? [5, 6] : [2, 6]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // 11. Live animated constellation spokes, pulses, and county clusters
      countyStats.forEach(({ county, style }, cIdx) => {
        const isHighlighted = activeCountyId === county.id;
        const isDimmed = activeCountyId !== null && !isHighlighted;
        const base = project(style.lon, style.lat);
        const floatX = Math.sin(t * 0.7 + cIdx) * 1.8;
        const floatY = Math.cos(t * 0.6 + cIdx * 1.4) * 1.8;
        const nodeX = base.x + floatX;
        const nodeY = base.y + floatY;

        // Primary spoke from Hollis Center to County Cluster
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.lineTo(nodeX, nodeY);
        ctx.strokeStyle = isHighlighted
          ? style.color
          : isDimmed
            ? 'rgba(148, 163, 184, 0.16)'
            : `${style.color}88`;
        ctx.lineWidth = isHighlighted ? 2.4 : 1.35;
        ctx.stroke();

        // Travelling glowing route pulse along spoke
        if (!prefersReducedMotion && !isDimmed) {
          const pulsePos = (t * 0.3 + cIdx * 0.17) % 1;
          const px = hub.x + (nodeX - hub.x) * pulsePos;
          const py = hub.y + (nodeY - hub.y) * pulsePos;
          const pGrad = ctx.createRadialGradient(px, py, 0.5, px, py, 7);
          pGrad.addColorStop(0, '#FFFFFF');
          pGrad.addColorStop(0.42, style.color);
          pGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Satellite municipality nodes orbiting each county cluster
        const sats = satellites[cIdx];
        sats.forEach((sat) => {
          const sx = nodeX + Math.cos(sat.angle + t * 0.14) * sat.dist * zoom;
          const sy = nodeY + Math.sin(sat.angle + t * 0.14) * sat.dist * zoom * 0.8;

          ctx.beginPath();
          ctx.moveTo(nodeX, nodeY);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = isDimmed
            ? 'rgba(148, 163, 184, 0.08)'
            : `${style.color}48`;
          ctx.lineWidth = 0.85;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(sx, sy, sat.radius * (isHighlighted ? 1.25 : 1), 0, Math.PI * 2);
          ctx.fillStyle = isDimmed ? 'rgba(148, 163, 184, 0.28)' : style.color;
          ctx.fill();
        });

        // County cluster halo
        const haloRadius = isHighlighted ? 24 : 16;
        const halo = ctx.createRadialGradient(nodeX, nodeY, 2, nodeX, nodeY, haloRadius);
        halo.addColorStop(0, isDimmed ? 'rgba(148,163,184,0.12)' : style.glow);
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(nodeX, nodeY, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // County cluster core dot
        ctx.beginPath();
        ctx.arc(nodeX, nodeY, isHighlighted ? 7.5 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = isDimmed ? '#475569' : style.color;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = isHighlighted ? '#FFFFFF' : 'rgba(255,255,255,0.7)';
        ctx.stroke();

        // Crisp county label with subtle dark outline for readability over map lines
        const label = `${county.county.replace(' County', '')}, ${county.stateAbbr}`;
        ctx.font = `${isHighlighted ? '700' : '600'} 11px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(2, 7, 17, 0.85)';
        ctx.strokeText(label, nodeX + style.labelOffsetX, nodeY + style.labelOffsetY);
        ctx.fillStyle = isDimmed ? 'rgba(148, 163, 184, 0.45)' : '#F8FAFC';
        ctx.fillText(label, nodeX + style.labelOffsetX, nodeY + style.labelOffsetY);
      });

      // 11b. Featured City Node: Portland, ME (direct glowing spoke from Hollis Center)
      const portlandBase = project(PORTLAND_GEO[0], PORTLAND_GEO[1]);
      const portlandHighlighted = activeCountyId === 'cumberland-me';
      const portlandDimmed = activeCountyId !== null && !portlandHighlighted;
      const pNodeX = portlandBase.x + Math.sin(t * 0.75 + 2.2) * 1.4;
      const pNodeY = portlandBase.y + Math.cos(t * 0.65 + 2.2) * 1.4;

      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.lineTo(pNodeX, pNodeY);
      ctx.strokeStyle = portlandHighlighted
        ? '#38BDF8'
        : portlandDimmed
          ? 'rgba(148, 163, 184, 0.16)'
          : 'rgba(56, 189, 248, 0.68)';
      ctx.lineWidth = portlandHighlighted ? 2.4 : 1.5;
      ctx.stroke();

      if (!prefersReducedMotion && !portlandDimmed) {
        const pPulse = (t * 0.34 + 0.45) % 1;
        const ppx = hub.x + (pNodeX - hub.x) * pPulse;
        const ppy = hub.y + (pNodeY - hub.y) * pPulse;
        const ppGrad = ctx.createRadialGradient(ppx, ppy, 0.5, ppx, ppy, 7);
        ppGrad.addColorStop(0, '#FFFFFF');
        ppGrad.addColorStop(0.42, '#38BDF8');
        ppGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = ppGrad;
        ctx.beginPath();
        ctx.arc(ppx, ppy, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      const pHaloRadius = portlandHighlighted ? 24 : 17;
      const pHalo = ctx.createRadialGradient(pNodeX, pNodeY, 2, pNodeX, pNodeY, pHaloRadius);
      pHalo.addColorStop(
        0,
        portlandDimmed ? 'rgba(148,163,184,0.12)' : 'rgba(56, 189, 248, 0.65)'
      );
      pHalo.addColorStop(1, 'transparent');
      ctx.fillStyle = pHalo;
      ctx.beginPath();
      ctx.arc(pNodeX, pNodeY, pHaloRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(pNodeX, pNodeY, portlandHighlighted ? 7.5 : 5.8, 0, Math.PI * 2);
      ctx.fillStyle = portlandDimmed ? '#475569' : '#38BDF8';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.font = `${portlandHighlighted ? '700' : '600'} 11px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(2, 7, 17, 0.88)';
      ctx.strokeText('Portland, ME', pNodeX + 10, pNodeY + 4);
      ctx.fillStyle = portlandDimmed ? 'rgba(148, 163, 184, 0.45)' : '#FFFFFF';
      ctx.fillText('Portland, ME', pNodeX + 10, pNodeY + 4);

      // 12. Central Home Base Hub: Hollis Center, ME (04042)
      const hubPulse = 1 + Math.sin(t * 2.2) * 0.14;
      const hubHalo = ctx.createRadialGradient(hub.x, hub.y, 2, hub.x, hub.y, 28 * hubPulse);
      hubHalo.addColorStop(0, 'rgba(229, 192, 123, 0.78)');
      hubHalo.addColorStop(0.5, 'rgba(229, 192, 123, 0.22)');
      hubHalo.addColorStop(1, 'transparent');
      ctx.fillStyle = hubHalo;
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, 28 * hubPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(hub.x, hub.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#F3D998';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(2, 7, 17, 0.9)';
      ctx.strokeText('HOLLIS 04042', hub.x, hub.y - 14);
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('HOLLIS 04042', hub.x, hub.y - 14);

      if (!prefersReducedMotion) {
        animFrame = window.requestAnimationFrame(draw);
      }
    };

    animFrame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animFrame);
      resizeObserver?.disconnect();
    };
  }, [countyStats, activeCountyId, zoom]);

  const handleCanvasPointer = (
    e: React.MouseEvent<HTMLCanvasElement>,
    isClick: boolean
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const project = createMapProjector(rect.width, rect.height, zoom);

    let closestId: string | null = null;
    let minDist = 36;

    for (const { county, style } of countyStats) {
      const pt = project(style.lon, style.lat);
      const dist = Math.hypot(mx - pt.x, my - pt.y);
      if (dist < minDist) {
        minDist = dist;
        closestId = county.id;
      }
    }

    // Also allow hovering/clicking the Portland, ME dot to select Cumberland County
    const portlandPt = project(PORTLAND_GEO[0], PORTLAND_GEO[1]);
    if (Math.hypot(mx - portlandPt.x, my - portlandPt.y) < minDist) {
      closestId = 'cumberland-me';
    }

    if (isClick) {
      if (closestId) {
        onSelectCounty(closestId);
      } else if (onJumpToZips) {
        onJumpToZips();
      } else {
        onSelectCounty(null);
      }
    } else {
      setHoveredCountyId(closestId);
    }
  };

  return (
    <div className="gloss-surface rounded-xl overflow-hidden flex flex-col">
      {/* Header bar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-sky-300/15 flex flex-wrap items-center justify-between gap-3 bg-[#050E1D]/85">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono text-xs font-bold text-[#DFC38C] px-2 py-0.5 rounded bg-[#DFC38C]/10 border border-[#DFC38C]/35 shrink-0">
            01
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate">
              Southern Maine &amp; NH Live Dispatch Map
            </h3>
            <p className="text-xs text-slate-400 truncate">
              Interactive 7-county coverage network overlaid on Southern ME &amp; Seacoast NH
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out network map"
            className="gloss-btn-secondary w-8 h-8 rounded-lg inline-flex items-center justify-center"
          >
            <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              if (onResetSelection) onResetSelection();
              else onSelectCounty(null);
            }}
            aria-label="Reset network map view"
            className="gloss-btn-secondary px-2.5 h-8 rounded-lg text-[11px] font-mono font-semibold inline-flex items-center gap-1 tabular-nums"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>{Math.round(zoom * 100)}%</span>
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in network map"
            className="gloss-btn-secondary w-8 h-8 rounded-lg inline-flex items-center justify-center"
          >
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Canvas & Floating Interactive County Legend */}
      <div
        ref={wrapperRef}
        className="relative h-[340px] sm:h-[380px] w-full overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => handleCanvasPointer(e, false)}
          onMouseLeave={() => setHoveredCountyId(null)}
          onClick={(e) => handleCanvasPointer(e, true)}
          role="img"
          aria-label="Animated interactive Southern Maine and New Hampshire map overlaid with live process serving coverage clusters across 7 counties centered on Hollis Center, 04042"
          className="w-full h-full block cursor-pointer"
        />

        {/* Floating Meridian-style Cluster Legend Overlay (Desktop/Tablet) */}
        <div className="hidden sm:flex flex-col gap-1 absolute top-3 left-3 bg-[#040B16]/85 backdrop-blur-md border border-sky-300/20 rounded-lg p-2.5 max-w-[168px]">
          <p className="text-[10px] font-mono font-semibold text-slate-400 pb-1 border-b border-sky-300/15">
            County Clusters
          </p>
          {countyStats.map(({ county, zipCount, style }) => {
            const isSelected = selectedCountyId === county.id;
            return (
              <button
                key={county.id}
                type="button"
                onClick={() => onSelectCounty(county.id)}
                onMouseEnter={() => setHoveredCountyId(county.id)}
                onMouseLeave={() => setHoveredCountyId(null)}
                className={`flex items-center justify-between gap-2 px-1.5 py-1 rounded text-left text-[11px] font-mono transition-colors ${
                  isSelected
                    ? 'bg-sky-400/20 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: style.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{county.county.replace(' County', '')}</span>
                </span>
                <span className="text-slate-400 tabular-nums shrink-0">{zipCount}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom Interactive Readout Strip */}
        <div className="absolute inset-x-0 bottom-0 px-4 py-2.5 bg-gradient-to-t from-[#030812] via-[#030812]/90 to-transparent flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          {activeCountyObj ? (
            <div className="flex items-center gap-2 text-sky-100">
              <Crosshair
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: activeCountyObj.style.color }}
                aria-hidden="true"
              />
              <span>
                <strong className="text-white">
                  {activeCountyObj.county.county}, {activeCountyObj.county.stateAbbr}
                </strong>{' '}
                · {activeCountyObj.zipCount} ZIPs ·{' '}
                {activeCountyObj.county.coverageType === 'full'
                  ? 'Full County Flat Rate'
                  : 'Selected Flat-Rate Zone'}
              </span>
            </div>
          ) : (
            <span className="text-slate-300 tabular-nums">
              Zoom {Math.round(zoom * 100)}% · 7 counties · {totalZips} flat-rate ZIPs · Click map to view ZIP codes ↓
            </span>
          )}

          {selectedCountyId ? (
            <button
              type="button"
              onClick={() => (onResetSelection ? onResetSelection() : onSelectCounty(null))}
              className="text-[#DFC38C] hover:text-white underline underline-offset-2"
            >
              Show all counties
            </button>
          ) : (
            onJumpToZips && (
              <button
                type="button"
                onClick={onJumpToZips}
                className="text-[#DFC38C] hover:text-white underline underline-offset-2"
              >
                All ZIP codes ↓
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
