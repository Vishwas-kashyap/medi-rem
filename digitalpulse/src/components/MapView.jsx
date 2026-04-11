

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Circle, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

// Fix default icon issue in Leaflet with Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

const defaultIcon = new L.Icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const highlightIcon = new L.Icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [30, 48],
  iconAnchor: [15, 48],
  className: 'highlight-marker'
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function MapView({ center, radius, businesses = [], selectedBiz, onSelectBiz }) {
  if (!center) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: 'var(--bg-card)', color: 'var(--text-muted)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px', marginBottom: '10px', opacity: 0.3 }}>◈</div>
          <div>Choose a location to see the map</div>
        </div>
      </div>
    );
  }

  return (
    <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%' }}>
      <MapUpdater center={center} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url='https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
      />
      
      {radius > 0 && <Circle center={center} radius={radius} pathOptions={{ color: 'var(--accent)', fillColor: 'var(--accent)', fillOpacity: 0.08, weight: 1 }} />}
      
      {businesses.map((biz) => {
        if (!biz.lat || !biz.lng) return null;
        const isSelected = selectedBiz?.id === biz.id;
        return (
          <Marker 
            key={biz.id} 
            position={[biz.lat, biz.lng]}
            icon={isSelected ? highlightIcon : defaultIcon}
            eventHandlers={{
              click: () => onSelectBiz && onSelectBiz(biz),
            }}
          >
            <Popup>
              <strong>{biz.name}</strong><br />
              {biz.type}<br />
              {biz.website ? '✅ Has Website' : '❌ No Website'}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
