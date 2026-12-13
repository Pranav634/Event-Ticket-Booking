import { useState, type FormEvent } from "react";
import { Button } from "../components/Button";
import { ErrorBanner } from "../components/ErrorBanner";
import { Input } from "../components/Input";
import { Label } from "../components/Label";
import { Modal } from "../components/Modal";
import { api, ApiRequestError, type SavedEvent } from "../lib/api";

interface AddSeatsModalProps {
  event: SavedEvent;
  onClose: () => void;
  onSaved: () => void;
}

export function AddSeatsModal({ event, onClose, onSaved }: AddSeatsModalProps) {
  const [seats, setSeats] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.addSeats(event.id, Number(seats));
      onSaved();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.apiError.message);
      } else {
        setError("Failed to add seats");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Add seats — ${event.name}`}>
      {error && <ErrorBanner message={error} />}
      <p className="text-sm text-text-muted mb-4">
        Current seats: <span className="font-mono tabular-nums">{event.seatsAvailable}</span>
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="as-seats">Seats to add</Label>
          <Input
            id="as-seats"
            type="number"
            min="1"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            placeholder="50"
            required
          />
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
