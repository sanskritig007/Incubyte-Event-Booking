import { FormEvent, useEffect, useState } from 'react';
import { Calendar, MapPin, Minus, Plus, X } from 'lucide-react';
import { EventItem } from '../types';

interface BookTicketModalProps {
  event: EventItem | null;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
}

export function BookTicketModal({ event, onClose, onConfirm }: BookTicketModalProps) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTickets(1);
    setError('');
  }, [event]);

  if (!event) return null;

  const totalPrice = event.ticketPrice * tickets;
  const formattedDate = new Date(event.dateTime).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!event) return;
    setError('');
    setLoading(true);

    try {
      await onConfirm(event.id, tickets);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141118] p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-medium capitalize text-rose-300">
              {event.category}
            </span>
            <h2 className="mt-2 text-xl font-bold text-white">{event.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 space-y-1.5 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-rose-400" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-rose-400" />
            <span>{event.venue}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-[#0D0A0E] p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">Select Tickets</p>
              <p className="text-xs text-zinc-400">{event.seatsAvailable} seats available</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                disabled={tickets <= 1}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-base font-bold text-white">{tickets}</span>
              <button
                type="button"
                onClick={() => setTickets((prev) => Math.min(event.seatsAvailable, prev + 1))}
                disabled={tickets >= event.seatsAvailable}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <div>
              <p className="text-xs text-zinc-400">
                {tickets} {tickets === 1 ? 'ticket' : 'tickets'} × ₹{event.ticketPrice.toLocaleString('en-IN')}
              </p>
              <p className="text-2xl font-bold text-white">₹{totalPrice.toLocaleString('en-IN')}</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 hover:from-rose-500 hover:to-pink-500 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
