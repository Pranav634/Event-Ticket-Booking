import type { EventRepository, EventSearch, SavedEvent } from "./ports";

export type SearchEvents = (criteria: EventSearch) => Promise<SavedEvent[]>;

export function makeSearchEvents(deps: { events: EventRepository }): SearchEvents {
  return (criteria) => deps.events.search(criteria);
}
