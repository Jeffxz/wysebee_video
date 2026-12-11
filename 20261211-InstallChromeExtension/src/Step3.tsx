// Step 3: "Add to VS Code" on the welcome page → install the MCP server in VS Code → sign in to Wysebee.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "./Background";
import { COLORS } from "./brand";
import { SignedInBanner, Stepper, WelcomePage } from "./Welcome";
import {
  BeeIcon,
  CHROME_BAR,
  ChromeWindow,
  Cursor,
  MONO,
  StepHeader,
  VSCODE_BAR,
  VSCodeWindow,
  WB,
  WIN,
  clamp,
  usePop,
  useWindowIn,
} from "./ui";

export const STEP3_FRAMES = 450;
export const MCP_URL = "https://app.wysebee.com/assistant/mcp";

const T = {
  clickAdd: 56,
  openDialog: 64,
  clickOpen: 94,
  vscodeIn: 112,
  clickInstall: 160,
  installed: 178,
  authNote: 192,
  clickAllow: 232,
  signInPage: 252,
  clickContinue: 322,
  signedIn: 338,
};

const OX = WIN.x;
const OY = WIN.y + CHROME_BAR;
const VX = WIN.x + 50; // VS Code editor origin (after activity bar)
const VY = WIN.y + VSCODE_BAR;
const SCROLL = 150;
const VS_BLUE = "#0078D4";

