import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { EventItem } from '../types';
import { getEventPoster } from '../utils/eventMedia';

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
  onAddSeats?: (event: EventItem) => void;
}

export function EventCard({ event, isAdmin, onEdit, onDelete, onAddSeats }: EventCardProps) {
  const navigate = useNavigate();
  const eventDate = new Date(event.dateTime);
  const isPast = eventDate.getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isPast || isSoldOut;

  const formattedDate = eventDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formattedTime = eventDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const initialPoster = getEventPoster(event);
  const fallbackPoster = getEventPoster({ eventCode: '', category: event.category });
  const [failedPoster, setFailedPoster] = useState<string | null>(null);
  const posterUrl = failedPoster === initialPoster ? fallbackPoster : initialPoster;

  function openDetailPage() {
    navigate(`/events/${event.id}`, { state: { event } });
  }

  return (
    <div
      onClick={openDetailPage}
      className="group flex flex-col justify-between rounded-3xl border border-white/10 bg-[#141118] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-rose-500/40 hover:shadow-2xl hover:shadow-rose-950/30 cursor-pointer animate-fade-in-up"
    >
      {/* Visual Poster Header */}
      <div className="relative h-52 overflow-hidden bg-zinc-900">
        <img
          src={posterUrl}
          alt={event.name}
          onError={() => {
            if (posterUrl !== fallbackPoster) setFailedPoster(initialPoster);
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141118] via-black/35 to-black/40" />

        <div className="absolute inset-0 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/20 bg-black/50 backdrop-blur-md px-3 py-1 text-xs font-medium capitalize text-white">
              {event.category}
            </span>
            <span className="rounded-full border border-white/15 bg-black/50 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono text-zinc-200">
              {event.eventCode}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-md ${
                isSoldOut
                  ? 'bg-rose-500/25 text-rose-200 border border-rose-500/40'
                  : 'bg-black/55 text-zinc-100 border border-white/15'
              }`}
            >
              <Users className="h-3 w-3 text-rose-400" />
              {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats left`}
            </span>

            {isAdmin && (
              <div
                className="flex items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => onAddSeats?.(event)}
                  className="inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-black/60 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-zinc-100 hover:bg-white/20 transition cursor-pointer"
                  title="Add seats"
                >
                  <Plus className="h-3 w-3" />
                  Seats
                </button>
                <button
                  onClick={() => onEdit(event)}
                  className="rounded-full border border-white/20 bg-black/60 backdrop-blur-md p-1.5 text-zinc-200 hover:bg-white/20 hover:text-white transition cursor-pointer"
                  title="Edit event"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(event)}
                  className="rounded-full border border-white/20 bg-black/60 backdrop-blur-md p-1.5 text-zinc-200 hover:bg-rose-500/40 hover:text-rose-200 transition cursor-pointer"
                  title="Delete event"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-white line-clamp-1 group-hover:text-rose-200 transition">
            {event.name}
          </h3>

          <div className="mt-3 space-y-1.5 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-rose-400 shrink-0" />
              <span>
                {formattedDate} • {formattedTime}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-rose-400 shrink-0" />
              <span className="line-clamp-1">{event.venue}</span>
            </div>
          </div>
        </div>

        {/* Footer Price + CTA */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">Ticket Price</p>
            <p className="text-lg font-bold text-white">
              ₹{event.ticketPrice.toLocaleString('en-IN')}
            </p>
          </div>

          <button
            disabled={isDisabled}
            onClick={(e) => {
              e.stopPropagation();
              openDetailPage();
            }}
            className="rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-rose-600/25 hover:from-rose-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            {isPast ? 'Started' : isSoldOut ? 'Sold Out' : 'Book Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
