import { useState } from 'react';

const ML_URL = import.meta.env.VITE_ML_URL || 'http://localhost:8000';

const DEFAULT_FORM = { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' };

const PRESETS = [
  { label: 'Strong profile', values: { cgpa: '9.1', internships: '3', projects: '6', coding_score: '88' } },
  { label: 'Balanced', values: { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' } },
  { label: 'Early stage', values: { cgpa: '6.8', internships: '0', projects: '2', coding_score: '52' } },
];

function readError(data) {
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
      .join(' | ');
  }
  return data.detail || 'Something went wrong';
}

function GaugeRing({ percent, isLikely }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <svg className='gauge-ring' viewBox='0 0 96 96' aria-hidden='true'>
      <circle
        cx='48'
        cy='48'
        r={radius}
        fill='none'
        stroke='var(--bg-subtle)'
        strokeWidth='9'
      />
      <circle
        cx='48'
        cy='48'
        r={radius}
        fill='none'
        stroke={isLikely ? 'var(--success)' : 'var(--warning)'}
        strokeWidth='9'
        strokeLinecap='round'
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform='rotate(-90 48 48)'
        style={{ transition: 'stroke-dashoffset 300ms ease' }}
      />
    </svg>
  );
}

export default function Predict() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (Object.values(form).some((v) => v === '')) {
      setError('Please fill every field.');
      return;
    }
    setLoading(true);
    const slowTimer = setTimeout(() => setSlow(true), 4000);
    try {
      const res = await fetch(`${ML_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cgpa: Number(form.cgpa),
          internships: Number(form.internships),
          projects: Number(form.projects),
          coding_score: Number(form.coding_score),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(readError(data));
      setResult(data);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? `Could not reach the ML service at ${ML_URL}.`
          : err.message
      );
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setLoading(false);
    }
  }

  const percent = result ? Math.round(result.placed_probability * 100) : 0;
  const isLikely = result?.label === 'likely';

  const factors = [
    { label: 'CGPA', val: `${form.cgpa}/10`, pct: Math.min(100, Math.round((Number(form.cgpa) / 10) * 100)) },
    { label: 'Internships', val: `${form.internships}/10`, pct: Math.min(100, Math.round((Number(form.internships) / 10) * 100)) },
    { label: 'Projects', val: `${form.projects}/20`, pct: Math.min(100, Math.round((Number(form.projects) / 20) * 100)) },
    { label: 'Coding score', val: `${form.coding_score}/100`, pct: Math.min(100, Number(form.coding_score)) },
  ];

  return (
    <main className='container'>
      <div className='page-header'>
        <div>
          <span className='eyebrow'>ML Service</span>
          <h1>Placement Predictor</h1>
          <p className='subtitle'>
            Estimate placement likelihood from academic and technical indicators. Demo model trained on synthetic data.
          </p>
        </div>
      </div>

      <div className='preset-row' aria-label='Sample profiles'>
        <span className='muted' style={{ fontSize: 13 }}>Quick profiles:</span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type='button'
            className='chip'
            onClick={() => {
              setForm(preset.values);
              setError('');
            }}
          >
            {preset.label}
          </button>
        ))}
        <button
          type='button'
          className='btn btn-ghost btn-sm'
          onClick={() => {
            setForm(DEFAULT_FORM);
            setResult(null);
            setError('');
          }}
        >
          Reset
        </button>
      </div>

      <div className='split-layout'>
        <form className='form-card' onSubmit={handleSubmit}>
          <div className='field'>
            <div className='field-header'>
              <label htmlFor='cgpa-input'>CGPA</label>
              <span className='field-hint tabular'>0.0 – 10.0</span>
            </div>
            <input
              id='cgpa-input'
              className='input tabular'
              type='number'
              step='0.1'
              min='0'
              max='10'
              value={form.cgpa}
              onChange={(e) => updateField('cgpa', e.target.value)}
            />
            <input
              type='range'
              className='range-slider'
              min='0'
              max='10'
              step='0.1'
              value={form.cgpa || 0}
              onChange={(e) => updateField('cgpa', e.target.value)}
              aria-label='CGPA slider'
            />
          </div>

          <div className='field'>
            <div className='field-header'>
              <label htmlFor='internships-input'>Internships</label>
              <span className='field-hint tabular'>0 – 10</span>
            </div>
            <input
              id='internships-input'
              className='input tabular'
              type='number'
              min='0'
              max='10'
              value={form.internships}
              onChange={(e) => updateField('internships', e.target.value)}
            />
            <input
              type='range'
              className='range-slider'
              min='0'
              max='10'
              step='1'
              value={form.internships || 0}
              onChange={(e) => updateField('internships', e.target.value)}
              aria-label='Internships slider'
            />
          </div>

          <div className='field'>
            <div className='field-header'>
              <label htmlFor='projects-input'>Projects</label>
              <span className='field-hint tabular'>0 – 20</span>
            </div>
            <input
              id='projects-input'
              className='input tabular'
              type='number'
              min='0'
              max='20'
              value={form.projects}
              onChange={(e) => updateField('projects', e.target.value)}
            />
            <input
              type='range'
              className='range-slider'
              min='0'
              max='20'
              step='1'
              value={form.projects || 0}
              onChange={(e) => updateField('projects', e.target.value)}
              aria-label='Projects slider'
            />
          </div>

          <div className='field'>
            <div className='field-header'>
              <label htmlFor='coding-input'>Coding score</label>
              <span className='field-hint tabular'>0 – 100</span>
            </div>
            <input
              id='coding-input'
              className='input tabular'
              type='number'
              min='0'
              max='100'
              value={form.coding_score}
              onChange={(e) => updateField('coding_score', e.target.value)}
            />
            <input
              type='range'
              className='range-slider'
              min='0'
              max='100'
              step='1'
              value={form.coding_score || 0}
              onChange={(e) => updateField('coding_score', e.target.value)}
              aria-label='Coding score slider'
            />
          </div>

          {loading && slow && (
            <p className='muted' style={{ margin: 0 }}>
              Waking up the server (free hosting sleeps when idle). This can take up to a minute...
            </p>
          )}

          {error && (
            <div role='alert' className='alert alert-error' style={{ marginBottom: 0 }}>
              <span>{error}</span>
            </div>
          )}

          <button type='submit' className='btn btn-primary btn-full' disabled={loading}>
            {loading ? 'Running model...' : 'Run prediction'}
          </button>
        </form>

        <aside className='card result-card' aria-live='polite'>
          {result ? (
            <>
              <div className='card-top'>
                <span className='badge'>Model {result.model_version}</span>
                <span className={`status-pill ${isLikely ? 'status-registered' : 'status-low'}`}>
                  {result.label}
                </span>
              </div>

              <div className='gauge-row'>
                <GaugeRing percent={percent} isLikely={isLikely} />
                <div>
                  <div className='muted' style={{ fontSize: 13 }}>Placement likelihood</div>
                  <div className='result-score'>{percent}%</div>
                </div>
              </div>

              <div className='factor-list'>
                {factors.map((f) => (
                  <div key={f.label} className='factor-item'>
                    <div className='capacity-row'>
                      <span>{f.label}</span>
                      <span>{f.val}</span>
                    </div>
                    <div className='bar' aria-hidden='true'>
                      <div className='bar-fill' style={{ width: `${f.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              <span className='badge' style={{ width: 'fit-content' }}>Ready</span>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Awaiting input</h2>
              <p className='muted' style={{ margin: 0 }}>
                Adjust the sliders or pick a quick profile, then click <strong>Run prediction</strong> to view the model probability ring and factor breakdown.
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
