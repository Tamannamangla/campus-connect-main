import { Link, useLocation } from 'react-router-dom';
import { formatEventDate, daysUntil } from '../utils/format';

function categoryBadgeClass(category) {
  if (category === 'Tech') return 'badge badge-tech';
  if (category === 'Cultural') return 'badge badge-cultural';
  if (category === 'Sports') return 'badge badge-sports';
  return 'badge';
}

export default function EventCard({ event, isRegistered, isUpdating, onToggle }) {
  const location = useLocation();
  const seatsLeft = Math.max(0, event.seats - event.registered);
  const fillPct = event.seats > 0 ? Math.min(100, Math.round((event.registered / event.seats) * 100)) : 100;
  const isSoldOut = seatsLeft <= 0;
  const isLow = seatsLeft > 0 && seatsLeft <= 5;
  const deltaDays = daysUntil(event.date);

  return (
    <article className={`card event-card ${isRegistered ? 'event-card--registered' : ''}`}>
      <div className='card-top'>
        <span className={categoryBadgeClass(event.category)}>{event.category}</span>
        {isRegistered ? (
          <span className='status-pill status-registered'>Registered</span>
        ) : isSoldOut ? (
          <span className='status-pill status-full'>Sold out</span>
        ) : isLow ? (
          <span className='status-pill status-low'>Only {seatsLeft} left</span>
        ) : null}
      </div>

      <h3 className='event-title'>
        <Link to={`/events/${event.id}`}>{event.title}</Link>
      </h3>

      <div className='event-meta'>
        <span>{event.club}</span>
        <span className='muted tabular'>
          {formatEventDate(event.date)}
          {deltaDays !== null && deltaDays >= 0 && deltaDays <= 14
            ? ` · ${deltaDays === 0 ? 'Today' : `in ${deltaDays}d`}`
            : ''}
        </span>
      </div>

      <div className='capacity-block'>
        <div className='capacity-row'>
          <span>{isSoldOut ? 'No seats remaining' : `${seatsLeft} seats left`}</span>
          <span>
            {event.registered}/{event.seats}
          </span>
        </div>
        <div className='bar' aria-hidden='true'>
          <div
            className={`bar-fill ${
              isRegistered ? 'bar-fill--success' : isSoldOut ? 'bar-fill--full' : ''
            }`}
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      <div className='card-actions'>
        <Link to={`/events/${event.id}`} className='btn btn-ghost btn-sm'>
          Details
        </Link>
        {onToggle ? (
          <button
            type='button'
            className={`btn btn-sm ${isRegistered ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => onToggle(event.id)}
            disabled={isUpdating || (isSoldOut && !isRegistered)}
          >
            {isUpdating ? 'Saving...' : isRegistered ? 'Cancel RSVP' : 'RSVP'}
          </button>
        ) : (
          <Link
            to='/login'
            state={{ from: location.pathname }}
            className='btn btn-secondary btn-sm'
          >
            Sign in to RSVP
          </Link>
        )}
      </div>
    </article>
  );
}
