import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

export default function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [onlyMine, setOnlyMine] = useState(false);
  const [sortBy, setSortBy] = useState('date');

  const loadData = useCallback(async () => {
    try {
      const eventList = await getEvents();
      setEvents(eventList);
      if (user) {
        const mine = await getMyRsvps();
        setMyIds(mine.map((e) => e.id));
      } else {
        setMyIds([]);
        setOnlyMine(false);
      }
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    Promise.all([getEvents(), user ? getMyRsvps() : Promise.resolve([])])
      .then(([eventList, mine]) => {
        if (!active) return;
        setEvents(eventList);
        setMyIds(user ? mine.map((e) => e.id) : []);
        if (!user) setOnlyMine(false);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function toggleRegister(id) {
    const targetEvent = events.find((e) => e.id === id);
    const wasRegistered = myIds.includes(id);
    setUpdatingId(id);
    setNotice(null);
    try {
      if (wasRegistered) {
        await cancelRsvp(id);
        setNotice({
          type: 'info',
          text: `Cancelled RSVP for ${targetEvent ? targetEvent.title : 'event'}.`,
        });
      } else {
        await rsvpEvent(id);
        setNotice({
          type: 'success',
          text: `You're registered for ${targetEvent ? targetEvent.title : 'event'}.`,
        });
      }
      await loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setUpdatingId(null);
    }
  }

  function resetFilters() {
    setSearch('');
    setCategory('All');
    setOnlyMine(false);
    setSortBy('date');
  }

  const query = search.trim().toLowerCase();
  const filtered = events
    .filter((e) => {
      const matchesQuery =
        !query ||
        e.title.toLowerCase().includes(query) ||
        e.club.toLowerCase().includes(query);
      const matchesCategory = category === 'All' || e.category === category;
      const matchesMine = !onlyMine || myIds.includes(e.id);
      return matchesQuery && matchesCategory && matchesMine;
    })
    .sort((a, b) => {
      if (sortBy === 'seats') {
        return b.seats - b.registered - (a.seats - a.registered);
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return String(a.date).localeCompare(String(b.date));
    });

  const hasActiveFilters = Boolean(query || category !== 'All' || onlyMine);

  if (loading) {
    return (
      <main className='container'>
        <div className='page-header'>
          <div>
            <span className='eyebrow'>Campus Directory</span>
            <h1>Upcoming Events</h1>
          </div>
        </div>
        <section className='stats'>
          <div className='skeleton' style={{ height: 78 }} />
          <div className='skeleton' style={{ height: 78 }} />
          <div className='skeleton' style={{ height: 78 }} />
        </section>
        <section className='grid'>
          <div className='skeleton' style={{ height: 220 }} />
          <div className='skeleton' style={{ height: 220 }} />
          <div className='skeleton' style={{ height: 220 }} />
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className='container'>
        <div role='alert' className='alert alert-error'>
          <span>Could not load events: {error}</span>
          <button
            type='button'
            className='btn btn-secondary btn-sm'
            onClick={() => {
              setLoading(true);
              loadData();
            }}
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className='container'>
      <div className='page-header'>
        <div>
          <span className='eyebrow'>Campus Directory</span>
          <h1>Upcoming Events</h1>
          <p className='subtitle'>
            Browse club sessions, workshops, and tournaments across campus with live seat availability.
          </p>
        </div>
        {user && user.role === 'admin' && (
          <Link to='/create' className='btn btn-primary'>
            + Create event
          </Link>
        )}
      </div>

      {notice && (
        <div role='status' className={`alert alert-${notice.type}`}>
          <span>{notice.text}</span>
          <button
            type='button'
            className='btn btn-ghost btn-sm'
            onClick={() => setNotice(null)}
            aria-label='Dismiss message'
          >
            Dismiss
          </button>
        </div>
      )}

      <section className='stats' aria-label='Event summary'>
        <StatCard label='Total events' value={events.length} />
        <StatCard label='Showing' value={filtered.length} />
        <StatCard
          label={user ? 'My RSVPs (click to filter)' : 'My RSVPs'}
          value={myIds.length}
          active={onlyMine}
          onClick={user ? () => setOnlyMine((prev) => !prev) : undefined}
        />
      </section>

      <section className='controls' aria-label='Filter and sort events'>
        <div className='search-wrap'>
          <span className='search-icon' aria-hidden='true'>
            <svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
              <circle cx='11' cy='11' r='8' />
              <path d='m21 21-4.3-4.3' strokeLinecap='round' />
            </svg>
          </span>
          <input
            type='text'
            className='search-input'
            placeholder='Search by event or club...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label='Search events by title or club'
          />
          {search && (
            <button
              type='button'
              className='search-clear'
              onClick={() => setSearch('')}
              aria-label='Clear search'
            >
              ×
            </button>
          )}
        </div>

        <div className='chip-group' role='group' aria-label='Category filter'>
          {categories.map((c) => (
            <button
              key={c}
              type='button'
              className={`chip ${c === category ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
          {user && (
            <button
              type='button'
              className={`chip ${onlyMine ? 'active' : ''}`}
              onClick={() => setOnlyMine((prev) => !prev)}
            >
              My RSVPs
            </button>
          )}
        </div>

        <select
          className='sort-select'
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label='Sort events'
        >
          <option value='date'>Sort: Soonest date</option>
          <option value='seats'>Sort: Most seats left</option>
          <option value='title'>Sort: Title A–Z</option>
        </select>
      </section>

      {filtered.length === 0 ? (
        <div className='empty-state'>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>No matching events</h2>
          <p className='muted' style={{ margin: 0 }}>
            {hasActiveFilters
              ? 'Try clearing your search or switching filters.'
              : 'There are no events scheduled right now.'}
          </p>
          {hasActiveFilters && (
            <button type='button' className='btn btn-secondary btn-sm' onClick={resetFilters}>
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <section className='grid' aria-label='Events list'>
          {filtered.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              isRegistered={myIds.includes(e.id)}
              isUpdating={updatingId === e.id}
              onToggle={user ? toggleRegister : null}
            />
          ))}
        </section>
      )}
    </main>
  );
}