export const ConnectCard: React.FC<{ frame: number; pressAt?: number }> = ({ frame, pressAt = -100 }) => {
  const press = interpolate(frame, [pressAt - 3, pressAt, pressAt + 5], [1, 0.93, 1], clamp);
  return (
    <>
      <SignedInBanner name="jeff-chrome" />
      <Stepper active={2} />
      <div style={{ fontSize: 22, fontWeight: 700 }}>Step 2 of 4: Connect your AI app</div>
      <div style={{ fontSize: 17, color: WB.sub, marginTop: 8, lineHeight: 1.5 }}>
        Add Wysebee to your AI app once, as an MCP server. Already connected one before? Skip this step.
      </div>
      <div style={{ display: "flex", gap: 28, marginTop: 16, borderBottom: `1px solid ${WB.border}`, fontSize: 15, fontWeight: 700 }}>
        {["VS Code + GitHub Copilot", "Claude", "ChatGPT"].map((t, i) => (
          <div key={t} style={{ padding: "10px 4px", color: i === 0 ? WB.purple : WB.sub, borderBottom: i === 0 ? `3px solid ${WB.purple}` : "3px solid transparent" }}>
            {t}
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 16,
          height: 44,
          width: 160,
          borderRadius: 10,
          background: WB.purple,
          color: "#fff",
          fontSize: 16,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${press})`,
          boxShadow: frame > pressAt - 28 && frame < pressAt ? "0 0 0 6px rgba(107,79,187,0.25)" : "none",
        }}
      >
        Add to VS Code
      </div>
      <ol style={{ fontSize: 16, lineHeight: 1.55, color: WB.ink, paddingLeft: 22, margin: "14px 0 0" }}>
        <li>Click Add to VS Code, let your browser open VS Code, and choose Install on the page it shows.</li>
        <li>VS Code opens the Wysebee sign-in in your browser: sign in with the same account as here.</li>
        <li>Open Copilot Chat, switch it to Agent mode, and check that the Wysebee tools are on in the tools menu.</li>
      </ol>
      <div style={{ fontSize: 14, fontWeight: 700, color: WB.sub, marginTop: 14 }}>Wysebee's MCP server URL</div>
      <div style={{ marginTop: 8, background: WB.purpleSoft, borderRadius: 10, padding: "14px 16px", fontFamily: MONO, fontSize: 16 }}>{MCP_URL}</div>
    </>
  );
};

export const Step3: React.FC = () => {
  const frame = useCurrentFrame();
  const win = useWindowIn(frame);
  const dlg = usePop(frame, T.openDialog);
  const vs = interpolate(frame, [T.vscodeIn, T.vscodeIn + 12], [0, 1], clamp);
  const vsOut = interpolate(frame, [T.signInPage, T.signInPage + 12], [1, 0], clamp);
  const signPage = interpolate(frame, [T.signInPage, T.signInPage + 12], [0, 1], clamp);
  const note = usePop(frame, T.authNote);
  const installed = frame >= T.installed;
  const installing = frame >= T.clickInstall + 3 && !installed;
  const press = (at: number) => interpolate(frame, [at - 3, at, at + 5], [1, 0.92, 1], clamp);

  return (
    <AbsoluteFill>
      <Background frame={frame} />
      <StepHeader frame={frame} step={3} words={[{ text: "Click" }, { text: "Add to VS Code", accent: true }]} />

      {/* A: welcome page, step 2 card */}
      {frame < T.vscodeIn + 14 && (
        <div style={{ ...win, opacity: (win.opacity as number) * (1 - vs) }}>
          <WelcomePage
            scroll={SCROLL}
            overlay={
              frame >= T.openDialog && frame < T.clickOpen + 4 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 520,
                    top: 8,
                    width: 480,
                    background: "#fff",
                    borderRadius: 14,
                    boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
                    padding: "22px 24px",
                    opacity: Math.min(1, dlg * 1.4),
                    transform: `translateY(${(1 - dlg) * -12}px)`,
                  }}
                >
                  <div style={{ fontSize: 19, fontWeight: 600, color: "#202124" }}>Open Visual Studio Code?</div>
                  <div style={{ fontSize: 14, color: "#5F6368", marginTop: 8 }}>Wysebee Agent wants to open this application.</div>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 22 }}>
                    <div style={{ height: 36, padding: "0 18px", borderRadius: 18, border: "1px solid #DADCE0", color: "#0B57D0", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center" }}>
                      Cancel
                    </div>
                    <div
                      style={{
                        height: 36,
                        width: 210,
                        borderRadius: 18,
                        background: "#0B57D0",
                        color: "#fff",
                        fontSize: 14,
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transform: `scale(${press(T.clickOpen)})`,
                      }}
                    >
                      Open Visual Studio Code
                    </div>
                  </div>
                </div>
              ) : null
            }
          >
            <ConnectCard frame={frame} pressAt={T.clickAdd} />
          </WelcomePage>
        </div>
      )}

      {/* B: VS Code installs the MCP server */}
      {frame >= T.vscodeIn && frame < T.signInPage + 14 && (
        <div style={{ position: "absolute", inset: 0, opacity: vs * vsOut, transform: `scale(${0.97 + 0.03 * vs})` }}>
          <VSCodeWindow title="Visual Studio Code">
            <div style={{ height: 36, background: "#181818", display: "flex", borderBottom: "1px solid #2B2B2B" }}>
              <div style={{ background: "#1F1F1F", padding: "0 18px", display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#fff", borderTop: `2px solid ${VS_BLUE}` }}>
                <BeeIcon size={16} /> MCP Server: Wysebee
              </div>
            </div>
            <div style={{ padding: "44px 56px", display: "flex", gap: 30 }}>
              <div style={{ width: 128, height: 128, borderRadius: 20, background: "#2A2540", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <BeeIcon size={96} />
              </div>
              <div>
                <div style={{ fontSize: 34, fontWeight: 600, color: "#fff" }}>Wysebee</div>
                <div style={{ fontSize: 16, color: "#9D9D9D", marginTop: 8, fontFamily: MONO }}>{MCP_URL}</div>
                <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                  <div
                    style={{
                      height: 34,
                      width: 120,
                      borderRadius: 4,
                      background: installed ? "#3A3A3A" : VS_BLUE,
                      color: "#fff",
                      fontSize: 15,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${press(T.clickInstall)})`,
                      boxShadow: !installed && frame > T.clickInstall - 25 && frame < T.clickInstall ? "0 0 0 4px rgba(0,120,212,0.35)" : "none",
                    }}
                  >
                    {installed ? "✓ Installed" : installing ? "Installing…" : "Install"}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ margin: "0 56px", borderTop: "1px solid #2B2B2B", paddingTop: 24, fontSize: 16, color: "#9D9D9D", lineHeight: 1.6, width: 760 }}>
              Lets Copilot in Agent mode use your Wysebee agents: browsers, computers and devices you have paired, only where you allow it.
            </div>

            {/* auth notification */}
            {frame >= T.authNote && (
              <div
                style={{
                  position: "absolute",
                  right: 18,
                  bottom: 18,
                  width: 520,
                  background: "#252526",
                  border: "1px solid #3C3C3C",
                  borderRadius: 6,
                  boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                  padding: "16px 18px",
                  opacity: Math.min(1, note * 1.4),
                  transform: `translateY(${(1 - note) * 20}px)`,
                }}
              >
                <div style={{ fontSize: 15, color: "#CCCCCC", lineHeight: 1.5 }}>
                  <span style={{ color: "#3794FF" }}>ⓘ</span>&nbsp; The MCP Server Definition 'Wysebee' wants to authenticate to Wysebee.
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
                  <div style={{ height: 28, width: 80, borderRadius: 3, background: VS_BLUE, color: "#fff", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press(T.clickAllow)})` }}>
                    Allow
                  </div>
                  <div style={{ height: 28, width: 80, borderRadius: 3, background: "#3A3D41", color: "#fff", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    Cancel
                  </div>
                </div>
              </div>
            )}
          </VSCodeWindow>
        </div>
      )}

      {/* C: Wysebee sign-in in the browser */}
      {frame >= T.signInPage && (
        <div style={{ position: "absolute", inset: 0, opacity: signPage, transform: `scale(${0.97 + 0.03 * signPage})` }}>
          <ChromeWindow url="app.wysebee.com/login" tabTitle="Sign in · Wysebee" tabIcon={<BeeIcon size={16} />}>
            <div style={{ position: "absolute", inset: 0, background: WB.page, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 520, background: "#fff", border: `1px solid ${WB.border}`, borderRadius: 16, padding: "40px 44px", textAlign: "center", color: WB.ink }}>
                <BeeIcon size={64} />
                {frame < T.signedIn ? (
                  <>
                    <div style={{ fontSize: 28, fontWeight: 800, marginTop: 14 }}>Sign in to Wysebee</div>
                    <div style={{ fontSize: 16, color: WB.sub, marginTop: 8 }}>to connect Visual Studio Code</div>
                    <div style={{ marginTop: 26, height: 48, borderRadius: 10, border: `1px solid ${WB.border}`, display: "flex", alignItems: "center", padding: "0 16px", fontSize: 17, textAlign: "left" }}>
                      you@example.com
                    </div>
                    <div
                      style={{
                        marginTop: 14,
                        height: 48,
                        borderRadius: 10,
                        background: WB.purple,
                        color: "#fff",
                        fontSize: 17,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transform: `scale(${press(T.clickContinue)})`,
                      }}
                    >
                      {frame >= T.clickContinue + 3 ? "Signing in…" : "Continue"}
                    </div>
                  </>
                ) : (
                  <SignedInDone frame={frame} at={T.signedIn} />
                )}
              </div>
            </div>
          </ChromeWindow>
        </div>
      )}

      <Cursor
        frame={frame}
        visibleFrom={22}
        keys={[
          { f: 22, x: 1200, y: 900 },
          { f: T.clickAdd - 5, x: OX + 456, y: OY + 392 },
          { f: T.openDialog + 4, x: OX + 456, y: OY + 392 },
          { f: T.clickOpen - 5, x: OX + 520 + 480 - 24 - 105, y: OY + 8 + 22 + 25 + 8 + 20 + 22 + 18 },
          { f: T.vscodeIn + 10, x: VX + 700, y: VY + 500 },
          { f: T.clickInstall - 5, x: VX + 56 + 158 + 60, y: VY + 36 + 44 + 41 + 8 + 21 + 20 + 17 },
          { f: T.authNote + 10, x: VX + 700, y: VY + 420 },
          { f: T.clickAllow - 5, x: WIN.x + WIN.w - 18 - 18 - 80 - 8 - 40, y: WIN.y + WIN.h - 18 - 16 - 14 },
          { f: T.signInPage + 14, x: OX + 1000, y: OY + 600 },
          { f: T.clickContinue - 5, x: OX + 760, y: OY + 363 + 112 },
          { f: T.signedIn + 30, x: OX + 1000, y: OY + 620 },
        ]}
        clicks={[T.clickAdd, T.clickOpen, T.clickInstall, T.clickAllow, T.clickContinue]}
      />
    </AbsoluteFill>
  );
};

const SignedInDone: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const s = usePop(frame, at);
  return (
    <div style={{ transform: `scale(${0.85 + 0.15 * s})`, opacity: Math.min(1, s * 1.4) }}>
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          background: COLORS.green,
          color: "#fff",
          fontSize: 38,
          fontWeight: 900,
          margin: "18px auto 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        ✓
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 16 }}>You're signed in</div>
      <div style={{ fontSize: 16, color: WB.sub, marginTop: 8 }}>You can close this tab and return to VS Code.</div>
    </div>
  );
};
