import React, { useEffect, useRef, useState } from 'react';
import { MAP_HEIGHT, MAP_WIDTH } from '../data/italyMapData';
import {
  computeCountryStrength,
  getDivisionTemplateLabel,
  getVisibleNavies,
  getVisibleProvinceIds,
} from '../engine/rules';
import {
  Division,
  GameState,
  MapMode,
  PlanDrawMode,
  Point,
  Province,
  SeaZone,
  TerrainType,
  UnitType,
} from '../types/game';
import { UnitTypeIcon } from './FlagsAndIcons';

interface ItalyMapCanvasProps {
  gameState: GameState;
  planDrawMode: PlanDrawMode;
  hoveredFormableStateIds?: string[];
  onSetMapMode: (mode: MapMode) => void;
  onSelectProvince: (provinceId: string) => void;
  onMoveDivisionsTo: (provinceId: string) => void;
  onPlanProvinceClick: (provinceId: string) => void;
  onSelectSeaZone?: (seaZoneId: string) => void;
}

// Softer / lighter Mountain and Forest terrain tones so country colors read effortlessly
const TERRAIN_COLORS: Record<TerrainType, string> = {
  Mountains: '#a8a298',
  Plains: '#90aa68',
  City: '#b2a99c',
  Forest: '#739e7c',
  Beach: '#d9c796',
};

function pointInPolygon(pt: Point, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawMiniFlagCanvas(
  ctx: CanvasRenderingContext2D,
  flagId: string,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  switch (flagId) {
    case 'italy':
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x, y, w / 3, h);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + w / 3, y, w / 3, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + (2 * w) / 3, y, w / 3, h);
      break;
    case 'lombardy':
    case 'padania':
      ctx.fillStyle = '#15803d';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'piedmont':
    case 'kingdom_of_savoy':
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + w * 0.4, y, w * 0.2, h);
      ctx.fillRect(x, y + h * 0.38, w, h * 0.24);
      break;
    case 'veneto':
    case 'venetia_lombardy':
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + w * 0.18, y + h * 0.25, w * 0.35, h * 0.5);
      break;
    case 'sicily':
    case 'kingdom_of_sicily':
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      break;
    case 'sardinia':
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + w * 0.4, y, w * 0.2, h);
      ctx.fillRect(x, y + h * 0.38, w, h * 0.24);
      break;
    case 'liguria':
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x, y, w / 3, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + w / 3, y, w / 3, h);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(x + (2 * w) / 3, y, w / 3, h);
      break;
    case 'tuscany':
    case 'apulia':
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, y, w, h * 0.22);
      ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
      break;
    case 'lazio':
    case 'campania':
    case 'kingdom_of_naples':
    case 'basilicata':
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(x + w * 0.28, y + h * 0.22, w * 0.44, h * 0.56);
      break;
    case 'emilia_romagna':
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x + w * 0.25, y + h * 0.18, w * 0.5, h * 0.48);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + w * 0.25, y + h * 0.72, w * 0.5, h * 0.14);
      break;
    case 'aosta_valley':
      ctx.fillStyle = '#111827';
      ctx.fillRect(x, y, w * 0.5, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + w * 0.5, y, w * 0.5, h);
      break;
    case 'trentino':
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, w, h * 0.5);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x, y + h * 0.5, w, h * 0.5);
      break;
    case 'friuli':
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'papal_state':
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x, y, w * 0.5, h);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + w * 0.5, y, w * 0.5, h);
      break;
    case 'central_italian_republic':
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(x, y, w, h / 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y + h / 3, w, h / 3);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x, y + (2 * h) / 3, w, h / 3);
      break;
    case 'greater_lombardy':
      ctx.fillStyle = '#166534';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'ligurian_maritime_empire':
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + w * 0.4, y, w * 0.2, h);
      ctx.fillRect(x, y + h * 0.38, w, h * 0.24);
      break;
    case 'roman_republic':
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x + w * 0.2, y + h * 0.25, w * 0.6, h * 0.5);
      break;
    case 'greater_naples':
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(x, y + h * 0.33, w, h * 0.34);
      break;
    case 'united_italian_isles':
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, w * 0.5, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + w * 0.5, y, w * 0.5, h);
      break;
    default:
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x + w * 0.28, y + h * 0.25, w * 0.44, h * 0.5);
      break;
  }

  ctx.restore();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.lineWidth = 0.55;
  ctx.strokeRect(x, y, w, h);
}

