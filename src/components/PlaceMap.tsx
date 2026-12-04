import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { renderToStaticMarkup } from 'react-dom/server';
import { categoryFor, type Place } from '../data/places';
import { CategoryIcon } from './ui';
export default function PlaceMap({ places, selectedId, onSelect, userPosition }: { places: Place[]; selectedId?: string; onSelect?: (id: string) => void; userPosition?: [number, number] }) {
  const container = useRef<HTMLDivElement>(null), map = useRef<L.Map | null>(null);
  const [tileError, setTileError] = useState(false);
  const onSelectRef = useRef(onSelect); onSelectRef.current = onSelect;
  useEffect(() => {
    if (!container.current) return;
    const instance = L.map(container.current, { scrollWheelZoom: false }).setView([-19.94, -43.488], 14); map.current = instance;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' })
      .on('tileerror', () => setTileError(true)).addTo(instance);
    const observer = new ResizeObserver(() => instance.invalidateSize()); observer.observe(container.current);
    return () => { observer.disconnect(); instance.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    const instance = map.current; if (!instance) return;
    const layer = L.layerGroup().addTo(instance);
    places.forEach(place => {
      const cat = categoryFor(place.category);
      const marker = L.marker(place.coordinates, { title: `${place.name} — ${cat.name} — ${place.isDemo ? 'fictício' : ''}`, icon: L.divIcon({ className: 'category-marker', iconSize: [38, 44], iconAnchor: [19, 44], html: `<span style="background:${cat.color};${selectedId === place.id ? 'outline:3px solid #f5f1e7;box-shadow:0 0 0 5px #254c39;' : ''}">${renderToStaticMarkup(<CategoryIcon id={place.category} size={19} />)}</span>` }) });
      const popup = document.createElement('div'); const title = document.createElement('strong'); title.textContent = place.name;
      const note = document.createElement('p'); note.textContent = place.isDemo ? 'Exemplo fictício · posição demonstrativa' : cat.name;
      const link = document.createElement('a'); link.href = `#/lugar/${encodeURIComponent(place.id)}`; link.textContent = 'Ver detalhes';
      popup.append(title, note, link); marker.bindPopup(popup).on('click', () => onSelectRef.current?.(place.id)).addTo(layer);
      if (place.id === selectedId) marker.openPopup();
    });
    if (userPosition) L.circleMarker(userPosition, { radius: 8, color: '#fff', fillColor: '#235ca5', fillOpacity: 1 }).bindTooltip('Sua localização aproximada').addTo(layer);
    const points = places.map(p => p.coordinates); if (userPosition) points.push(userPosition);
    if (points.length) instance.fitBounds(L.latLngBounds(points), { padding: [45, 45], maxZoom: 15 });
    return () => { layer.remove(); };
  }, [places, selectedId, userPosition]);
  return <div className="map-wrapper"><div ref={container} className="leaflet-map" role="region" aria-label="Mapa de lugares. A lista de lugares também está disponível fora do mapa." />{tileError && <p role="status" className="map-warning">Não foi possível carregar parte do mapa. Confira sua conexão; use a lista para acessar os lugares.</p>}</div>;
}
