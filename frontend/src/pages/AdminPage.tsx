import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorBanner } from "../components/ErrorBanner";
import { Modal } from "../components/Modal";
import { Spinner } from "../components/Spinner";
import { api, ApiRequestError, type SavedEvent } from "../lib/api";
import { formatDate, formatPrice } from "../lib/format";
import { EventFormModal } from "./EventFormModal";
import { AddSeatsModal } from "./AddSeatsModal";

export function AdminPage() {
  const [events, setEvents] = useState<SavedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editEvent, setEditEvent] = useState<SavedEvent | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [addSeatsEvent, setAddSeatsEvent] = useState<SavedEvent | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setEvents(await api.searchEvents({}));
    } catch {
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.deleteEvent(deleteId);
      setDeleteId(null);
      loadEvents();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.apiError.message);
      } else {
        setError("Delete failed");
      }
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Admin Panel</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />
          New Event
        </Button>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && <Spinner />}
      {!loading && !error && events.length === 0 && (
        <EmptyState message="No events yet. Create the first one." />
      )}

      {!loading && !error && events.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border-default text-text-muted text-xs uppercase tracking-wide">
                <th className="pb-3 font-medium">Code</th>
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Category</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Price</th>
                <th className="pb-3 font-medium">Seats</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id} className="border-b border-border-default">
                  <td className="py-3 font-mono text-xs tabular-nums">{ev.code}</td>
                  <td className="py-3 font-medium">{ev.name}</td>
                  <td className="py-3">
                    <Badge label={ev.category} />
                  </td>
                  <td className="py-3 font-mono text-xs tabular-nums text-text-muted">
                    {formatDate(ev.startsAt)}
                  </td>
                  <td className="py-3 font-mono tabular-nums text-accent-primary">
                    {formatPrice(ev.priceMinor)}
                  </td>
                  <td className="py-3 font-mono tabular-nums">{ev.seatsAvailable}</td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => setAddSeatsEvent(ev)}
                        className="text-xs px-2 py-1"
                        title="Add seats"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setEditEvent(ev)}
                        className="text-xs px-2 py-1"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setDeleteId(ev.id)}
                        className="text-xs px-2 py-1 text-state-error hover:text-state-error"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <EventFormModal
          onClose={() => setShowCreate(false)}
          onSaved={() => {
            setShowCreate(false);
            loadEvents();
          }}
        />
      )}

      {editEvent && (
        <EventFormModal
          event={editEvent}
          onClose={() => setEditEvent(null)}
          onSaved={() => {
            setEditEvent(null);
            loadEvents();
          }}
        />
      )}

      {addSeatsEvent && (
        <AddSeatsModal
          event={addSeatsEvent}
          onClose={() => setAddSeatsEvent(null)}
          onSaved={() => {
            setAddSeatsEvent(null);
            loadEvents();
          }}
        />
      )}

      <Modal
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Delete event"
      >
        <p className="text-sm text-text-muted mb-4">
          Are you sure you want to delete this event? This cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDeleteId(null)} className="flex-1">
            Keep event
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete} className="flex-1">
            Yes, delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
