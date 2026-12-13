import { Calendar, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
  onAddSeats?: (event: EventItem) => void;
  onBook?: (event: EventItem) => void;
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  concert: 'from-rose-600/40 via-pink-700/25 to-[#141118]',
  conference: 'from-fuchsia-600/35 via-purple-700/20 to-[#141118]',
  sports: 'from-red-600/35 via-rose-800/20 to-[#141118]',
  theatre: 'from-pink-600/35 via-rose-900/25 to-[#141118]',
};

export function EventCard({ event, isAdmin, onEdit, onDelete, onAddSeats, onBook }: EventCardProps) {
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

  const bannerGradient =
    CATEGORY_GRADIENTS[event.category.toLowerCase()] ||
    'from-rose-600/30 via-zinc-800/30 to-[#141118]';

  return (
    <div className="group flex flex-col justify-between rounded-3xl border border-white/10 bg-[#141118] overflow-hidden transition hover:border-rose-500/40 hover:shadow-xl hover:shadow-rose-950/20">
      {/* Visual Header */}
      <div className={`relative h-36 bg-gradient-to-br ${bannerGradient} p-5 flex flex-col justify-between`}>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-black/40 backdrop-blur-md px-3 py-1 text-xs font-medium capitalize text-zinc-100">
            {event.category}
          </span>
          <span className="rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[11px] font-mono text-zinc-300">
            {event.eventCode}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
              isSoldOut
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'bg-black/40 text-zinc-200 border border-white/10'
            }`}
          >
            <Users className="h-3 w-3 text-rose-400" />
            {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats left`}
          </span>

          {isAdmin && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onAddSeats?.(event)}
                className="inline-flex items-center gap-0.5 rounded-full border border-white/15 bg-black/50 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/15 transition cursor-pointer"
                title="Add seats"
              >
                <Plus className="h-3 w-3" />
                Seats
              </button>
              <button
                onClick={() => onEdit(event)}
                className="rounded-full border border-white/15 bg-black/50 p-1.5 text-zinc-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
                title="Edit event"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete(event)}
                className="rounded-full border border-white/15 bg-black/50 p-1.5 text-zinc-300 hover:bg-rose-500/30 hover:text-rose-300 transition cursor-pointer"
                title="Delete event"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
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
            onClick={() => onBook?.(event)}
            className="rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-rose-600/25 hover:from-rose-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            {isPast ? 'Started' : isSoldOut ? 'Sold Out' : 'Book Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