function drawUnitSymbolCanvas(
  ctx: CanvasRenderingContext2D,
  unitType: UnitType,
  cx: number,
  cy: number,
  s: number
) {
  ctx.save();
  ctx.strokeStyle = '#f8fafc';
  ctx.fillStyle = '#f8fafc';
  ctx.lineWidth = Math.max(0.7, s * 0.16);
  ctx.lineCap = 'round';

  if (unitType === 'MBT') {
    ctx.fillRect(cx - s * 0.48, cy + s * 0.05, s * 0.96, s * 0.28);
    ctx.fillRect(cx - s * 0.28, cy - s * 0.25, s * 0.5, s * 0.3);
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.15, cy - s * 0.1);
    ctx.lineTo(cx + s * 0.55, cy - s * 0.1);
    ctx.stroke();
  } else if (unitType === 'Motorized') {
    ctx.fillRect(cx - s * 0.45, cy - s * 0.22, s * 0.68, s * 0.38);
    ctx.beginPath();
    ctx.arc(cx - s * 0.24, cy + s * 0.24, s * 0.14, 0, Math.PI * 2);
    ctx.arc(cx + s * 0.24, cy + s * 0.24, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (unitType === 'Marine') {
    ctx.strokeStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.36);
    ctx.lineTo(cx, cy + s * 0.32);
    ctx.moveTo(cx - s * 0.26, cy - s * 0.12);
    ctx.lineTo(cx + s * 0.26, cy - s * 0.12);
    ctx.moveTo(cx - s * 0.35, cy + s * 0.12);
    ctx.quadraticCurveTo(cx, cy + s * 0.45, cx + s * 0.35, cy + s * 0.12);
    ctx.stroke();
  } else if (unitType === 'Mountaineer') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.48, cy + s * 0.32);
    ctx.lineTo(cx, cy - s * 0.36);
    ctx.lineTo(cx + s * 0.48, cy + s * 0.32);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.36, cy - s * 0.32);
    ctx.lineTo(cx + s * 0.36, cy + s * 0.32);
    ctx.moveTo(cx + s * 0.36, cy - s * 0.32);
    ctx.lineTo(cx - s * 0.36, cy + s * 0.32);
    ctx.stroke();
  }
  ctx.restore();
}

function distPointToSegSq(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-6) return (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const px = a.x + t * dx;
  const py = a.y + t * dy;
  return (p.x - px) ** 2 + (p.y - py) ** 2;
}

function findNeighborOnEdge(
  prov: Province,
  a: Point,
  b: Point,
  provincesMap: Record<string, Province>
): Province | null {
  const mx = (a.x + b.x) * 0.5;
  const my = (a.y + b.y) * 0.5;
  const mid = { x: mx, y: my };
  const thrSq = 1.65 * 1.65;

  for (const nid of prov.neighbors) {
    const np = provincesMap[nid];
    if (!np) continue;
    const poly = np.polygon;
    for (let i = 0; i < poly.length; i++) {
      if (distPointToSegSq(mid, poly[i], poly[(i + 1) % poly.length]) <= thrSq) {
        return np;
      }
    }
  }
  return null;
}

