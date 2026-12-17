export const sections = [
  { id: "A", type: "MCQ", title: "Multiple Choice", count: 30, marks: 50,
    rule: "Choose one option. A wrong answer costs one third of the marks for that question.",
    breakdown: "Q1–10 · 1 mark each   /   Q11–30 · 2 marks each" },
  { id: "B", type: "MSQ", title: "Multiple Select", count: 10, marks: 20,
    rule: "Select all correct options and no others. No partial credit or negative marks.",
    breakdown: "Q31–40 · 2 marks each" },
  { id: "C", type: "NAT", title: "Numerical Answer", count: 20, marks: 30,
    rule: "Enter a number within the accepted range, including its endpoints. No negative marks.",
    breakdown: "Q41–50 · 1 mark each   /   Q51–60 · 2 marks each" },
] as const;
