export const STATUSES = ['active', 'planned', 'paused', 'done'] as const;
export const CATEGORIES = ['personal', 'work'] as const;

export type Status = (typeof STATUSES)[number];
export type Category = (typeof CATEGORIES)[number];
