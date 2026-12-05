// Session feedback questions. Edit freely; answers are stored by option index.
export const SESSION_NAME = "AI Enablement session · 5 Dec 2026";

export const FEEDBACK_QUESTIONS: { q: string; options: string[] }[] = [
  { q: "Overall, how would you rate today's session?", options: ["Poor", "Fair", "Good", "Very good", "Excellent"] },
  { q: "How was the pace?", options: ["Too slow", "A bit slow", "Just right", "A bit fast", "Too fast"] },
  { q: "How useful was it for your day-to-day work?", options: ["Not useful", "Slightly useful", "Useful", "Very useful"] },
  { q: "How confident do you feel using AI tools now?", options: ["Not confident", "A little", "Fairly confident", "Very confident"] },
  { q: "Would you recommend this session to a colleague?", options: ["No", "Maybe", "Yes", "Definitely"] },
];

export function isAdmin(email?: string | null) {
  const admins = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  return !!email && admins.includes(email.toLowerCase());
}
