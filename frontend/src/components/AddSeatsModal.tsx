import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EventItem } from '../types';

interface AddSeatsModalProps {
  event: EventItem | null;
  onClose: () => void;
  onConfirm: (eventId: string, seats: number) => Promise<void>;
}

const PRESETS = [10, 25, 50];

export function AddSeatsModal({ event, onClose, onConfirm }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('25');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSeats('25');
    setError('');
  }, [event]);

  if (!event) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!event) return;
    setError('');
    setLoading(true);

    try {
      await onConfirm(event.id, Number(seats));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#141118] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white">Add Seats</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs text-zinc-400 mb-4">
          {event.name} (currently {event.seatsAvailable} seats left)
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSeats(String(preset))}
                className={`flex-1 rounded-xl border py-1.5 text-xs font-medium transition cursor-pointer ${
                  seats === String(preset)
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : 'border-white/10 bg-[#0D0A0E] text-zinc-300 hover:bg-white/5'
                }`}
              >
                +{preset}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Seats to add</label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0D0A0E] px-3.5 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2 text-xs font-semibold text-white hover:from-rose-500 hover:to-pink-500 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
