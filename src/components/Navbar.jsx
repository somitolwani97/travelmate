import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Compass,
  Heart,
  Menu,
  X,
  CloudSun,
  MapPin,
  Info,
  Home,
  GitCompareArrows,
} from 'lucide-react';
import { useFavourites } from '../hooks/useFavourites';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { favourites } = useFavourites();

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: MapPin },
    { to: '/weather', label: 'Weather', icon: CloudSun },
    { to: '/compare', label: 'Compare', icon: GitCompareArrows },
    { to: '/favourites', label: 'Favourites', icon: Heart, badge: favourites.length },
    { to: '/about', label: 'About', icon: Info },
  ];

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#11382C] text-white shadow-sm'
        : 'text-[#31423C] hover:bg-[#EDE7DD] hover:text-[#11382C]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DDD2] bg-[#FAF8F5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-[#11382C] focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#11382C] to-[#0D9488] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-lg font-bold tracking-tight text-[#11382C]">
              TravelMate
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[#0D9488] uppercase">
              Smart Explorer
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/'}>
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0D9488] px-1.5 text-[11px] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DDD2] bg-white text-[#11382C] transition hover:bg-[#F2EDE4] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-[#E4DDD2] bg-[#FAF8F5] px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#11382C] text-white'
                        : 'text-[#31423C] hover:bg-[#EDE7DD]'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0D9488] px-1.5 text-xs font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
