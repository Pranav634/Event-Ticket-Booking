import type { Clock, EventRepository, SavedEvent } from "./ports";

export type ListUpcomingEvents = () => Promise<SavedEvent[]>;

export function makeListUpcomingEvents(deps: {
  events: EventRepository;
  clock: Clock;
}): ListUpcomingEvents {
  return () => deps.events.listStartingAfter(deps.clock.now());
}