function getStrengthColor(ratio: number): string {
  const t = Math.max(0, Math.min(1, ratio));
  if (t < 0.5) {
    const k = t * 2;
    const r = Math.round(59 + k * (245 - 59));
    const g = Math.round(130 + k * (158 - 130));
    const b = Math.round(246 + k * (11 - 246));
    return `rgb(${r}, ${g}, ${b})`;
  }
  const k = (t - 0.5) * 2;
  const r = Math.round(245 + k * (220 - 245));
  const g = Math.round(158 + k * (38 - 158));
  const b = Math.round(11 + k * (38 - 11));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawWrappedCountryText(
  ctx: CanvasRenderingContext2D,
  text: string,
  provs: Province[],
  baseFontSize: number
) {
  if (provs.length === 0 || !text) return;

  // Compute centroid & dominant principal axis across controlled provinces
  const n = provs.length;
  let mx = 0;
  let my = 0;
  for (const p of provs) {
    mx += p.centroid.x;
    my += p.centroid.y;
  }
  mx /= n;
  my /= n;

  let cxx = 0;
  let cxy = 0;
  let cyy = 0;
  for (const p of provs) {
    const dx = p.centroid.x - mx;
    const dy = p.centroid.y - my;
    cxx += dx * dx;
    cxy += dx * dy;
    cyy += dy * dy;
  }

  let angle = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
  let ux = Math.cos(angle);
  let uy = Math.sin(angle);

  // Keep reading direction strictly left-to-right (or bottom-to-top for steep vertical territories)
  if (ux < 0.08 && Math.abs(ux) < 0.28) {
    // Near-vertical axis: prefer upward-right (-72 deg to -90 deg)
    if (uy > 0) {
      ux = -ux;
      uy = -uy;
    }
  } else if (ux < 0) {
    ux = -ux;
    uy = -uy;
  }
  // Nudge pure vertical slightly so cos > 0 consistently
  if (ux < 0.08) {
    ux = 0.16;
    uy = uy >= 0 ? 0.987 : -0.987;
    const norm = Math.hypot(ux, uy);
    ux /= norm;
    uy /= norm;
  }

  // Orthogonal normal pointing "upward" relative to text reading axis
  const nx = -uy;
  const ny = ux;

  // Measure actual extent along axis & normal inside the country's provinces
  let minT = Infinity;
  let maxT = -Infinity;
  let midNSum = 0;
  let midCount = 0;

  for (const p of provs) {
    const dx = p.centroid.x - mx;
    const dy = p.centroid.y - my;
    const t = dx * ux + dy * uy;
    const s = dx * nx + dy * ny;
    if (t < minT) minT = t;
    if (t > maxT) maxT = t;
    // Include outer polygon vertices for compact territories
    for (const v of p.polygon) {
      const vt = (v.x - mx) * ux + (v.y - my) * uy;
      if (vt < minT) minT = vt;
      if (vt > maxT) maxT = vt;
    }
    if (Math.abs(t) <= Math.max(18, (maxT - minT) * 0.28)) {
      midNSum += s;
      midCount++;
    }
  }

  const span = Math.max(26, (maxT - minT) * 0.84);
  const half = span * 0.5;
  const avgMidN = midCount > 0 ? midNSum / midCount : 0;
  // Gentle bounded curve following the country's natural bend without ever reversing tangent
  const curveBend = Math.max(-span * 0.16, Math.min(span * 0.16, avgMidN * 0.85));

  const p0: Point = { x: mx - ux * half, y: my - uy * half };
  const p2: Point = { x: mx + ux * half, y: my + uy * half };
  const p1: Point = { x: mx + nx * curveBend, y: my + ny * curveBend };

  const sampleBezier = (t: number): Point => {
    const mt = 1 - t;
    return {
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
    };
  };
  const tangentBezier = (t: number): Point => ({
    x: 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
    y: 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
  });

  const samples: { t: number; pt: Point; len: number }[] = [];
  let totalLen = 0;
  let prevPt = sampleBezier(0);
  samples.push({ t: 0, pt: prevPt, len: 0 });
  const STEPS = 32;
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const pt = sampleBezier(t);
    totalLen += Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y);
    samples.push({ t, pt, len: totalLen });
    prevPt = pt;
  }

  ctx.save();
  let fontSize = baseFontSize;
  ctx.font = `700 ${fontSize.toFixed(1)}px "Cinzel", Georgia, serif`;
  let totalTextW = ctx.measureText(text).width;

  // Shrink font size smoothly until full text comfortably fits inside territory curve (no character overlap!)
  const maxAllowedW = Math.max(20, totalLen * 0.92);
  while (totalTextW > maxAllowedW && fontSize > 5.2) {
    fontSize = Math.max(5.2, fontSize * Math.min(0.92, (maxAllowedW / totalTextW) * 0.96));
    ctx.font = `700 ${fontSize.toFixed(1)}px "Cinzel", Georgia, serif`;
    totalTextW = ctx.measureText(text).width;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
  ctx.lineWidth = Math.max(1.8, fontSize * 0.28);
  ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';

  // Place each glyph proportionally by its real pixel width centered on the arc
  const drawLen = Math.min(totalLen, totalTextW);
  const startOffset = (totalLen - drawLen) * 0.5;
  const scaleFactor = totalTextW > 0 ? drawLen / totalTextW : 1;

  let charStart = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const cw = ctx.measureText(ch).width * scaleFactor;
    const targetDist = Math.max(0, Math.min(totalLen, startOffset + charStart + cw * 0.5));
    charStart += cw;

    let segIdx = 0;
    while (segIdx < samples.length - 2 && samples[segIdx + 1].len < targetDist) {
      segIdx++;
    }
    const sA = samples[segIdx];
    const sB = samples[segIdx + 1];
    const segLen = Math.max(0.001, sB.len - sA.len);
    const frac = (targetDist - sA.len) / segLen;
    const tCurve = sA.t + (sB.t - sA.t) * frac;
    const pt = sampleBezier(tCurve);
    const tang = tangentBezier(tCurve);
    const rot = Math.atan2(tang.y, tang.x);

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(rot);
    ctx.strokeText(ch, 0, 0);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

export const ItalyMapCanvas: React.FC<ItalyMapCanvasProps> = ({
  gameState,
  planDrawMode,
  hoveredFormableStateIds = [],
  onSetMapMode,
  onSelectProvince,
  onMoveDivisionsTo,
  onPlanProvinceClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [hoveredProvId, setHoveredProvId] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [canvasSize, setCanvasSize] = useState<{ w: number; h: number }>({ w: 1440, h: 900 });
  const [view, setView] = useState<{ scale: number; ox: number; oy: number }>({
    scale: 0.78,
    ox: 340,
    oy: 20,
  });
  const hasFittedRef = useRef(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origOx: number;
    origOy: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origOx: 0,
    origOy: 0,
    moved: false,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setCanvasSize({ w, h });
        if (!hasFittedRef.current) {
          hasFittedRef.current = true;
          const fitScale = Math.min((w - 40) / MAP_WIDTH, (h - 70) / MAP_HEIGHT);
          const scale = Math.max(0.55, Math.min(1.4, fitScale));
          const ox = (w - MAP_WIDTH * scale) * 0.5;
          const oy = (h - MAP_HEIGHT * scale) * 0.5 + 14;
          setView({ scale, ox, oy });
        }
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const screenToMap = (clientX: number, clientY: number): Point => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - view.ox) / view.scale,
      y: (sy - view.oy) / view.scale,
    };
  };

  const findProvinceAt = (mapPt: Point): Province | null => {
    for (const p of Object.values(gameState.provinces)) {
      if (Math.hypot(p.centroid.x - mapPt.x, p.centroid.y - mapPt.y) > 45) continue;
      if (pointInPolygon(mapPt, p.polygon)) return p;
    }
    return null;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Mediterranean Sea Gradient
    const seaGrad = ctx.createLinearGradient(0, 0, cw, ch);
    seaGrad.addColorStop(0, '#0a3a6b');
    seaGrad.addColorStop(0.5, '#0e4d8c');
    seaGrad.addColorStop(1, '#082f59');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, cw, ch);

    ctx.translate(view.ox, view.oy);
    ctx.scale(view.scale, view.scale);

    // 2. Sea Zones
    const seaZones: SeaZone[] = Object.values(gameState.seaZones);
    for (const sz of seaZones) {
      ctx.beginPath();
      sz.polygon.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(29, 108, 184, 0.18)';
      ctx.fill();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.font = 'italic 600 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sz.name.toUpperCase(), sz.centroid.x, sz.centroid.y);
    }

    const visibleProvs = getVisibleProvinceIds(gameState, gameState.playerCountryId);
    const provinces = Object.values(gameState.provinces);
    const hoveredFormableSet = new Set(hoveredFormableStateIds);

    // Precompute strength map when in strength mapMode
    const strengthMap: Record<string, number> = {};
    let maxStrength = 1;
    if (gameState.mapMode === 'strength') {
      for (const c of Object.values(gameState.countries)) {
        if (c.isEliminated) continue;
        const str = computeCountryStrength(gameState, c.id);
        strengthMap[c.id] = str;
        if (str > maxStrength) maxStrength = str;
      }
    }

    // 3. Province Terrain + Map Mode Color Fill (Political / Faction / Country Strength)
    for (const prov of provinces) {
      ctx.beginPath();
      prov.polygon.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();

      const controller = gameState.countries[prov.controllerId];
      let fillColor = controller ? controller.color : '#64748b';
      if (gameState.mapMode === 'faction') {
        const fac = controller?.factionId ? gameState.factions[controller.factionId] : null;
        fillColor = fac ? fac.color : '#475569';
      } else if (gameState.mapMode === 'strength') {
        const ratio = controller ? (strengthMap[controller.id] || 0) / maxStrength : 0;
        fillColor = getStrengthColor(ratio);
      }

      ctx.save();
      if (gameState.mapMode !== 'political') {
        ctx.fillStyle = fillColor;
        ctx.globalAlpha = 0.86;
        ctx.fill();
      } else if (prov.terrain === 'Mountains' || prov.terrain === 'Forest') {
        ctx.fillStyle = fillColor;
        ctx.globalAlpha = 0.78;
        ctx.fill();
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = TERRAIN_COLORS[prov.terrain];
        ctx.fill();
      } else {
        ctx.fillStyle = TERRAIN_COLORS[prov.terrain];
        ctx.fill();
        if (controller) {
          ctx.globalAlpha = 0.56;
          ctx.fillStyle = fillColor;
          ctx.fill();
        }
      }
      ctx.restore();

      // Subtle terrain micro-texture hint in political mode
      if (gameState.mapMode === 'political') {
        if (prov.terrain === 'Mountains') {
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.beginPath();
          ctx.moveTo(prov.centroid.x - 4, prov.centroid.y + 3);
          ctx.lineTo(prov.centroid.x, prov.centroid.y - 3.5);
          ctx.lineTo(prov.centroid.x + 4, prov.centroid.y + 3);
          ctx.fill();
        } else if (prov.terrain === 'Forest') {
          ctx.fillStyle = 'rgba(15, 55, 25, 0.14)';
          ctx.beginPath();
          ctx.arc(prov.centroid.x - 2.2, prov.centroid.y, 1.8, 0, Math.PI * 2);
          ctx.arc(prov.centroid.x + 2.2, prov.centroid.y + 1.5, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (hoveredFormableSet.has(prov.stateId)) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.fill();
      }

      if (prov.id === gameState.selectedProvinceId) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fill();
      } else if (prov.id === hoveredProvId) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fill();
      }

      // Fog of War
      if (gameState.phase !== 'title' && !visibleProvs.has(prov.id)) {
        ctx.save();
        ctx.fillStyle = 'rgba(156, 163, 175, 0.22)';
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 0.85;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // 4. Coastlines, State Borders & National Borders (every polygon edge verified cleanly)
    const stateEdges: [Point, Point][] = [];
    const countryEdges: [Point, Point][] = [];
    const coastEdges: [Point, Point][] = [];

    for (const prov of provinces) {
      const poly = prov.polygon;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        const np = findNeighborOnEdge(prov, a, b, gameState.provinces);
        if (!np) {
          coastEdges.push([a, b]);
          continue;
        }
        if (prov.id >= np.id) continue;
        if (prov.controllerId !== np.controllerId) {
          countryEdges.push([a, b]);
        } else if (prov.stateId !== np.stateId) {
          stateEdges.push([a, b]);
        }
      }
    }

    // Coastline & Alpine outer border
    if (coastEdges.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const [a, b] of coastEdges) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Internal State Borders
    if (stateEdges.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.95;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const [a, b] of stateEdges) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Country / National Borders (dark casing + subtle bright seam so always visible against any color)
    if (countryEdges.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (const [a, b] of countryEdges) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(241, 245, 249, 0.42)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (const [a, b] of countryEdges) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4a. Highlighted Formable States Outline on Hover
    if (hoveredFormableSet.size > 0) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (const sid of hoveredFormableSet) {
        const fst = gameState.states[sid];
        if (!fst) continue;
        for (const pid of fst.provinceIds) {
          const p = gameState.provinces[pid];
          if (!p) continue;
          const poly = p.polygon;
          for (let i = 0; i < poly.length; i++) {
            const a = poly[i];
            const b = poly[(i + 1) % poly.length];
            const np = findNeighborOnEdge(p, a, b, gameState.provinces);
            if (!np || !hoveredFormableSet.has(np.stateId)) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }
      ctx.restore();
    }

    // 4b. Thick Yellow Outline around Selected State's outer boundary
    if (gameState.selectedProvinceId) {
      const selProv = gameState.provinces[gameState.selectedProvinceId];
      if (selProv) {
        const selState = gameState.states[selProv.stateId];
        if (selState) {
          const stateProvSet = new Set(selState.provinceIds);
          ctx.save();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3.6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          for (const pid of selState.provinceIds) {
            const p = gameState.provinces[pid];
            if (!p) continue;
            const poly = p.polygon;
            for (let i = 0; i < poly.length; i++) {
              const a = poly[i];
              const b = poly[(i + 1) % poly.length];
              const np = findNeighborOnEdge(p, a, b, gameState.provinces);
              if (!np || !stateProvSet.has(np.id)) {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
          }
          ctx.restore();
        }
      }
    }

    // 5. General Plans: Colored Border Frontline, Backlines, Offensive Arrows
    for (const gen of Object.values(gameState.generals)) {
      if (gen.countryId !== gameState.playerCountryId) continue;

      if (gen.frontlineTargetCountryId) {
        const lineColor = gen.frontlineColor || '#38bdf8';
        ctx.save();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3.6;
        ctx.lineCap = 'round';

        // Highlight exact shared border edges between player country and target country
        for (const pid of gen.frontlineProvinces) {
          const p = gameState.provinces[pid];
          if (!p) continue;
          const poly = p.polygon;
          for (let i = 0; i < poly.length; i++) {
            const a = poly[i];
            const b = poly[(i + 1) % poly.length];
            const np = findNeighborOnEdge(p, a, b, gameState.provinces);
            if (np && np.controllerId === gen.frontlineTargetCountryId) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      if (gen.backlineProvinces.length > 0) {
        ctx.beginPath();
        gen.backlineProvinces.forEach((pid, idx) => {
          const p = gameState.provinces[pid];
          if (!p) return;
          if (idx === 0) ctx.moveTo(p.centroid.x, p.centroid.y);
          else ctx.lineTo(p.centroid.x, p.centroid.y);
        });
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.setLineDash([]);

        for (const pid of gen.backlineProvinces) {
          const p = gameState.provinces[pid];
          if (!p) continue;
          ctx.fillStyle = '#3b82f6';
          ctx.beginPath();
          ctx.arc(p.centroid.x, p.centroid.y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (gen.offensiveTargetProvinces.length > 0 && gen.frontlineProvinces.length > 0) {
        const startProv =
          gameState.provinces[gen.frontlineProvinces[Math.floor(gen.frontlineProvinces.length / 2)]];
        const endProv =
          gameState.provinces[gen.offensiveTargetProvinces[gen.offensiveTargetProvinces.length - 1]];
        if (startProv && endProv) {
          const sx = startProv.centroid.x;
          const sy = startProv.centroid.y;
          const ex = endProv.centroid.x;
          const ey = endProv.centroid.y;
          const ang = Math.atan2(ey - sy, ex - sx);

          ctx.save();
          ctx.strokeStyle = gen.offensiveActive ? '#f97316' : '#fbbf24';
          ctx.fillStyle = gen.offensiveActive ? '#f97316' : '#fbbf24';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex - 9 * Math.cos(ang - 0.45), ey - 9 * Math.sin(ang - 0.45));
          ctx.lineTo(ex - 9 * Math.cos(ang + 0.45), ey - 9 * Math.sin(ang + 0.45));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // 5b. Wrapped Country Names curving across controlled territory
    const provsByController: Record<string, Province[]> = {};
    for (const prov of provinces) {
      if (!provsByController[prov.controllerId]) provsByController[prov.controllerId] = [];
      provsByController[prov.controllerId].push(prov);
    }
    for (const [cid, list] of Object.entries(provsByController)) {
      const country = gameState.countries[cid];
      if (!country || country.isEliminated || list.length === 0) continue;
      const fontSize = Math.max(6.8, Math.min(13.5, 5.8 + Math.sqrt(list.length) * 0.65));
      drawWrappedCountryText(ctx, country.name.toUpperCase(), list, fontSize);
    }

    // 6. Capitals, Big Cities & Zoom-aware Secondary Cities (100+ cities total)
    for (const prov of provinces) {
      if (!prov.city) continue;
      const { x, y, name, isCapital, isBigCity } = prov.city;
      const owner = gameState.countries[prov.ownerId];
      const isActiveCapital =
        isCapital &&
        !!owner &&
        !owner.isEliminated &&
        owner.capitalProvinceId === prov.id &&
        prov.ownerId === prov.regionId;

      if (isActiveCapital) {
        drawStar(ctx, x, y - 5, 4.8, 2.1);
        ctx.fillStyle = '#fde047';
        ctx.fill();
        ctx.strokeStyle = '#422006';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ctx.font = '700 8.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.strokeText(name, x, y - 11.5);
        ctx.fillStyle = '#fef08a';
        ctx.fillText(name, x, y - 11.5);
      } else if (isCapital) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.8;
        ctx.fillRect(x - 2.8, y - 4 - 2.8, 5.6, 5.6);
        ctx.strokeRect(x - 2.8, y - 4 - 2.8, 5.6, 5.6);

        ctx.font = '600 7.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.lineWidth = 2.1;
        ctx.strokeText(name, x, y - 9.5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(name, x, y - 9.5);
      } else {
        const dotR = isBigCity ? 2.6 : 1.7;
        ctx.beginPath();
        ctx.arc(x, y - 4, dotR, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.65;
        ctx.stroke();

        if (isBigCity || view.scale >= 1.15) {
          ctx.font = isBigCity
            ? '600 7.2px "Plus Jakarta Sans", sans-serif'
            : '500 6.2px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
          ctx.lineWidth = 1.9;
          ctx.strokeText(name, x, y - 7.8);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(name, x, y - 7.8);
        }
      }
    }

    // 7. Divisions on Map (with Movement Arrows + Small Country Flag)
    if (gameState.phase !== 'title') {
      const divsByProv: Record<string, Division[]> = {};
      for (const div of Object.values(gameState.divisions)) {
        if (!visibleProvs.has(div.provinceId)) continue;
        if (!divsByProv[div.provinceId]) divsByProv[div.provinceId] = [];
        divsByProv[div.provinceId].push(div);
      }

      // Draw movement arrows first so unit tokens sit cleanly above them
      for (const divs of Object.values(divsByProv)) {
        const drawnTargets = new Set<string>();
        for (const d of divs) {
          if (!d.targetProvinceId || drawnTargets.has(d.targetProvinceId)) continue;
          drawnTargets.add(d.targetProvinceId);
          const fromP = gameState.provinces[d.provinceId];
          const toP = gameState.provinces[d.targetProvinceId];
          if (!fromP || !toP) continue;

          const sx = fromP.centroid.x;
          const sy = fromP.centroid.y + 3.5;
          const ex = toP.centroid.x;
          const ey = toP.centroid.y + 3.5;
          const ang = Math.atan2(ey - sy, ex - sx);
          const arrowColor = d.countryId === gameState.playerCountryId ? '#4ade80' : '#f87171';

          ctx.save();
          ctx.strokeStyle = arrowColor;
          ctx.fillStyle = arrowColor;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex - 5.5 * Math.cos(ang - 0.45), ey - 5.5 * Math.sin(ang - 0.45));
          ctx.lineTo(ex - 5.5 * Math.cos(ang + 0.45), ey - 5.5 * Math.sin(ang + 0.45));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      for (const [pid, divs] of Object.entries(divsByProv)) {
        const prov = gameState.provinces[pid];
        if (!prov) continue;
        const primary = divs[0];
        const country = gameState.countries[primary.countryId];
        if (!country) continue;

        const isSelected = divs.some((d) => gameState.selectedDivisionIds.includes(d.id));
        const hasEncircled = divs.some((d) => d.isEncircled);

        // Compact token + mini country flag (total footprint smaller than smallest province)
        const flagW = 6.5;
        const flagH = 4.6;
        const w = 10.5;
        const h = 7.8;
        const cx = prov.centroid.x + 2.5;
        const cy = prov.centroid.y + 3.5;

        ctx.save();
        drawMiniFlagCanvas(ctx, country.flagId, cx - w / 2 - flagW - 1, cy - flagH / 2, flagW, flagH);

        ctx.fillStyle = country.color;
        ctx.strokeStyle = isSelected ? '#fde047' : '#020617';
        ctx.lineWidth = isSelected ? 1.5 : 0.9;
        ctx.beginPath();
        ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 1.8);
        ctx.fill();
        ctx.stroke();

        drawUnitSymbolCanvas(ctx, primary.majorityUnit, cx - (divs.length > 1 ? 1.5 : 0), cy, 5.6);

        if (divs.length > 1) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 5.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`${divs.length}`, cx + w / 2 - 1, cy + 2);
        }

        const avgOrgRatio =
          divs.reduce((a, d) => a + d.organization / Math.max(1, d.maxOrganization), 0) /
          divs.length;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - w / 2, cy + h / 2 + 0.6, w, 1.4);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(cx - w / 2, cy + h / 2 + 0.6, w * Math.max(0, Math.min(1, avgOrgRatio)), 1.4);

        if (hasEncircled) {
          const rx = cx + w / 2 + 1.3;
          const ry = cy - 2.8;
          ctx.fillStyle = '#dc2626';
          ctx.strokeStyle = '#fecaca';
          ctx.lineWidth = 0.6;
          ctx.fillRect(rx, ry, 5, 5);
          ctx.strokeRect(rx, ry, 5, 5);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 5, ry + 5);
          ctx.moveTo(rx + 5, ry);
          ctx.lineTo(rx, ry + 5);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 8. Land Battle Bubbles
    for (const battle of Object.values(gameState.landBattles)) {
      const fromP = gameState.provinces[battle.fromProvinceId];
      const toP = gameState.provinces[battle.toProvinceId];
      if (!fromP || !toP) continue;
      if (!visibleProvs.has(fromP.id) && !visibleProvs.has(toP.id)) continue;

      const mx = (fromP.centroid.x + toP.centroid.x) * 0.5;
      const my = (fromP.centroid.y + toP.centroid.y) * 0.5;
      const ang = Math.atan2(toP.centroid.y - fromP.centroid.y, toP.centroid.x - fromP.centroid.x);

      const playerWinning =
        (battle.attackerCountryId === gameState.playerCountryId && battle.progress >= 50) ||
        (battle.defenderCountryId === gameState.playerCountryId && battle.progress < 50);

      ctx.save();
      ctx.strokeStyle = '#fef08a';
      ctx.fillStyle = '#fef08a';
      ctx.lineWidth = 1.3;
      const ax1 = mx - Math.cos(ang) * 9;
      const ay1 = my - Math.sin(ang) * 9;
      const ax2 = mx + Math.cos(ang) * 9;
      const ay2 = my + Math.sin(ang) * 9;
      ctx.beginPath();
      ctx.moveTo(ax1, ay1);
      ctx.lineTo(ax2, ay2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax2, ay2);
      ctx.lineTo(ax2 - 4 * Math.cos(ang - 0.5), ay2 - 4 * Math.sin(ang - 0.5));
      ctx.lineTo(ax2 - 4 * Math.cos(ang + 0.5), ay2 - 4 * Math.sin(ang + 0.5));
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = playerWinning ? '#15803d' : '#b91c1c';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.roundRect(mx - 6.5, my - 4.8, 13, 9.6, 4.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 6.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${battle.progress}`, mx, my + 0.3);
      ctx.restore();
    }

    // 9. Visible Navies
    if (gameState.phase !== 'title') {
      const visibleNavies = getVisibleNavies(gameState, gameState.playerCountryId);
      const naviesByZone: Record<string, typeof visibleNavies> = {};
      for (const n of visibleNavies) {
        if (!naviesByZone[n.seaZoneId]) naviesByZone[n.seaZoneId] = [];
        naviesByZone[n.seaZoneId].push(n);
      }

      for (const [zoneId, list] of Object.entries(naviesByZone)) {
        const sz = gameState.seaZones[zoneId];
        if (!sz) continue;
        list.forEach((n, idx) => {
          const c = gameState.countries[n.countryId];
          const nx = sz.centroid.x + (idx - (list.length - 1) * 0.5) * 16;
          const ny = sz.centroid.y + 12;
          ctx.save();
          ctx.fillStyle = c?.color || '#334155';
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(nx - 6, ny);
          ctx.lineTo(nx + 6, ny);
          ctx.lineTo(nx + 4, ny + 4.5);
          ctx.lineTo(nx - 4, ny + 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.font = '600 6px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${n.carriers + n.battleships + n.destroyers}`, nx, ny - 2);
          ctx.restore();
        });
      }

      for (const nb of Object.values(gameState.navalBattles)) {
        const sz = gameState.seaZones[nb.seaZoneId];
        if (!sz) continue;
        ctx.save();
        ctx.fillStyle = '#1d4ed8';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(sz.centroid.x - 8, sz.centroid.y + 20, 16, 10, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '700 6.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${nb.progress}`, sz.centroid.x, sz.centroid.y + 25);
        ctx.restore();
      }
    }

    ctx.restore();
  }, [gameState, hoveredProvId, hoveredFormableStateIds, view, canvasSize]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button === 0 || e.button === 1) {
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origOx: view.ox,
        origOy: view.oy,
        moved: false,
      };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setCursorPos({ x: e.clientX, y: e.clientY });
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 5) {
        dragRef.current.moved = true;
        setView((v) => ({
          ...v,
          ox: dragRef.current.origOx + dx,
          oy: dragRef.current.origOy + dy,
        }));
      }
      return;
    }
    const pt = screenToMap(e.clientX, e.clientY);
    const prov = findProvinceAt(pt);
    setHoveredProvId(prov ? prov.id : null);
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (wasMoved) return;

    const pt = screenToMap(e.clientX, e.clientY);
    const prov = findProvinceAt(pt);
    if (!prov) return;

    if (e.button === 2 || e.shiftKey) {
      onMoveDivisionsTo(prov.id);
      return;
    }

    if (e.button === 0) {
      if (planDrawMode) {
        onPlanProvinceClick(prov.id);
      } else {
        onSelectProvince(prov.id);
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      setView((v) => {
        const nextScale = Math.max(0.45, Math.min(3.5, v.scale * factor));
        const ratio = nextScale / v.scale;
        return {
          scale: nextScale,
          ox: mx - (mx - v.ox) * ratio,
          oy: my - (my - v.oy) * ratio,
        };
      });
    };
    canvas.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onNativeWheel);
  }, []);

  const hoveredProv = hoveredProvId ? gameState.provinces[hoveredProvId] : null;
  const hoveredController = hoveredProv ? gameState.countries[hoveredProv.controllerId] : null;
  const hoveredState = hoveredProv ? gameState.states[hoveredProv.stateId] : null;

  return (
    <div ref={containerRef} className="relative w-full h-full select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        data-testid="italy-map-canvas"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          dragRef.current.active = false;
          setHoveredProvId(null);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          const pt = screenToMap(e.clientX, e.clientY);
          const prov = findProvinceAt(pt);
          if (prov) onMoveDivisionsTo(prov.id);
        }}
        className={`w-full h-full block ${
          planDrawMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* Top-Right General Info Panel & Map Mode Switcher */}
      <div className="absolute right-4 top-20 flex flex-col items-end gap-2 z-10">
        {gameState.phase !== 'title' && (() => {
          const player = gameState.countries[gameState.playerCountryId];
          const playerGenerals = Object.values(gameState.generals).filter(
            (g) => g.countryId === gameState.playerCountryId
          );
          const activeGeneral =
            (gameState.selectedGeneralId &&
            gameState.generals[gameState.selectedGeneralId]?.countryId === gameState.playerCountryId
              ? gameState.generals[gameState.selectedGeneralId]
              : null) ||
            playerGenerals[0] ||
            null;

          if (!activeGeneral || !player) return null;

          const genDivisions = Object.values(gameState.divisions).filter(
            (d) => d.countryId === gameState.playerCountryId && d.generalId === activeGeneral.id
          );

          const templateCounts = new Map<
            string,
            { label: string; count: number; majorityUnit: UnitType }
          >();
          for (const d of genDivisions) {
            const label = getDivisionTemplateLabel(d.units, player.templates);
            const existing = templateCounts.get(label);
            if (existing) {
              existing.count += 1;
            } else {
              templateCounts.set(label, { label, count: 1, majorityUnit: d.majorityUnit });
            }
          }
          const assignedTemplates = Array.from(templateCounts.values());

          return (
            <div
              data-testid="general-info-panel"
              className="w-64 bg-slate-950/92 border border-slate-700/90 rounded-lg p-2.5 shadow-xl text-xs space-y-2 select-none"
            >
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-800">
                <div className="min-w-0">
                  <div className="font-display font-bold text-amber-200 truncate">
                    {activeGeneral.name}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono-nums">
                    Atk +{Math.round(activeGeneral.attackBonus * 100)}% · Def +
                    {Math.round(activeGeneral.defenseBonus * 100)}%
                  </div>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono-nums text-[10px] font-semibold shrink-0">
                  {genDivisions.length} Divs
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Assigned Templates
                </div>
                {assignedTemplates.length === 0 ? (
                  <div className="text-[11px] text-slate-500">No templates assigned</div>
                ) : (
                  <div className="flex flex-col gap-1">
                    {assignedTemplates.map((tpl) => (
                      <div
                        key={tpl.label}
                        className="flex items-center justify-between gap-1.5 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-[11px]"
                      >
                        <span className="flex items-center gap-1.5 min-w-0 text-slate-200">
                          <UnitTypeIcon unitType={tpl.majorityUnit} size={12} />
                          <span className="truncate">{tpl.label}</span>
                        </span>
                        <span className="font-mono-nums text-amber-300 font-semibold shrink-0">
                          ×{tpl.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Divisions</span>
                  <span>Str · Org</span>
                </div>
                {genDivisions.length === 0 ? (
                  <div className="text-[11px] text-slate-500">No divisions assigned</div>
                ) : (
                  <div className="max-h-44 overflow-y-auto space-y-1 pr-0.5">
                    {genDivisions.map((d) => {
                      const isSelected = gameState.selectedDivisionIds.includes(d.id);
                      const strPct = Math.round(d.strength);
                      const orgCur = Math.round(d.organization);
                      const orgRatio = d.organization / Math.max(1, d.maxOrganization);

                      return (
                        <div
                          key={d.id}
                          className={`rounded px-2 py-1 border text-[11px] flex items-center justify-between gap-1.5 ${
                            isSelected
                              ? 'bg-amber-950/50 border-amber-500/70'
                              : 'bg-slate-900/90 border-slate-800'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0 text-slate-200">
                            <UnitTypeIcon unitType={d.majorityUnit} size={11} />
                            <span className="truncate">{d.name}</span>
                          </span>
                          <span className="font-mono-nums text-[10px] whitespace-nowrap shrink-0 flex items-center gap-1.5">
                            <span
                              className={
                                strPct >= 75
                                  ? 'text-sky-300'
                                  : strPct >= 40
                                    ? 'text-amber-300'
                                    : 'text-red-400'
                              }
                            >
                              {strPct}%
                            </span>
                            <span className="text-slate-600">·</span>
                            <span
                              className={
                                orgRatio >= 0.6
                                  ? 'text-emerald-300'
                                  : orgRatio >= 0.3
                                    ? 'text-amber-300'
                                    : 'text-red-400'
                              }
                            >
                              {orgCur}/{d.maxOrganization}
                            </span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {gameState.phase !== 'title' && (
          <div
            data-testid="map-mode-switcher"
            className="flex flex-col gap-1 bg-slate-950/92 border border-slate-700/90 rounded-lg p-1.5 shadow-xl"
          >
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 px-1">
              Map Mode
            </div>
            {(
              [
                { id: 'political', label: 'Political' },
                { id: 'faction', label: 'Faction' },
                { id: 'strength', label: 'Country Strength' },
              ] as { id: MapMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`map-mode-${m.id}`}
                onClick={() => onSetMapMode(m.id)}
                className={`px-2 py-1 rounded text-[11px] font-semibold text-left transition-colors ${
                  gameState.mapMode === m.id
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hover Tooltip */}
      {hoveredProv && hoveredController && hoveredState && cursorPos && gameState.phase === 'playing' && (
        <div
          className="pointer-events-none fixed z-30 bg-slate-950/94 border border-slate-700/80 rounded px-2.5 py-1.5 text-xs shadow-lg max-w-xs"
          style={{
            left: Math.min(window.innerWidth - (gameState.tdebugMode ? 280 : 210), cursorPos.x + 14),
            top: Math.min(window.innerHeight - (gameState.tdebugMode ? 170 : 90), cursorPos.y + 14),
          }}
        >
          <div className="font-semibold text-slate-100">{hoveredProv.name}</div>
          <div className="text-[11px] text-slate-400">
            {hoveredState.name} · {hoveredProv.terrain} · {hoveredProv.victoryPoints} VP
          </div>
          <div className="text-[11px] text-amber-300">
            {hoveredController.name} [{hoveredController.tag}]
          </div>
          {gameState.tdebugMode && (
            <div className="mt-1 pt-1 border-t border-slate-800 font-mono-nums text-[10px] text-emerald-300 space-y-0.5">
              <div>
                Prov: {hoveredProv.id} | State: {hoveredProv.stateId}
              </div>
              <div>
                Owner: [{gameState.countries[hoveredProv.ownerId]?.tag || hoveredProv.ownerId}] | Ctrl: [{hoveredController.tag}]
              </div>
              <div>
                Cores: [{hoveredState.coreOwnerIds.map((id) => gameState.countries[id]?.tag || id).join(', ')}]
              </div>
              <div>
                GDP €{hoveredState.gdpBillions}B · C{hoveredState.civs}/M{hoveredState.mils}/D{hoveredState.docks} I{hoveredState.infrastructure} · Comp {hoveredState.compliance}%
              </div>
              <div>
                Divisions here: {Object.values(gameState.divisions).filter((d) => d.provinceId === hoveredProv.id).length}
                {hoveredProv.isCoastal ? ` · Coastal (${hoveredProv.seaZoneId || 'sea'})` : ''}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
