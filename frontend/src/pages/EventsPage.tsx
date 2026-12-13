import { useEffect, useState } from 'react';
import { Plus, Ticket } from 'lucide-react';
import { addSeatsApi } from '../api/bookings';
import { ApiError } from '../api/client';
import {
  EventPayload,
  SearchEventsParams,
  createEventApi,
  deleteEventApi,
  searchEventsApi,
  updateEventApi,
} from '../api/events';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { EventCard } from '../components/EventCard';
import { EventFormModal } from '../components/EventFormModal';
import { EventSearchBar } from '../components/EventSearchBar';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { EventItem } from '../types';

const CATEGORY_TABS = ['all', 'concert', 'conference', 'sports', 'theatre'];

export function EventsPage() {
  const { isAdmin } = useAuth();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<SearchEventsParams>({});
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function fetchEvents(activeFilters: SearchEventsParams, categoryTab: string) {
    setLoading(true);
    setError('');
    try {
      const params: SearchEventsParams = {
        ...activeFilters,
        category: categoryTab === 'all' ? undefined : categoryTab,
      };
      const data = await searchEventsApi(params);
      setEvents(data.events);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents(filters, selectedCategory);
  }, [filters, selectedCategory]);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  }

  async function handleSaveEvent(payload: EventPayload) {
    if (editingEvent) {
      await updateEventApi(editingEvent.id, payload);
      showToast('Event updated successfully');
    } else {
      await createEventApi(payload);
      showToast('Event created successfully');
    }
    await fetchEvents(filters, selectedCategory);
  }

  async function handleConfirmDelete() {
    if (!deletingEvent) return;
    setDeleteLoading(true);
    try {
      await deleteEventApi(deletingEvent.id);
      showToast('Event deleted');
      setEvents((prev) => prev.filter((item) => item.id !== deletingEvent.id));
      setDeletingEvent(null);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to delete event');
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleConfirmAddSeats(eventId: string, seats: number) {
    await addSeatsApi(eventId, seats);
    showToast(`Added ${seats} seats!`);
    await fetchEvents(filters, selectedCategory);
  }

  return (
    <div className="min-h-screen bg-[#09090B] vibora-glow">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Hero Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in-up">
          <div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Your Next Experience Awaits
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-zinc-400">
              Discover events you&apos;ll love, all in one place.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                setEditingEvent(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 hover:from-rose-500 hover:to-pink-500 transition cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          )}
        </div>

        {/* Search & Filters */}
        <EventSearchBar
          filters={{ ...filters, category: selectedCategory }}
          onSearch={(next) => setFilters(next)}
          onReset={() => {
            setFilters({});
            setSelectedCategory('all');
          }}
        />

        {/* Category Pills */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab;
            return (
              <button
                key={tab}
                onClick={() => setSelectedCategory(tab)}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium capitalize transition cursor-pointer shrink-0 ${
                  active
                    ? 'bg-white/15 text-white border border-white/25'
                    : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                }`}
              >
                {tab === 'all' ? 'All events' : tab}
              </button>
            );
          })}
        </div>

        {/* Toast Feedback */}
        {toast && (
          <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 animate-fade-in">
            {toast}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Events Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl border border-white/10 bg-[#141118] animate-pulse"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-white/10 bg-[#141118]/70 p-12 text-center animate-fade-in">
            <Ticket className="mx-auto h-10 w-10 text-zinc-500" />
            <h3 className="mt-4 text-lg font-semibold text-white">No upcoming events match</h3>
            <p className="mt-1 text-sm text-zinc-400">
              {isAdmin
                ? 'Try clearing filters or click "Create Event" to publish one.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isAdmin={isAdmin}
                onEdit={(item) => {
                  setEditingEvent(item);
                  setModalOpen(true);
                }}
                onDelete={(item) => setDeletingEvent(item)}
                onAddSeats={(item) => setSeatsEvent(item)}
              />
            ))}
          </div>
        )}
      </main>

      <EventFormModal
        isOpen={modalOpen}
        initialEvent={editingEvent}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveEvent}
      />

      <AddSeatsModal
        event={seatsEvent}
        onClose={() => setSeatsEvent(null)}
        onConfirm={handleConfirmAddSeats}
      />

      <ConfirmModal
        isOpen={Boolean(deletingEvent)}
        title={`Delete "${deletingEvent?.name}"?`}
        description="This action cannot be undone and will remove the event permanently."
        confirmText="Yes, Delete"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingEvent(null)}
      />
    </div>
  );
}
