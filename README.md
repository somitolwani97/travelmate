# TravelMate — Smart Travel Explorer

**TravelMate** is a modern, responsive travel discovery web application built with **React**, **Vite**, **Tailwind CSS**, and **Leaflet**. It lets travelers search any city or country worldwide, check live 7-day weather forecasts, explore nearby tourist attractions within a 5–100 km radius on an interactive map, compare two destinations side-by-side, and save favourite places in browser `LocalStorage`—with zero backend or SQL database required.

---

## Features

- **Home & Curated Highlights (`/`)**: Hero destination search bar with live autocomplete suggestions, quick-search chips, and curated destination cards (Goa, Manali, Mumbai, Paris, Tokyo, Santorini, and more).
- **Explore Destinations (`/explore`)**: Global city & country search powered by OpenStreetMap **Nominatim**, dynamic country dropdown and travel-category filters, loading skeletons, and **Recently Explored Locations** persisted in `LocalStorage`.
- **Destination Details & Attractions Explorer (`/destination/:slug`)**:
  - Destination photo and summary (enriched via **Wikipedia REST API** with curated fallbacks).
  - Live current weather, feels-like temperature, humidity, wind speed, rain probability, **sunrise & sunset**, and a **7-day forecast**.
  - **Nearby Attractions (5–100 km)**: Selectable radius (`5`, `10`, `25`, `50` [default], `100` km), distance/name sorting, `Split / List / Map` view toggle, and 8 categories (*Tourist Attractions*, *Museums*, *Historical Places*, *Parks*, *Beaches*, *Religious Places*, *Viewpoints*, *Entertainment*) with live count badges.
  - **Interactive Leaflet Map**: Color-coded category pins, clickable popups (name, category, distance, coordinates, address, description, website), search-radius circle, zoom controls, and automatic bounds fitting (`Fit all`).
- **Weather Explorer (`/weather`)**: Dedicated weather dashboard with city search, recently searched cities, live metrics, sunrise/sunset, a **7-day high/low temperature trend SVG chart**, a **7-day rain probability bar chart**, and daily breakdown rows.
- **Destination Comparison (`/compare`)**: Side-by-side comparison dashboard for any two cities worldwide—comparing current weather, daylight hours, coordinates/elevation/timezone, great-circle distance between cities, 8-category attraction comparison bars, top 5 closest attractions per city, 7-day dual forecast chart, and automatic **Comparison Insights**.
- **My Favourites (`/favourites`)**: Persistent personal wishlist stored in `LocalStorage` with quick navigation to destination details, single-item removal, clear-all confirmation, and an empty-state view.
- **About (`/about`)**: Project overview, objectives, tech stack, and external API documentation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 (`react`, `react-dom`) + Vite 6 |
| Language | JavaScript (ES Modules) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Routing | React Router v7 (`react-router-dom`) |
| Icons | Lucide React (`lucide-react`) |
| Maps | Leaflet (`leaflet`) + OpenStreetMap tiles |
| Persistence | Browser `LocalStorage` |

---

## External APIs Used

