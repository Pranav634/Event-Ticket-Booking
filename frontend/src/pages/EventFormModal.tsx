import { useState, type FormEvent } from "react";
import { Button } from "../components/Button";
import { ErrorBanner } from "../components/ErrorBanner";
import { Input } from "../components/Input";
import { Label } from "../components/Label";
import { Modal } from "../components/Modal";
import { Select } from "../components/Select";
import { api, ApiRequestError, type SavedEvent } from "../lib/api";

const CATEGORIES = ["CONCERT", "CONFERENCE", "SPORTS", "THEATRE"] as const;

interface EventFormModalProps {
  event?: SavedEvent;
  onClose: () => void;
  onSaved: () => void;
}

export function EventFormModal({ event, onClose, onSaved }: EventFormModalProps) {
  const isEdit = !!event;
  const [code, setCode] = useState(event?.code ?? "");
  const [name, setName] = useState(event?.name ?? "");
  const [venue, setVenue] = useState(event?.venue ?? "");
  const [category, setCategory] = useState(event?.category ?? "CONCERT");
  const [startsAt, setStartsAt] = useState(() => {
    if (event?.startsAt) {
      return new Date(event.startsAt).toISOString().slice(0, 16);
    }
    return "";
  });
  const [priceMinor, setPriceMinor] = useState(
    event ? String(event.priceMinor / 100) : "",
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    event ? String(event.seatsAvailable) : "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const price = Math.round(Number(priceMinor) * 100);
      const data = {
        code,
        name,
        venue,
        category: category as (typeof CATEGORIES)[number],
        startsAt: new Date(startsAt).toISOString(),
        priceMinor: price,
      };
      if (isEdit) {
        await api.updateEvent(event.id, data);
      } else {
        await api.createEvent({
          ...data,
          seatsAvailable: Number(seatsAvailable),
        });
      }
      onSaved();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.apiError.message);
      } else {
        setError("Failed to save event");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={isEdit ? "Edit Event" : "New Event"}>
      {error && <ErrorBanner message={error} />}
      <form onSubmit={handleSubmit} className="space-y-4 mt-2">
        <div>
          <Label htmlFor="ef-code">Event code</Label>
          <Input
            id="ef-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ROCK-2026"
            required
          />
        </div>
        <div>
          <Label htmlFor="ef-name">Name</Label>
          <Input
            id="ef-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rock Concert 2026"
            required
          />
        </div>
        <div>
          <Label htmlFor="ef-venue">Venue</Label>
          <Input
            id="ef-venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="National Stadium"
            required
          />
        </div>
        <div>
          <Label htmlFor="ef-category">Category</Label>
          <Select
            id="ef-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="ef-starts">Starts at</Label>
          <Input
            id="ef-starts"
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="ef-price">Price (INR)</Label>
          <Input
            id="ef-price"
            type="number"
            step="1"
            min="1"
            value={priceMinor}
            onChange={(e) => setPriceMinor(e.target.value)}
            placeholder="500"
            required
          />
        </div>
        {!isEdit && (
          <div>
            <Label htmlFor="ef-seats">Seats available</Label>
            <Input
              id="ef-seats"
              type="number"
              min="0"
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              placeholder="200"
              required
            />
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            {isEdit ? "Update" : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
