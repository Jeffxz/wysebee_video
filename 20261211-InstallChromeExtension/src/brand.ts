// Wysebee video brand: fonts, colours and type styles (from the MeetWysebee video, Dec 2026).
// Copy into src/brand.ts. Needs: npm i @remotion/google-fonts
import type React from "react";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

// Nunito: headlines, body, UI text. Montserrat: small uppercase tracked labels only.
export const { fontFamily: nunito } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
export const { fontFamily: montserrat } = loadMontserrat("normal", { weights: ["700"], subsets: ["latin"] });

export const COLORS = {
  bg: "#110E26", // deep indigo canvas
  white: "#FFFFFF",
  orange: "#F5A623", // brand accent: labels, trails, highlights
  amber: "#FFB02E",
  purple: "#7C6BF7",
  lavender: "#A99CFF",
  muted: "#9C95D6", // secondary text on dark
  green: "#3DDC97", // success / allowed
  red: "#FF5470", // danger / blocked
  card: "linear-gradient(180deg, #2E2770, #231E58)",
} as const;

// Gold gradient fill for an accent word ("AI", the product name...). Spread into a span's style.
export const accentText: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFCF4A 0%, #FFA41F 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

// Big statement lines. Sizes used: 168 (hero word), 88 / 76 (lead-in lines), 74 (intro tagline).
export const headline: React.CSSProperties = {
  fontFamily: nunito,
  fontWeight: 900,
  color: COLORS.white,
  textShadow: "0 6px 24px rgba(0,0,0,0.4)",
  whiteSpace: "nowrap",
};

// Card titles / UI text: Nunito 800 at 24–28. Body: Nunito 700 at 18–28.
export const uiTitle: React.CSSProperties = { fontFamily: nunito, fontWeight: 800, fontSize: 28, color: COLORS.white };
export const body: React.CSSProperties = { fontFamily: nunito, fontWeight: 700, fontSize: 28, color: COLORS.white };

// Uppercase eyebrow labels: Montserrat 700, wide tracking (0.15–0.32em), 18–27px.
export const label: React.CSSProperties = {
  fontFamily: montserrat,
  fontWeight: 700,
  fontSize: 18,
  letterSpacing: "0.15em",
  textTransform: "uppercase",
  color: COLORS.muted,
};
