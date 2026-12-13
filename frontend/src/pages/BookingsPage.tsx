import { useCallback, useEffect, useState } from "react";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorBanner } from "../components/ErrorBanner";
import { Modal } from "../components/Modal";
import { Spinner } from "../components/Spinner";
import { api, ApiRequestError, type SavedBooking } from "../lib/api";
import { formatDate, formatPrice } from "../lib/format";

export function BookingsPage() {
  const [bookings, setBookings] = useState<SavedBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await api.listMyBookings());
    } catch {
      setError("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel() {
    if (!cancelId) return;
    setCancelling(true);
    try {
      await api.cancelBooking(cancelId);
      setCancelId(null);
      loadBookings();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.apiError.message);
      } else {
        setError("Cancellation failed");
      }
      setCancelId(null);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight mb-6">My Bookings</h1>

      {error && <ErrorBanner message={error} />}
      {loading && <Spinner />}
      {!loading && !error && bookings.length === 0 && (
        <EmptyState message="You haven't booked any events yet." />
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border-default text-text-muted text-xs uppercase tracking-wide">
                <th className="pb-3 font-medium">Booking ID</th>
                <th className="pb-3 font-medium">Tickets</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Booked at</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b border-border-default">
                  <td className="py-3 font-mono text-xs tabular-nums text-text-muted">
                    {b.id.slice(0, 8)}...
                  </td>
                  <td className="py-3 font-mono tabular-nums">{b.tickets}</td>
                  <td className="py-3 font-mono tabular-nums text-accent-primary">
                    {formatPrice(b.totalMinor)}
                  </td>
                  <td className="py-3 font-mono text-xs tabular-nums text-text-muted">
                    {formatDate(b.bookedAt)}
                  </td>
                  <td className="py-3">
                    <Badge label={b.status} />
                  </td>
                  <td className="py-3 text-right">
                    {b.status === "CONFIRMED" ? (
                      <Button
                        variant="danger"
                        onClick={() => setCancelId(b.id)}
                        className="text-xs px-3 py-1"
                      >
                        Cancel
                      </Button>
                    ) : (
                      <span className="text-xs text-text-muted">Cancelled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={cancelId !== null}
        onClose={() => setCancelId(null)}
        title="Cancel booking"
      >
        <p className="text-sm text-text-muted mb-4">
          Are you sure you want to cancel this booking? The tickets will be returned
          to the event inventory.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setCancelId(null)} className="flex-1">
            Keep booking
          </Button>
          <Button variant="danger" loading={cancelling} onClick={handleCancel} className="flex-1">
            Yes, cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}
