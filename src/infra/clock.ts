import type { Clock } from "../app/ports";

// The only place the real time is read; everything else is handed a Clock.
export const systemClock: Clock = { now: () => new Date() };
