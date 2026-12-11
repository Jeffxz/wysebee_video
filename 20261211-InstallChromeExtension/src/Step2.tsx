// Step 2: the welcome page opens; name the agent, then sign in or create an account.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "./Background";
import { COLORS, nunito } from "./brand";
import { SignedInBanner, Stepper, WelcomePage } from "./Welcome";
import { CHROME_BAR, Caret, Cursor, StepHeader, WB, WIN, clamp, typed, usePop, useWindowIn } from "./ui";

export const STEP2_FRAMES = 380;

const T = {
  typeStart: 52,
  callout: 140,
  clickSignIn: 290,
  signedIn: 312,
};
const NAME = "jeff-chrome";
const OX = WIN.x;
const OY = WIN.y + CHROME_BAR;

export const Step2: React.FC = () => {
  const frame = useCurrentFrame();
  const win = useWindowIn(frame);
  const name = typed(NAME, frame, T.typeStart, 8);
  const callout = usePop(frame, T.callout);
  const signedIn = frame >= T.signedIn;
  const signedFade = interpolate(frame, [T.signedIn, T.signedIn + 12], [0, 1], clamp);
  const busy = frame >= T.clickSignIn + 3 && !signedIn;
  const press = interpolate(frame, [T.clickSignIn - 3, T.clickSignIn, T.clickSignIn + 5], [1, 0.93, 1], clamp);
  const buttonsGlow = frame >= 250 && frame < T.clickSignIn;

  return (
    <AbsoluteFill>
      <Background frame={frame} />
      <StepHeader frame={frame} step={2} words={[{ text: "Name" }, { text: "your" }, { text: "agent", accent: true }, { text: "and sign in" }]} />
      <div style={{ ...win }}>
        <WelcomePage>
          {!signedIn ? (
            <>
              <Stepper active={1} />
              <div style={{ fontSize: 22, fontWeight: 700 }}>Step 1 of 4: Sign in</div>
              <div style={{ fontSize: 17, color: WB.sub, marginTop: 8 }}>Name this browser, then sign in to Wysebee to pair it.</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 20 }}>Agent name</div>
              <div
                style={{
                  marginTop: 8,
                  height: 48,
                  borderRadius: 10,
                  border: `2px solid ${frame >= T.typeStart - 10 && frame < 230 ? WB.purple : WB.border}`,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 14px",
                  fontSize: 19,
                  color: WB.ink,
                  fontFamily: `"SF Mono", Menlo, monospace`,
                }}
              >
                {name || <span style={{ color: "#A4A0B3", fontFamily: "inherit" }}>e.g. work-chrome</span>}
                {frame >= T.typeStart - 10 && frame < 230 && <Caret frame={frame} />}
              </div>
              <div style={{ fontSize: 14, color: WB.sub, marginTop: 8 }}>
                Your AI app will call this agent <b style={{ color: WB.purple }}>@{name || "…"}</b>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                <div
                  style={{
                    height: 44,
                    width: 130,
                    borderRadius: 10,
                    background: WB.purple,
                    color: "#fff",
                    fontSize: 16,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${press})`,
                    boxShadow: buttonsGlow ? "0 0 0 5px rgba(107,79,187,0.25)" : "none",
                  }}
                >
                  {busy ? "Signing in…" : "Sign in"}
                </div>
                <div
                  style={{
                    height: 44,
                    padding: "0 20px",
                    borderRadius: 10,
                    border: `1px solid ${WB.border}`,
                    color: WB.purple,
                    fontSize: 16,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    boxShadow: buttonsGlow ? "0 0 0 5px rgba(107,79,187,0.15)" : "none",
                  }}
                >
                  Create account
                </div>
              </div>
            </>
          ) : (
            <div style={{ opacity: signedFade }}>
              <SignedInBanner name={NAME} />
              <Stepper active={2} />
              <div style={{ fontSize: 22, fontWeight: 700 }}>Step 2 of 4: Connect your AI app</div>
              <div style={{ fontSize: 17, color: WB.sub, marginTop: 8, lineHeight: 1.5 }}>
                Add Wysebee to your AI app once, as an MCP server.
              </div>
            </div>
          )}
        </WelcomePage>
      </div>

      {/* name callout */}
      <div
        style={{
          position: "absolute",
          left: 1400,
          top: 650,
          opacity: Math.min(1, callout * 1.5) * interpolate(frame, [T.signedIn - 10, T.signedIn], [1, 0], clamp),
          transform: `scale(${0.7 + 0.3 * callout})`,
          transformOrigin: "left center",
          background: "linear-gradient(180deg, #2E2770, #231E58)",
          border: `2px solid ${COLORS.orange}`,
          borderRadius: 18,
          padding: "16px 22px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
          fontFamily: nunito,
          color: "#fff",
          width: 300,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 22, color: "#C9C2FF" }}>Your AI app calls it</div>
        <div style={{ fontWeight: 900, fontSize: 36, color: COLORS.orange, marginTop: 4 }}>@{NAME}</div>
      </div>

      <Cursor
        frame={frame}
        visibleFrom={30}
        keys={[
          { f: 30, x: 1000, y: 900 },
          { f: 46, x: OX + 700, y: OY + 432 },
          { f: 240, x: OX + 700, y: OY + 432 },
          { f: T.clickSignIn - 5, x: OX + 440, y: OY + 494 },
          { f: T.signedIn + 30, x: OX + 1000, y: OY + 600 },
        ]}
        clicks={[T.typeStart - 8, T.clickSignIn]}
      />
    </AbsoluteFill>
  );
};
