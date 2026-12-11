// Narration lines, per scene. `at` is the frame (30fps) within the scene where the line starts.
// `say` is what the text-to-speech engine reads (spelling tweaks for pronunciation).
// Regenerate the audio with: node scripts/make-narration.mjs "Zoe (Premium)"
export type Line = { id: string; at: number; text: string; say?: string };

export const NARRATION: Record<string, Line[]> = {
  Intro: [
    { id: "i1", at: 6, text: "Here's how to install Wysebee Agent for Chrome, and use it from VS Code.", say: "Here's how to install Wise bee Agent for Chrome, and use it from V S Code." },
  ],
  Step1: [
    { id: "s1a", at: 30, text: "Step one. Open the Chrome Web Store and find Wysebee Agent.", say: "Step one. Open the Chrome Web Store and find Wise bee Agent." },
    { id: "s1b", at: 175, text: "Click Add to Chrome, then Add extension." },
  ],
  Step2: [
    { id: "s2a", at: 12, text: "Step two. The welcome page opens. Give your agent a name." },
    { id: "s2b", at: 140, text: "That name is how your AI app will call it." },
    { id: "s2c", at: 250, text: "Then sign in, or create an account." },
  ],
  Step3: [
    { id: "s3a", at: 12, text: "Step three. Click Add to VS Code, and install Wysebee in VS Code.", say: "Step three. Click Add to V S Code, and install Wise bee in V S Code." },
    { id: "s3b", at: 250, text: "The first time, you'll sign in to Wysebee in your browser.", say: "The first time, you'll sign in to Wise bee in your browser." },
  ],
  Step4: [
    { id: "s4a", at: 12, text: "Step four. Open Copilot Chat in Agent mode, and try the prompts from the welcome page." },
    { id: "s4b", at: 330, text: "Your AI now works in your browser, only where you allow it." },
  ],
  Outro: [{ id: "o1", at: 20, text: "That's it. You're all set." }],
};
