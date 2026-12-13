import { FormEvent, useEffect, useRef, useState } from 'react';
import { MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { SearchEventsParams } from '../api/events';

interface EventSearchBarProps {
  filters: SearchEventsParams;
  onSearch: (nextFilters: SearchEventsParams) => void;
  onReset: () => void;
}

const DEBOUNCE_MS = 350;

export function EventSearchBar({ filters, onSearch, onReset }: EventSearchBarProps) {
  const [name, setName] = useState(filters.name || '');
  const [venue, setVenue] = useState(filters.venue || '');
  const [minPrice, setMinPrice] = useState(filters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || '');
  const [startDate, setStartDate] = useState(filters.startDate || '');
  const [endDate, setEndDate] = useState(filters.endDate || '');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const isFirstRender = useRef(true);
  const latestCategoryRef = useRef(filters.category);
  latestCategoryRef.current = filters.category;

  const hasActiveFilters = Boolean(
    name || venue || minPrice || maxPrice || startDate || endDate || (filters.category && filters.category !== 'all')
  );

  function buildPayload(): SearchEventsParams {
    return {
      category: latestCategoryRef.current,
      name,
      venue,
      minPrice,
      maxPrice,
      startDate: startDate ? new Date(startDate).toISOString() : '',
      endDate: endDate ? new Date(`${endDate}T23:59:59`).toISOString() : '',
    };
  }

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      onSearch(buildPayload());
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, venue, minPrice, maxPrice, startDate, endDate]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch(buildPayload());
  }

  function handleResetClick() {
    setName('');
    setVenue('');
    setMinPrice('');
    setMaxPrice('');
    setStartDate('');
    setEndDate('');
    onReset();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 rounded-2xl border border-white/10 bg-[#141118]/90 p-3.5 sm:p-4 shadow-lg"
    >
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Search events by name..."
            className="w-full rounded-xl border border-white/10 bg-[#0D0A0E] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
          />
        </div>

        <div className="relative md:w-56">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="City or venue..."
            className="w-full rounded-xl border border-white/10 bg-[#0D0A0E] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium transition cursor-pointer ${
              showAdvanced
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                : 'border-white/10 bg-[#0D0A0E] text-zinc-300 hover:bg-white/5'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-rose-600/20 hover:from-rose-500 hover:to-pink-500 transition cursor-pointer"
          >
            Search
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetClick}
              title="Reset filters"
              className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {showAdvanced && (
        <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">Min Price (₹)</label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border border-white/10 bg-[#0D0A0E] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">Max Price (₹)</label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="5000"
              className="w-full rounded-xl border border-white/10 bg-[#0D0A0E] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0D0A0E] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0D0A0E] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </form>
  );
}
