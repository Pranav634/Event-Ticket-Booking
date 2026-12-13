import { Calendar, ChevronDown, ChevronUp, MapPin, Search, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { EmptyState } from "../components/EmptyState";
import { ErrorBanner } from "../components/ErrorBanner";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { Spinner } from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { api, type SavedEvent } from "../lib/api";
import { formatDate, formatPrice, isPast } from "../lib/format";
import { BookModal } from "./BookModal";

const CATEGORIES = ["", "CONCERT", "CONFERENCE", "SPORTS", "THEATRE"];

export function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<SavedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchName, setSearchName] = useState("");
  const [category, setCategory] = useState("");
  const [venue, setVenue] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [bookEvent, setBookEvent] = useState<SavedEvent | null>(null);

  const hasFilters = category || venue || dateFrom || dateTo || minPrice || maxPrice;

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const hasSearch = searchName || hasFilters;
      if (hasSearch) {
        const params: Record<string, string> = {};
        if (searchName) params["name"] = searchName;
        if (category) params["category"] = category;
        if (venue) params["venue"] = venue;
        if (dateFrom) params["from"] = new Date(dateFrom).toISOString();
        if (dateTo) params["to"] = new Date(dateTo).toISOString();
        if (minPrice) params["minPrice"] = String(Number(minPrice) * 100);
        if (maxPrice) params["maxPrice"] = String(Number(maxPrice) * 100);
        setEvents(await api.searchEvents(params));
      } else {
        setEvents(await api.listEvents());
      }
    } catch {
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [searchName, category, venue, dateFrom, dateTo, minPrice, maxPrice, hasFilters]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function resetFilters() {
    setSearchName("");
    setCategory("");
    setVenue("");
    setDateFrom("");
    setDateTo("");
    setMinPrice("");
    setMaxPrice("");
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight mb-6">Upcoming Events</h1>

      <div className="mb-6 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <Input
            placeholder="Search events by name..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="pl-10"
          />
        </div>

        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors"
        >
          Filters
          {filtersOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
          {hasFilters && (
            <span className="ml-1 inline-flex items-center justify-center h-5 w-5 text-xs rounded-full bg-accent-primary text-text-primary">
              !
            </span>
          )}
        </button>

        {filtersOpen && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 p-4 rounded-xl border border-border-default bg-bg-surface">
            <div>
              <label className="block text-xs text-text-muted mb-1">Category</label>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All categories</option>
                {CATEGORIES.filter(Boolean).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Venue</label>
              <Input
                placeholder="Search venue..."
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">From date</label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">To date</label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Min price</label>
              <Input
                type="number"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Max price</label>
              <Input
                type="number"
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 text-sm text-text-muted hover:text-text-primary transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Reset filters
              </button>
            </div>
          </div>
        )}
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <Spinner />}
      {!loading && !error && events.length === 0 && (
        <EmptyState
          message={
            searchName || hasFilters
              ? "No events found. Try adjusting your search or filters."
              : "No upcoming events right now. Check back soon."
          }
        />
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const past = isPast(event.startsAt);
            const soldOut = event.seatsAvailable === 0;
            return (
              <Card key={event.id}>
                <Badge label={event.category} />
                <h3 className="text-lg font-medium mt-2 mb-1 text-text-primary">
                  {event.name}
                </h3>
                <p className="flex items-center gap-1.5 text-sm text-text-muted mb-1">
                  <MapPin className="h-4 w-4" />
                  {event.venue}
                </p>
                <p className="flex items-center gap-1.5 text-sm text-text-muted mb-3">
                  <Calendar className="h-4 w-4" />
                  {formatDate(event.startsAt)}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-border-default">
                  <div>
                    <span className="font-mono text-sm font-medium text-accent-primary tabular-nums">
                      {formatPrice(event.priceMinor)}
                    </span>
                    <span className="ml-2 font-mono text-xs text-text-muted tabular-nums">
                      {event.seatsAvailable} seats
                    </span>
                  </div>
                  {user ? (
                    <Button
                      variant="primary"
                      disabled={past || soldOut}
                      onClick={() => setBookEvent(event)}
                      className="text-xs px-3 py-1.5"
                    >
                      {past ? "Started" : soldOut ? "Sold out" : "Book"}
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      onClick={() => (window.location.href = "/login")}
                      className="text-xs px-3 py-1.5"
                    >
                      Login to book
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {bookEvent && (
        <BookModal
          event={bookEvent}
          onClose={() => setBookEvent(null)}
          onBooked={() => {
            setBookEvent(null);
            loadEvents();
          }}
        />
      )}
    </div>
  );
}
