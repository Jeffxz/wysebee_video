import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { Background } from "./WysebeeIntro";
import { Word } from "./Scene1";
import { DeviceGlyph, DevIcon, Toggle } from "./Scene3";

const { fontFamily: nunito } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const { fontFamily: montserrat } = loadMontserrat("normal", { weights: ["700"], subsets: ["latin"] });

// Narration: "You decide what AI can access, what it can do,
//             and when human approval is required. You're always in control."
// A permissions panel (left) fills in clause by clause; an approval request pops up
// and is approved by the user; the scene lands on "You're always in control."

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GREEN = "#3DDC97";
const RED = "#FF5470";
const AMBER = "#FFB02E";
const PURPLE = "#A99CFF";

// Timeline
const T_DECIDE = 4;
const T_ACCESS = 20;
const T_DO = 62; // timed to the narration
const T_APPROVAL = 92;
const T_MODAL = 140;
const T_CLICK = 170;
const T_MODAL_OUT = 200;
const T_CONTROL = 226;

// Layout
const PANEL = { left: 110, top: 120, w: 880, h: 840 };
const COL_LEFT = 1080;

const ACCESS: { name: string; icon: DevIcon; on: number | null }[] = [
  { name: "Staging site", icon: "browser", on: 30 },
  { name: "office-pc-02", icon: "computer", on: 36 },
  { name: "Test iPhone", icon: "phone", on: 42 },
  { name: "Production", icon: "device", on: null },
];
const ACTIONS: { name: string; ok: boolean; at: number }[] = [
  { name: "Click & type", ok: true, at: T_DO + 10 },
  { name: "Fill in forms", ok: true, at: T_DO + 15 },
  { name: "Install apps", ok: true, at: T_DO + 20 },
  { name: "Delete data", ok: false, at: T_DO + 25 },
];
const APPROVALS: { name: string; at: number }[] = [
  { name: "Payments", at: T_APPROVAL + 10 },
  { name: "Sending messages", at: T_APPROVAL + 16 },
  { name: "Deleting files", at: T_APPROVAL + 22 },
];

// ---------- Panel pieces ----------
const sectionFocus = (frame: number, start: number, end: number) => {
  const inP = interpolate(frame, [start, start + 8], [0, 1], clamp);
  const outP = interpolate(frame, [end, end + 8], [0, 1], clamp);
  return inP * (1 - outP);
};

