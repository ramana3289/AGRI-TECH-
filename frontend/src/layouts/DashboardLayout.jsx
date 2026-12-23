import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  Menu,
  X,
  LogOut,
  ExternalLink,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AgriBotWidget from '../components/AgriBotWidget';
import { ROLE_LABELS } from '../utils/constants';

export default function DashboardLayout({
  title,
  subtitle,
  badgeText,
  navItems,
  activeTab,
  onSelectTab,
  children,
}) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-forest-950 text-forest-100">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-forest-900 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800">
            <Sprout className="h-5 w-5 text-fresh" />
          </div>
          <div className="leading-none">
            <span className="block font-display text-lg font-bold text-white">AgriTech</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-fresh">
              {badgeText || ROLE_LABELS[user?.role] || 'Dashboard'}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-forest-300 hover:bg-forest-900 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? 'bg-forest-800 text-white shadow-sm ring-1 ring-fresh/30'
                  : 'text-forest-200/80 hover:bg-forest-900 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${active ? 'text-fresh' : 'text-forest-300'}`} />
                {item.label}
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="rounded-full bg-harvest-500 px-2 py-0.5 text-[10px] font-bold text-forest-950">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Links */}
      <div className="space-y-1.5 border-t border-forest-900 p-3">
        <Link
          to="/products"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-forest-200 hover:bg-forest-900 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 text-fresh" />
          Browse Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/60 hover:text-red-200"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 shadow-elevated">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-forest-900/10 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-forest-900 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-ink">{title}</h1>
              {subtitle && <p className="hidden truncate text-xs text-gray-500 sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-forest-800 hover:bg-forest-50"
              aria-label="Cart"
            >
              <ShoppingCart className="h-4 w-4" />
              {itemCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-harvest-500 px-1 text-[10px] font-bold text-forest-950">
                  {itemCount}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-2.5 rounded-xl bg-cream px-2.5 py-1.5 border border-forest-900/5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-800 text-xs font-bold text-white">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-bold text-ink">{user?.name}</p>
                <p className="text-[10px] font-medium text-forest-700">
                  {ROLE_LABELS[user?.role] || user?.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 animate-fade-in">{children}</main>
      </div>
      <AgriBotWidget />
    </div>
  );
}
