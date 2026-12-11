// Step 4: "Try it" — copy a prompt from the welcome page and run it in Copilot Chat (Agent mode).
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "./Background";
import { COLORS, nunito } from "./brand";
import { SignedInBanner, Stepper, WelcomePage } from "./Welcome";
import { BeeIcon, CHROME_BAR, Cursor, MONO, PuzzleIcon, StepHeader, VSCodeWindow, WB, WIN, clamp, usePop, useWindowIn } from "./ui";

export const STEP4_FRAMES = 540;

const P1 = "List my Wysebee agents.";
const P2 = "Ask @jeff-chrome to open https://example.com and tell me the page's heading.";

const T = {
  clickCopy: 70,
  vscodeIn: 118,
  paste1: 150,
  send1: 166,
  tool1: 180,
  answer1: 196,
  paste2: 250,
  send2: 268,
  tool2: 282,
  allowCard: 296,
  clickAllow: 352,
  tool2done: 370,
  answer2: 386,
  callout: 430,
};

const OX = WIN.x;
const OY = WIN.y + CHROME_BAR;
const SCROLL = 150;
const PANEL_W = 640;
const VS_BLUE = "#0078D4";

const CopyIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={WB.ink} strokeWidth="2">
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
);

const PromptBox: React.FC<{ text: string; copied?: boolean; glow?: boolean }> = ({ text, copied, glow }) => (
  <div
    style={{
      background: WB.purpleSoft,
      borderRadius: 10,
      padding: "14px 16px",
      display: "flex",
      alignItems: "center",
      gap: 14,
      fontFamily: MONO,
      fontSize: 16,
      marginTop: 12,
      boxShadow: glow ? `0 0 0 3px ${WB.purple}` : "none",
    }}
  >
    <div style={{ flex: 1, lineHeight: 1.45 }}>{text}</div>
    {copied ? <div style={{ fontFamily: "inherit", fontSize: 13, color: WB.purple, fontWeight: 700 }}>Copied</div> : <CopyIcon />}
  </div>
);

const ToolRow: React.FC<{ frame: number; at: number; doneAt: number; name: string }> = ({ frame, at, doneAt, name }) => {
  const s = usePop(frame, at);
  const done = frame >= doneAt;
  return (
    <div style={{ opacity: Math.min(1, s * 1.4), display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "#9D9D9D", margin: "14px 0 8px" }}>
      <span style={{ color: done ? COLORS.green : "#CCCCCC" }}>{done ? "✓" : "◌"}</span>
      {done ? "Ran" : "Running"} <span style={{ fontFamily: MONO, background: "#2D2D2D", padding: "2px 6px", borderRadius: 4, color: "#D7BA7D" }}>{name}</span>
      <span>— Wysebee (MCP Server)</span>
    </div>
  );
};

