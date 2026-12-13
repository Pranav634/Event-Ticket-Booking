import type { EventRepository, NewEvent, SavedEvent } from "./ports";

export type CreateEvent = (input: NewEvent) => Promise<SavedEvent>;

export function makeCreateEvent(deps: { events: EventRepository }): CreateEvent {
  return (input) => deps.events.create(input);
}
