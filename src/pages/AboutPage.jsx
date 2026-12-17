import { Link } from 'react-router-dom';
import {
  CloudSun,
  Code2,
  Compass,
  Database,
  Globe,
  GraduationCap,
  Heart,
  Layers,
  Map,
  Sparkles,
} from 'lucide-react';

const TECH_STACK = [
  { name: 'React 18 + Vite', role: 'Component UI architecture & fast bundling' },
  { name: 'JavaScript (ES6+)', role: 'Modular async API services & state hooks' },
  { name: 'Tailwind CSS', role: 'Responsive utility styling & custom palette' },
  { name: 'React Router', role: 'Multi-page SPA routing & URL state' },
  { name: 'Leaflet.js', role: 'Interactive pan/zoom maps & custom markers' },
  { name: 'Lucide React', role: 'Crisp vector icons across UI & weather' },
  { name: 'Browser LocalStorage', role: 'Persistent favourites & recent cities' },
];

const EXTERNAL_APIS = [
  {
    name: 'Geoapify Places API',
    purpose: 'Primary nearby attractions discovery across 5–100 km radii and 8 travel categories.',
    url: 'https://www.geoapify.com/places-api',
    icon: Compass,
  },
  {
    name: 'Open-Meteo API',
    purpose: 'Real-time weather, sunrise/sunset, and 7-day daily forecasts using exact coordinates.',
    url: 'https://open-meteo.com/',
    icon: CloudSun,
  },
  {
    name: 'Nominatim (OpenStreetMap)',
    purpose: 'Global city & country geocoding search returning structured coordinates.',
    url: 'https://nominatim.org/',
    icon: Globe,
  },
  {
    name: 'OpenStreetMap, Leaflet & ArcGIS Places',
    purpose: 'Interactive category-pinned maps with ArcGIS & Overpass attraction fallbacks.',
    url: 'https://leafletjs.com/',
    icon: Map,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      {/* Intro Hero */}
      <div className="rounded-3xl bg-gradient-to-br from-[#11382C] via-[#174839] to-[#0D9488] p-8 text-white shadow-lg sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-[#A7F3D0]">
          <GraduationCap className="h-4 w-4" />
          Academic Web Development Project
        </div>
        <h1 className="font-display mt-4 text-3xl font-bold sm:text-5xl">
          About TravelMate
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#D8E7E1] sm:text-base">
          <strong>TravelMate – Smart Travel Explorer</strong> is a modern, lightweight web
          application built to help travelers discover destinations worldwide, inspect live 7-day
          weather forecasts, explore interactive maps with nearby landmarks, and curate a persistent
          personal wishlist.
        </p>
      </div>

      {/* Objectives & Main Features */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[#E4DDD2] bg-white p-7 shadow-xs">
          <div className="flex items-center gap-2.5 text-[#0D9488]">
            <Sparkles className="h-5 w-5" />
            <h2 className="font-display text-2xl font-bold text-[#11382C]">Project Objectives</h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#43544E]">
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0D9488]" />
              Demonstrate clean React component composition and client-side routing with React Router.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0D9488]" />
              Integrate multiple free, real-time external REST APIs without backend database overhead.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0D9488]" />
              Handle asynchronous loading, error states, and graceful fallbacks cleanly.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0D9488]" />
              Deliver an editorial, responsive Airbnb/Expedia-inspired UI across desktop and mobile.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl border border-[#E4DDD2] bg-white p-7 shadow-xs">
          <div className="flex items-center gap-2.5 text-[#0D9488]">
            <Layers className="h-5 w-5" />
            <h2 className="font-display text-2xl font-bold text-[#11382C]">Main Features</h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#43544E]">
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#11382C]" />
              Global destination search powered by Nominatim with category and country filtering.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#11382C]" />
              Rich Destination Details pages with interactive Leaflet maps and nearby attractions across 5–100 km.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#11382C]" />
              Dedicated Weather Explorer with live conditions, dual 7-day charts, and side-by-side City Comparison.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#11382C]" />
              Persistent My Favourites wishlist stored locally in browser LocalStorage.
            </li>
          </ul>
        </section>
      </div>

      {/* Technologies Used */}
      <section className="mt-8 rounded-3xl border border-[#E4DDD2] bg-white p-7 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5 text-[#0D9488]">
          <Code2 className="h-5 w-5" />
          <h2 className="font-display text-2xl font-bold text-[#11382C]">Technologies Used</h2>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_STACK.map((tech) => (
            <div
              key={tech.name}
              className="rounded-2xl border border-[#ECE6DC] bg-[#FAF8F5] p-4"
            >
              <p className="text-sm font-bold text-[#11382C]">{tech.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#52635D]">{tech.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* External APIs */}
      <section className="mt-8 rounded-3xl border border-[#E4DDD2] bg-white p-7 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5 text-[#0D9488]">
          <Database className="h-5 w-5" />
          <h2 className="font-display text-2xl font-bold text-[#11382C]">
            External APIs Integrated
          </h2>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {EXTERNAL_APIS.map((api) => {
            const Icon = api.icon;
            return (
              <a
                key={api.name}
                href={api.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start gap-4 rounded-2xl border border-[#ECE6DC] bg-[#FAF8F5] p-5 transition hover:border-[#0D9488] hover:bg-white"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#11382C] text-white transition group-hover:bg-[#0D9488]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#11382C] group-hover:text-[#0D9488]">
                    {api.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#52635D]">{api.purpose}</p>
                </div>
              </a>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-[#6A7B75]">
          Destination summaries and photographs are additionally enriched via Wikipedia&apos;s
          public REST API with curated travel photography fallbacks.
        </p>
      </section>

      {/* Academic Info & CTA */}
      <section className="mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#E4DDD2] bg-[#F2EDE4]/80 p-7 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-xl font-bold text-[#11382C]">
            2-Day College Project Showcase
          </h3>
          <p className="mt-1 max-w-xl text-sm text-[#4F5F59]">
            Designed as a zero-backend, API-driven React application showcasing real-time travel
            discovery, spatial mapping, and responsive UI engineering.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-full bg-[#11382C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D9488]"
          >
            <Compass className="h-4 w-4" />
            Explore Places
          </Link>
          <Link
            to="/favourites"
            className="inline-flex items-center gap-2 rounded-full border border-[#D4CBBF] bg-white px-5 py-2.5 text-sm font-semibold text-[#11382C] transition hover:border-[#0D9488]"
          >
            <Heart className="h-4 w-4 text-[#0D9488]" />
            My Favourites
          </Link>
        </div>
      </section>
    </div>
  );
}
