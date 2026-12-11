// Generates narration clips with macOS text-to-speech (`say`).
// Usage: node scripts/make-narration.mjs [voice] [rate]
//   → public/vo/<id>.wav  and  src/vo-durations.json (seconds per clip)
// Default voice: Samantha. For a more natural read, install an Enhanced/Premium voice in
// System Settings › Accessibility › Spoken Content › System Voice › Manage Voices, then
// pass its name, e.g.  node scripts/make-narration.mjs "Ava (Premium)"
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";

const voice = process.argv[2] ?? "Samantha";
const rate = process.argv[3] ?? "168";

// Read the line list from src/narration.ts without a TS toolchain: pull out id/text/say.
const src = readFileSync(new URL("../src/narration.ts", import.meta.url), "utf8");
const lines = [...src.matchAll(/\{ id: "([^"]+)", at: \d+, text: "([^"]+)"(?:, say: "([^"]+)")? \}/g)].map((m) => ({
  id: m[1],
  text: m[3] ?? m[2],
}));

const outDir = new URL("../public/vo/", import.meta.url);
mkdirSync(outDir, { recursive: true });
const durations = {};
for (const { id, text } of lines) {
  const out = new URL(`${id}.wav`, outDir).pathname;
  execFileSync("say", ["-v", voice, "-r", rate, "-o", out, "--data-format=LEI16@44100", text]);
  // Trim leading/trailing silence so `at` lines up with the first word.
  const tmp = out.replace(/\.wav$/, ".tmp.wav");
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-i", out,
    "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.15",
    "-ac", "1", "-ar", "44100", tmp,
  ]);
  execFileSync("mv", [tmp, out]);
  const d = parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).toString(),
  );
  durations[id] = Math.round(d * 1000) / 1000;
  console.log(`${id}  ${d.toFixed(2)}s  ${text}`);
}
writeFileSync(new URL("../src/vo-durations.json", import.meta.url), JSON.stringify(durations, null, 2) + "\n");
