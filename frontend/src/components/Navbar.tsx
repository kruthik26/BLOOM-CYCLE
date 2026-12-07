import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flower2,
  Globe,
  Home,
  Menu,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS, SupportedLanguage, TRANSLATIONS } from '../data/translations';

export const Navbar: React.FC = () => {
  const { cartCount, user, language, setLanguage, theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[language].nav;

  const NAV_LINKS = [
    { to: '/', label: t.home, icon: Home },
    { to: '/shop', label: t.shop, icon: Store },
    { to: '/events', label: t.events },
    { to: '/our-story', label: t.story },
    { to: '/previous-work', label: t.previousWork },
    { to: '/environmental-impact', label: t.impact },
    { to: '/custom-design', label: t.customDesign, highlight: true },
    { to: '/contact', label: t.contact },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-cream shadow-soft transition-transform duration-300 group-hover:rotate-12 sm:h-10 sm:w-10">
            <Flower2 className="h-4.5 w-4.5 text-gold sm:h-5 sm:w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-semibold tracking-tight text-forest sm:text-2xl">
              Bloom Cycle
            </span>
            <p className="hidden text-[10px] uppercase tracking-[0.22em] text-earth sm:block">
              Circular Florals
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => {
            const ItemIcon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                aria-label={item.label}
                className={({ isActive }) =>
                  `relative rounded-full px-2.5 py-2 text-[12.5px] font-medium transition-all duration-200 ${
                    item.highlight
                      ? isActive
                        ? 'bg-forest text-cream'
                        : 'bg-gold/15 text-forest hover:bg-gold/30'
                      : isActive
                      ? 'bg-forest/10 text-forest font-semibold'
                      : 'text-forest/75 hover:text-forest hover:bg-forest/5'
                  }`
                }
              >
                <span className="flex items-center gap-1.5">
                  {ItemIcon && <ItemIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  {item.highlight && <Sparkles className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />}
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Actions + Language Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Language Dropdown (shown in mobile drawer on < sm) */}
          <div className="hidden items-center gap-1 rounded-full border border-forest/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-forest sm:flex">
            <Globe className="h-3.5 w-3.5 text-leaf" />
            <select
              aria-label="Select Language"
              data-no-translate="true"
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="cursor-pointer bg-transparent pr-1 text-xs font-semibold text-forest focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.native}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle (Light / Dark - shown in mobile drawer on < sm) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="hidden h-10 items-center gap-1.5 rounded-full border border-forest/15 bg-white px-3 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-cream sm:flex"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-gold" />
                <span className="hidden md:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-plum" />
                <span className="hidden md:inline">Dark</span>
              </>
            )}
          </button>

          {user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-forest/20 bg-white px-3 py-1.5 text-xs font-semibold text-forest hover:bg-forest hover:text-cream sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" />
              Admin
            </Link>
          )}

          <Link
            to="/cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-forest/15 bg-white text-forest transition-colors hover:bg-forest hover:text-cream sm:h-10 sm:w-10"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-forest-900">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            to={user ? '/account' : '/auth'}
            className="flex h-9 items-center gap-2 rounded-full border border-forest/15 bg-white px-2.5 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-cream sm:h-10 sm:px-3.5"
            aria-label="User Account"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">{user ? user.name.split(' ')[0] : 'Login'}</span>
          </Link>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/15 bg-white text-forest sm:h-10 sm:w-10 xl:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-forest/10 bg-cream xl:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium ${
                        isActive ? 'bg-forest text-cream' : 'text-forest hover:bg-forest/5'
                      }`
                    }
                  >
                    {ItemIcon && <ItemIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              {/* Mobile Controls: Language + Theme */}
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-forest/10 pt-3">
                <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-forest/15 bg-white px-3 py-2 text-xs font-semibold text-forest">
                  <span className="flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-leaf" />
                    Language
                  </span>
                  <select
                    aria-label="Select Language Mobile"
                    data-no-translate="true"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                    className="cursor-pointer bg-transparent text-xs font-semibold text-forest focus:outline-none"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.native}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="flex items-center gap-1.5 rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-cream"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-4 w-4 text-gold" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-4 w-4 text-plum" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
              </div>

              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-xl bg-plum/10 px-4 py-2.5 text-sm font-semibold text-plum hover:bg-plum/20"
                >
                  <ShieldCheck className="h-4 w-4 text-magenta" />
                  Admin Dashboard
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
