import type { EventRepository, SavedEvent } from "./ports";

export type AddSeats = (id: string, seats: number) => Promise<SavedEvent>;

export function makeAddSeats(deps: { events: EventRepository }): AddSeats {
  return (id, seats) => deps.events.addSeats(id, seats);
}
