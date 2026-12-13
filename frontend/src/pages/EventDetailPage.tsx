import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { bookEventApi } from '../api/bookings';
import { ApiError } from '../api/client';
import { getEventsApi } from '../api/events';
import { Navbar } from '../components/Navbar';
import { EventItem } from '../types';
import { getEventDescription, getEventPoster } from '../utils/eventMedia';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const stateEvent = (location.state as { event?: EventItem } | null)?.event || null;

  const [event, setEvent] = useState<EventItem | null>(stateEvent);
  const [loading, setLoading] = useState(!stateEvent);
  const [tickets, setTickets] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookedSuccess, setBookedSuccess] = useState<{ tickets: number; totalPrice: number } | null>(null);

  useEffect(() => {
    async function loadEvent() {
      if (!id) return;
      try {
        const data = await getEventsApi();
        const found = data.events.find((item) => item.id === id) || null;
        if (found) setEvent(found);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Unable to load event');
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [id]);

  async function handleConfirmBooking(e: FormEvent) {
    e.preventDefault();
    if (!event) return;
    setError('');
    setBookingLoading(true);

    try {
      const data = await bookEventApi(event.id, tickets);
      setBookedSuccess({
        tickets: data.booking.tickets,
        totalPrice: data.booking.totalPrice,
      });
      setEvent((prev) =>
        prev ? { ...prev, seatsAvailable: prev.seatsAvailable - tickets } : prev
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] vibora-glow">
        <Navbar />
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-80 rounded-3xl border border-white/10 bg-[#141118] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#09090B] vibora-glow">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <Ticket className="mx-auto h-10 w-10 text-zinc-500" />
          <h2 className="mt-4 text-2xl font-bold text-white">Event not found</h2>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const initialPoster = getEventPoster(event);
  const fallbackPoster = getEventPoster({ eventCode: '', category: event.category });
  const [posterOverride, setPosterOverride] = useState<string | null>(null);
  const posterUrl = posterOverride || initialPoster;
  const eventDate = new Date(event.dateTime);
  const isPast = eventDate.getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const totalPrice = event.ticketPrice * tickets;

  return (
    <div className="min-h-screen bg-[#09090B]">
      <Navbar />

      {/* BookMyShow-style Blurred Poster Hero Banner */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 bg-cover bg-center scale-110 blur-2xl opacity-35"
          style={{ backgroundImage: `url(${posterUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/85 to-[#09090B]/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-black/50" />

        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 animate-fade-in-up">
          <button
            onClick={() => navigate('/')}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 backdrop-blur-md px-4 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Events
          </button>

          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
            {/* Crisp Event Poster Card */}
            <div className="w-56 sm:w-64 shrink-0 rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-black/70 bg-[#141118]">
              <img
                src={posterUrl}
                alt={event.name}
                onError={() => {
                  if (posterUrl !== fallbackPoster) setPosterOverride(fallbackPoster);
                }}
                className="w-full h-72 sm:h-80 object-cover"
              />
              <div className="bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-2 text-center text-xs font-semibold text-white">
                {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} Seats Available`}
              </div>
            </div>

            {/* Event Title & Meta */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-xs font-semibold capitalize text-rose-300">
                  {event.category}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-mono text-zinc-300">
                  {event.eventCode}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                {event.name}
              </h1>

              <div className="flex flex-wrap gap-4 pt-1 text-sm text-zinc-300">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-2">
                  <Calendar className="h-4 w-4 text-rose-400" />
                  <span>
                    {eventDate.toLocaleString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-2">
                  <MapPin className="h-4 w-4 text-rose-400" />
                  <span>{event.venue}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: About + Sticky Booking Card */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-up">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl border border-white/10 bg-[#141118] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white">About the Event</h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
              {getEventDescription(event)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-white/10 bg-[#141118] p-4">
              <Ticket className="h-5 w-5 text-rose-400 mb-2" />
              <h3 className="text-sm font-semibold text-white">Instant E-Ticket</h3>
              <p className="mt-1 text-xs text-zinc-400">Confirmed immediately in My Bookings.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#141118] p-4">
              <ShieldCheck className="h-5 w-5 text-rose-400 mb-2" />
              <h3 className="text-sm font-semibold text-white">Verified Venue</h3>
              <p className="mt-1 text-xs text-zinc-400">{event.venue}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#141118] p-4">
              <Sparkles className="h-5 w-5 text-rose-400 mb-2" />
              <h3 className="text-sm font-semibold text-white">Easy Cancellation</h3>
              <p className="mt-1 text-xs text-zinc-400">Cancel anytime before event starts.</p>
            </div>
          </div>
        </div>

        {/* Sticky Booking Panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-3xl border border-white/10 bg-[#141118] p-6 shadow-2xl">
            {bookedSuccess ? (
              <div className="text-center py-4 space-y-4 animate-scale-in">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-white">Booking Confirmed!</h3>
                <p className="text-sm text-zinc-400">
                  {bookedSuccess.tickets} {bookedSuccess.tickets === 1 ? 'ticket' : 'tickets'} reserved for{' '}
                  <span className="text-white font-medium">₹{bookedSuccess.totalPrice.toLocaleString('en-IN')}</span>.
                </p>
                <div className="pt-2 flex flex-col gap-2.5">
                  <Link
                    to="/bookings"
                    className="w-full rounded-full bg-gradient-to-r from-rose-600 to-pink-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 hover:from-rose-500 hover:to-pink-500"
                  >
                    View My Bookings
                  </Link>
                  <button
                    type="button"
                    onClick={() => setBookedSuccess(null)}
                    className="w-full rounded-full border border-white/10 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
                  >
                    Book More Tickets
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-zinc-400">Price per ticket</p>
                    <p className="text-2xl font-bold text-white">
                      ₹{event.ticketPrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                    <Users className="h-3.5 w-3.5 text-rose-400" />
                    {event.seatsAvailable} left
                  </span>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                    {error}
                  </div>
                )}

                <div className="rounded-2xl border border-white/10 bg-[#0D0A0E] p-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-white">Tickets</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                      disabled={tickets <= 1 || isPast || isSoldOut}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-base font-bold text-white">{tickets}</span>
                    <button
                      type="button"
                      onClick={() => setTickets((prev) => Math.min(event.seatsAvailable, prev + 1))}
                      disabled={tickets >= event.seatsAvailable || isPast || isSoldOut}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-sm text-zinc-400">Total Amount</span>
                  <span className="text-2xl font-bold text-white">
                    ₹{totalPrice.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading || isPast || isSoldOut}
                  className="w-full rounded-full bg-gradient-to-r from-rose-600 to-pink-600 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 hover:from-rose-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  {isPast
                    ? 'Event Started'
                    : isSoldOut
                      ? 'Sold Out'
                      : bookingLoading
                        ? 'Confirming...'
                        : 'Confirm Booking'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
