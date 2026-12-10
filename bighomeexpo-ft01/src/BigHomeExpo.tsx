import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import './fonts';
import tl from './timeline.json';
import {C, SAFE} from './theme';
import {Cam, CardBG, Footage, LogoRow, PointLabel, Sweep, T, usePop, useIn, EASE} from './components';

const seg = (id: string) => {
  const s = tl.segments.find((x) => x.id === id);
  if (!s) throw new Error('Missing segment ' + id);
  return s as {id: string; from: number; dur: number; at?: Record<string, number>; subAt?: number; clip?: string; srcStart?: number; rate?: number; bgClip?: string; bgRate?: number};
};

/* Text block on a dark bar, so it stays readable over bright expo ceilings/walls. */
const Bar: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      display: 'inline-block',
      background: C.panel,
      borderRadius: 22,
      padding: '14px 28px 18px',
      marginBottom: 12,
      ...style,
    }}
  >
    {children}
  </div>
);

/* ---------------- S1 HOOK ---------------- */
/* White flash that fades out over a few frames: the "hit" when a picture lands. */
const Flash: React.FC<{at: number; peak?: number; len?: number; radius?: number}> = ({at, peak = 0.75, len = 6, radius = 0}) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > len) return null;
  const o = interpolate(f, [0, 1, len], [0, peak, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff', opacity: o, borderRadius: radius, pointerEvents: 'none'}} />;
};

/* Footage punch: scale settles from `from` to 1 over `len` frames after a cut. */
const Punch: React.FC<{from?: number; len?: number; children: React.ReactNode}> = ({from = 1.1, len = 8, children}) => {
  const f = useCurrentFrame();
  const sc = interpolate(f, [0, len], [from, 1], {extrapolateRight: 'clamp', easing: EASE});
  return <AbsoluteFill style={{transform: `scale(${sc})`}}>{children}</AbsoluteFill>;
};

/* Photo print slapped onto the hook as the VO names each cabinet type. */
type Photo = {src: string; label: string; at: number; x: number; y: number; rot: number};
const Slap: React.FC<{p: Photo}> = ({p}) => {
  const f = useCurrentFrame() - p.at;
  if (f < 0) return null;
  const W = 440;
  const H = (W * 4) / 3;
  // fast drop from above the frame onto the "table", tiny overshoot, then still
  const sc = interpolate(f, [0, 4, 7], [1.55, 0.96, 1], {extrapolateRight: 'clamp', easing: EASE});
  const rot = interpolate(f, [0, 5], [p.rot + 9, p.rot], {extrapolateRight: 'clamp', easing: EASE});
  const op = interpolate(f, [0, 2], [0, 1], {extrapolateRight: 'clamp'});
  const sh = interpolate(f, [0, 5], [70, 26], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: p.x - W / 2 - 14,
        top: p.y - H / 2 - 14,
        padding: 14,
        background: '#fff',
        borderRadius: 10,
        opacity: op,
        transform: `rotate(${rot}deg) scale(${sc})`,
        boxShadow: `0 ${sh / 2}px ${sh}px rgba(0,0,0,0.45)`,
      }}
    >
      <Img src={staticFile(p.src)} style={{width: W, height: H, objectFit: 'cover', display: 'block', borderRadius: 4}} />
      <Flash at={p.at + 3} peak={0.55} len={6} radius={10} />
      <div style={{position: 'absolute', left: 30, top: 30, background: C.yellow, borderRadius: 10, padding: '6px 16px'}}>
        <T size={38} color={C.ink}>
          {p.label}
        </T>
      </div>
    </div>
  );
};

