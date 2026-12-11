// Step 1: find Wysebee Agent in the Chrome Web Store and add it to Chrome.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "./Background";
import {
  BeeIcon,
  CHROME_BAR,
  Caret,
  ChromeWindow,
  Cursor,
  StepHeader,
  WIN,
  clamp,
  fadeRange,
  typed,
  usePop,
  useWindowIn,
} from "./ui";

export const STEP1_FRAMES = 345;

const T = {
  typeStart: 40,
  enter: 95,
  resultsIn: 98,
  clickResult: 135,
  listingIn: 140,
  clickAdd: 185,
  dialogIn: 190,
  clickConfirm: 228,
  toastIn: 236,
};

// Content-area origin in frame coordinates.
const OX = WIN.x;
const OY = WIN.y + CHROME_BAR;

const BLUE = "#0B57D0";

const StoreLogo: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <div
      style={{
        width: 34,
        height: 34,
        borderRadius: 17,
        background: "conic-gradient(#EA4335 0 120deg, #FBBC04 0 240deg, #34A853 0)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ width: 14, height: 14, borderRadius: 7, background: "#4285F4", border: "3px solid #fff" }} />
    </div>
    <span style={{ fontSize: 22, color: "#3C4043" }}>chrome web store</span>
  </div>
);

export const Step1: React.FC = () => {
  const frame = useCurrentFrame();
  const win = useWindowIn(frame);
  const query = typed("Wysebee Agent", frame, T.typeStart, 9);
  const showResults = frame >= T.resultsIn && frame < T.listingIn;
  const showListing = frame >= T.listingIn;
  const resultsPop = usePop(frame, T.resultsIn);
  const listingIn = interpolate(frame, [T.listingIn, T.listingIn + 10], [0, 1], clamp);
  const dialog = usePop(frame, T.dialogIn);
  const dialogOpen = frame >= T.dialogIn && frame < T.clickConfirm + 4;
  const added = frame >= T.clickConfirm + 4;
  const toast = usePop(frame, T.toastIn);
  const addPress = interpolate(frame, [T.clickAdd - 3, T.clickAdd, T.clickAdd + 5], [1, 0.94, 1], clamp);

  return (
    <AbsoluteFill>
      <Background frame={frame} />
      <StepHeader frame={frame} step={1} words={[{ text: "Add" }, { text: "Wysebee Agent", accent: true }, { text: "to Chrome" }]} />
      <div style={{ ...win }}>
        <ChromeWindow
          url={showListing ? "chromewebstore.google.com/detail/wysebee-agent" : "chromewebstore.google.com"}
          tabTitle={showListing ? "Wysebee Agent - Chrome Web Store" : "Chrome Web Store"}
        >
          {/* store header */}
          <div style={{ height: 66, borderBottom: "1px solid #E8EAED", display: "flex", alignItems: "center", padding: "0 32px", position: "relative" }}>
            <StoreLogo />
            <div
              style={{
                position: "absolute",
                left: 420,
                top: 12,
                width: 620,
                height: 42,
                borderRadius: 21,
                background: "#F1F3F4",
                border: frame >= T.typeStart - 8 && frame < T.enter ? `2px solid ${BLUE}` : "2px solid transparent",
                display: "flex",
                alignItems: "center",
                padding: "0 18px",
                gap: 12,
                fontSize: 18,
                color: "#202124",
              }}
            >
              <span style={{ color: "#5F6368" }}>⌕</span>
              {query ? query : <span style={{ color: "#80868B" }}>Search extensions and themes</span>}
              {frame >= T.typeStart - 8 && frame < T.enter && <Caret frame={frame} />}
            </div>
          </div>

          {/* home placeholder before search */}
          {frame < T.resultsIn && (
            <div style={{ padding: "40px 120px", display: "flex", gap: 28 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ flex: 1, height: 260, borderRadius: 20, background: ["#E8F0FE", "#FCE8E6", "#E6F4EA"][i] }} />
              ))}
            </div>
          )}

          {/* search results */}
          {showResults && (
            <div style={{ padding: "30px 120px" }}>
              <div style={{ fontSize: 16, color: "#5F6368", marginBottom: 18 }}>Extensions</div>
              <div
                style={{
                  width: 560,
                  height: 130,
                  borderRadius: 16,
                  border: "1px solid #DADCE0",
                  background: frame >= T.clickResult - 25 ? "#F8F9FA" : "#fff",
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "0 24px",
                  opacity: resultsPop,
                  transform: `translateY(${(1 - resultsPop) * 20}px)`,
                }}
              >
                <div style={{ width: 76, height: 76, borderRadius: 16, background: "#FFF6E0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <BeeIcon size={56} />
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: "#202124" }}>Wysebee Agent</div>
                  <div style={{ fontSize: 15, color: "#5F6368", marginTop: 6 }}>Let your AI app work in your browser tabs</div>
                </div>
              </div>
            </div>
          )}

          {/* listing page */}
          {showListing && (
            <div style={{ position: "absolute", top: 66, left: 0, right: 0, bottom: 0, opacity: listingIn }}>
              <div style={{ position: "absolute", left: 120, top: 44, width: 120, height: 120, borderRadius: 24, background: "#FFF6E0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <BeeIcon size={92} />
              </div>
              <div style={{ position: "absolute", left: 270, top: 52 }}>
                <div style={{ fontSize: 40, fontWeight: 500, color: "#202124" }}>Wysebee Agent</div>
                <div style={{ fontSize: 16, color: BLUE, marginTop: 10 }}>wysebee.com</div>
                <div style={{ fontSize: 15, color: "#5F6368", marginTop: 6 }}>Extension · Developer Tools</div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 1150,
                  top: 64,
                  width: 230,
                  height: 50,
                  borderRadius: 25,
                  background: added ? "#fff" : BLUE,
                  border: added ? "1px solid #DADCE0" : "none",
                  color: added ? BLUE : "#fff",
                  fontSize: 18,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${addPress})`,
                  boxShadow: !added && frame > T.clickAdd - 30 && frame < T.clickAdd ? `0 0 0 6px rgba(11,87,208,0.2)` : "none",
                }}
              >
                {added ? "Remove from Chrome" : "Add to Chrome"}
              </div>
              <div style={{ position: "absolute", left: 120, right: 120, top: 210, height: 1, background: "#E8EAED" }} />
              <div style={{ position: "absolute", left: 120, top: 236, width: 760, fontSize: 19, lineHeight: 1.55, color: "#3C4043" }}>
                Your browser, as an agent of its own. Sign in to Wysebee and this browser pairs by itself; then ask Claude, ChatGPT or any AI
                app that speaks MCP to work in your tabs, only where and when you allow it.
              </div>
              <div style={{ position: "absolute", left: 940, top: 236, width: 440, height: 260, borderRadius: 16, background: "linear-gradient(135deg, #2E2770, #110E26)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <BeeIcon size={120} />
              </div>
            </div>
          )}

          {/* install dialog */}
          {dialogOpen && (
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 8,
                width: 440,
                borderRadius: 14,
                background: "#fff",
                boxShadow: "0 12px 40px rgba(0,0,0,0.28)",
                padding: "22px 24px",
                opacity: Math.min(1, dialog * 1.4),
                transform: `translateY(${(1 - dialog) * -12}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <BeeIcon size={32} />
                <div style={{ fontSize: 20, fontWeight: 600, color: "#202124" }}>Add “Wysebee Agent”?</div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 34 }}>
                <div style={{ height: 38, padding: "0 20px", borderRadius: 19, border: "1px solid #DADCE0", color: BLUE, fontSize: 15, fontWeight: 600, display: "flex", alignItems: "center" }}>
                  Cancel
                </div>
                <div
                  style={{
                    height: 38,
                    width: 140,
                    borderRadius: 19,
                    background: BLUE,
                    color: "#fff",
                    fontSize: 15,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${interpolate(frame, [T.clickConfirm - 3, T.clickConfirm, T.clickConfirm + 4], [1, 0.93, 1], clamp)})`,
                  }}
                >
                  Add extension
                </div>
              </div>
            </div>
          )}

          {/* added toast */}
          {frame >= T.toastIn && (
            <div
              style={{
                position: "absolute",
                right: 14,
                top: 6,
                width: 420,
                borderRadius: 14,
                background: "#fff",
                boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
                padding: "20px 22px",
                display: "flex",
                gap: 16,
                opacity: Math.min(1, toast * 1.4) * fadeRange(frame, T.toastIn, 99999),
                transform: `translateY(${(1 - toast) * -14}px)`,
              }}
            >
              <BeeIcon size={36} />
              <div>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#202124" }}>Wysebee Agent has been added to Chrome</div>
                <div style={{ fontSize: 14, color: "#5F6368", marginTop: 6 }}>Pin it from the extensions menu to keep it close.</div>
              </div>
            </div>
          )}
        </ChromeWindow>
      </div>
      <Cursor
        frame={frame}
        visibleFrom={20}
        keys={[
          { f: 20, x: 1100, y: 760 },
          { f: 34, x: OX + 700, y: OY + 34 },
          { f: T.resultsIn + 8, x: OX + 700, y: OY + 34 },
          { f: T.clickResult - 4, x: OX + 300, y: OY + 66 + 30 + 34 + 65 },
          { f: T.listingIn + 10, x: OX + 300, y: OY + 66 + 30 + 34 + 65 },
          { f: T.clickAdd - 6, x: OX + 1265, y: OY + 66 + 89 },
          { f: T.dialogIn + 6, x: OX + 1265, y: OY + 66 + 89 },
          { f: T.clickConfirm - 5, x: OX + 560 + 24 + 392 - 70, y: OY + 8 + 22 + 34 + 34 + 19 + 4 },
          { f: T.toastIn + 30, x: OX + 960, y: OY + 330 },
        ]}
        clicks={[T.clickResult, T.clickAdd, T.clickConfirm]}
      />
    </AbsoluteFill>
  );
};
