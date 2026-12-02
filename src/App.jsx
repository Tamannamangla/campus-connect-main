import { useState } from 'react';
import { Routes, Route, NavLink, Link } from 'react-router-dom';
import Home from './pages/Home';
import EventDetails from './pages/EventDetails';
import CreateEvent from './pages/CreateEvent';
import Login from './pages/Login';
import Register from './pages/Register';
import Predict from './pages/Predict';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './AuthContext';

function BrandMark() {
  return (
    <span className='brand-mark' aria-hidden='true'>
      <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
        <path d='M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17' strokeLinecap='round' />
      </svg>
    </span>
  );
}

export default function App() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className='app-shell'>
      <header className='nav-header'>
        <nav className='nav-inner' aria-label='Main navigation'>
          <Link to='/' className='brand' onClick={closeMenu}>
            <BrandMark />
            <span>CampusConnect</span>
          </Link>

          <button
            type='button'
            className='nav-toggle'
            aria-expanded={menuOpen}
            aria-label='Toggle navigation'
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>

          <div className={`nav-collapse ${menuOpen ? 'open' : ''}`}>
            <div className='nav-links'>
              <NavLink to='/' end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                Events
              </NavLink>
              <NavLink to='/predict' className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                Placement Predictor
              </NavLink>
              {user && user.role === 'admin' && (
                <NavLink to='/create' className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                  Create Event
                </NavLink>
              )}
            </div>

            <span className='spacer' />

            <div className='nav-auth'>
              {user ? (
                <>
                  <span className='user-pill'>
                    <span>{user.name}</span>
                    <span className='user-role'>{user.role}</span>
                  </span>
                  <button
                    type='button'
                    className='btn btn-ghost btn-sm'
                    onClick={() => {
                      logout();
                      closeMenu();
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to='/login' className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                    Sign in
                  </NavLink>
                  <Link to='/register' className='btn btn-primary btn-sm' onClick={closeMenu}>
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/events/:id' element={<EventDetails />} />
        <Route
          path='/create'
          element={
            <ProtectedRoute role='admin'>
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/predict' element={<Predict />} />
        <Route
          path='*'
          element={
            <main className='container'>
              <div className='empty-state'>
                <h1>Page not found</h1>
                <p className='muted'>The page you are looking for does not exist.</p>
                <Link to='/' className='btn btn-primary btn-sm'>Back to events</Link>
              </div>
            </main>
          }
        />
      </Routes>

      <footer className='footer'>
        <div className='footer-inner'>
          <span>CampusConnect</span>
          <span>Winter Minimalism · Content-first campus portal</span>
        </div>
      </footer>
    </div>
  );
}
