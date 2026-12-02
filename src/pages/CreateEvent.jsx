import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createEvent } from '../api';

const emptyForm = { title: '', club: '', category: 'Tech', date: '', seats: '' };

export default function CreateEvent() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.club.trim() || !form.date || Number(form.seats) <= 0) {
      setError('Please fill all fields. Seats must be greater than 0.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      await createEvent({ ...form, seats: Number(form.seats), registered: 0 });
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className='container container--narrow'>
      <Link to='/' className='back-link'>← Back to events</Link>

      <div className='page-header' style={{ marginBottom: 20 }}>
        <div>
          <span className='eyebrow'>Admin</span>
          <h1>Create Event</h1>
          <p className='subtitle'>Publish a new campus event with capacity tracking.</p>
        </div>
      </div>

      <form className='form-card' onSubmit={handleSubmit}>
        <label className='field'>
          Event title
          <input
            className='input'
            name='title'
            placeholder='e.g. Winter Systems Hackathon'
            value={form.title}
            onChange={handleChange}
          />
        </label>

        <label className='field'>
          Organising club
          <input
            className='input'
            name='club'
            placeholder='e.g. Coding Club'
            value={form.club}
            onChange={handleChange}
          />
        </label>

        <div className='form-grid-2'>
          <label className='field'>
            Category
            <select className='select' name='category' value={form.category} onChange={handleChange}>
              <option>Tech</option>
              <option>Cultural</option>
              <option>Sports</option>
            </select>
          </label>

          <label className='field'>
            Seats
            <input
              className='input'
              type='number'
              min='1'
              name='seats'
              placeholder='50'
              value={form.seats}
              onChange={handleChange}
            />
          </label>
        </div>

        <label className='field'>
          Event date
          <input
            className='input'
            type='date'
            name='date'
            value={form.date}
            onChange={handleChange}
          />
        </label>

        {error && (
          <div role='alert' className='alert alert-error' style={{ marginBottom: 0 }}>
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button type='submit' className='btn btn-primary' style={{ flex: 1 }} disabled={saving}>
            {saving ? 'Publishing...' : 'Publish event'}
          </button>
          <Link to='/' className='btn btn-secondary'>
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
