import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sprout,
  ShoppingCart,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  CloudSun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ROLE_LABELS, resolveImageUrl } from '../utils/constants';
import GlobalSearch from './GlobalSearch';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/land-leasing', label: 'Land Leasing' },
  { to: '/deals', label: 'Deals' },
  { to: '/farming-info', label: 'Weather & AI' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, isAuthenticated, dashboardPath, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-forest-900/10 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-white shadow-soft transition-transform group-hover:scale-105">
            <Sprout className="h-5 w-5 text-fresh" />
          </div>
          <div className="leading-none">
            <span className="block font-display text-xl font-bold tracking-tight text-forest-900">
              AgriTech
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-forest-600">
              Smart Farming
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-0.5 xl:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1 ${
                  isActive
                    ? 'bg-forest-100 text-forest-900'
                    : 'text-gray-700 hover:bg-forest-50 hover:text-forest-800'
                }`
              }
            >
              {link.to === '/farming-info' && <CloudSun className="h-3.5 w-3.5 text-forest-700" />}
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Global Search (Desktop) */}
        <div className="hidden flex-1 max-w-xs md:block">
          <GlobalSearch variant="navbar" placeholder="Search products or land..." />
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-forest-900/10 bg-white text-forest-800 transition-colors hover:bg-forest-50"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-harvest-500 px-1 text-[11px] font-bold text-forest-950 shadow-sm">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated && user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-forest-900/10 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-forest-50"
              >
                {user.avatar ? (
                  <img
                    src={resolveImageUrl(user.avatar)}
                    alt={user.name}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-800 text-xs font-bold text-white">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
                <div className="hidden leading-tight lg:block">
                  <span className="block max-w-[110px] truncate text-xs font-bold text-ink">
                    {user.name}
                  </span>
                  <span className="block text-[10px] font-medium text-forest-700">
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-forest-900/10 bg-white p-2 shadow-elevated animate-fade-in">
                    <div className="border-b border-gray-100 px-3 py-2">
                      <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-gray-500">{user.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-forest-100 px-2 py-0.5 text-[10px] font-semibold text-forest-800">
                        {ROLE_LABELS[user.role] || user.role}
                      </span>
                    </div>
                    <Link
                      to={dashboardPath}
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 hover:bg-forest-50 hover:text-forest-900"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      My Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-outline px-3.5 py-2 text-xs">
                Login
              </Link>
              <Link to="/register" className="btn-primary px-3.5 py-2 text-xs">
                Register
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest-900/10 bg-white text-forest-900 xl:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-forest-900/10 bg-white px-4 pb-5 pt-3 shadow-elevated xl:hidden animate-fade-in">
          <div className="mb-3 md:hidden">
            <GlobalSearch
              variant="navbar"
              placeholder="Search products or land..."
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
          <nav className="grid gap-1 sm:grid-cols-2">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-forest-100 text-forest-900' : 'text-gray-700 hover:bg-forest-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 border-t border-gray-100 pt-4">
            {isAuthenticated && user ? (
              <div className="flex flex-col gap-2">
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard ({ROLE_LABELS[user.role]})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-outline w-full text-red-600 border-red-200 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline w-full"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
