import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { cancelBookingApi, getMyBookingsApi } from '../api/bookings';
import { ApiError } from '../api/client';
import { ConfirmModal } from '../components/ConfirmModal';
import { Navbar } from '../components/Navbar';
import { BookingItem } from '../types';
import { getEventPoster } from '../utils/eventMedia';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmBooking, setConfirmBooking] = useState<BookingItem | null>(null);
  const [cancelling, setCancelling] = useState(false);

  async function fetchBookings() {
    setLoading(true);
    setError('');
    try {
      const data = await getMyBookingsApi();
      setBookings(data.bookings);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  async function handleConfirmCancel() {
    if (!confirmBooking) return;
    setCancelling(true);
    setError('');

    try {
      const data = await cancelBookingApi(confirmBooking.id);
      setBookings((prev) =>
        prev.map((item) => (item.id === confirmBooking.id ? data.booking : item))
      );
      setConfirmBooking(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] vibora-glow">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="animate-fade-in-up">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">My Bookings</h1>
          <p className="mt-2 text-sm text-zinc-400">
            View your event passes and manage upcoming reservations.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-36 rounded-3xl border border-white/10 bg-[#141118] animate-pulse"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-white/10 bg-[#141118]/70 p-12 text-center animate-fade-in">
            <Ticket className="mx-auto h-10 w-10 text-zinc-500" />
            <h3 className="mt-4 text-lg font-semibold text-white">No bookings yet</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Explore upcoming events and reserve your first pass!
            </p>
            <Link
              to="/"
              className="mt-5 inline-block rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-600/25 hover:from-rose-500 hover:to-pink-500"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {bookings.map((booking) => {
              const event = booking.event;
              const eventDate = event ? new Date(event.dateTime) : null;
              const isUpcoming = eventDate ? eventDate.getTime() > Date.now() : false;
              const canCancel = booking.status === 'CONFIRMED' && isUpcoming;
              const posterUrl = event ? getEventPoster(event) : null;

              return (
                <div
                  key={booking.id}
                  className="rounded-3xl border border-white/10 bg-[#141118] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 animate-fade-in-up"
                >
                  <div className="flex items-start gap-4">
                    {posterUrl && (
                      <img
                        src={posterUrl}
                        alt={event?.name || 'Event'}
                        className="hidden sm:block h-24 w-20 rounded-2xl object-cover border border-white/10 shrink-0"
                      />
                    )}

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                            booking.status === 'CONFIRMED'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-zinc-500/15 text-zinc-400 border border-zinc-500/30'
                          }`}
                        >
                          {booking.status}
                        </span>
                        {event && (
                          <>
                            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-mono text-zinc-300">
                              {event.eventCode}
                            </span>
                            <span className="text-xs capitalize text-rose-400 font-medium">
                              {event.category}
                            </span>
                          </>
                        )}
                      </div>

                      <h2 className="text-lg sm:text-xl font-bold text-white">
                        {event ? event.name : 'Event'}
                      </h2>

                      {event && eventDate && (
                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-rose-400" />
                            {eventDate.toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-rose-400" />
                            {event.venue}
                          </span>
                        </div>
                      )}

                      <p className="text-[11px] text-zinc-500">
                        Booked on {new Date(booking.bookedAt).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-5 border-t md:border-t-0 border-white/10 pt-4 md:pt-0">
                    <div className="md:text-right">
                      <p className="text-xs text-zinc-400">
                        {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                      </p>
                      <p className="text-xl font-bold text-white">
                        ₹{booking.totalPrice.toLocaleString('en-IN')}
                      </p>
                    </div>

                    {canCancel && (
                      <button
                        onClick={() => setConfirmBooking(booking)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition cursor-pointer"
                      >
                        <XCircle className="h-4 w-4" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <ConfirmModal
        isOpen={Boolean(confirmBooking)}
        title="Cancel this booking?"
        description={`Are you sure you want to cancel your ${confirmBooking?.tickets} ${
          confirmBooking?.tickets === 1 ? 'ticket' : 'tickets'
        } for "${confirmBooking?.event?.name}"? Seats will be released immediately.`}
        confirmText="Yes, Cancel Booking"
        cancelText="Keep Pass"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmBooking(null)}
      />
    </div>
  );
}
