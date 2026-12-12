/**
 * FDE against the single courses, compared on time and content (not fees).
 * Shown on the Courses page and the FDE page so FDE reads as the obvious choice.
 */

export const fdeComparison = {
  title: "Why most learners should choose FDE",
  lede: "FDE covers both single courses side by side, then adds AI Engineering, Business Analysis and a real client project. It takes less time than taking Full-Stack and DevOps one after the other.",
  columns: ["Full-Stack", "DevOps", "Full-Stack + DevOps separately", "FDE"],
  /** Index of the recommended column. */
  recommended: 3,
  rows: [
    { label: "Weeks offline", values: ["12", "14", "26", "24"] },
    { label: "Weeks online", values: ["16", "18", "34", "30"] },
    { label: "Full-stack web apps", values: [true, false, true, true] },
    { label: "Cloud, DevOps and Kubernetes", values: [false, true, true, true] },
    {
      label: "AI Engineering: RAG, agents, MCP",
      values: ["First AI feature only", "AI tools for DevOps only", "Partial", true],
    },
    { label: "Business analysis and client skills", values: [false, false, false, true] },
    { label: "Real client capstone and industry panel", values: [false, false, false, true] },
    {
      label: "Roles you can apply for",
      values: [
        "Full-stack and web developer",
        "DevOps and cloud engineer",
        "Either",
        "Solutions, deployment and junior AI roles, plus both",
      ],
    },
  ] as { label: string; values: (string | boolean)[] }[],
};
