/* Generated with the assistance of Codex */

// Static content and actions available from the home screen.
export const HOME_CONTENT = {
  welcome: "Welcome to",
  tagline: "Navigate your campus.\nPlan your day. Go further.",
  actions: [
    { key: "navigate", title: "Navigate", primary: true },
    { key: "schedule", title: "Schedule", primary: false },
    { key: "history", title: "Location History", primary: false },
  ] as const,
} satisfies {
  welcome: string;
  tagline: string;
  actions: readonly { key: string; title: string; primary: boolean }[];
};

export type HomeAction = (typeof HOME_CONTENT.actions)[number]["key"];
