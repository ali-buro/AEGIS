import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { IntelligenceItem } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

// Use CDN URLs for Leaflet markers to avoid import errors in ESM environment
const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: iconUrl,
    iconRetinaUrl: iconRetinaUrl,
    shadowUrl: shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface StrategicMapProps {
  items: IntelligenceItem[];
  onSelectItem: (item: IntelligenceItem) => void;
}

const StrategicMap: React.FC<StrategicMapProps> = ({ items, onSelectItem }) => {
  const mapRef = useRef<L.Map | null>(null);
  const { t } = useLanguage();

  // Custom marker styles based on impact/intensity
  const getColor = (impact: number) => {
    if (impact > 80) return '#e11d48'; // rose-600
    if (impact > 50) return '#d97706'; // amber-600
    return '#3b82f6'; // blue-500
  };

  return (
    <div className="h-full w-full relative z-0">
      <MapContainer 
        center={[20, 0]} 
        zoom={2} 
        style={{ height: '100%', width: '100%', background: '#020617' }}
        ref={mapRef}
        attributionControl={false}
      >
        {/* Dark Matter / CartoDB Dark is great for OSINT dashboards */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        {items.map((item) => (
          <CircleMarker
            key={item.id}
            center={[item.coordinates.lat, item.coordinates.lng]}
            pathOptions={{ 
              color: getColor(item.impactScore),
              fillColor: getColor(item.impactScore),
              fillOpacity: 0.6,
              weight: 1
            }}
            radius={item.impactScore / 8} // Size based on impact
            eventHandlers={{
              click: () => onSelectItem(item),
            }}
          >
            <Popup className="leaflet-popup-dark">
              <div className="p-1 min-w-[200px]">
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{item.timestamp.split('T')[0]}</p>
                <div className="flex gap-2 mt-2">
                   <button 
                     onClick={() => onSelectItem(item)}
                     className="text-xs bg-slate-900 text-white px-2 py-1 rounded hover:bg-slate-700 w-full"
                   >
                     {t.analyze}
                   </button>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      
      {/* Map Overlay Stats */}
      <div className="absolute bottom-6 left-6 z-[1000] bg-slate-900/90 backdrop-blur border border-slate-700 p-3 rounded-lg text-xs">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></div>
          <span className="text-rose-400 font-mono">{t.liveFeedActive}</span>
        </div>
        <div className="text-slate-400">{t.monitoringTheaters.replace('{count}', items.length.toString())} ({items.length})</div>
      </div>
    </div>
  );
};

export default StrategicMap;