const S1: React.FC = () => {
  const {cuts, photos} = seg('S1_hook') as unknown as {cuts: {clip: string; srcStart: number; dur: number}[]; photos: Photo[]};
  const p = usePop(6);
  const fr = useCurrentFrame();
  let shake = 0;
  for (const ph of photos) {
    const d = fr - (ph.at + 3);
    if (d >= 0 && d < 7) shake += 9 * (1 - d / 7) * Math.sin(d * 2.6);
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px) scale(1.02)`}}>
      {/* IMG_8757 pans across the Norhendi booth (gentle push on the sign), then a quick cut to IMG_8688 (sign + staff) */}
      <Sequence durationInFrames={cuts[0].dur}>
        <Cam kf={[{f: 0, s: 1, ax: 400, ay: 250}, {f: cuts[0].dur, s: 1.06, ax: 400, ay: 250}]}>
          <Footage clip={cuts[0].clip} srcStart={cuts[0].srcStart} />
        </Cam>
      </Sequence>
      <Sequence from={cuts[0].dur} durationInFrames={cuts[1].dur}>
        <Footage clip={cuts[1].clip} srcStart={cuts[1].srcStart} />
      </Sequence>
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: SAFE.left,
          top: 560,
          opacity: Math.min(1, p * 1.4),
          transform: `translateY(${(1 - p) * 50}px)`,
        }}
      >
        <Bar>
          <T size={96}>NAK BUAT</T>
        </Bar>
        <br />
        <Bar>
          <T size={140} color={C.yellow}>
            KABINET?
          </T>
        </Bar>
      </div>
      {photos.map((ph) => (
        <Slap key={ph.src} p={ph} />
      ))}
    </AbsoluteFill>
  );
};

/* ---------------- S2 QUESTION ---------------- */
const S2: React.FC = () => {
  const s = seg('S2_question');
  const p = usePop(6);
  return (
    <AbsoluteFill>
      {/* motivated punch-in on the visitor resting his head in his hand */}
      <Cam
        kf={[
          {f: 0, s: 1, ax: 420, ay: 1000},
          {f: 8, s: 1, ax: 420, ay: 1000},
          {f: 20, s: 1.25, ax: 420, ay: 1000},
        ]}
      >
        <Footage clip={s.clip!} srcStart={s.srcStart!} rate={s.rate ?? 1} />
      </Cam>
      <div
        style={{
          position: 'absolute',
          left: SAFE.left,
          top: 260,
          opacity: Math.min(1, p * 1.4),
          transform: `translateY(${(1 - p) * 40}px)`,
        }}
      >
        <Bar>
          <T size={72}>Tapi pening</T>
        </Bar>
        <br />
        <Bar>
          <T size={72} color={C.yellow}>
            nak mula dari mana?
          </T>
        </Bar>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3 INTRO CARD ---------------- */
const Row: React.FC<{n: string; label: string; at: number; extra?: boolean}> = ({n, label, at, extra}) => {
  const p = usePop(at);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        marginBottom: 26,
        opacity: Math.min(1, p * 1.4),
        transform: `translateX(${(1 - p) * -40}px)`,
      }}
    >
      <div
        style={{
          width: 84,
          height: 84,
          borderRadius: 14,
          background: C.yellow,
          color: C.ink,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <T size={46} color={C.ink}>
          {n}
        </T>
      </div>
      <T size={50} weight={800}>
        {label}
      </T>
      {extra ? (
        <span
          style={{
            border: `3px solid ${C.yellow}`,
            color: C.yellow,
            fontFamily: 'IDisp',
            fontWeight: 800,
            fontSize: 26,
            letterSpacing: 2,
            borderRadius: 999,
            padding: '4px 14px',
          }}
        >
          EXTRA
        </span>
      ) : null}
    </div>
  );
};

const S3: React.FC = () => {
  const at = seg('S3_intro').at!;
  const k = useIn(at.head, 8);
  const h = usePop(at.big);
  return (
    <AbsoluteFill>
      <CardBG glowY={30} />
      <div style={{position: 'absolute', left: SAFE.left + 8, top: 470, right: 1080 - SAFE.right}}>
        <T size={40} weight={800} color={C.yellow} style={{opacity: k, letterSpacing: 1}}>
          SEBELUM DATANG KE EXPO,
        </T>
        <div style={{opacity: Math.min(1, h * 1.4), transform: `translateY(${(1 - h) * 40}px)`, marginTop: 22}}>
          <T size={112}>PASTIKAN</T>
          <T size={112} color={C.yellow}>
            BAWA INI
          </T>
        </div>
        <div style={{marginTop: 90}}>
          <Row n="01" label="Ukuran ruang / floor plan" at={at.row1} />
          <Row n="02" label="Design yang anda minat" at={at.row2} extra />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4 POINT 01 — illustrative diagrams: wall elevation -> floor plan ---------------- */
// v05: no window / sink / plug details (per client); floor plan shown as the alternative.
// step frames follow the VO (timeline.json S4_point01.steps)
const STEP = (tl.segments.find((x) => x.id === 'S4_point01') as unknown as {steps: {len: number; height: number; plan: number; kitchen: number}}).steps;

const draw = (p: number) => ({strokeDasharray: 1, strokeDashoffset: 1 - p});

const KitchenDiagram: React.FC = () => {
  const f = useCurrentFrame();
  const d = interpolate(f, [2, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
  const step = f >= STEP.height ? 2 : f >= STEP.len ? 1 : 0;
  const on = (k: number) => (step === k ? C.yellow : 'rgba(255,255,255,0.28)');
  const base = 'rgba(255,255,255,0.75)';
  const grow = (start: number) =>
    interpolate(f, [start, start + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
  const a1 = grow(STEP.len);
  const a2 = grow(STEP.height);
  return (
    <svg width={900} height={760} viewBox="0 0 900 760" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* wall */}
      <rect x={130} y={40} width={700} height={560} stroke={base} strokeWidth={5} pathLength={1} style={draw(d)} />
      {/* upper cabinets (continuous run) */}
      <rect x={150} y={70} width={660} height={170} stroke={base} strokeWidth={4} pathLength={1} style={draw(d)} />
      {[315, 480, 645].map((x) => (
        <line key={x} x1={x} y1={70} x2={x} y2={240} stroke={base} strokeWidth={3} pathLength={1} style={draw(d)} />
      ))}
      {/* counter + lower cabinets */}
      <line x1={140} y1={400} x2={820} y2={400} stroke={base} strokeWidth={10} pathLength={1} style={draw(d)} />
      <rect x={150} y={410} width={660} height={170} stroke={base} strokeWidth={4} pathLength={1} style={draw(d)} />
      {[315, 480, 645].map((x) => (
        <line key={x} x1={x} y1={410} x2={x} y2={580} stroke={base} strokeWidth={3} pathLength={1} style={draw(d)} />
      ))}
      {/* length dimension */}
      <g stroke={on(1)} strokeWidth={step === 1 ? 7 : 4} opacity={a1}>
        <line x1={130} y1={660} x2={130 + 700 * a1} y2={660} />
        <line x1={130} y1={640} x2={130} y2={680} />
        <line x1={830} y1={640} x2={830} y2={680} opacity={a1 > 0.95 ? 1 : 0} />
      </g>
      <text x={480} y={720} fill={on(1)} fontFamily="IDisp" fontWeight={800} fontSize={40} textAnchor="middle" opacity={a1}>
        ? cm
      </text>
      {/* height dimension */}
      <g stroke={on(2)} strokeWidth={step === 2 ? 7 : 4} opacity={a2}>
        <line x1={70} y1={600} x2={70} y2={600 - 560 * a2} />
        <line x1={50} y1={600} x2={90} y2={600} />
        <line x1={50} y1={40} x2={90} y2={40} opacity={a2 > 0.95 ? 1 : 0} />
      </g>
      <text
        x={40}
        y={330}
        fill={on(2)}
        fontFamily="IDisp"
        fontWeight={800}
        fontSize={40}
        textAnchor="middle"
        opacity={a2}
        transform="rotate(-90 40 330)"
      >
        ? cm
      </text>
    </svg>
  );
};

/* Simple illustrative house floor plan (top view); kitchen cabinets highlighted. */
const FloorPlan: React.FC = () => {
  const f = useCurrentFrame();
  const d = interpolate(f, [STEP.plan, STEP.plan + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });
  const k = interpolate(f, [STEP.kitchen, STEP.kitchen + 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });
  const wall = 'rgba(255,255,255,0.85)';
  const W = {stroke: wall, strokeWidth: 9, pathLength: 1, style: draw(d)} as const;
  const label = (x: number, y: number, t: string, size = 30, col = 'rgba(255,255,255,0.55)') => (
    <text x={x} y={y} fill={col} fontFamily="IDisp" fontWeight={700} fontSize={size} textAnchor="middle" opacity={d} letterSpacing={size > 26 ? 2 : 1}>
      {t}
    </text>
  );
  return (
    <svg width={900} height={760} viewBox="0 0 900 760" fill="none" strokeLinecap="square">
      {/* kitchen cabinets (L-shape) */}
      <g opacity={k}>
        <rect x={485} y={652} width={205} height={40} fill="rgba(255,242,0,0.28)" stroke={C.yellow} strokeWidth={5} />
        <rect x={485} y={415} width={40} height={237} fill="rgba(255,242,0,0.28)" stroke={C.yellow} strokeWidth={5} />
      </g>
      {/* outer walls */}
      <rect x={80} y={40} width={740} height={660} {...W} />
      {/* interior walls with door openings */}
      <line x1={470} y1={40} x2={470} y2={250} {...W} />
      <line x1={470} y1={300} x2={470} y2={520} {...W} />
      <line x1={470} y1={575} x2={470} y2={700} {...W} />
      <line x1={80} y1={330} x2={470} y2={330} {...W} />
      <line x1={470} y1={400} x2={560} y2={400} {...W} />
      <line x1={640} y1={400} x2={740} y2={400} {...W} />
      <line x1={790} y1={400} x2={820} y2={400} {...W} />
      <line x1={700} y1={400} x2={700} y2={700} {...W} />
      {label(275, 195, 'BILIK')}
      {label(275, 525, 'BILIK')}
      {label(645, 230, 'RUANG TAMU')}
      {label(760, 560, 'TANDAS', 22)}
      <text
        x={612}
        y={560}
        fill={k > 0 ? C.yellow : 'rgba(255,255,255,0.55)'}
        fontFamily="IDisp"
        fontWeight={800}
        fontSize={34}
        textAnchor="middle"
        opacity={d}
        letterSpacing={2}
      >
        DAPUR
      </text>
    </svg>
  );
};

const Caption: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, from + 6, to - 4, to], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', opacity: o}}>
      <span
        style={{
          display: 'inline-block',
          background: 'rgba(255,242,0,0.12)',
          border: `3px solid ${C.yellow}`,
          borderRadius: 20,
          padding: '14px 30px',
        }}
      >
        <T size={50} weight={800}>
          {children}
        </T>
      </span>
    </div>
  );
};

const S4: React.FC = () => {
  const s = seg('S4_point01');
  const f = useCurrentFrame();
  const tag = useIn(10, 8);
  // elevation hands over to the floor plan: out 0->1 between plan-6 and plan+8
  const out = interpolate(f, [STEP.plan - 6, STEP.plan + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });
  return (
    <AbsoluteFill>
      <CardBG glowY={45} />
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 560,
          opacity: 1 - out,
          transform: `scale(${1 - 0.08 * out})`,
        }}
      >
        <KitchenDiagram />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 560,
          opacity: out,
          transform: `scale(${0.94 + 0.06 * out})`,
        }}
      >
        <FloorPlan />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 1080 - SAFE.right,
          top: 1530,
          opacity: tag * 0.8,
          fontFamily: 'IDisp',
          fontWeight: 600,
          fontSize: 28,
          letterSpacing: 3,
          color: C.grey,
        }}
      >
        ILUSTRASI
      </div>
      <PointLabel n="01" title="UKURAN RUANG" at={4} top={250} />
      <Caption from={STEP.len} to={STEP.height}>
        Panjang dinding
      </Caption>
      <Caption from={STEP.height} to={STEP.plan}>
        Tinggi siling
      </Caption>
      <Caption from={STEP.plan + 2} to={s.dur + 1}>
        Atau bawa floor plan rumah
      </Caption>
    </AbsoluteFill>
  );
};

/* ---------------- S5 POINT 02 — design references (extra): quick-cut + moodboard grid ---------------- */
type BlurBox = {x0: number; x1: number; top: number; w: number; h: number};
type Cut = {clip: string; srcStart: number; dur: number; blur?: BlurBox};
type Tile = {clip: string; srcStart: number; pos: string; rate?: number};

/* Clips with a third-party TV broadcast on screen: blur only the TV screen.
 * Box (1080x1920 space) tracked by hand from sampled frames; left edge moves x0 -> x1 over the cut.
 * IMG_8748 (src 1.0-1.96): TV at x ~20-440 @0.9s -> ~164-540 @2.1s, y ~944-1420. */
const TVBlur: React.FC<{dur: number; box: BlurBox}> = ({dur, box}) => {
  const f = useCurrentFrame();
  const left = interpolate(f, [0, dur], [box.x0, box.x1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: box.top,
        width: box.w,
        height: box.h,
        backdropFilter: 'blur(34px)',
        WebkitBackdropFilter: 'blur(34px)',
        background: 'rgba(20,24,40,0.25)',
        borderRadius: 10,
      }}
    />
  );
};

const Heart: React.FC<{at: number}> = ({at}) => {
  const p = usePop(at);
  return (
    <svg
      width={54}
      height={54}
      viewBox="0 0 24 24"
      style={{position: 'absolute', right: 14, top: 14, transform: `scale(${p})`, opacity: Math.min(1, p * 1.5)}}
    >
      <circle cx={12} cy={12} r={12} fill={C.yellow} />
      <path
        d="M12 18.2s-5.6-3.4-5.6-7.1A3 3 0 0 1 12 9.3a3 3 0 0 1 5.6 1.8c0 3.7-5.6 7.1-5.6 7.1z"
        fill={C.ink}
      />
    </svg>
  );
};

const GridTile: React.FC<{t: Tile; at: number; x: number; y: number; w: number; h: number}> = ({t, at, x, y, w, h}) => {
  const p = usePop(at);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 22,
        overflow: 'hidden',
        border: '4px solid rgba(255,255,255,0.9)',
        boxShadow: '0 14px 40px rgba(0,0,0,0.45)',
        opacity: Math.min(1, p * 1.5),
        transform: `scale(${0.82 + 0.18 * p})`,
      }}
    >
      <Footage
        clip={t.clip}
        srcStart={t.srcStart}
        rate={t.rate ?? 1}
        style={{width: w, height: h, objectFit: 'cover', objectPosition: t.pos}}
      />
      <Flash at={at + 1} peak={0.6} len={6} />
      <Heart at={at + 6} />
    </div>
  );
};

const S5: React.FC = () => {
  const s = seg('S5_design') as unknown as {dur: number; cuts: Cut[]; grid: Tile[]; gridFrom: number};
  let acc = 0;
  const W = 436;
  const H = 320;
  const GAP = 24;
  const X0 = SAFE.left + (SAFE.right - SAFE.left - (2 * W + GAP)) / 2;
  const Y0 = 236;
  return (
    <AbsoluteFill>
      {/* quick cuts on the beat: one cabinet design per 2 beats */}
      {s.cuts.map((c) => {
        const from = acc;
        acc += c.dur;
        return (
          <Sequence key={from} from={from} durationInFrames={c.dur}>
            <Punch>
              <Footage clip={c.clip} srcStart={c.srcStart} />
              {c.blur ? <TVBlur dur={c.dur} box={c.blur} /> : null}
            </Punch>
            <Flash at={0} peak={0.5} len={5} />
          </Sequence>
        );
      })}
      {/* moodboard: many saved designs at once */}
      <Sequence from={s.gridFrom} durationInFrames={s.dur - s.gridFrom}>
        <CardBG glowY={40} />
        {s.grid.map((t, i) => (
          <GridTile
            key={i}
            t={t}
            at={i * 4}
            x={X0 + (i % 2) * (W + GAP)}
            y={Y0 + Math.floor(i / 2) * (H + GAP)}
            w={W}
            h={H}
          />
        ))}
      </Sequence>
      <PointLabel
        n="02"
        tag="EXTRA"
        title="DESIGN YANG ANDA MINAT"
        titleSize={48}
        sub="Gambar atau screenshot pun boleh"
        at={4}
        subAt={s.gridFrom + 10}
        top={1300}
      />
    </AbsoluteFill>
  );
};

/* ---------------- S6 WHY — consultation footage ---------------- */
const S6: React.FC = () => {
  const s = seg('S6_why');
  return (
    <AbsoluteFill>
      <Cam kf={[{f: 0, s: 1, ax: 640, ay: 760}, {f: 22, s: 1.12, ax: 640, ay: 760}]}>
        <Footage clip={s.clip!} srcStart={s.srcStart!} rate={s.rate ?? 1} />
      </Cam>
      <PointLabel n="?" title="KENAPA PERLU BAWA?" sub="Senang terangkan ruang & citarasa anda" at={8} subAt={s.subAt ?? 18} top={1300} />
    </AbsoluteFill>
  );
};

/* ---------------- S7 BRIDGE ---------------- */
const S7: React.FC = () => {
  const s = seg('S7_bridge') as unknown as {at: {title: number; logos: number; booth: number}; cuts: (Cut & {rate?: number})[]};
  const p = usePop(s.at.title);
  const lg = usePop(s.at.logos);
  const bo = usePop(s.at.booth);
  let acc = 0;
  return (
    <AbsoluteFill>
      {s.cuts.map((c) => {
        const from = acc;
        acc += c.dur;
        return (
          <Sequence key={from} from={from} durationInFrames={c.dur}>
            <Footage clip={c.clip} srcStart={c.srcStart} rate={c.rate ?? 1} />
          </Sequence>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: SAFE.left,
          top: 1225,
          opacity: Math.min(1, p * 1.4),
          transform: `translateY(${(1 - p) * 40}px)`,
        }}
      >
        <div style={{background: C.panel, borderRadius: 26, padding: '26px 34px 30px'}}>
          <T size={56} weight={800}>
            Bawa semua ni ke
          </T>
          <LogoRow bheWidth={340} gap={34} style={{marginTop: 20, opacity: Math.min(1, lg * 1.4), transform: `translateY(${(1 - lg) * 24}px)`}} />
          <div style={{marginTop: 18, opacity: Math.min(1, bo * 1.4), transform: `scale(${0.85 + 0.15 * bo})`, transformOrigin: 'left center'}}>
            <span
              style={{
                display: 'inline-block',
                background: C.yellow,
                borderRadius: 14,
                padding: '8px 22px',
              }}
            >
              <T size={46} color={C.ink}>
                BOOTH A57 &amp; A58
              </T>
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S8 TAKEAWAY ---------------- */
const S8: React.FC = () => {
  const at = seg('S8_takeaway').at!;
  const a = usePop(at.a);
  const b = usePop(at.b);
  return (
    <AbsoluteFill>
      <CardBG glowY={46} />
      <div style={{position: 'absolute', left: SAFE.left + 8, top: 720}}>
        <div style={{opacity: Math.min(1, a * 1.4), transform: `translateY(${(1 - a) * 40}px)`}}>
          <T size={104}>Datang bersedia,</T>
        </div>
        <div style={{opacity: Math.min(1, b * 1.4), transform: `translateY(${(1 - b) * 40}px)`, marginTop: 16}}>
          <T size={104} color={C.yellow}>
            bincang lebih
          </T>
          <T size={104} color={C.yellow}>
            yakin.
          </T>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S9 EVENT END CARD ---------------- */
const Info: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const p = usePop(at);
  return (
    <div style={{opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 30}px)`, marginBottom: 46}}>
      {children}
    </div>
  );
};

