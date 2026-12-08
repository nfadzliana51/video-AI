import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {C, SAFE} from './theme';
import {FONT} from './fonts';

export const EASE = Easing.bezier(0.45, 0, 0.2, 1);

/* ---------- Virtual camera ----------
 * Keyframes: f = local frame, s = scale (>=1), ax/ay = anchor point in 1080x1920 frame.
 * Zoom is anchored at (ax, ay) so the frame is always fully covered (no empty edges).
 * Proxies are 1440x2560, so scale up to ~1.33 stays at native source resolution. */
export type KF = {f: number; s: number; ax: number; ay: number};

const camAt = (frame: number, kf: KF[]) => {
  if (frame <= kf[0].f) return kf[0];
  for (let i = 0; i < kf.length - 1; i++) {
    const a = kf[i];
    const b = kf[i + 1];
    if (frame <= b.f) {
      const t = interpolate(frame, [a.f, b.f], [0, 1], {easing: EASE});
      return {f: frame, s: a.s + (b.s - a.s) * t, ax: a.ax + (b.ax - a.ax) * t, ay: a.ay + (b.ay - a.ay) * t};
    }
  }
  return kf[kf.length - 1];
};

export const Cam: React.FC<{kf: KF[]; children: React.ReactNode}> = ({kf, children}) => {
  const frame = useCurrentFrame();
  const {s, ax, ay} = camAt(frame, kf);
  const tx = (540 - ax) * (s - 1);
  const ty = (960 - ay) * (s - 1);
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '50% 50%'}}>
      {children}
    </AbsoluteFill>
  );
};

export const Footage: React.FC<{clip: string; srcStart: number; rate?: number; style?: React.CSSProperties}> = ({
  clip,
  srcStart,
  rate = 1,
  style,
}) => {
  const {fps} = useVideoConfig();
  return (
    <OffthreadVideo
      src={staticFile(`footage/${clip}.mp4`)}
      startFrom={Math.round(srcStart * fps)}
      playbackRate={rate}
      muted
      style={{width: 1080, height: 1920, objectFit: 'cover', ...style}}
    />
  );
};

/* Fade/slide-in that then holds completely still while being read. */
export const useIn = (start: number, len = 8) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + len], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return p;
};

export const usePop = (start: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - start, fps, config: {damping: 14, stiffness: 180, mass: 0.6}});
};

export const T: React.FC<{
  size: number;
  weight?: number;
  color?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({size, weight = 900, color = C.white, style, children}) => (
  <div
    style={{
      fontFamily: FONT,
      fontSize: size,
      fontWeight: weight,
      color,
      lineHeight: 1.02,
      letterSpacing: -0.5,
      ...style,
    }}
  >
    {children}
  </div>
);

/* Numbered point label: number badge + short title + optional sub-line. */
export const PointLabel: React.FC<{
  n: string;
  title: string;
  sub?: string;
  at: number;
  subAt?: number;
  top: number;
  titleSize?: number;
  tag?: string;
}> = ({n, title, sub, at, subAt, top, titleSize = 58, tag}) => {
  const p = usePop(at);
  const sp = useIn(subAt ?? at + 6, 8);
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.left,
        top,
        maxWidth: SAFE.right - SAFE.left,
        opacity: Math.min(1, p * 1.4),
        transform: `translateY(${(1 - p) * 40}px)`,
      }}
    >
      {tag ? (
        <div style={{marginBottom: 12}}>
          <span
            style={{
              display: 'inline-block',
              border: `3px solid ${C.yellow}`,
              background: C.panel,
              color: C.yellow,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 32,
              letterSpacing: 3,
              borderRadius: 999,
              padding: '6px 22px',
            }}
          >
            {tag}
          </span>
        </div>
      ) : null}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 22,
          background: C.panel,
          borderRadius: 26,
          padding: '20px 30px 20px 20px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            background: C.yellow,
            color: C.ink,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 52,
            borderRadius: 16,
            width: 96,
            height: 96,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {n}
        </div>
        <T size={titleSize}>{title}</T>
      </div>
      {sub ? (
        <div style={{opacity: sp, marginTop: 14}}>
          <span
            style={{
              display: 'inline-block',
              background: C.panel,
              borderRadius: 18,
              padding: '14px 24px',
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 38,
              color: C.soft,
            }}
          >
            {sub}
          </span>
        </div>
      ) : null}
    </div>
  );
};

export const Chip: React.FC<{at: number; children: React.ReactNode; active?: boolean}> = ({at, children}) => {
  const p = usePop(at);
  return (
    <span
      style={{
        display: 'inline-block',
        opacity: Math.min(1, p * 1.5),
        transform: `scale(${0.85 + 0.15 * p})`,
        background: C.yellow,
        color: C.ink,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 40,
        borderRadius: 999,
        padding: '12px 28px',
        marginRight: 14,
        marginBottom: 14,
      }}
    >
      {children}
    </span>
  );
};

/* Dark brand card background with a subtle grid + glow (no movement while text is read). */
export const CardBG: React.FC<{glowY?: number}> = ({glowY = 38}) => (
  <AbsoluteFill style={{background: C.ink}}>
    <AbsoluteFill
      style={{
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.045) 2px, transparent 2px)',
        backgroundSize: '90px 90px',
      }}
    />
    <AbsoluteFill
      style={{background: `radial-gradient(circle at 50% ${glowY}%, rgba(255,242,0,0.16), rgba(255,242,0,0) 55%)`}}
    />
  </AbsoluteFill>
);

export const Logo: React.FC<{width: number; style?: React.CSSProperties}> = ({width, style}) => (
  <Img src={staticFile('brand/bighomeexpo_logo.png')} style={{width, height: 'auto', ...style}} />
);

/* Yellow diagonal band that sweeps over a hard cut (centered on the cut frame). */
export const Sweep: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at - 5, at + 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  if (p <= 0 || p >= 1) return null;
  const y = interpolate(p, [0, 1], [2050, -2650]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: -300,
          width: 1680,
          height: 2400,
          top: y,
          background: C.yellow,
          transform: 'rotate(-12deg)',
        }}
      />
    </AbsoluteFill>
  );
};

/* BIG HOME EXPO + Norhendi Cabinet logos on one row (same visual height), with a thin divider. */
export const LogoRow: React.FC<{bheWidth: number; gap: number; style?: React.CSSProperties}> = ({bheWidth, gap, style}) => {
  const bheH = (bheWidth * 124) / 325; // source logo 325x124
  const norH = bheH * 0.8; // Norhendi crop 570x180, slightly shorter so both read at similar weight
  return (
    <div style={{display: 'flex', alignItems: 'center', gap, ...style}}>
      <Img src={staticFile('brand/bighomeexpo_logo.png')} style={{width: bheWidth, height: bheH}} />
      <div style={{width: 3, height: bheH * 0.8, background: 'rgba(255,255,255,0.45)', borderRadius: 2}} />
      <Img src={staticFile('brand/norhendi_logo.png')} style={{height: norH, width: (norH * 570) / 180}} />
    </div>
  );
};
