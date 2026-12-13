import { useState } from "react";
import { Button } from "../components/Button";
import { ErrorBanner } from "../components/ErrorBanner";
import { Modal } from "../components/Modal";
import { QuantityStepper } from "../components/QuantityStepper";
import { api, ApiRequestError, type SavedEvent } from "../lib/api";
import { formatPrice } from "../lib/format";

interface BookModalProps {
  event: SavedEvent;
  onClose: () => void;
  onBooked: () => void;
}

export function BookModal({ event, onClose, onBooked }: BookModalProps) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleBook() {
    setError("");
    setLoading(true);
    try {
      await api.bookTickets(event.id, tickets);
      onBooked();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.apiError.message);
      } else {
        setError("Booking failed");
      }
    } finally {
      setLoading(false);
    }
  }

  const total = event.priceMinor * tickets;

  return (
    <Modal open onClose={onClose} title={`Book — ${event.name}`}>
      <div className="space-y-4">
        {error && <ErrorBanner message={error} />}

        <div className="flex items-center justify-between">
          <span className="text-sm text-text-muted">Tickets</span>
          <QuantityStepper
            value={tickets}
            max={event.seatsAvailable}
            onChange={setTickets}
          />
        </div>

        <div className="flex items-center justify-between border-t border-border-default pt-3">
          <span className="text-sm text-text-muted">
            {formatPrice(event.priceMinor)} x {tickets}
          </span>
          <span className="font-mono text-lg font-semibold text-accent-primary tabular-nums">
            {formatPrice(total)}
          </span>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button loading={loading} onClick={handleBook} className="flex-1">
            Confirm booking
          </Button>
        </div>
      </div>
    </Modal>
  );
}
