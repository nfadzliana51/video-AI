import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import './fonts';
import tl from './timeline.json';
import {C, SAFE} from './theme';
import {Cam, CardBG, Footage, LogoRow, PointLabel, Sweep, T, usePop, useIn, EASE} from './components';

const seg = (id: string) => {
  const s = tl.segments.find((x) => x.id === id);
  if (!s) throw new Error('Missing segment ' + id);
  return s as {id: string; from: number; dur: number; clip?: string; srcStart?: number; bgClip?: string};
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
const S1: React.FC = () => {
  const {cuts} = seg('S1_hook') as unknown as {cuts: {clip: string; srcStart: number; dur: number}[]};
  const p = usePop(6);
  return (
    <AbsoluteFill>
      {/* IMG_8757 pans across the Norhendi booth (gentle push on the sign), then a quick cut to IMG_8688 (sign + staff) */}
      <Sequence durationInFrames={cuts[0].dur}>
        <Cam kf={[{f: 0, s: 1, ax: 400, ay: 250}, {f: cuts[0].dur, s: 1.06, ax: 400, ay: 250}]}>
          <Footage clip={cuts[0].clip} srcStart={cuts[0].srcStart} />
        </Cam>
      </Sequence>
      <Sequence from={cuts[0].dur} durationInFrames={cuts[1].dur}>
        <Footage clip={cuts[1].clip} srcStart={cuts[1].srcStart} />
      </Sequence>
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
        <Footage clip={s.clip!} srcStart={s.srcStart!} />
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
  const k = useIn(3, 8);
  const h = usePop(7);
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
          <Row n="01" label="Ukuran ruang / floor plan" at={15} />
          <Row n="02" label="Design yang anda minat" at={27} extra />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4 POINT 01 — illustrative diagram ---------------- */
const STEP = {len: 20, height: 48, detail: 76, out: 110};

const KitchenDiagram: React.FC = () => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [2, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
  const step = f >= STEP.detail ? 3 : f >= STEP.height ? 2 : f >= STEP.len ? 1 : 0;
  const on = (k: number) => (step === k ? C.yellow : 'rgba(255,255,255,0.28)');
  const base = 'rgba(255,255,255,0.75)';
  const dash = (len: number) => ({strokeDasharray: len, strokeDashoffset: len * (1 - draw)});
  const arrowIn = (k: number) =>
    interpolate(f, [k === 1 ? STEP.len : STEP.height, (k === 1 ? STEP.len : STEP.height) + 10], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EASE,
    });
  const a1 = arrowIn(1);
  const a2 = arrowIn(2);
  return (
    <svg width={900} height={760} viewBox="0 0 900 760" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* wall */}
      <rect x={130} y={40} width={700} height={560} stroke={base} strokeWidth={5} style={dash(2520)} />
      {/* upper cabinets */}
      <rect x={150} y={70} width={220} height={170} stroke={base} strokeWidth={4} style={dash(780)} />
      <line x1={260} y1={70} x2={260} y2={240} stroke={base} strokeWidth={3} style={dash(170)} />
      <rect x={610} y={70} width={200} height={170} stroke={base} strokeWidth={4} style={dash(740)} />
      <line x1={710} y1={70} x2={710} y2={240} stroke={base} strokeWidth={3} style={dash(170)} />
      {/* window */}
      <g stroke={on(3)} strokeWidth={step === 3 ? 7 : 4}>
        <rect x={410} y={80} width={160} height={150} style={dash(620)} />
        <line x1={490} y1={80} x2={490} y2={230} style={dash(150)} />
        <line x1={410} y1={155} x2={570} y2={155} style={dash(160)} />
      </g>
      {/* counter + lower cabinets */}
      <line x1={140} y1={400} x2={820} y2={400} stroke={base} strokeWidth={10} style={dash(680)} />
      <rect x={150} y={410} width={660} height={170} stroke={base} strokeWidth={4} style={dash(1660)} />
      {[315, 480, 645].map((x) => (
        <line key={x} x1={x} y1={410} x2={x} y2={580} stroke={base} strokeWidth={3} style={dash(170)} />
      ))}
      {/* sink + tap (water point) */}
      <g stroke={on(3)} strokeWidth={step === 3 ? 6 : 4}>
        <path d="M430 400 L440 430 L540 430 L550 400" style={dash(260)} />
        <path d="M490 400 L490 350 L520 350 L520 365" style={dash(110)} />
      </g>
      {/* power points */}
      {[210, 700].map((x) => (
        <g key={x} stroke={on(3)} strokeWidth={step === 3 ? 6 : 4}>
          <rect x={x} y={315} width={50} height={50} rx={8} style={dash(200)} />
          <line x1={x + 17} y1={332} x2={x + 17} y2={348} />
          <line x1={x + 33} y1={332} x2={x + 33} y2={348} />
        </g>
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
  const tag = useIn(10, 8);
  return (
    <AbsoluteFill>
      <CardBG glowY={45} />
      {/* overview -> ease into window/plug/water detail -> hold -> reset */}
      <Cam
        kf={[
          {f: 0, s: 1, ax: 540, ay: 930},
          {f: STEP.detail, s: 1, ax: 540, ay: 930},
          {f: STEP.detail + 12, s: 1.3, ax: 540, ay: 930},
          {f: STEP.out, s: 1.3, ax: 540, ay: 930},
          {f: STEP.out + 12, s: 1, ax: 540, ay: 930},
        ]}
      >
        <div style={{position: 'absolute', left: 90, top: 560}}>
          <KitchenDiagram />
        </div>
      </Cam>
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
      <PointLabel n="01" title="UKURAN RUANG" sub="atau bawa terus floor plan rumah" at={4} subAt={12} top={250} />
      <Caption from={STEP.len} to={STEP.height}>
        Panjang dinding
      </Caption>
      <Caption from={STEP.height} to={STEP.detail}>
        Tinggi siling
      </Caption>
      <Caption from={STEP.detail} to={s.dur + 1}>
        Tingkap, plug &amp; paip air
      </Caption>
    </AbsoluteFill>
  );
};

/* ---------------- S5 POINT 02 — design references (extra): quick-cut + moodboard grid ---------------- */
type Cut = {clip: string; srcStart: number; dur: number; blurTV?: boolean};
type Tile = {clip: string; srcStart: number; pos: string; rate?: number};

/* IMG_1589 shows a third-party TV broadcast on screen: blur only the TV screen.
 * Box tracked by hand from frames at src 1.8/2.2/2.6/3.0 s (screen drifts left ~83 px/s in 1080 space). */
const TVBlur: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const left = interpolate(f, [0, dur], [276, 196], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: 924,
        width: 668,
        height: 408,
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
            <Footage clip={c.clip} srcStart={c.srcStart} />
            {c.blurTV ? <TVBlur dur={c.dur} /> : null}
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
        <Footage clip={s.clip!} srcStart={s.srcStart!} />
      </Cam>
      <PointLabel n="?" title="KENAPA PERLU BAWA?" sub="Senang terangkan ruang & citarasa anda" at={8} subAt={18} top={1300} />
    </AbsoluteFill>
  );
};

/* ---------------- S7 BRIDGE ---------------- */
const S7: React.FC = () => {
  const s = seg('S7_bridge');
  const p = usePop(7);
  return (
    <AbsoluteFill>
      <Footage clip={s.clip!} srcStart={s.srcStart!} />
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
          <LogoRow bheWidth={340} gap={34} style={{marginTop: 20}} />
          <div style={{marginTop: 18}}>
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
  const a = usePop(6);
  const b = usePop(16);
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
  const cta = usePop(56);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: 'scale(1.12)'}}>
        <Footage clip={s.bgClip!} srcStart={0} rate={0.27} style={{filter: 'blur(26px) brightness(0.32) saturate(0.7)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(14,15,17,0.35)'}} />
      <AbsoluteFill style={{alignItems: 'center', textAlign: 'center'}}>
        <div style={{marginTop: 330, transform: `scale(${0.8 + 0.2 * lp})`, opacity: Math.min(1, lp * 1.5)}}>
          <LogoRow bheWidth={380} gap={44} />
        </div>
        <div style={{marginTop: 90}}>
          <Info at={14}>
            <T size={74} color={C.yellow}>
              18–20 DISEMBER 2026
            </T>
            <T size={40} weight={600} color={C.soft} style={{marginTop: 10}}>
              Jumaat – Ahad
            </T>
          </Info>
          <Info at={26}>
            <T size={64}>11 PAGI – 9 MALAM</T>
          </Info>
          <Info at={38}>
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