const Section: React.FC<{
  n: number;
  title: string;
  color: string;
  frame: number;
  fps: number;
  start: number;
  focus: number;
  children: React.ReactNode;
}> = ({ n, title, color, frame, fps, start, focus, children }) => {
  const p = spring({ frame: frame - start, fps, config: { damping: 16, stiffness: 130 } });
  return (
    <div
      style={{
        borderRadius: 24,
        padding: "20px 24px 24px",
        background: `rgba(255,255,255,${0.03 + 0.03 * focus})`,
        border: `1.5px solid ${focus > 0.05 ? color : "rgba(255,255,255,0.08)"}`,
        boxShadow: focus > 0 ? `0 0 ${36 * focus}px ${color}44` : "none",
        opacity: Math.min(1, p * 1.3) * (frame >= start ? 1 : 0.35) || 0.35,
        transform: `translateY(${(1 - Math.min(1, p)) * 20}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            background: color,
            color: "#120F2A",
            fontFamily: nunito,
            fontWeight: 900,
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {n}
        </div>
        <div style={{ fontFamily: montserrat, fontWeight: 700, fontSize: 18, letterSpacing: "0.24em", color }}>{title}</div>
      </div>
      {children}
    </div>
  );
};

const chip: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  height: 64,
  padding: "0 16px",
  borderRadius: 16,
  background: "rgba(20,16,51,0.85)",
  border: "1.5px solid rgba(255,255,255,0.1)",
  fontFamily: nunito,
  fontWeight: 800,
  fontSize: 23,
  color: "#fff",
  whiteSpace: "nowrap",
};

const LockIcon: React.FC<{ color: string; size?: number }> = ({ color, size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" style={{ flexShrink: 0 }}>
    <rect x="5" y="11" width="16" height="12" rx="3" fill={color} />
    <path d="M8.5 11 V8 a4.5 4.5 0 0 1 9 0 V11" fill="none" stroke={color} strokeWidth="2.6" />
  </svg>
);

const Mark: React.FC<{ ok: boolean; p: number }> = ({ ok, p }) => (
  <svg width="30" height="30" viewBox="0 0 30 30" style={{ flexShrink: 0, transform: `scale(${p})` }}>
    <circle cx="15" cy="15" r="14" fill={ok ? GREEN : RED} />
    {ok ? (
      <path d="M8 15.5 L13 20 L22 10" fill="none" stroke="#0E2A1E" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M10 10 L20 20 M20 10 L10 20" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    )}
  </svg>
);

const HandIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" style={{ flexShrink: 0 }}>
    <path d="M13 2 L23 6 V12 C23 18.5 18.5 22.5 13 24 C7.5 22.5 3 18.5 3 12 V6 Z" fill={color} />
    <circle cx="13" cy="11" r="3.2" fill="#120F2A" />
    <path d="M7.5 19 C9 16 17 16 18.5 19" fill="#120F2A" />
  </svg>
);

// ---------- Approval modal ----------
const ApprovalModal: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const inP = spring({ frame: frame - T_MODAL, fps, config: { damping: 14, stiffness: 150 } });
  const outP = interpolate(frame, [T_MODAL_OUT, T_MODAL_OUT + 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (frame < T_MODAL || outP >= 1) return null;
  const approved = frame >= T_CLICK + 3;
  const press = frame >= T_CLICK && frame < T_CLICK + 4 ? 0.94 : 1;
  const okP = spring({ frame: frame - (T_CLICK + 3), fps, config: { damping: 12, stiffness: 180 } });
  // Cursor travels to "Approve".
  const cx = interpolate(frame, [T_MODAL + 12, T_CLICK - 2], [PANEL.w - 40, 640], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cy = interpolate(frame, [T_MODAL + 12, T_CLICK - 2], [PANEL.h - 30, 470], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ripple = frame - T_CLICK;
  return (
    <AbsoluteFill style={{ opacity: 1 - outP }}>
      {/* Dim the panel */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: `rgba(8,6,22,${0.55 * Math.min(1, inP)})` }} />
      <div
        style={{
          position: "absolute",
          left: (PANEL.w - 640) / 2,
          top: 250,
          width: 640,
          borderRadius: 28,
          background: "linear-gradient(180deg, #2E2770 0%, #1C1748 100%)",
          border: `2px solid ${approved ? GREEN : AMBER}`,
          boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 50px ${approved ? GREEN : AMBER}44`,
          padding: "26px 30px 30px",
          transform: `translateY(${(1 - inP) * 40 + outP * 20}px) scale(${0.9 + 0.1 * inP})`,
          opacity: Math.min(1, inP * 1.4),
          fontFamily: nunito,
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 24, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile("wysebee-icon.svg")} style={{ width: 40, height: 42 }} />
          </div>
          <div style={{ fontFamily: montserrat, fontWeight: 700, fontSize: 17, letterSpacing: "0.22em", color: approved ? GREEN : AMBER }}>
            {approved ? "APPROVED" : "APPROVAL NEEDED"}
          </div>
        </div>
        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 30, lineHeight: 1.3 }}>
          AI wants to submit a <span style={{ color: AMBER }}>$12.00 test payment</span> on the staging site.
        </div>
        <div style={{ marginTop: 26, display: "flex", gap: 16, justifyContent: "flex-end", height: 60 }}>
          {approved ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontWeight: 900,
                fontSize: 26,
                color: GREEN,
                transform: `scale(${okP})`,
                transformOrigin: "right center",
              }}
            >
              <Mark ok p={1} />
              Approved by you
            </div>
          ) : (
            <>
              <div style={{ width: 150, borderRadius: 16, border: "2px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 24 }}>
                Deny
              </div>
              <div
                style={{
                  width: 180,
                  borderRadius: 16,
                  background: `linear-gradient(180deg, #5BE8A8, ${GREEN})`,
                  color: "#0E2A1E",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: 24,
                  transform: `scale(${press})`,
                }}
              >
                Approve
              </div>
            </>
          )}
        </div>
      </div>
      {ripple >= 0 && ripple < 14 && (
        <div
          style={{
            position: "absolute",
            // Centred on the "Approve" button (≈ 642, 478 in panel space).
            left: 642 - interpolate(ripple, [0, 14], [8, 40]),
            top: 478 - interpolate(ripple, [0, 14], [8, 40]),
            width: interpolate(ripple, [0, 14], [16, 80]),
            height: interpolate(ripple, [0, 14], [16, 80]),
            borderRadius: "50%",
            border: "3px solid #fff",
            opacity: 1 - ripple / 14,
          }}
        />
      )}
      {frame >= T_MODAL + 10 && frame < T_CLICK + 18 && (
        <svg width="30" height="38" viewBox="0 0 22 28" style={{ position: "absolute", left: cx, top: cy, filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.5))" }}>
          <path d="M2 2 L2 22 L8 17 L12 26 L16 24 L12 15 L20 15 Z" fill="#fff" stroke="#120F2A" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const camera = interpolate(frame, [0, 300], [1, 1.03]);
  const panelIn = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });

  const fAccess = sectionFocus(frame, T_ACCESS, T_DO - 4);
  const fDo = sectionFocus(frame, T_DO, T_APPROVAL - 4);
  const fApproval = sectionFocus(frame, T_APPROVAL, T_CONTROL);
  const control = interpolate(frame, [T_CONTROL, T_CONTROL + 14], [0, 1], clamp);

  // Right-column clause lines dim as the closing line arrives.
  const clauseDim = 1 - 0.55 * control;
  const prodShake = frame >= 48 && frame < 60 ? Math.sin(frame * 2.2) * 5 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#110E26", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, opacity: fadeIn }}>
        <Background frame={frame + 1300} />

        {/* ---- Permissions panel ---- */}
        <div
          style={{
            position: "absolute",
            left: PANEL.left,
            top: PANEL.top,
            width: PANEL.w,
            height: PANEL.h,
            borderRadius: 40,
            background: "linear-gradient(180deg, rgba(44,36,96,0.9) 0%, rgba(24,20,56,0.94) 100%)",
            border: `2px solid ${control > 0 ? `rgba(61,220,151,${0.3 + 0.6 * control})` : "rgba(160,150,255,0.25)"}`,
            boxShadow: `0 40px 90px rgba(0,0,0,0.55)${control > 0 ? `, 0 0 ${60 * control}px ${GREEN}44` : ""}`,
            opacity: panelIn,
            transform: `translateX(${(1 - panelIn) * -80}px)`,
            padding: 28,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 6px" }}>
            <Img src={staticFile("wysebee-icon.svg")} style={{ width: 44, height: 46 }} />
            <div style={{ fontFamily: nunito, fontWeight: 900, fontSize: 30, color: "#fff" }}>AI Permissions</div>
            <div
              style={{
                marginLeft: "auto",
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontFamily: montserrat,
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: "0.2em",
                color: GREEN,
              }}
            >
              <div style={{ width: 10, height: 10, borderRadius: 5, background: GREEN, boxShadow: `0 0 10px ${GREEN}` }} />
              POLICY ACTIVE
            </div>
          </div>

          <Section n={1} title="WHAT AI CAN ACCESS" color={PURPLE} frame={frame} fps={fps} start={T_ACCESS} focus={fAccess}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {ACCESS.map((a) => {
                const on = a.on === null ? 0 : interpolate(frame, [a.on, a.on + 6], [0, 1], clamp);
                const blocked = a.on === null && frame >= 48;
                return (
                  <div
                    key={a.name}
                    style={{
                      ...chip,
                      borderColor: on > 0.5 ? `${GREEN}88` : blocked ? `${RED}88` : "rgba(255,255,255,0.1)",
                      transform: a.on === null ? `translateX(${prodShake}px)` : undefined,
                    }}
                  >
                    <DeviceGlyph kind={a.icon} color={on > 0.5 ? "#FFC24A" : blocked ? RED : "#A39CE0"} />
                    <span style={{ flex: 1 }}>{a.name}</span>
                    {a.on === null ? (blocked ? <LockIcon color={RED} /> : <Toggle on={0} />) : <Toggle on={on} />}
                  </div>
                );
              })}
            </div>
          </Section>

          <Section n={2} title="WHAT IT CAN DO" color="#4EA8FF" frame={frame} fps={fps} start={T_DO} focus={fDo}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {ACTIONS.map((a) => {
                const p = spring({ frame: frame - a.at, fps, config: { damping: 10, stiffness: 200 } });
                const shown = frame >= a.at;
                return (
                  <div key={a.name} style={{ ...chip, borderColor: shown ? (a.ok ? `${GREEN}66` : `${RED}88`) : "rgba(255,255,255,0.1)" }}>
                    <span
                      style={{
                        flex: 1,
                        textDecoration: shown && !a.ok ? "line-through" : "none",
                        textDecorationColor: RED,
                        textDecorationThickness: 3,
                        color: shown && !a.ok ? "#C9C4EE" : "#fff",
                      }}
                    >
                      {a.name}
                    </span>
                    {shown ? <Mark ok={a.ok} p={p} /> : <div style={{ width: 30, height: 30, borderRadius: 15, border: "2px solid rgba(255,255,255,0.25)" }} />}
                  </div>
                );
              })}
            </div>
          </Section>

          <Section n={3} title="ASK ME FIRST" color={AMBER} frame={frame} fps={fps} start={T_APPROVAL} focus={fApproval}>
            <div style={{ display: "flex", gap: 14 }}>
              {APPROVALS.map((a) => {
                const on = interpolate(frame, [a.at, a.at + 6], [0, 1], clamp);
                return (
                  <div
                    key={a.name}
                    style={{
                      ...chip,
                      flex: a.name.length > 10 ? 1.5 : 1,
                      fontSize: 21,
                      padding: "0 14px",
                      borderColor: on > 0.5 ? `${AMBER}99` : "rgba(255,255,255,0.1)",
                      background: on > 0.5 ? "rgba(255,176,46,0.12)" : chip.background,
                    }}
                  >
                    <HandIcon color={on > 0.5 ? AMBER : "#6E67A8"} />
                    {a.name}
                  </div>
                );
              })}
            </div>
          </Section>

          {/* Modal overlays the panel */}
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            <ApprovalModal frame={frame} fps={fps} />
          </AbsoluteFill>
        </div>

        {/* ---- Right column: narration ---- */}
        <div style={{ position: "absolute", left: COL_LEFT, top: 150, fontFamily: nunito, fontWeight: 900, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,0.4)" }}>
          <div style={{ fontSize: 112, opacity: 1 - 0.3 * control }}>
            <Word frame={frame} fps={fps} at={T_DECIDE}>You</Word>{" "}
            <Word frame={frame} fps={fps} at={T_DECIDE + 4} accent>decide</Word>
          </div>
          <div style={{ marginTop: 26, fontSize: 56, lineHeight: 1.35, fontWeight: 800, opacity: clauseDim }}>
            <div style={{ opacity: frame >= T_ACCESS ? 0.55 + 0.45 * Math.max(fAccess, control) : 1 }}>
              <Word frame={frame} fps={fps} at={T_ACCESS}>what AI can</Word>{" "}
              <Word frame={frame} fps={fps} at={T_ACCESS + 6} style={{ color: PURPLE }}>access,</Word>
            </div>
            <div style={{ opacity: frame >= T_DO ? 0.55 + 0.45 * Math.max(fDo, control) : 1 }}>
              <Word frame={frame} fps={fps} at={T_DO}>what it can</Word>{" "}
              <Word frame={frame} fps={fps} at={T_DO + 6} style={{ color: "#4EA8FF" }}>do,</Word>
            </div>
            <div style={{ opacity: frame >= T_APPROVAL ? 0.55 + 0.45 * Math.max(fApproval, control) : 1 }}>
              <Word frame={frame} fps={fps} at={T_APPROVAL}>and when</Word>{" "}
              <Word frame={frame} fps={fps} at={T_APPROVAL + 6} style={{ color: AMBER }}>human approval</Word>
              <br />
              <Word frame={frame} fps={fps} at={T_APPROVAL + 12}>is required.</Word>
            </div>
          </div>
          <div style={{ marginTop: 50, fontSize: 92, lineHeight: 1.08 }}>
            <Word frame={frame} fps={fps} at={T_CONTROL}>You're always</Word>
            <br />
            <Word frame={frame} fps={fps} at={T_CONTROL + 8} style={{ color: GREEN }}>
              in control.
            </Word>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
