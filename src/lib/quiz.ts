// Placeholder questions. Each option scores 0-3. Total 0-15.
export type Level = "Beginner" | "Medium" | "Advanced";

export const QUESTIONS: { q: string; options: string[] }[] = [
  {
    q: "How often do you use AI tools (e.g. ChatGPT, Claude, Gemini) for work?",
    options: ["Never", "A few times so far", "Weekly", "Daily, often several tools"],
  },
  {
    q: "How do you usually write a request to an AI tool?",
    options: [
      "I haven't tried yet",
      "A short one-line question",
      "I give context and the format I want",
      "I give context, examples, constraints and iterate on the result",
    ],
  },
  {
    q: "An AI gives you a confident answer with a statistic. What do you do?",
    options: [
      "Use it as is",
      "Use it if it sounds right",
      "Check the important facts",
      "Ask for sources and verify, knowing AI can make things up",
    ],
  },
  {
    q: "Have you used AI to save time on a repeated task?",
    options: [
      "No",
      "Once or twice",
      "Yes, I have a few go-to uses",
      "Yes, I've set up templates or automations others use",
    ],
  },
  {
    q: "Have you built anything with AI (custom GPT, Claude Project, agent, API, workflow)?",
    options: ["No", "I've seen it done", "I've built a simple one", "I build and maintain them"],
  },
];

export const MAX_SCORE = QUESTIONS.length * 3;

export function levelFor(score: number): Level {
  if (score <= 5) return "Beginner";
  if (score <= 10) return "Medium";
  return "Advanced";
}
