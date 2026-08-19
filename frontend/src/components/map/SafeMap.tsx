import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { RouteOption, SafetyZone, SafetyReport, EmergingZone } from '../../types';

interface SafeMapProps {
  userLocation: [number, number];
  routes?: RouteOption[];
  selectedRoute?: RouteOption | null;
  safeZones?: SafetyZone[];
  emergingZones?: EmergingZone[];
  reports?: SafetyReport[];
  isDeviated?: boolean;
  onMapClick?: (lat: number, lng: number) => void;
  height?: string;
  zoom?: number;
}

export const SafeMap: React.FC<SafeMapProps> = ({
  userLocation,
  routes = [],
  selectedRoute = null,
  safeZones = [],
  emergingZones = [],
  reports = [],
  isDeviated = false,
  onMapClick,
  height = '100%',
  zoom = 14
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const routeLayersRef = useRef<L.LayerGroup | null>(null);
  const zoneLayersRef = useRef<L.LayerGroup | null>(null);
  const reportLayersRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: userLocation,
        zoom: zoom,
        zoomControl: false,
        attributionControl: false
      });

      // CartoDB Dark Matter Tiles (High contrast, modern dark safety theme)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      // Custom Zoom Control top-right
      L.control.zoom({ position: 'topright' }).addTo(map);

      // Layer groups
      routeLayersRef.current = L.layerGroup().addTo(map);
      zoneLayersRef.current = L.layerGroup().addTo(map);
      reportLayersRef.current = L.layerGroup().addTo(map);

      // Map Click Handler
      map.on('click', (e: L.LeafletMouseEvent) => {
        if (onMapClick) {
          onMapClick(e.latlng.lat, e.latlng.lng);
        }
      });

      mapInstanceRef.current = map;
    }

    return () => {
      // Cleanup handled on unmount
    };
  }, []);

  // Update User Marker
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    const userColor = isDeviated ? '#EF4444' : '#10B981';
    const userPulse = isDeviated ? 'bg-red-500/30' : 'bg-emerald-500/30';

    const userHtml = `
      <div class="relative flex items-center justify-center">
        <div class="absolute w-8 h-8 rounded-full ${userPulse} animate-ping"></div>
        <div class="relative w-5 h-5 rounded-full border-2 border-white flex items-center justify-center shadow-lg" style="background-color: ${userColor}">
          <div class="w-2 h-2 rounded-full bg-white"></div>
        </div>
      </div>
    `;

    const userIcon = L.divIcon({
      className: 'user-pin-icon',
      html: userHtml,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(userLocation);
      userMarkerRef.current.setIcon(userIcon);
    } else {
      userMarkerRef.current = L.marker(userLocation, { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
    }

    // Pan smoothly if moved
    map.panTo(userLocation, { animate: true, duration: 0.8 });
  }, [userLocation, isDeviated]);

  // Render Routes
  useEffect(() => {
    if (!mapInstanceRef.current || !routeLayersRef.current) return;
    const layer = routeLayersRef.current;
    layer.clearLayers();

    routes.forEach((r) => {
      const isSelected = selectedRoute?.id === r.id;
      let color = '#10B981'; // Safest Route A
      if (r.id === 'route-b-fastest') color = '#F59E0B';
      if (r.id === 'route-c-highrisk') color = '#EF4444';

      const weight = isSelected ? 6 : 3.5;
      const opacity = isSelected ? 0.95 : 0.45;
      const dashArray = isSelected ? undefined : '5, 8';

      // Glow outline for selected route
      if (isSelected) {
        L.polyline(r.path_coordinates, {
          color: color,
          weight: 12,
          opacity: 0.25,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(layer);
      }

      const poly = L.polyline(r.path_coordinates, {
        color: color,
        weight: weight,
        opacity: opacity,
        dashArray: dashArray,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(layer);

      poly.bindTooltip(`
        <div class="p-1 text-xs font-sans">
          <div class="font-bold text-slate-800">${r.name}</div>
          <div class="text-slate-600">${r.distance_km} km • ${r.estimated_minutes} min • Safety: <strong class="text-emerald-700 font-bold">${r.safety_score}/100</strong></div>
        </div>
      `, { sticky: true });
    });

    // Mark Start & Destination
    if (selectedRoute && selectedRoute.path_coordinates.length > 0) {
      const startPt = selectedRoute.path_coordinates[0];
      const endPt = selectedRoute.path_coordinates[selectedRoute.path_coordinates.length - 1];

      // Origin Pin
      const startIcon = L.divIcon({
        className: 'start-pin',
        html: `<div class="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border border-white flex items-center gap-1">📍 Start</div>`,
        iconSize: [50, 20],
        iconAnchor: [25, 20]
      });
      L.marker(startPt, { icon: startIcon }).addTo(layer);

      // Destination Pin
      const endIcon = L.divIcon({
        className: 'dest-pin',
        html: `<div class="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border border-white flex items-center gap-1">🏁 Destination</div>`,
        iconSize: [75, 20],
        iconAnchor: [37, 20]
      });
      L.marker(endPt, { icon: endIcon }).addTo(layer);
    }
  }, [routes, selectedRoute]);

  // Render Safe Zones & Danger Areas
  useEffect(() => {
    if (!mapInstanceRef.current || !zoneLayersRef.current) return;
    const layer = zoneLayersRef.current;
    layer.clearLayers();

    safeZones.forEach((z) => {
      const isSafe = z.is_safe_haven;
      const color = isSafe ? '#10B981' : '#EF4444';
      const fillColor = isSafe ? '#10B981' : '#EF4444';

      // Circle coverage area
      L.circle([z.latitude, z.longitude], {
        radius: z.radius_meters,
        color: color,
        fillColor: fillColor,
        fillOpacity: isSafe ? 0.12 : 0.18,
        weight: 1.5,
        dashArray: isSafe ? undefined : '4, 4'
      }).addTo(layer).bindTooltip(`
        <div class="p-1.5 text-xs">
          <div class="font-bold text-slate-800">${isSafe ? '🛡️ Safe Haven' : '⚠️ Risk Zone'}: ${z.name}</div>
          <div class="text-slate-600">${z.description || ''}</div>
          <div class="text-slate-500 font-semibold mt-0.5">Hours: ${z.open_hours}</div>
        </div>
      `, { sticky: true });

      // Pin Icon
      const iconEmoji = z.zone_type === 'POLICE_STATION' ? '👮' : (z.zone_type === 'HOSPITAL' ? '🏥' : (isSafe ? '🛡️' : '⚠️'));
      const zoneIcon = L.divIcon({
        className: 'zone-marker',
        html: `<div class="w-6 h-6 rounded-full bg-slate-900 border border-slate-700 shadow-md flex items-center justify-center text-xs">${iconEmoji}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
      L.marker([z.latitude, z.longitude], { icon: zoneIcon }).addTo(layer);
    });

    // Render Emerging Risk Zones
    emergingZones.forEach((ez) => {
      L.circle([ez.latitude, ez.longitude], {
        radius: ez.radius_meters,
        color: '#F43F5E',
        fillColor: '#F43F5E',
        fillOpacity: 0.22,
        weight: 2,
        dashArray: '6, 6'
      }).addTo(layer).bindTooltip(`
        <div class="p-2 text-xs max-w-xs font-sans">
          <div class="font-bold text-rose-700 flex items-center gap-1">🚨 AI Pattern: ${ez.name}</div>
          <div class="text-slate-800 mt-1">${ez.ai_insight}</div>
          <div class="text-slate-600 mt-1 font-medium">Rec: ${ez.recommendation}</div>
        </div>
      `, { sticky: true });
    });
  }, [safeZones, emergingZones]);

  // Render Community Reports
  useEffect(() => {
    if (!mapInstanceRef.current || !reportLayersRef.current) return;
    const layer = reportLayersRef.current;
    layer.clearLayers();

    reports.forEach((rep) => {
      const getCategoryEmoji = (cat: string) => {
        if (cat.includes('Lighting')) return '💡';
        if (cat.includes('Harassment')) return '🚫';
        if (cat.includes('Suspicious')) return '👁️';
        if (cat.includes('Road') || cat.includes('Accident')) return '🚧';
        return '⚠️';
      };

      const repIcon = L.divIcon({
        className: 'report-pin',
        html: `
          <div class="w-6 h-6 rounded-full bg-amber-500/90 text-slate-950 border border-amber-300 shadow-md flex items-center justify-center text-xs font-bold transform hover:scale-125 transition-transform">
            ${getCategoryEmoji(rep.category)}
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      L.marker([rep.latitude, rep.longitude], { icon: repIcon })
        .addTo(layer)
        .bindTooltip(`
          <div class="p-1.5 text-xs max-w-xs font-sans">
            <div class="font-bold text-amber-900 flex items-center justify-between">
              <span>${rep.category}</span>
              <span class="text-[10px] px-1 bg-amber-100 rounded text-amber-800 font-semibold">${rep.severity}</span>
            </div>
            <div class="font-medium text-slate-800 mt-0.5">${rep.title}</div>
            <div class="text-slate-600 text-[11px] mt-0.5">${rep.description || ''}</div>
            <div class="text-slate-400 text-[10px] mt-1">👍 ${rep.upvotes} upvotes • ${rep.is_verified ? '✓ Verified' : 'Community Reported'}</div>
          </div>
        `, { sticky: true });
    });
  }, [reports]);

  return (
    <div className="relative isolate z-0 w-full overflow-hidden rounded-2xl border border-slate-800 shadow-2xl" style={{ height }}>
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      
      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 left-4 z-[400] glass-panel px-3 py-2 rounded-xl text-[11px] text-slate-300 flex flex-wrap items-center gap-3 shadow-lg border border-slate-700/60">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm"></span>
          <span>Safest Route (91)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span>Shortcut (61)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span>High Risk (38)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs">🛡️</span>
          <span>Safe Havens</span>
        </div>
      </div>
    </div>
  );
};