const UserMsg: React.FC<{ frame: number; at: number; text: string }> = ({ frame, at, text }) => {
  const s = usePop(frame, at);
  return (
    <div style={{ opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 12}px)`, display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
      <div style={{ background: "#2B2D3A", border: "1px solid #3A3D4D", borderRadius: 10, padding: "10px 14px", fontSize: 15, color: "#E6E6E6", maxWidth: 480, lineHeight: 1.45 }}>{text}</div>
    </div>
  );
};

export const Step4: React.FC = () => {
  const frame = useCurrentFrame();
  const win = useWindowIn(frame);
  const vs = interpolate(frame, [T.vscodeIn, T.vscodeIn + 12], [0, 1], clamp);
  const a1 = usePop(frame, T.answer1);
  const a2 = usePop(frame, T.answer2);
  const allow = usePop(frame, T.allowCard);
  const allowOut = interpolate(frame, [T.clickAllow + 4, T.clickAllow + 12], [1, 0], clamp);
  const callout = usePop(frame, T.callout);
  const press = (at: number) => interpolate(frame, [at - 3, at, at + 5], [1, 0.92, 1], clamp);

  const input = frame >= T.paste2 && frame < T.send2 ? P2 : frame >= T.paste1 && frame < T.send1 ? P1 : "";

  return (
    <AbsoluteFill>
      <Background frame={frame} />
      <StepHeader frame={frame} step={4} words={[{ text: "Try it in" }, { text: "Copilot Chat", accent: true }]} />

      {/* A: welcome page, Try it */}
      {frame < T.vscodeIn + 14 && (
        <div style={{ ...win, opacity: (win.opacity as number) * (1 - vs) }}>
          <WelcomePage scroll={SCROLL}>
            <SignedInBanner name="jeff-chrome" />
            <Stepper active={3} />
            <div style={{ fontSize: 22, fontWeight: 700 }}>Step 3 of 4: Try it</div>
            <div style={{ fontSize: 17, color: WB.sub, marginTop: 8 }}>In a new chat in the AI app you connected, ask:</div>
            <PromptBox text={P1} copied={frame >= T.clickCopy + 2} glow={frame > 30 && frame < T.vscodeIn} />
            <div style={{ fontSize: 14, color: WB.sub, marginTop: 8 }}>You should see “jeff-chrome” (@jeff-chrome), this browser, among them.</div>
            <PromptBox text={P2} />
            <div style={{ fontSize: 14, color: WB.sub, marginTop: 8 }}>
              This browser asks you to allow example.com first: allow it, and the answer comes back to your chat.
            </div>
          </WelcomePage>
        </div>
      )}

      {/* B: VS Code + Copilot Chat */}
      {frame >= T.vscodeIn && (
        <div style={{ position: "absolute", inset: 0, opacity: vs, transform: `scale(${0.97 + 0.03 * vs})` }}>
          <VSCodeWindow title="my-project — Visual Studio Code">
            {/* editor (dimmed) */}
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, right: PANEL_W, padding: "50px 40px", fontFamily: MONO, fontSize: 15, lineHeight: 1.9, color: "#6A6A6A" }}>
              {[
                ["#C586C0", "import", "#9CDCFE", " { test } ", "#C586C0", "from", "#CE9178", " './app';"],
                ["", "", "", "", "", "", "", ""],
                ["#569CD6", "export function", "#DCDCAA", " checkout", "#CCCCCC", "() {", "", ""],
                ["#CCCCCC", "  // …", "", "", "", "", "", ""],
                ["#CCCCCC", "}", "", "", "", "", "", ""],
              ].map((row, i) => (
                <div key={i} style={{ opacity: 0.55 }}>
                  <span style={{ color: "#555", display: "inline-block", width: 34 }}>{i + 1}</span>
                  {[0, 2, 4, 6].map((k) => (
                    <span key={k} style={{ color: row[k] }}>
                      {row[k + 1]}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            {/* chat panel */}
            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: PANEL_W, background: "#181818", borderLeft: "1px solid #2B2B2B", display: "flex", flexDirection: "column" }}>
              <div style={{ height: 36, display: "flex", alignItems: "center", padding: "0 16px", fontSize: 12, letterSpacing: "0.08em", color: "#BBBBBB", borderBottom: "1px solid #2B2B2B" }}>
                CHAT
              </div>
              <div style={{ flex: 1, padding: "4px 18px", overflow: "hidden", color: "#CCCCCC" }}>
                {frame >= T.send1 && <UserMsg frame={frame} at={T.send1} text={P1} />}
                {frame >= T.tool1 && <ToolRow frame={frame} at={T.tool1} doneAt={T.answer1} name="list_agents" />}
                {frame >= T.answer1 && (
                  <div style={{ opacity: Math.min(1, a1 * 1.4), fontSize: 15, lineHeight: 1.6 }}>
                    You have one Wysebee agent:
                    <div style={{ marginTop: 6, background: "#232323", borderRadius: 8, padding: "10px 12px", display: "flex", alignItems: "center", gap: 10 }}>
                      <BeeIcon size={22} />
                      <span>
                        <b style={{ color: "#fff" }}>jeff-chrome</b> <span style={{ color: "#D7BA7D", fontFamily: MONO }}>@jeff-chrome</span> — Chrome browser
                      </span>
                    </div>
                  </div>
                )}
                {frame >= T.send2 && <UserMsg frame={frame} at={T.send2} text={P2} />}
                {frame >= T.tool2 && <ToolRow frame={frame} at={T.tool2} doneAt={T.tool2done} name="call_agent_tool" />}
                {frame >= T.answer2 && (
                  <div style={{ opacity: Math.min(1, a2 * 1.4), fontSize: 15, lineHeight: 1.6 }}>
                    The heading on example.com is <b style={{ color: "#fff" }}>“Example Domain”</b>.
                  </div>
                )}
              </div>
              {/* input */}
              <div style={{ margin: 14, border: `1px solid ${input ? VS_BLUE : "#3C3C3C"}`, borderRadius: 8, background: "#1F1F1F", padding: "12px 14px" }}>
                <div style={{ fontSize: 15, color: input ? "#E6E6E6" : "#6E6E6E", minHeight: 44, lineHeight: 1.45 }}>{input || "Ask Copilot"}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, fontSize: 13 }}>
                  <div style={{ padding: "3px 10px", borderRadius: 4, background: "#2D2D2D", color: "#fff" }}>Agent ▾</div>
                  <div style={{ padding: "3px 8px", borderRadius: 4, background: "#2D2D2D", color: "#CCCCCC" }}>🛠 Wysebee</div>
                  <div style={{ flex: 1 }} />
                  <div
                    style={{
                      width: 30,
                      height: 26,
                      borderRadius: 4,
                      background: input ? VS_BLUE : "#2D2D2D",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${Math.min(press(T.send1), press(T.send2))})`,
                    }}
                  >
                    ➤
                  </div>
                </div>
              </div>
            </div>
          </VSCodeWindow>

          {/* the browser asks first */}
          {frame >= T.allowCard && frame < T.clickAllow + 12 && (
            <div
              style={{
                position: "absolute",
                left: WIN.x + 140,
                top: WIN.y + 250,
                width: 560,
                background: "#fff",
                borderRadius: 16,
                boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
                padding: "22px 24px",
                fontFamily: `-apple-system, "Helvetica Neue", Arial, sans-serif`,
                opacity: Math.min(1, allow * 1.4) * allowOut,
                transform: `scale(${0.85 + 0.15 * allow})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#5F6368" }}>
                <PuzzleIcon color="#9AA0A6" /> Chrome · Wysebee Agent
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}>
                <BeeIcon size={40} />
                <div style={{ fontSize: 19, fontWeight: 600, color: "#202124", lineHeight: 1.35 }}>
                  Allow <span style={{ color: WB.purple }}>@jeff-chrome</span> to work on example.com?
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 }}>
                <div style={{ height: 38, padding: "0 18px", borderRadius: 10, border: `1px solid ${WB.border}`, color: WB.purple, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center" }}>
                  Not now
                </div>
                <div
                  style={{
                    height: 38,
                    width: 100,
                    borderRadius: 10,
                    background: WB.purple,
                    color: "#fff",
                    fontSize: 15,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${press(T.clickAllow)})`,
                  }}
                >
                  Allow
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* closing callout */}
      {frame >= T.callout && (
        <div
          style={{
            position: "absolute",
            left: WIN.x + 120,
            top: WIN.y + 300,
            opacity: Math.min(1, callout * 1.5),
            transform: `scale(${0.7 + 0.3 * callout})`,
            transformOrigin: "left center",
            background: "linear-gradient(180deg, #2E2770, #231E58)",
            border: `2px solid ${COLORS.orange}`,
            borderRadius: 18,
            padding: "20px 28px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            fontFamily: nunito,
            fontWeight: 800,
            fontSize: 34,
            color: "#fff",
            lineHeight: 1.3,
          }}
        >
          Your AI works in your browser —
          <br />
          <span style={{ color: COLORS.orange }}>only where you allow it.</span>
        </div>
      )}

      <Cursor
        frame={frame}
        visibleFrom={24}
        keys={[
          { f: 24, x: 1200, y: 920 },
          { f: T.clickCopy - 5, x: OX + 350 + 820 - 26 - 30, y: OY + 290 },
          { f: T.vscodeIn + 8, x: OX + 350 + 820 - 26 - 30, y: OY + 290 },
          { f: T.send1 - 5, x: WIN.x + WIN.w - 14 - 14 - 27, y: WIN.y + WIN.h - 14 - 12 - 31 },
          { f: T.send2 - 5, x: WIN.x + WIN.w - 14 - 14 - 27, y: WIN.y + WIN.h - 14 - 12 - 31 },
          { f: T.allowCard + 16, x: WIN.x + 500, y: WIN.y + 560 },
          { f: T.clickAllow - 5, x: WIN.x + 140 + 560 - 24 - 50, y: WIN.y + 250 + 22 + 18 + 14 + 52 + 22 + 19 },
          { f: T.clickAllow + 40, x: WIN.x + 640, y: WIN.y + 700 },
        ]}
        clicks={[T.clickCopy, T.send1, T.send2, T.clickAllow]}
      />
    </AbsoluteFill>
  );
};
