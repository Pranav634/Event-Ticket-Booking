const BASE = "/api";

export interface ApiError {
  code: string;
  message: string;
}

class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly apiError: ApiError,
  ) {
    super(apiError.message);
  }
}

export { ApiRequestError };

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 204) return undefined as T;

  const body = await res.json();

  if (!res.ok) {
    throw new ApiRequestError(res.status, body.error);
  }
  return body as T;
}

export interface RegisteredUser {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
}

export interface LoginResponse {
  token: string;
}

export interface SavedEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: "CONCERT" | "CONFERENCE" | "SPORTS" | "THEATRE";
  startsAt: string;
  priceMinor: number;
  seatsAvailable: number;
}

export interface SavedBooking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalMinor: number;
  status: "CONFIRMED" | "CANCELLED";
  bookedAt: string;
  cancelledAt: string | null;
}

export const api = {
  register(email: string, password: string) {
    return request<RegisteredUser>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  login(email: string, password: string) {
    return request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  listEvents() {
    return request<SavedEvent[]>("/events");
  },

  searchEvents(params: Record<string, string>) {
    const qs = new URLSearchParams(params).toString();
    return request<SavedEvent[]>(`/events/search?${qs}`);
  },

  createEvent(data: Omit<SavedEvent, "id">) {
    return request<SavedEvent>("/events", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateEvent(id: string, data: Omit<SavedEvent, "id" | "seatsAvailable">) {
    return request<SavedEvent>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  deleteEvent(id: string) {
    return request<void>(`/events/${id}`, { method: "DELETE" });
  },

  bookTickets(eventId: string, tickets: number) {
    return request<SavedBooking>(`/events/${eventId}/book`, {
      method: "POST",
      body: JSON.stringify({ tickets }),
    });
  },

  addSeats(eventId: string, seats: number) {
    return request<SavedEvent>(`/events/${eventId}/add-seats`, {
      method: "POST",
      body: JSON.stringify({ seats }),
    });
  },

  listMyBookings() {
    return request<SavedBooking[]>("/bookings/me");
  },

  cancelBooking(bookingId: string) {
    return request<SavedBooking>(`/bookings/${bookingId}/cancel`, {
      method: "POST",
    });
  },
};
