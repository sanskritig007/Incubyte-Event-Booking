import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, Sparkles, Ticket, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ConfirmModal } from './ConfirmModal';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const firstName = user?.name.split(' ')[0] || 'Guest';

  function handleConfirmLogout() {
    setLogoutConfirmOpen(false);
    logout();
    navigate('/login');
  }

  const navLinks = [
    { label: 'Events', path: '/' },
    { label: 'My Bookings', path: '/bookings' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 shadow-md shadow-rose-600/25">
                <Ticket className="h-4 w-4 text-white" />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">Vibora</span>
            </Link>

            <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
              <Sparkles className="h-3 w-3 text-rose-400" />
              Welcome back, {firstName}
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-white/10 text-white border border-white/15'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300 ml-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </span>
            )}

            <button
              onClick={() => setLogoutConfirmOpen(true)}
              className="ml-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden rounded-lg border border-white/10 p-2 text-zinc-300 hover:bg-white/5"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0E0B12] px-4 py-3 space-y-2 animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setMenuOpen(false);
                setLogoutConfirmOpen(true);
              }}
              className="w-full text-left rounded-xl px-3 py-2 text-sm font-medium text-rose-400 hover:bg-white/5"
            >
              Logout
            </button>
          </div>
        )}
      </header>

      <ConfirmModal
        isOpen={logoutConfirmOpen}
        title="Are you sure you want to log out?"
        description="You will need to sign in again to book tickets or view your passes."
        confirmText="Yes, Log Out"
        cancelText="Stay Signed In"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </>
  );
}
