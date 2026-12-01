import React from "react";
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {makeCircle, makeEllipse, makeHeart, makePolygon, makeRect, makeStar, makeTriangle} from "@remotion/shapes";
import {evolvePath} from "@remotion/paths";
import {noise2D} from "@remotion/noise";

/* Prop library: semua visual dirakit dari @remotion/shapes + @remotion/paths + @remotion/noise.
   Semua prop memakai viewBox 200x200, props: size, color, accent, bg, delay. Tanpa emoji/aset eksternal. */

export type PP = {size?: number; color?: string; accent?: string; bg?: string; delay?: number};
type Paint = {fill?: string; stroke?: string; sw?: number; op?: number; rot?: number};
type Info = {path: string; width: number; height: number};
const INK = "#0F172A";
const GLASS = "#DBEAFE";

const Sh: React.FC<{s: Info; x: number; y: number; sx?: number; sy?: number} & Paint> = ({s, x, y, sx = 1, sy = 1, fill = "none", stroke, sw = 0, op = 1, rot = 0}) => (
  <path d={s.path} fill={fill} stroke={stroke} strokeWidth={sw} opacity={op}
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy}) translate(${-s.width / 2} ${-s.height / 2})`} />
);
const Rc: React.FC<{x: number; y: number; w: number; h: number; r?: number} & Paint> = ({x, y, w, h, r = 0, ...p}) => (
  <Sh s={makeRect({width: w, height: h, cornerRadius: r})} x={x + w / 2} y={y + h / 2} {...p} />
);
const Ci: React.FC<{x: number; y: number; r: number} & Paint> = ({x, y, r, ...p}) => <Sh s={makeCircle({radius: r})} x={x} y={y} {...p} />;
const El: React.FC<{x: number; y: number; rx: number; ry: number} & Paint> = ({x, y, rx, ry, ...p}) => <Sh s={makeEllipse({rx, ry})} x={x} y={y} {...p} />;
const Tr: React.FC<{x: number; y: number; w: number; h: number; dir?: "up" | "down" | "left" | "right"} & Paint> = ({x, y, w, h, dir = "up", ...p}) => {
  const s = makeTriangle({length: 100, direction: dir});
  return <Sh s={s} x={x} y={y} sx={w / s.width} sy={h / s.height} {...p} />;
};
const Pg: React.FC<{x: number; y: number; r: number; n: number} & Paint> = ({x, y, r, n, ...p}) => <Sh s={makePolygon({points: n, radius: r})} x={x} y={y} {...p} />;
const St: React.FC<{x: number; y: number; ri: number; ro: number; n: number} & Paint> = ({x, y, ri, ro, n, ...p}) => (
  <Sh s={makeStar({innerRadius: ri, outerRadius: ro, points: n})} x={x} y={y} {...p} />
);
const Pth: React.FC<{d: string} & Paint> = ({d, fill = "none", stroke, sw = 0, op = 1}) => <path d={d} fill={fill} stroke={stroke} strokeWidth={sw} opacity={op} strokeLinecap="round" strokeLinejoin="round" />;

const Stage: React.FC<{size?: number; delay?: number; float?: number; children: React.ReactNode}> = ({size = 240, delay = 0, float = 5, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.max(0, f - delay), fps, config: {damping: 12, stiffness: 140}});
  const dy = noise2D("float", f * 0.02, 0) * float;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: "visible", transform: `translateY(${dy}px) scale(${s})`, transformOrigin: "50% 100%"}}>
      {children}
    </svg>
  );
};
const Wheel: React.FC<{x: number; y: number; r: number; f: number}> = ({x, y, r, f}) => (
  <>
    <Ci x={x} y={y} r={r} fill={INK} />
    <Ci x={x} y={y} r={r * 0.55} fill="#E2E8F0" />
    <St x={x} y={y} ri={r * 0.12} ro={r * 0.5} n={5} rot={-f * 14} fill={INK} />
  </>
);
const wave = (w: number, y: number, amp: number, len: number, ph: number) => {
  let d = `M 0 ${y}`;
  for (let x = 0; x <= w; x += 4) d += ` L ${x} ${y + Math.sin(x / len + ph) * amp}`;
  return `${d} L ${w} 200 L 0 200 Z`;
};
const draw = (f: number, delay: number, dur = 30) => interpolate(f - delay, [0, dur], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic)});

/* ---------------- BANGUNAN ---------------- */
export const Building: React.FC<PP> = ({size, color = "#2563EB", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Rc x={55} y={40} w={90} h={140} r={6} fill={color} />
      <Rc x={45} y={172} w={110} h={10} r={4} fill={INK} />
      {Array.from({length: 12}).map((_, i) => (
        <Rc key={i} x={68 + (i % 3) * 26} y={54 + Math.floor(i / 3) * 28} w={16} h={18} r={3} fill={noise2D("w" + i, f * 0.03, 0) > -0.2 ? accent : GLASS} />
      ))}
      <Rc x={91} y={150} w={18} h={22} r={3} fill={INK} />
      <Rc x={98} y={20} w={4} h={20} fill={INK} />
      <Ci x={100} y={18} r={5} fill={accent} />
    </Stage>
  );
};
export const Skyscraper: React.FC<PP> = ({size, color = "#1E3A8A", accent = "#FBBF24", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Rc x={52} y={92} w={96} h={88} r={4} fill={color} />
      <Rc x={72} y={32} w={56} h={150} r={4} fill={color} />
      <Rc x={97} y={6} w={6} h={28} fill={INK} />
      {Array.from({length: 18}).map((_, i) => (
        <Rc key={i} x={78 + (i % 3) * 16} y={42 + Math.floor(i / 3) * 22} w={9} h={13} r={2} fill={noise2D("s" + i, f * 0.025, 1) > -0.1 ? accent : "#334155"} />
      ))}
      <Rc x={44} y={178} w={112} h={8} r={3} fill={INK} />
    </Stage>
  );
};
export const House: React.FC<PP> = ({size, color = "#E11D48", accent = "#FBBF24", delay}) => (
  <Stage size={size} delay={delay}>
    <Rc x={125} y={40} w={16} h={40} fill={INK} />
    <Rc x={40} y={90} w={120} h={86} r={4} fill="#FFFFFF" stroke={INK} sw={4} />
    <Tr x={100} y={62} w={150} h={56} fill={color} stroke={INK} sw={4} />
    <Rc x={86} y={126} w={28} h={50} r={4} fill={accent} stroke={INK} sw={3} />
    <Rc x={52} y={110} w={24} h={24} r={3} fill={GLASS} stroke={INK} sw={3} />
    <Rc x={124} y={110} w={24} h={24} r={3} fill={GLASS} stroke={INK} sw={3} />
    <Rc x={20} y={174} w={160} h={8} r={4} fill={INK} />
  </Stage>
);
export const Mountain: React.FC<PP> = ({size, color = "#059669", accent = "#F8FAFC", delay}) => (
  <Stage size={size} delay={delay}>
    <Tr x={70} y={110} w={130} h={120} fill="#047857" />
    <Tr x={130} y={125} w={110} h={90} fill={color} />
    <Tr x={70} y={72} w={44} h={38} fill={accent} />
    <Rc x={10} y={170} w={180} h={10} r={5} fill={INK} />
  </Stage>
);

/* ---------------- TRANSPORTASI ---------------- */
export const Car: React.FC<PP> = ({size, color = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  const bounce = noise2D("car", f * 0.3, 0) * 1.5;
  return (
    <Stage size={size} delay={delay}>
      <g transform={`translate(0 ${bounce})`}>
        <Rc x={52} y={66} w={96} h={42} r={18} fill={color} stroke={INK} sw={4} />
        <Rc x={62} y={74} w={34} h={26} r={6} fill={GLASS} />
        <Rc x={104} y={74} w={34} h={26} r={6} fill={GLASS} />
        <Rc x={18} y={96} w={164} h={42} r={16} fill={color} stroke={INK} sw={4} />
        <Rc x={168} y={106} w={12} h={10} r={3} fill="#FDE047" />
        <Rc x={20} y={106} w={10} h={10} r={3} fill="#FCA5A5" />
      </g>
      <Wheel x={56} y={140} r={20} f={f} />
      <Wheel x={144} y={140} r={20} f={f} />
    </Stage>
  );
};
export const Bus: React.FC<PP> = ({size, color = "#D97706", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Rc x={10} y={52} w={180} h={90} r={14} fill={color} stroke={INK} sw={4} />
      {Array.from({length: 5}).map((_, i) => (
        <Rc key={i} x={22 + i * 28} y={66} w={22} h={26} r={4} fill={GLASS} />
      ))}
      <Rc x={22} y={104} w={156} h={6} fill={INK} op={0.25} />
      <Rc x={176} y={102} w={10} h={12} r={3} fill="#FDE047" />
      <Wheel x={52} y={146} r={17} f={f} />
      <Wheel x={150} y={146} r={17} f={f} />
    </Stage>
  );
};
export const Train: React.FC<PP> = ({size, color = "#2563EB", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Rc x={0} y={150} w={200} h={5} fill={INK} />
      <Rc x={118} y={54} w={72} h={90} r={10} fill={color} stroke={INK} sw={4} />
      <Rc x={168} y={44} w={14} h={18} fill={INK} />
      <Rc x={128} y={66} w={30} h={26} r={4} fill={GLASS} />
      <Rc x={62} y={74} w={50} h={70} r={8} fill={accent} stroke={INK} sw={4} />
      <Rc x={4} y={74} w={50} h={70} r={8} fill={accent} stroke={INK} sw={4} />
      <Rc x={12} y={86} w={14} h={18} r={3} fill={GLASS} />
      <Rc x={32} y={86} w={14} h={18} r={3} fill={GLASS} />
      <Rc x={70} y={86} w={14} h={18} r={3} fill={GLASS} />
      <Rc x={90} y={86} w={14} h={18} r={3} fill={GLASS} />
      <Rc x={54} y={118} w={8} h={4} fill={INK} />
      <Rc x={112} y={118} w={6} h={4} fill={INK} />
      {[24, 46, 82, 104, 136, 170].map((x) => <Wheel key={x} x={x} y={146} r={9} f={f} />)}
    </Stage>
  );
};
export const Plane: React.FC<PP> = ({size, color = "#2563EB", accent = "#E11D48", delay}) => (
  <Stage size={size} delay={delay} float={10}>
    <g transform="rotate(-8 100 100)">
      <Pth d="M92 100 L132 100 L84 156 L66 156 Z" fill={accent} stroke={INK} sw={3} />
      <Pth d="M92 100 L132 100 L84 46 L66 46 Z" fill={accent} stroke={INK} sw={3} />
      <Pth d="M32 100 L52 100 L30 62 L16 62 Z" fill={accent} stroke={INK} sw={3} />
      <El x={100} y={100} rx={84} ry={19} fill={color} stroke={INK} sw={4} />
      {[70, 92, 114, 136].map((x) => <Ci key={x} x={x} y={98} r={5} fill={GLASS} />)}
      <El x={170} y={98} rx={12} ry={8} fill={GLASS} />
    </g>
  </Stage>
);
export const Ship: React.FC<PP> = ({size, color = "#1D4ED8", accent = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  const tilt = Math.sin(f * 0.07) * 3;
  return (
    <Stage size={size} delay={delay}>
      <g transform={`rotate(${tilt} 100 130)`}>
        <Rc x={78} y={50} w={22} h={34} fill={accent} stroke={INK} sw={3} />
        <Rc x={56} y={80} w={96} h={34} r={5} fill="#FFFFFF" stroke={INK} sw={4} />
        {[66, 92, 118, 138].map((x) => <Ci key={x} x={x} y={97} r={5} fill={GLASS} />)}
        <Pth d="M14 114 L186 114 L158 160 L42 160 Z" fill={color} stroke={INK} sw={4} />
      </g>
      <Pth d={wave(200, 158, 4, 9, f * 0.15)} fill="#38BDF8" op={0.85} />
    </Stage>
  );
};
export const Rocket: React.FC<PP> = ({size, color = "#F8FAFC", accent = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  const flame = 26 + noise2D("fl", f * 0.6, 0) * 10;
  return (
    <Stage size={size} delay={delay} float={9}>
      <Tr x={100} y={170 + flame / 2 - 8} w={26} h={flame * 1.6} dir="down" fill="#F59E0B" />
      <Tr x={100} y={164 + flame / 2 - 8} w={14} h={flame} dir="down" fill="#FDE047" />
      <Pth d="M66 120 L36 156 L72 146 Z" fill={accent} stroke={INK} sw={3} />
      <Pth d="M134 120 L164 156 L128 146 Z" fill={accent} stroke={INK} sw={3} />
      <El x={100} y={92} rx={30} ry={64} fill={color} stroke={INK} sw={4} />
      <Tr x={100} y={42} w={50} h={46} fill={accent} stroke={INK} sw={3} />
      <Ci x={100} y={86} r={13} fill="#38BDF8" stroke={INK} sw={4} />
    </Stage>
  );
};
export const Bicycle: React.FC<PP> = ({size, color = "#059669", delay}) => {
  const f = useCurrentFrame();
  const frame = "M50 140 L88 140 L116 94 L72 94 L50 140 M116 94 L150 140 M88 140 L72 94 M72 94 L66 80 M116 94 L112 78 L130 78";
  const ev = evolvePath(draw(f, delay ?? 0, 36), frame);
  return (
    <Stage size={size} delay={delay}>
      {[50, 150].map((x) => (
        <g key={x}>
          <Ci x={x} y={140} r={34} stroke={INK} sw={6} />
          <St x={x} y={140} ri={4} ro={28} n={6} rot={-f * 10} fill={INK} op={0.5} />
        </g>
      ))}
      <path d={frame} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      <Rc x={58} y={74} w={20} h={6} r={3} fill={INK} />
    </Stage>
  );
};

/* ---------------- ALAM ---------------- */
export const Tree: React.FC<PP> = ({size, color = "#059669", delay}) => {
  const f = useCurrentFrame();
  const sway = noise2D("tree", f * 0.02, 0) * 3;
  return (
    <Stage size={size} delay={delay}>
      <Rc x={90} y={104} w={20} h={76} r={4} fill="#92400E" stroke={INK} sw={3} />
      <g transform={`rotate(${sway} 100 110)`}>
        <Ci x={70} y={96} r={34} fill={color} stroke={INK} sw={3} />
        <Ci x={130} y={96} r={34} fill={color} stroke={INK} sw={3} />
        <Ci x={100} y={64} r={40} fill={color} stroke={INK} sw={3} />
      </g>
      <Rc x={50} y={176} w={100} h={8} r={4} fill={INK} />
    </Stage>
  );
};
export const Sun: React.FC<PP> = ({size, color = "#F59E0B", accent = "#FDE047", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <St x={100} y={100} ri={60} ro={86} n={12} rot={f * 0.8} fill={accent} />
      <Ci x={100} y={100} r={48} fill={color} stroke={INK} sw={4} />
    </Stage>
  );
};
export const Cloud: React.FC<PP> = ({size, color = "#FFFFFF", delay}) => {
  const f = useCurrentFrame();
  const dx = Math.sin(f * 0.04) * 8;
  return (
    <Stage size={size} delay={delay} float={3}>
      <g transform={`translate(${dx} 0)`}>
        <Ci x={70} y={110} r={30} fill={color} stroke={INK} sw={4} />
        <Ci x={104} y={90} r={38} fill={color} stroke={INK} sw={4} />
        <Ci x={138} y={112} r={28} fill={color} stroke={INK} sw={4} />
        <Rc x={56} y={108} w={96} h={34} r={12} fill={color} />
        <Pth d="M44 142 L160 142" stroke={INK} sw={4} />
      </g>
    </Stage>
  );
};
export const Wave: React.FC<PP> = ({size, color = "#0EA5E9", accent = "#38BDF8", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay} float={0}>
      <Pth d={wave(200, 90, 8, 12, f * 0.1)} fill={accent} op={0.6} />
      <Pth d={wave(200, 110, 8, 10, -f * 0.13 + 1)} fill={color} op={0.85} />
      <Pth d={wave(200, 135, 6, 14, f * 0.09 + 2)} fill="#0369A1" />
    </Stage>
  );
};

/* ---------------- BISNIS & TEKNOLOGI ---------------- */
export const Gear: React.FC<PP> = ({size, color = "#475569", bg = "#F8FAFC", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <St x={100} y={100} ri={58} ro={78} n={10} rot={f * 1.2} fill={color} stroke={INK} sw={4} />
      <Ci x={100} y={100} r={50} fill={color} />
      <Ci x={100} y={100} r={22} fill={bg} stroke={INK} sw={4} />
    </Stage>
  );
};
export const Coin: React.FC<PP> = ({size, color = "#F59E0B", accent = "#FDE047", delay}) => {
  const f = useCurrentFrame();
  const sx = Math.cos(f * 0.1);
  return (
    <Stage size={size} delay={delay}>
      <g transform={`translate(100 100) scale(${sx} 1) translate(-100 -100)`}>
        <Ci x={100} y={100} r={74} fill={color} stroke={INK} sw={5} />
        <Ci x={100} y={100} r={58} stroke={accent} sw={6} />
        <St x={100} y={100} ri={16} ro={34} n={5} fill={accent} stroke={INK} sw={3} />
      </g>
    </Stage>
  );
};
export const BarChart: React.FC<PP> = ({size, color = "#2563EB", accent = "#059669", delay = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const hs = [50, 80, 70, 120];
  const line = "M30 130 L72 100 L114 112 L168 52";
  const ev = evolvePath(draw(f, delay + 20, 40), line);
  return (
    <Stage size={size} delay={delay}>
      <Rc x={14} y={176} w={172} h={6} r={3} fill={INK} />
      {hs.map((h, i) => {
        const g = spring({frame: Math.max(0, f - delay - 8 - i * 6), fps, config: {damping: 14}});
        return <Rc key={i} x={22 + i * 42} y={176 - h * g} w={30} h={h * g} r={5} fill={i === 3 ? accent : color} stroke={INK} sw={3} />;
      })}
      <path d={line} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      <St x={168} y={52} ri={5} ro={12} n={5} fill="#FDE047" stroke={INK} sw={2} op={draw(f, delay + 55, 10)} />
    </Stage>
  );
};
export const Phone: React.FC<PP> = ({size, color = "#2563EB", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Rc x={58} y={14} w={84} h={172} r={18} fill={INK} />
      <Rc x={65} y={30} w={70} h={140} r={8} fill="#F8FAFC" />
      <Rc x={88} y={20} w={24} h={5} r={3} fill="#334155" />
      <Rc x={72} y={40} w={56} h={34} r={6} fill={color} />
      {[0, 1, 2].map((i) => <Rc key={i} x={72} y={84 + i * 16} w={36 + ((i * 17 + Math.floor(f / 12)) % 3) * 8} h={8} r={4} fill="#CBD5E1" />)}
      <Ci x={100} y={152} r={8} fill={accent} />
    </Stage>
  );
};
export const Laptop: React.FC<PP> = ({size, color = "#0F172A", accent = "#2563EB", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Rc x={36} y={42} w={128} h={86} r={8} fill={color} stroke={INK} sw={4} />
      <Rc x={44} y={50} w={112} h={70} r={4} fill="#F8FAFC" />
      {[0, 1, 2, 3].map((i) => <Rc key={i} x={52} y={58 + i * 14} w={30 + ((i * 23 + Math.floor(f / 10)) % 4) * 18} h={7} r={3} fill={i % 2 ? "#CBD5E1" : accent} />)}
      <Pth d="M16 134 L184 134 L172 150 L28 150 Z" fill="#94A3B8" stroke={INK} sw={4} />
    </Stage>
  );
};
export const Bulb: React.FC<PP> = ({size, color = "#FDE047", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  const glow = 0.25 + (Math.sin(f * 0.15) + 1) * 0.15;
  return (
    <Stage size={size} delay={delay}>
      <Ci x={100} y={84} r={72} fill={color} op={glow} />
      <St x={100} y={84} ri={56} ro={78} n={12} rot={f} fill={accent} op={0.35} />
      <Ci x={100} y={84} r={46} fill={color} stroke={INK} sw={4} />
      <Rc x={78} y={122} w={44} h={36} r={6} fill="#CBD5E1" stroke={INK} sw={4} />
      <Rc x={84} y={158} w={32} h={14} r={6} fill={INK} />
      <Pth d="M86 92 L100 74 L114 92" stroke={accent} sw={4} />
    </Stage>
  );
};
export const Trophy: React.FC<PP> = ({size, color = "#F59E0B", accent = "#FDE047", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Ci x={58} y={62} r={20} stroke={INK} sw={6} />
      <Ci x={142} y={62} r={20} stroke={INK} sw={6} />
      <Pth d="M54 28 L146 28 L138 90 Q100 138 62 90 Z" fill={color} stroke={INK} sw={4} />
      <Rc x={90} y={116} w={20} h={34} fill={color} stroke={INK} sw={4} />
      <Rc x={62} y={148} w={76} h={26} r={6} fill={INK} />
      <St x={100} y={62} ri={9} ro={20} n={5} rot={Math.sin(f * 0.08) * 12} fill={accent} stroke={INK} sw={3} />
    </Stage>
  );
};
export const Book: React.FC<PP> = ({size, color = "#2563EB", accent = "#E11D48", delay}) => (
  <Stage size={size} delay={delay}>
    <Pth d="M100 52 Q60 36 20 48 L20 150 Q60 138 100 154 Z" fill="#FFFFFF" stroke={INK} sw={4} />
    <Pth d="M100 52 Q140 36 180 48 L180 150 Q140 138 100 154 Z" fill="#FFFFFF" stroke={INK} sw={4} />
    {[0, 1, 2, 3].map((i) => <Pth key={i} d={`M34 ${70 + i * 16} Q60 ${64 + i * 16} 88 ${76 + i * 16}`} stroke="#CBD5E1" sw={4} />)}
    {[0, 1, 2, 3].map((i) => <Pth key={i} d={`M112 ${76 + i * 16} Q140 ${64 + i * 16} 166 ${70 + i * 16}`} stroke="#CBD5E1" sw={4} />)}
    <Rc x={96} y={50} w={8} h={106} fill={color} stroke={INK} sw={3} />
    <Rc x={104} y={150} w={14} h={26} fill={accent} stroke={INK} sw={3} />
  </Stage>
);
export const Clock: React.FC<PP> = ({size, color = "#2563EB", accent = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Ci x={100} y={100} r={78} fill="#FFFFFF" stroke={INK} sw={6} />
      {Array.from({length: 12}).map((_, i) => (
        <g key={"t" + i} transform={`rotate(${i * 30} 100 100)`}>
          <Rc x={98} y={30} w={4} h={i % 3 === 0 ? 12 : 7} fill={INK} />
        </g>
      ))}
      <g transform={`rotate(${f * 0.5} 100 100)`}><Rc x={96} y={52} w={8} h={50} r={4} fill={color} /></g>
      <g transform={`rotate(${f * 6} 100 100)`}><Rc x={97.5} y={36} w={5} h={66} r={3} fill={accent} /></g>
      <Ci x={100} y={100} r={8} fill={INK} />
    </Stage>
  );
};

/* ---------------- LAINNYA ---------------- */
export const Pin: React.FC<PP> = ({size, color = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  const ring = (f % 45) / 45;
  return (
    <Stage size={size} delay={delay}>
      <El x={100} y={172} rx={14 + ring * 40} ry={5 + ring * 12} stroke={color} sw={4} op={1 - ring} />
      <Tr x={100} y={118} w={56} h={64} dir="down" fill={color} stroke={INK} sw={4} />
      <Ci x={100} y={80} r={44} fill={color} stroke={INK} sw={4} />
      <Tr x={100} y={118} w={50} h={56} dir="down" fill={color} />
      <Ci x={100} y={80} r={17} fill="#FFFFFF" stroke={INK} sw={4} />
    </Stage>
  );
};
export const HeartProp: React.FC<PP> = ({size, color = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  const h = makeHeart({height: 120});
  const p = 1 + Math.max(0, Math.sin(f * 0.22)) * 0.14;
  return (
    <Stage size={size} delay={delay}>
      <Sh s={h} x={100} y={102} sx={p} sy={p} fill={color} stroke={INK} sw={5} />
      <Ci x={76} y={80} r={9} fill="#FFFFFF" op={0.55} />
    </Stage>
  );
};
export const Coffee: React.FC<PP> = ({size, color = "#92400E", accent = "#FFFFFF", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      {[78, 100, 122].map((x, i) => (
        <path key={x} d={`M${x} 70 Q${x + Math.sin(f * 0.12 + i) * 10} 54 ${x} 40 T${x} 16`} fill="none" stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      ))}
      <Ci x={150} y={116} r={22} stroke={INK} sw={7} />
      <Pth d="M50 80 L150 80 L142 150 Q140 164 126 164 L74 164 Q60 164 58 150 Z" fill={accent} stroke={INK} sw={5} />
      <Pth d="M54 90 L146 90 L144 104 L56 104 Z" fill={color} />
      <Rc x={36} y={172} w={128} h={8} r={4} fill={INK} />
    </Stage>
  );
};
export const Ball: React.FC<PP> = ({size, color = "#FFFFFF", accent = "#0F172A", delay}) => {
  const f = useCurrentFrame();
  const y = Math.abs(Math.sin(f * 0.1)) * 46;
  return (
    <Stage size={size} delay={delay} float={0}>
      <El x={100} y={180} rx={44 - y * 0.3} ry={7} fill={INK} op={0.2} />
      <g transform={`translate(0 ${-y})`}>
        <Ci x={100} y={118} r={56} fill={color} stroke={INK} sw={5} />
        <g transform={`rotate(${f * 4} 100 118)`}>
          <Pg x={100} y={118} r={20} n={5} fill={accent} />
          {[0, 72, 144, 216, 288].map((a) => <Pg key={a} x={100 + Math.sin((a * Math.PI) / 180) * 48} y={118 - Math.cos((a * Math.PI) / 180) * 48} r={10} n={5} fill={accent} />)}
        </g>
      </g>
    </Stage>
  );
};

/* ---------------- DJ & MUSIK ---------------- */
const SILVER = "#CBD5E1";
const Disc: React.FC<{x: number; y: number; r: number; f: number; label: string; spin?: number}> = ({x, y, r, f, label, spin = 4}) => {
  const p = (a: number, rr: number) => `${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`;
  const rr = r * 0.95;
  return (
    <g transform={`rotate(${f * spin} ${x} ${y})`}>
      <Ci x={x} y={y} r={r} fill="#0B1220" stroke="#334155" sw={2} />
      {[0.86, 0.72, 0.58].map((k) => <Ci key={k} x={x} y={y} r={r * k} stroke="#334155" sw={1.5} />)}
      <Pth d={`M ${x} ${y} L ${p(0.3, rr)} A ${rr} ${rr} 0 0 1 ${p(0.9, rr)} Z`} fill="#FFFFFF" op={0.1} />
      <Pth d={`M ${x} ${y} L ${p(0.3 + Math.PI, rr)} A ${rr} ${rr} 0 0 1 ${p(0.9 + Math.PI, rr)} Z`} fill="#FFFFFF" op={0.1} />
      <Ci x={x} y={y} r={r * 0.32} fill={label} />
      <Ci x={x + r * 0.16} y={y} r={r * 0.04} fill="#FFFFFF" op={0.8} />
      <Ci x={x} y={y} r={r * 0.05} fill="#0B1220" />
    </g>
  );
};
const Jog: React.FC<{x: number; y: number; r: number; f: number; accent: string; dir?: number}> = ({x, y, r, f, accent, dir = 1}) => (
  <>
    <Ci x={x} y={y} r={r} fill="#0B1220" stroke={accent} sw={4} />
    <Ci x={x} y={y} r={r * 0.72} fill="#1F2937" />
    <g transform={`rotate(${f * 5 * dir} ${x} ${y})`}>
      <Rc x={x - 2} y={y - r * 0.7} w={4} h={r * 0.3} r={2} fill={accent} />
      {[1, 2, 3].map((k) => <Ci key={k} x={x} y={y} r={r * (0.2 + k * 0.14)} stroke="#334155" sw={1.5} />)}
    </g>
    <Ci x={x} y={y} r={r * 0.2} fill={SILVER} stroke={INK} sw={2} />
  </>
);
const Led: React.FC<{x: number; y: number; n: number; lvl: number}> = ({x, y, n, lvl}) => (
  <>
    {Array.from({length: n}).map((_, j) => {
      const on = j >= n - lvl;
      const c = j < 1 ? "#EF4444" : j < 2 ? "#FACC15" : "#22C55E";
      return <Rc key={j} x={x - 5} y={y + j * 8} w={10} h={5} r={1.5} fill={on ? c : "#334155"} />;
    })}
  </>
);

export const Vinyl: React.FC<PP> = ({size, color = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <El x={100} y={186} rx={62} ry={6} fill={INK} op={0.15} />
      <Disc x={100} y={100} r={82} f={f} label={color} />
    </Stage>
  );
};
export const Turntable: React.FC<PP> = ({size, color = "#E11D48", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  const sway = noise2D("arm", f * 0.02, 0) * 1.5;
  const pitch = 96 + noise2D("pitch", f * 0.015, 0) * 8;
  return (
    <Stage size={size} delay={delay}>
      <Rc x={10} y={34} w={180} h={136} r={12} fill="#1E293B" stroke={INK} sw={4} />
      <Ci x={88} y={102} r={56} fill="#0F172A" stroke={SILVER} sw={4} />
      <Disc x={88} y={102} r={50} f={f} label={color} />
      <g transform={`rotate(${sway} 162 54)`}>
        <Pth d="M162 54 L112 98" stroke={SILVER} sw={5} />
        <Rc x={102} y={94} w={16} h={8} r={2} fill={accent} rot={40} />
      </g>
      <Ci x={162} y={54} r={11} fill={SILVER} stroke={INK} sw={3} />
      <Rc x={170} y={84} w={6} h={46} r={3} fill={INK} />
      <Rc x={165} y={pitch} w={16} h={9} r={2} fill={SILVER} stroke={INK} sw={2} />
      <Ci x={166} y={150} r={9} fill={accent} stroke={INK} sw={3} />
    </Stage>
  );
};
export const Deck: React.FC<PP> = ({size, color = "#0EA5E9", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay}>
      <Rc x={14} y={30} w={172} h={140} r={14} fill="#1E293B" stroke={INK} sw={4} />
      <Rc x={28} y={40} w={144} h={30} r={5} fill="#0B1220" />
      {Array.from({length: 20}).map((_, i) => {
        const h = 4 + ((noise2D("wv", (i + f * 0.4) * 0.35, 0) + 1) / 2) * 18;
        return <Rc key={i} x={34 + i * 6.6} y={55 - h / 2} w={4} h={h} r={2} fill={i < 10 ? color : "#475569"} />;
      })}
      <Rc x={99} y={43} w={2} h={24} fill="#FFFFFF" />
      <Jog x={98} y={118} r={40} f={f} accent={accent} />
      <Rc x={28} y={146} w={24} h={14} r={4} fill={accent} stroke={INK} sw={2} />
      <Rc x={56} y={146} w={24} h={14} r={4} fill="#475569" stroke={INK} sw={2} />
      <Rc x={156} y={84} w={6} h={56} r={3} fill={INK} />
      <Rc x={151} y={104 + noise2D("tp", f * 0.015, 0) * 14} w={16} h={9} r={2} fill={SILVER} stroke={INK} sw={2} />
    </Stage>
  );
};
export const Headphone: React.FC<PP> = ({size, color = "#E11D48", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  const nod = Math.sin(f * 0.3) * 3;
  const band = "M42 118 C42 28 158 28 158 118";
  return (
    <Stage size={size} delay={delay}>
      <g transform={`translate(0 ${nod})`}>
        <Pth d={band} stroke={INK} sw={20} />
        <Pth d={band} stroke={color} sw={12} />
        <Rc x={28} y={96} w={36} h={64} r={16} fill={color} stroke={INK} sw={4} />
        <Rc x={136} y={96} w={36} h={64} r={16} fill={color} stroke={INK} sw={4} />
        <Rc x={56} y={106} w={10} h={44} r={5} fill={accent} />
        <Rc x={134} y={106} w={10} h={44} r={5} fill={accent} />
        {[0, 1, 2].map((k) => {
          const ph = (f * 0.03 + k * 0.33) % 1;
          return (
            <g key={k}>
              <Pth d={`M ${22 - ph * 14} 112 Q ${10 - ph * 14} 128 ${22 - ph * 14} 144`} stroke={accent} sw={4} op={1 - ph} />
              <Pth d={`M ${178 + ph * 14} 112 Q ${190 + ph * 14} 128 ${178 + ph * 14} 144`} stroke={accent} sw={4} op={1 - ph} />
            </g>
          );
        })}
      </g>
    </Stage>
  );
};
export const Mixer: React.FC<PP> = ({size, color = "#0EA5E9", accent = "#F59E0B", delay}) => {
  const f = useCurrentFrame();
  const xs = [56, 86, 116, 146];
  return (
    <Stage size={size} delay={delay}>
      <Rc x={30} y={14} w={140} h={172} r={12} fill="#1E293B" stroke={INK} sw={4} />
      {xs.map((cx, i) => {
        const lvl = Math.round(((noise2D("lv" + i, f * 0.12, 0) + 1) / 2) * 4);
        const fy = 118 + noise2D("fd" + i, f * 0.03, 1) * 18;
        const ang = noise2D("kn" + i, f * 0.02, 2) * 120;
        return (
          <g key={i}>
            <g transform={`rotate(${ang} ${cx} 38)`}>
              <Ci x={cx} y={38} r={9} fill={SILVER} stroke={INK} sw={2} />
              <Rc x={cx - 1.5} y={30} w={3} h={8} fill={i % 2 ? accent : color} />
            </g>
            <Led x={cx} y={56} n={4} lvl={lvl} />
            <Rc x={cx - 3} y={96} w={6} h={56} r={3} fill={INK} />
            <Rc x={cx - 9} y={fy} w={18} h={10} r={2} fill={SILVER} stroke={INK} sw={2} />
          </g>
        );
      })}
      <Rc x={58} y={166} w={84} h={6} r={3} fill={INK} />
      <Rc x={91 + Math.sin(f * 0.05) * 28} y={161} w={18} h={16} r={3} fill={accent} stroke={INK} sw={2} />
    </Stage>
  );
};
export const DJController: React.FC<PP> = ({size, color = "#0EA5E9", accent = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  const pad = (x0: number, k: number) =>
    [0, 1, 2, 3].map((i) => (
      <Rc key={`${x0}${i}`} x={x0 + i * 14} y={144} w={11} h={8} r={2} fill={noise2D(`p${k}${i}`, f * 0.06, 0) > 0 ? (i % 2 ? color : accent) : "#334155"} />
    ));
  return (
    <Stage size={size} delay={delay}>
      <Rc x={6} y={48} w={188} h={114} r={12} fill="#111827" stroke={INK} sw={4} />
      <Jog x={50} y={98} r={30} f={f} accent={accent} dir={1} />
      <Jog x={150} y={98} r={30} f={f} accent={color} dir={-1} />
      <Rc x={80} y={58} w={40} h={94} r={5} fill="#1E293B" />
      <Ci x={91} y={70} r={5} fill={SILVER} />
      <Ci x={109} y={70} r={5} fill={SILVER} />
      <Rc x={89} y={82} w={4} h={40} r={2} fill={INK} />
      <Rc x={107} y={82} w={4} h={40} r={2} fill={INK} />
      <Rc x={86} y={96 + noise2D("c1", f * 0.03, 0) * 14} w={10} h={7} r={2} fill={accent} />
      <Rc x={104} y={96 + noise2D("c2", f * 0.03, 1) * 14} w={10} h={7} r={2} fill={color} />
      <Rc x={88} y={132} w={24} h={4} r={2} fill={INK} />
      <Rc x={94 + Math.sin(f * 0.06) * 8} y={129} w={10} h={10} r={2} fill={SILVER} stroke={INK} sw={2} />
      {pad(22, 0)}
      {pad(122, 1)}
    </Stage>
  );
};
export const Speaker: React.FC<PP> = ({size, color = "#475569", accent = "#E11D48", delay}) => {
  const f = useCurrentFrame();
  const beat = Math.max(0, Math.sin(f * 0.35));
  return (
    <Stage size={size} delay={delay}>
      <Rc x={46} y={14} w={108} h={172} r={14} fill="#1E293B" stroke={INK} sw={4} />
      <Ci x={100} y={52} r={15 + beat * 1.5} fill={color} stroke={INK} sw={3} />
      <Ci x={100} y={52} r={6} fill={INK} />
      <Ci x={100} y={122} r={42 + beat * 3} fill={color} stroke={INK} sw={4} />
      <Ci x={100} y={122} r={28 + beat * 2} fill="#334155" stroke={INK} sw={3} />
      <Ci x={100} y={122} r={12} fill={accent} stroke={INK} sw={3} />
      <Ci x={62} y={28} r={3} fill={accent} />
    </Stage>
  );
};
export const Equalizer: React.FC<PP> = ({size, color = "#22C55E", accent = "#EF4444", delay}) => {
  const f = useCurrentFrame();
  return (
    <Stage size={size} delay={delay} float={0}>
      <Rc x={10} y={170} w={180} h={6} r={3} fill={INK} />
      {Array.from({length: 8}).map((_, i) => {
        const v = (noise2D("eq" + i, f * 0.08, 0) + 1) / 2;
        const h = 14 + v * 130;
        return <Rc key={i} x={14 + i * 22} y={168 - h} w={16} h={h} r={5} fill={v > 0.8 ? accent : v > 0.5 ? "#FACC15" : color} stroke={INK} sw={3} />;
      })}
    </Stage>
  );
};

/* ---------------- REGISTRY, SCENERY, HELPER ---------------- */
export const PROP_REGISTRY = {
  building: Building, skyscraper: Skyscraper, house: House, mountain: Mountain,
  car: Car, bus: Bus, train: Train, plane: Plane, ship: Ship, rocket: Rocket, bicycle: Bicycle,
  tree: Tree, sun: Sun, cloud: Cloud, wave: Wave,
  gear: Gear, coin: Coin, barchart: BarChart, phone: Phone, laptop: Laptop, bulb: Bulb, trophy: Trophy,
  book: Book, clock: Clock, pin: Pin, heart: HeartProp, coffee: Coffee, ball: Ball,
  djcontroller: DJController, deck: Deck, turntable: Turntable, vinyl: Vinyl, headphone: Headphone, mixer: Mixer, speaker: Speaker, equalizer: Equalizer,
} as const;
export type PropName = keyof typeof PROP_REGISTRY;
export const PROP_NAMES = Object.keys(PROP_REGISTRY) as PropName[];

export const PropByName: React.FC<PP & {name: PropName}> = ({name, ...p}) => {
  const C = PROP_REGISTRY[name];
  return <C {...p} />;
};

/** Menggeser children horizontal (px) dengan easing, untuk kendaraan lewat. Letakkan di dalam wrapper position:relative. */
export const Travel: React.FC<{from: number; to: number; start?: number; dur?: number; y?: number; children: React.ReactNode}> = ({from, to, start = 0, dur = 60, y = 0, children}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [start, start + dur], [from, to], {easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return <div style={{position: "absolute", left: 0, top: y, transform: `translateX(${x}px)`}}>{children}</div>;
};

/** Deretan gedung latar (deterministik via noise2D), lampu jendela berkedip pelan. */
export const Skyline: React.FC<{width: number; height?: number; colors?: string[]; accent?: string}> = ({width, height = 260, colors = ["#CBD5E1", "#94A3B8", "#64748B"], accent = "#FBBF24"}) => {
  const f = useCurrentFrame();
  const n = Math.ceil(width / 70);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {Array.from({length: n}).map((_, i) => {
        const h = 70 + ((noise2D("sk", i * 0.9, 0) + 1) / 2) * (height - 100);
        const x = i * 70 + 7;
        return (
          <g key={i}>
            <Rc x={x} y={height - h} w={56} h={h} r={4} fill={colors[i % colors.length]} />
            {Array.from({length: Math.floor((h - 12) / 30)}).map((_, r) =>
              [0, 1].map((c) => <Rc key={`${r}-${c}`} x={x + 10 + c * 22} y={height - h + 10 + r * 30} w={14} h={16} r={2} fill={noise2D(`k${i}${r}${c}`, f * 0.02, 2) > 0 ? accent : "#E2E8F0"} />)
            )}
          </g>
        );
      })}
      <Rc x={0} y={height - 8} w={width} h={8} fill={INK} />
    </svg>
  );
};

/** Kata kunci (ID + EN) -> prop, untuk memilih props otomatis dari transkrip. */
export const KEYWORD_PROPS: Record<string, PropName> = {
  gedung: "building", bangunan: "building", building: "building", kantor: "skyscraper", office: "skyscraper", kota: "skyscraper", city: "skyscraper",
  rumah: "house", home: "house", house: "house", gunung: "mountain", mountain: "mountain",
  mobil: "car", car: "car", bus: "bus", kereta: "train", train: "train", pesawat: "plane", plane: "plane", terbang: "plane",
  kapal: "ship", ship: "ship", roket: "rocket", rocket: "rocket", luar: "rocket", sepeda: "bicycle", bike: "bicycle",
  pohon: "tree", tree: "tree", hutan: "tree", matahari: "sun", sun: "sun", pagi: "sun", awan: "cloud", cloud: "cloud", hujan: "cloud",
  laut: "wave", pantai: "wave", ocean: "wave", air: "wave",
  mesin: "gear", sistem: "gear", system: "gear", proses: "gear", uang: "coin", gaji: "coin", money: "coin", harga: "coin", bisnis: "barchart", business: "barchart", grafik: "barchart", data: "barchart", naik: "barchart", growth: "barchart",
  hp: "phone", aplikasi: "phone", app: "phone", phone: "phone", laptop: "laptop", komputer: "laptop", coding: "laptop", kode: "laptop", online: "laptop",
  ide: "bulb", idea: "bulb", tips: "bulb", solusi: "bulb", juara: "trophy", menang: "trophy", sukses: "trophy", success: "trophy", goal: "trophy",
  buku: "book", belajar: "book", study: "book", book: "book", waktu: "clock", jam: "clock", time: "clock", deadline: "clock",
  lokasi: "pin", alamat: "pin", tempat: "pin", location: "pin", travel: "pin", cinta: "heart", suka: "heart", sehat: "heart", love: "heart",
  kopi: "coffee", coffee: "coffee", minum: "coffee", cafe: "coffee", bola: "ball", olahraga: "ball", sport: "ball", main: "ball",
  dj: "djcontroller", controller: "djcontroller", deck: "deck", cdj: "deck", turntable: "turntable", scratch: "turntable", piringan: "vinyl", vinyl: "vinyl", lagu: "vinyl",
  headphone: "headphone", headset: "headphone", mixer: "mixer", fader: "mixer", crossfader: "mixer", speaker: "speaker", bass: "speaker", audio: "speaker",
  equalizer: "equalizer", beat: "equalizer", bpm: "equalizer", musik: "equalizer", music: "equalizer", suara: "equalizer",
};
/** Cocok per KATA utuh (kata >= 5 huruf juga cocok awalan, mis. "mobilnya"); urutan hasil mengikuti urutan kemunculan di teks. */
export const pickProps = (text: string, max = 3): PropName[] => {
  const keys = Object.keys(KEYWORD_PROPS);
  const out: PropName[] = [];
  for (const w of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (!w) continue;
    const k = KEYWORD_PROPS[w] ? w : keys.find((x) => x.length >= 5 && w.startsWith(x));
    if (k && !out.includes(KEYWORD_PROPS[k])) out.push(KEYWORD_PROPS[k]);
  }
  return out.slice(0, max);
};