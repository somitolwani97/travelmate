import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Maximize2 } from 'lucide-react';
import { CATEGORY_STYLE } from '../services/places';

const CATEGORY_SYMBOL = {
  'Tourist Attractions': '★',
  Museums: '🏛',
  'Historical Places': '🏰',
  Parks: '🌿',
  Beaches: '🏖',
  'Religious Places': '🛕',
  Viewpoints: '⛰',
  Entertainment: '🎭',
};

function createDestinationIcon() {
  const size = 36;
  return L.divIcon({
    className: 'travelmate-main-pin',
    html: `
      <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(13,148,136,0.28);"></span>
        <div style="width:${size}px;height:${size}px;border-radius:9999px;background:#11382C;border:3px solid #ffffff;box-shadow:0 4px 14px rgba(0,0,0,0.32);display:flex;align-items:center;justify-content:center;">
          <div style="width:10px;height:10px;border-radius:9999px;background:#5EEAD4;"></div>
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createCategoryIcon(category, isSelected = false) {
  const style = CATEGORY_STYLE[category] || CATEGORY_STYLE['Tourist Attractions'];
  const symbol = CATEGORY_SYMBOL[category] || '•';
  const size = isSelected ? 34 : 28;
  const ring = isSelected ? 'box-shadow:0 0 0 4px rgba(13,148,136,0.35),0 6px 14px rgba(0,0,0,0.3);' : 'box-shadow:0 3px 10px rgba(0,0,0,0.25);';

  return L.divIcon({
    className: 'travelmate-category-pin',
    html: `
      <div style="width:${size}px;height:${size}px;border-radius:9999px;background:${style.color};border:2.5px solid #ffffff;${ring}display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:${isSelected ? 14 : 12}px;line-height:1;">
        <span>${symbol}</span>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function MapView({
  lat,
  lon,
  name,
  country,
  attractions = [],
  selectedAttraction = null,
  onSelectAttraction,
  radiusKm = 50,
  heightClass = 'h-[400px] sm:h-[480px]',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const attractionMarkersRef = useRef(new Map());
  const latestBoundsRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [Number(lat), Number(lon)],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    const centerLat = Number(lat);
    const centerLon = Number(lon);
    if (!Number.isFinite(centerLat) || !Number.isFinite(centerLon)) return;

    layer.clearLayers();
    attractionMarkersRef.current.clear();

    // Optional radius ring so user sees the configured search boundary
    if (Number.isFinite(Number(radiusKm)) && Number(radiusKm) > 0) {
      L.circle([centerLat, centerLon], {
        radius: Number(radiusKm) * 1000,
        color: '#0D9488',
        weight: 1.5,
        opacity: 0.45,
        fillColor: '#0D9488',
        fillOpacity: 0.04,
        dashArray: '6 6',
      }).addTo(layer);
    }

    const mainMarker = L.marker([centerLat, centerLon], {
      icon: createDestinationIcon(),
      zIndexOffset: 500,
    }).addTo(layer);

    mainMarker.bindPopup(
      `<div style="min-width:155px">
        <div style="font-size:11px;font-weight:700;color:#0D9488;text-transform:uppercase">Destination Center</div>
        <div style="font-weight:700;color:#11382C;font-size:14px;margin-top:2px">${escapeHtml(name)}</div>
        ${
          country
            ? `<div style="color:#52635D;font-size:12px;margin-top:2px">${escapeHtml(country)}</div>`
            : ''
        }
        <div style="color:#6A7B75;font-size:11px;margin-top:4px">${centerLat.toFixed(3)}°, ${centerLon.toFixed(3)}°</div>
      </div>`
    );

    const boundsPoints = [[centerLat, centerLon]];

    attractions.forEach((item) => {
      if (!Number.isFinite(item.lat) || !Number.isFinite(item.lon)) return;
      const style = CATEGORY_STYLE[item.category] || CATEGORY_STYLE['Tourist Attractions'];
      const isSelected = selectedAttraction?.id === item.id;

      const marker = L.marker([item.lat, item.lon], {
        icon: createCategoryIcon(item.category, isSelected),
        zIndexOffset: isSelected ? 450 : 100,
      }).addTo(layer);

      marker.bindPopup(
        `<div style="min-width:190px;max-width:255px">
          <div style="font-size:11px;font-weight:700;color:${style.color};text-transform:uppercase">${escapeHtml(
            item.category
          )}</div>
          <div style="font-weight:700;color:#1A2421;font-size:14px;margin-top:2px">${escapeHtml(
            item.name
          )}</div>
          <div style="color:#0D9488;font-size:11px;font-weight:600;margin-top:3px">${item.distanceKm} km from ${escapeHtml(
            name
          )} &bull; ${item.lat.toFixed(3)}°, ${item.lon.toFixed(3)}°</div>
          ${
            item.address
              ? `<div style="color:#43544E;font-size:11px;margin-top:4px">${escapeHtml(
                  item.address
                )}</div>`
              : ''
          }
          ${
            item.description
              ? `<div style="color:#52635D;font-size:11px;line-height:1.4;margin-top:4px">${escapeHtml(
                  item.description.slice(0, 140)
                )}</div>`
              : ''
          }
          ${
            item.website
              ? `<div style="margin-top:6px"><a href="${escapeHtml(
                  item.website
                )}" target="_blank" rel="noreferrer" style="color:#0D9488;font-size:11px;font-weight:700;text-decoration:underline">Visit website &rarr;</a></div>`
              : ''
          }
        </div>`
      );

      if (onSelectAttraction) {
        marker.on('click', () => onSelectAttraction(item));
      }

      attractionMarkersRef.current.set(item.id, marker);
      boundsPoints.push([item.lat, item.lon]);
    });

    latestBoundsRef.current = boundsPoints;

    if (boundsPoints.length > 1) {
      map.fitBounds(boundsPoints, { padding: [40, 40], maxZoom: 14 });
    } else {
      const fallbackZoom = radiusKm >= 50 ? 9 : radiusKm >= 25 ? 10 : 12;
      map.setView([centerLat, centerLon], fallbackZoom);
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 120);
  }, [lat, lon, name, country, attractions, radiusKm]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedAttraction) return;

    const marker = attractionMarkersRef.current.get(selectedAttraction.id);
    const targetZoom = Math.max(map.getZoom(), 13);
    map.setView([selectedAttraction.lat, selectedAttraction.lon], targetZoom, { animate: true });
    if (marker) {
      marker.openPopup();
    }
  }, [selectedAttraction]);

  const handleFitAll = () => {
    const map = mapInstanceRef.current;
    const pts = latestBoundsRef.current;
    if (!map || !pts) return;
    if (pts.length > 1) {
      map.fitBounds(pts, { padding: [40, 40], maxZoom: 14 });
    } else {
      map.setView([Number(lat), Number(lon)], 11);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E4DDD2] bg-[#EAE4DA] shadow-sm">
      <div ref={mapContainerRef} className={`w-full ${heightClass}`} />
      <button
        type="button"
        onClick={handleFitAll}
        className="absolute top-3 right-3 z-[400] inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C8] bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#11382C] shadow-md backdrop-blur-sm transition hover:bg-[#11382C] hover:text-white"
        title="Fit map to visible markers"
      >
        <Maximize2 className="h-3.5 w-3.5" />
        Fit all
      </button>
    </div>
  );
}
