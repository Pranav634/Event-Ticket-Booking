import type { EventRepository } from "./ports";

export type DeleteEvent = (id: string) => Promise<void>;

export function makeDeleteEvent(deps: { events: EventRepository }): DeleteEvent {
  return (id) => deps.events.delete(id);
}
