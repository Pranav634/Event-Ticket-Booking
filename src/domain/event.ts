export const CATEGORIES = ["CONCERT", "CONFERENCE", "SPORTS", "THEATRE"] as const;

export type Category = (typeof CATEGORIES)[number];