const S9: React.FC = () => {
  const s = seg('S9_endcard');
  const lp = usePop(2);
  const rv = (s as unknown as {reveal: {date: number; time: number; venue: number; cta: number}}).reveal;
  const cta = usePop(rv.cta);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: 'scale(1.12)'}}>
        <Footage clip={s.bgClip!} srcStart={0} rate={s.bgRate ?? 0.27} style={{filter: 'blur(26px) brightness(0.32) saturate(0.7)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(14,15,17,0.35)'}} />
      <AbsoluteFill style={{alignItems: 'center', textAlign: 'center'}}>
        <div style={{marginTop: 330, transform: `scale(${0.8 + 0.2 * lp})`, opacity: Math.min(1, lp * 1.5)}}>
          <LogoRow bheWidth={380} gap={44} />
        </div>
        <div style={{marginTop: 90}}>
          <Info at={rv.date}>
            <T size={74} color={C.yellow}>
              18–20 DISEMBER 2026
            </T>
            <T size={40} weight={600} color={C.soft} style={{marginTop: 10}}>
              Jumaat – Ahad
            </T>
          </Info>
          <Info at={rv.time}>
            <T size={64}>11 PAGI – 9 MALAM</T>
          </Info>
          <Info at={rv.venue}>
            <T size={48} weight={800}>
              Setia City Convention Centre
            </T>
            <T size={48} weight={800} style={{marginTop: 8}}>
              (SCCC) · Ballroom
            </T>
          </Info>
        </div>
        <div
          style={{
            marginTop: 20,
            opacity: Math.min(1, cta * 1.4),
            transform: `scale(${0.85 + 0.15 * cta})`,
            background: C.yellow,
            borderRadius: 28,
            padding: '16px 44px 20px',
          }}
        >
          <T size={34} weight={800} color={C.ink}>
            Jumpa kami di
          </T>
          <T size={62} color={C.ink} style={{marginTop: 4}}>
            BOOTH A57 &amp; A58
          </T>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = {
  S1_hook: S1,
  S2_question: S2,
  S3_intro: S3,
  S4_point01: S4,
  S5_design: S5,
  S6_why: S6,
  S7_bridge: S7,
  S8_takeaway: S8,
  S9_endcard: S9,
};

export const BigHomeExpo: React.FC = () => (
  <AbsoluteFill style={{background: C.ink}}>
    {tl.segments.map((s) => {
      const Comp = SCENES[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <Comp />
        </Sequence>
      );
    })}
    {tl.cues.sweep.map((f) => (
      <Sweep key={f} at={f} />
    ))}
    <Audio src={staticFile('audio/mix.wav')} />
  </AbsoluteFill>
);
