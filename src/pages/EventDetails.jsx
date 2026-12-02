import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { getEvent, updateEvent, deleteEvent, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { useAuth } from '../AuthContext';
import { formatEventDate } from '../utils/format';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', club: '', category: 'Tech', date: '', seats: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getEvent(id), user ? getMyRsvps() : Promise.resolve([])])
      .then(([data, mine]) => {
        if (!active) return;
        setEvent(data);
        setEditForm({
          title: data.title,
          club: data.club,
          category: data.category,
          date: data.date,
          seats: String(data.seats),
        });
        setIsRegistered(user ? mine.some((e) => e.id === Number(id)) : false);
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
  }, [id, user]);

  async function handleToggleRsvp() {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const updated = isRegistered ? await cancelRsvp(id) : await rsvpEvent(id);
      setEvent(updated);
      setIsRegistered(!isRegistered);
      setNotice(isRegistered ? 'Your RSVP has been cancelled.' : 'Your seat is reserved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.club.trim() || !editForm.date || Number(editForm.seats) <= 0) {
      setError('Please complete all fields with seats greater than 0.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const updated = await updateEvent(id, {
        ...editForm,
        seats: Number(editForm.seats),
      });
      setEvent(updated);
      setEditing(false);
      setNotice('Event details updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await deleteEvent(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  function handleCopyLink() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }

  if (loading) {
    return (
      <main className='container'>
        <div className='skeleton' style={{ height: 280, maxWidth: 740, borderRadius: 12 }} />
      </main>
    );
  }

  if (error && !event) {
    return (
      <main className='container'>
        <Link to='/' className='back-link'>← Back to events</Link>
        <div role='alert' className='alert alert-error'>
          <span>{error}</span>
        </div>
      </main>
    );
  }

  const seatsLeft = Math.max(0, event.seats - event.registered);
  const fillPct = event.seats > 0 ? Math.min(100, Math.round((event.registered / event.seats) * 100)) : 100;
  const isSoldOut = seatsLeft <= 0;

  return (
    <main className='container'>
      <Link to='/' className='back-link'>← Back to events</Link>

      {error && (
        <div role='alert' className='alert alert-error' style={{ maxWidth: 740 }}>
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div role='status' className='alert alert-success' style={{ maxWidth: 740 }}>
          <span>{notice}</span>
        </div>
      )}

      <article className='card details-card'>
        <div className='card-top'>
          <span className='badge'>{event.category}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type='button' className='btn btn-ghost btn-sm' onClick={handleCopyLink}>
              {copied ? 'Copied link' : 'Share'}
            </button>
            {isRegistered ? (
              <span className='status-pill status-registered'>Registered</span>
            ) : isSoldOut ? (
              <span className='status-pill status-full'>Sold out</span>
            ) : (
              <span className='status-pill'>{seatsLeft} seats available</span>
            )}
          </div>
        </div>

        <h1>{event.title}</h1>

        <div className='details-meta-grid'>
          <div className='meta-item'>
            <span className='meta-label'>Organised by</span>
            <span className='meta-value'>{event.club}</span>
          </div>
          <div className='meta-item'>
            <span className='meta-label'>Date</span>
            <span className='meta-value tabular'>{formatEventDate(event.date)}</span>
          </div>
          <div className='meta-item'>
            <span className='meta-label'>Attendance</span>
            <span className='meta-value tabular'>
              {event.registered} / {event.seats} seats
            </span>
          </div>
        </div>

        <div className='capacity-block'>
          <div className='capacity-row'>
            <span>Capacity</span>
            <span>{fillPct}% filled</span>
          </div>
          <div className='bar bar--lg' aria-hidden='true'>
            <div
              className={`bar-fill ${
                isRegistered ? 'bar-fill--success' : isSoldOut ? 'bar-fill--full' : ''
              }`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        {editing && (
          <form onSubmit={handleSaveEdit} style={{ display: 'grid', gap: 12, paddingTop: 8 }}>
            <div className='form-grid-2'>
              <label className='field'>
                Title
                <input
                  className='input'
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                />
              </label>
              <label className='field'>
                Club
                <input
                  className='input'
                  value={editForm.club}
                  onChange={(e) => setEditForm({ ...editForm, club: e.target.value })}
                />
              </label>
            </div>
            <div className='form-grid-2'>
              <label className='field'>
                Category
                <select
                  className='select'
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                >
                  <option>Tech</option>
                  <option>Cultural</option>
                  <option>Sports</option>
                </select>
              </label>
              <label className='field'>
                Date
                <input
                  className='input'
                  type='date'
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                />
              </label>
            </div>
            <label className='field' style={{ maxWidth: 200 }}>
              Total seats
              <input
                className='input'
                type='number'
                min='1'
                value={editForm.seats}
                onChange={(e) => setEditForm({ ...editForm, seats: e.target.value })}
              />
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type='submit' className='btn btn-primary btn-sm' disabled={busy}>
                {busy ? 'Saving...' : 'Save changes'}
              </button>
              <button
                type='button'
                className='btn btn-secondary btn-sm'
                onClick={() => setEditing(false)}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className='details-actions'>
          {user ? (
            <button
              type='button'
              className={`btn ${isRegistered ? 'btn-secondary' : 'btn-primary'}`}
              onClick={handleToggleRsvp}
              disabled={busy || (isSoldOut && !isRegistered)}
            >
              {busy ? 'Updating...' : isRegistered ? 'Cancel RSVP' : 'Reserve seat'}
            </button>
          ) : (
            <Link
              to='/login'
              state={{ from: location.pathname }}
              className='btn btn-primary'
            >
              Sign in to RSVP
            </Link>
          )}

          {user && user.role === 'admin' && (
            <>
              <span className='spacer' />
              <button
                type='button'
                className='btn btn-secondary btn-sm'
                onClick={() => setEditing((prev) => !prev)}
                disabled={busy}
              >
                {editing ? 'Close editor' : 'Edit event'}
              </button>
              {!confirmDelete ? (
                <button
                  type='button'
                  className='btn btn-danger-outline btn-sm'
                  onClick={() => setConfirmDelete(true)}
                  disabled={busy}
                >
                  Delete event
                </button>
              ) : (
                <>
                  <button
                    type='button'
                    className='btn btn-danger btn-sm'
                    onClick={handleDelete}
                    disabled={busy}
                  >
                    {busy ? 'Deleting...' : 'Confirm delete'}
                  </button>
                  <button
                    type='button'
                    className='btn btn-ghost btn-sm'
                    onClick={() => setConfirmDelete(false)}
                    disabled={busy}
                  >
                    Cancel
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </article>
    </main>
  );
}