| API | Purpose | Key Required? |
| --- | --- | --- |
| [Open-Meteo](https://open-meteo.com/) | Current weather, sunrise/sunset, hourly rain chance & 7-day forecasts | No |
| [Nominatim (OSM)](https://nominatim.org/) | Worldwide city & country geocoding search (with Open-Meteo geocoding fallback) | No |
| [Geoapify Places API](https://apidocs.geoapify.com/docs/places/) | Primary nearby attractions provider across 8 categories & 5–100 km radius | Optional free key (`VITE_GEOAPIFY_API_KEY`) |
| [ArcGIS World Places](https://developers.arcgis.com/rest/geocode/api-reference/geocoding-find-address-candidates.htm) & [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API) | Keyless fallbacks for nearby attractions when Geoapify is unconfigured or rate-limited | No |
| [Wikipedia REST API](https://en.wikipedia.org/api/rest_v1/) | Dynamic destination photos and short travel summaries | No |

> **How Nearby Attractions Fallback Works (`src/services/places.js`)**:  
> If `VITE_GEOAPIFY_API_KEY` is set in `.env`, TravelMate uses **Geoapify Places API** as primary (with staggered requests to respect the 5 req/sec free-tier limit). If no key is configured or Geoapify is unavailable, it automatically falls back to **ArcGIS Places** and then **OpenStreetMap Overpass API**, caching results in memory by `(lat, lon, radiusKm, category)`.

---

## Project Structure & Code Guide

```text
trip planner/
├── .env.example                 # Template for optional Geoapify API key
├── .gitignore                   # Ignores node_modules, dist, .env*, logs & OS files
├── index.html                   # App entry HTML + Fraunces & Plus Jakarta Sans fonts
├── package.json                 # Dependencies and Vite scripts
├── vite.config.js               # Vite + React + Tailwind v4 plugin configuration
└── src/
    ├── main.jsx                 # React root mount
    ├── App.jsx                  # Router setup for all 7 pages + shared Navbar/Footer
    ├── index.css                # Tailwind import, custom theme variables & Leaflet styles
    ├── data/
    │   └── popularDestinations.js  # Curated popular cities (Goa, Manali, Mumbai, Paris, Tokyo, etc.) & fallback photos
    ├── hooks/
    │   └── useFavourites.js     # React hook syncing favourites across components via LocalStorage & custom events
    ├── utils/
    │   └── storage.js           # LocalStorage helpers (favourites, recent weather cities, recent locations) & URL builders
    ├── services/
    │   ├── nominatim.js         # City/country search via Nominatim (+ Open-Meteo geocoding fallback & cache)
    │   ├── openMeteo.js         # Current weather + 7-day forecast fetcher & WMO weather code mapper
    │   ├── places.js            # Geoapify Places primary + ArcGIS & Overpass fallbacks + distance calculation
    │   ├── overpass.js          # Re-exports places helpers for backward compatibility
    │   └── media.js             # Wikipedia REST API photo & summary fetcher with category fallbacks
    ├── components/
    │   ├── Navbar.jsx           # Responsive top bar with live favourites count badge
    │   ├── Footer.jsx           # Navigation links and API attributions
    │   ├── SearchBar.jsx        # Debounced autocomplete search bar used across Home, Explore, Weather & Compare
    │   ├── DestinationCard.jsx  # Destination card with lazy Wikipedia thumbnail & favourite heart toggle
    │   ├── MapView.jsx          # Leaflet map with radius circle, category-colored markers, popups & Fit All button
    │   ├── WeatherIcon.jsx      # Maps WMO weather codes to Lucide icons
    │   ├── LoadingState.jsx     # Reusable spinner and card grid loading skeletons
    │   └── ErrorBanner.jsx      # Friendly retryable API error message component
    └── pages/
        ├── HomePage.jsx               # Landing page with hero search, popular cards & feature highlights
        ├── ExplorePage.jsx            # Global search, category/country filters & recently explored locations
        ├── DestinationDetailsPage.jsx # Destination overview, weather, 7-day forecast, 5–100 km attractions & map
        ├── WeatherExplorerPage.jsx    # Detailed weather dashboard with temperature & rain charts
        ├── ComparePage.jsx            # Side-by-side comparison dashboard for two cities
        ├── FavouritesPage.jsx         # Saved wishlist backed by LocalStorage
        └── AboutPage.jsx              # Academic project overview, stack & API credits
```

---

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/somitolwani97/travelmate.git
cd travelmate
npm install
```

### 2. Optional Environment Configuration

TravelMate works immediately out of the box without any API keys (using the ArcGIS/Overpass fallback for nearby attractions). To enable **Geoapify Places API** as the primary attractions provider:

1. Create a free account at [Geoapify](https://myprojects.geoapify.com/) and generate an API key.
2. Copy `.env.example` to `.env` and add your key:

```env
VITE_GEOAPIFY_API_KEY=your_geoapify_api_key_here
```

### 3. Run Locally or Build

```bash
# Start development server
npm run dev

# Build production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

---

## License & Attribution

- Map data &copy; [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Weather data by [Open-Meteo](https://open-meteo.com/)
- Places data via [Geoapify](https://www.geoapify.com/) / ArcGIS / Overpass API
