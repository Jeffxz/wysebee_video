// Narration lines, per scene. `at` is the frame (30fps) within the scene where the
// line starts, matching when its words appear on screen.
// `say` is what the text-to-speech engine reads (spelling tweaks for pronunciation).
export type Line = { id: string; at: number; text: string; say?: string };

export const NARRATION: Record<string, Line[]> = {
  Scene1: [
    { id: "s1a", at: 6, text: "AI is getting smarter every day." },
    { id: "s1b", at: 112, text: "But what if it could do more than just answer questions?" },
  ],
  Scene2: [
    { id: "s2a", at: 4, text: "Your browsers, computers, mobile phones and physical devices hold endless possibilities." },
    { id: "s2b", at: 182, text: "But connecting AI to them safely isn't always easy." },
  ],
  Scene3: [
    { id: "s3a", at: 4, text: "Meet Wysebee.", say: "Meet Wise bee." },
    { id: "s3b", at: 74, text: "A secure platform that connects the AI assistants you already use to the devices you choose." },
  ],
  Scene4: [
    { id: "s4a", at: 14, text: "Automate web testing." },
    { id: "s4b", at: 84, text: "Operate remote computers." },
    { id: "s4c", at: 154, text: "Interact with mobile applications." },
    { id: "s4d", at: 224, text: "Even control embedded devices." },
  ],
  Scene5: [
    { id: "s5a", at: 4, text: "You decide what AI can access, what it can do, and when human approval is required." },
    { id: "s5b", at: 226, text: "You're always in control." },
  ],
  Scene6: [
    { id: "s6a", at: 6, text: "More possibilities." },
    { id: "s6b", at: 56, text: "Less risk." },
    { id: "s6c", at: 146, text: "Meet Wysebee.", say: "Meet Wise bee." },
  ],
};
