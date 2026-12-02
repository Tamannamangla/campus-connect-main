import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';
import { formatEventDate } from '../utils/format';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

export default function Home() {
  const { user } = useAuth();
  const location = useLocation();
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
  const [viewMode, setViewMode] = useState('grid');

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
  const sortedByDate = [...events].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const spotlight = sortedByDate.find((e) => e.seats - e.registered > 0) || sortedByDate[0] || null;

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
  const totalOpenSeats = events.reduce((sum, e) => sum + Math.max(0, e.seats - e.registered), 0);

  if (loading) {
    return (
      <main className='container'>
        <div className='skeleton' style={{ height: 185, borderRadius: 16, marginBottom: 22 }} />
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
      <section className='hero-banner' aria-label='Campus overview'>
        <div className='hero-content'>
          <span className='hero-eyebrow'>Winter Term · Campus Portal</span>
          <h1>Discover &amp; reserve campus events</h1>
          <p className='hero-subtitle'>
            Explore workshops, club showcases, and tournaments with real-time seat availability, or estimate placement readiness with our ML service.
          </p>
          <div className='hero-actions'>
            <Link to='/predict' className='btn btn-light btn-sm'>
              Open Placement Predictor
            </Link>
            {user && user.role === 'admin' ? (
              <Link to='/create' className='btn btn-frost btn-sm'>
                + Publish event
              </Link>
            ) : !user ? (
              <Link to='/login' state={{ from: location.pathname }} className='btn btn-frost btn-sm'>
                Sign in to RSVP
              </Link>
            ) : null}
          </div>
        </div>

        {spotlight && (
          <div className='hero-spotlight'>
            <span className='hero-spotlight-label'>Next Up · {spotlight.category}</span>
            <h2 className='hero-spotlight-title'>{spotlight.title}</h2>
            <div className='hero-spotlight-meta tabular'>
              {spotlight.club} · {formatEventDate(spotlight.date)} ·{' '}
              {Math.max(0, spotlight.seats - spotlight.registered)} seats left
            </div>
            <div style={{ marginTop: 4 }}>
              <Link to={`/events/${spotlight.id}`} className='btn btn-frost btn-sm'>
                View event →
              </Link>
            </div>
          </div>
        )}
      </section>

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
        <StatCard label='Open seats campus-wide' value={totalOpenSeats} />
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

        <div className='view-toggle' role='group' aria-label='View layout'>
          <button
            type='button'
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            Grid
          </button>
          <button
            type='button'
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            Schedule
          </button>
        </div>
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
      ) : viewMode === 'grid' ? (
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
      ) : (
        <section className='schedule-list' aria-label='Events schedule'>
          {filtered.map((e) => {
            const seatsLeft = Math.max(0, e.seats - e.registered);
            const isRegistered = myIds.includes(e.id);
            const isSoldOut = seatsLeft <= 0;
            return (
              <div key={e.id} className='schedule-row'>
                <span className='muted tabular'>{formatEventDate(e.date)}</span>
                <div>
                  <Link to={`/events/${e.id}`} style={{ fontWeight: 650, color: 'var(--ink-primary)' }}>
                    {e.title}
                  </Link>
                  <div className='muted' style={{ fontSize: 12.5 }}>{e.club}</div>
                </div>
                <span className='badge' style={{ width: 'fit-content' }}>{e.category}</span>
                <span className='muted tabular'>
                  {isSoldOut ? 'Sold out' : `${seatsLeft} / ${e.seats} left`}
                </span>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  {user ? (
                    <button
                      type='button'
                      className={`btn btn-sm ${isRegistered ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => toggleRegister(e.id)}
                      disabled={updatingId === e.id || (isSoldOut && !isRegistered)}
                    >
                      {updatingId === e.id ? 'Saving...' : isRegistered ? 'Cancel RSVP' : 'RSVP'}
                    </button>
                  ) : (
                    <Link
                      to='/login'
                      state={{ from: location.pathname }}
                      className='btn btn-secondary btn-sm'
                    >
                      Sign in
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}
