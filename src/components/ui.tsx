import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Coffee, Utensils, Beer, IceCreamBowl, Sandwich, Waves, Mountain, Landmark, Trees, Ticket, Search, Compass } from 'lucide-react';
import { categories, categoryFor, priceLabel, type Place } from '../data/places';
import { useApp } from '../context';
export function CategoryIcon({ id, size = 24 }: { id: string; size?: number }) {
  const icons = { restaurantes: Utensils, cafeterias: Coffee, bares: Beer, sorveterias: IceCreamBowl, lanchonetes: Sandwich, cachoeiras: Waves, trilhas: Mountain, historicos: Landmark, parques: Trees, entretenimento: Ticket };
  const Icon = icons[id as keyof typeof icons] ?? Compass;
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}
export function Photo({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return failed ? <div className={`photo-fallback ${className}`} role="img" aria-label={alt}><Mountain size={40} /><span>Imagem indisponível</span></div>
    : <img className={className} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />;
}
export function FavoriteButton({ place }: { place: Place }) {
  const { favorites, toggleFavorite } = useApp(); const active = favorites.includes(place.id);
  return <button className={`favorite-button ${active ? 'saved' : ''}`} onClick={() => toggleFavorite(place.id)} aria-label={`${active ? 'Remover' : 'Salvar'} ${place.name} ${active ? 'dos' : 'nos'} favoritos`} aria-pressed={active}><Heart size={20} fill={active ? 'currentColor' : 'none'} /></button>;
}
export function PlaceCard({ place }: { place: Place }) {
  return <article className="place-card">
    <div className="card-photo"><Link to={`/lugar/${place.id}`} tabIndex={-1} aria-hidden="true"><Photo src={place.images[0]} alt={`Foto ilustrativa: ${place.name}`} /></Link><span className="demo-tag">Exemplo fictício</span><FavoriteButton place={place} /></div>
    <div className="card-body"><div className="card-category"><CategoryIcon id={place.category} size={15} />{categoryFor(place.category).name}</div><h3><Link to={`/lugar/${place.id}`}>{place.name}</Link></h3><p>{place.summary}</p><div className="card-location"><MapPin size={15} />{place.area}</div><div className="card-bottom"><span>{priceLabel(place.price)}</span><Link to={`/lugar/${place.id}`}>Ver detalhes</Link></div></div>
  </article>;
}
export function SearchForm({ initial = '', onSearch, placeholder = 'Um café, uma cachoeira, um novo lugar…' }: { initial?: string; onSearch: (q: string) => void; placeholder?: string }) {
  const [value, setValue] = useState(initial);
  return <form className="search-form" role="search" onSubmit={e => { e.preventDefault(); onSearch(value.trim()); }}><Search size={22} aria-hidden="true" /><label className="sr-only" htmlFor="place-search">Pesquisar lugares</label><input id="place-search" type="search" value={value} onChange={e => setValue(e.target.value)} placeholder={placeholder} maxLength={120} /><button type="submit" className="button">Explorar</button></form>;
}
export function CategoryLinks() {
  return <div className="category-grid">{categories.map(c => <Link key={c.id} to={`/explorar?categoria=${c.id}`}><span><CategoryIcon id={c.id} /></span><span>{c.name}</span></Link>)}</div>;
}
export function DemoNotice({ short = false }: { short?: boolean }) {
  return <p className="demo-notice"><span className="demo-dot" aria-hidden="true" />{short ? 'Catálogo demonstrativo · lugares fictícios e fotos ilustrativas.' : 'Você está explorando uma demonstração. Os lugares são fictícios, as fotos são ilustrativas e as posições no mapa não indicam destinos reais.'}</p>;
}
export function EmptyState({ title = 'Nenhum lugar por aqui ainda', children }: { title?: string; children: React.ReactNode }) {
  return <div className="empty-state"><Compass size={40} strokeWidth={1.3} /><h2>{title}</h2><div>{children}</div></div>;
}
