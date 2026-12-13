import type { EventDetails, EventRepository, SavedEvent } from "./ports";

export type UpdateEvent = (id: string, details: EventDetails) => Promise<SavedEvent>;

export function makeUpdateEvent(deps: { events: EventRepository }): UpdateEvent {
  return (id, details) => deps.events.update(id, details);
}
