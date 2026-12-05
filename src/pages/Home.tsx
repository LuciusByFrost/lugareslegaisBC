import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Map, MapPin, Heart, Users, Wallet, Sparkles, Shuffle } from 'lucide-react';
import { useApp } from '../context';
import { photos, outings } from '../data/places';
import { randomPlace } from '../lib/catalog';
import { CategoryLinks, DemoNotice, Photo, PlaceCard, SearchForm } from '../components/ui';
import HeroLandscape from '../components/HeroLandscape';

const outingIcons = [Heart, Users, Wallet, Sparkles];

export default function Home() {
  const { places } = useApp();
  const navigate = useNavigate();

  function showCategories() {
    const section = document.getElementById('categorias');
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  function surprise() {
    const place = randomPlace(places);
    if (place) navigate(`/lugar/${place.id}`);
  }

  return <>
    <section className="hero">
      <HeroLandscape />
      <div className="hero-shade" />
      <div className="container hero-content">
        <span className="eyebrow hero-location"><MapPin size={15} />Barão de Cocais, Minas Gerais</span>
        <h1>Onde vamos <em>hoje?</em></h1>
        <p>Encontre cachoeiras, cafés e passeios para descobrir Barão de Cocais.</p>
        <SearchForm placeholder="Cafés, trilhas e mais" onSearch={query => navigate(`/explorar${query ? `?q=${encodeURIComponent(query)}` : ''}`)} />
        <Link className="hero-map-link" to="/mapa"><Map size={17} /> Explorar no mapa <ArrowUpRight size={14} /></Link>
      </div>
      <div className="container hero-bottom">
        <button className="hero-scroll" type="button" onClick={showCategories}><ArrowDown size={16} /> Ver categorias</button>
        <span className="image-credit">Paisagem ilustrativa</span>
      </div>
    </section>

    <section className="container categories-section" id="categorias" tabIndex={-1} aria-labelledby="categories-heading" data-reveal>
      <div className="small-heading"><h2 id="categories-heading">Explore por categoria</h2></div>
      <CategoryLinks />
    </section>

    <section className="container section">
      <div className="section-heading" data-reveal>
        <div><span className="eyebrow">Destaques</span><h2>Um lugar para cada vontade.</h2><p>Da pausa para o café ao mergulho na natureza.</p></div>
        <Link className="text-link" to="/explorar">Explorar todos os lugares <ArrowUpRight size={16} /></Link>
      </div>
      <DemoNotice short />
      <div className="place-grid">{places.filter(place => place.featured).map(place => <PlaceCard key={place.id} place={place} />)}</div>
    </section>

    <section className="outing-section">
      <div className="container">
        <div className="section-heading" data-reveal><div><h2>Qual é o rolê de hoje?</h2><p>Escolha um passeio que combine com o seu dia.</p></div></div>
        <div className="outing-grid">{outings.map((outing, index) => {
          const Icon = outingIcons[index];
          return <Link key={outing.id} to={`/explorar?role=${outing.id}`} className="outing-card" data-reveal>
            <Icon size={29} strokeWidth={1.4} /><h3>{outing.name}</h3><p>{outing.description}</p><span>Encontrar meu rolê <ArrowUpRight size={15} /></span>
          </Link>;
        })}</div>
      </div>
    </section>

    <section className="container section hidden-section">
      <div className="hidden-intro" data-reveal>
        <span className="eyebrow">Cantinhos escondidos</span><h2>Pequenos lugares.<br /><em>Grandes descobertas.</em></h2>
        <p>Ideias de passeios para quem quer sair do roteiro de sempre.</p>
        <Link className="button outline" to="/explorar?role=escondidos">Descobrir cantinhos escondidos</Link>
      </div>
      <div className="hidden-cards">{places.filter(place => place.tags.includes('escondidos')).slice(1, 3).map(place => <PlaceCard key={place.id} place={place} />)}</div>
    </section>

    <section className="container experience-section">
      <div className="experience-photo"><Photo src={photos.trail} alt="Caminhada na natureza, fotografia ilustrativa" /><span>Fotografia ilustrativa</span></div>
      <div className="experience-copy" data-reveal>
        <span className="eyebrow">Trilhas e passeios</span><h2>Um fim de semana<br />a céu aberto.</h2>
        <p>Encontre ideias para caminhar e aproveitar o dia ao ar livre.</p>
        <Link className="button" to="/explorar?categoria=trilhas">Explorar trilhas <ArrowUpRight size={16} /></Link>
      </div>
    </section>

    <section className="container random-section" data-reveal>
      <div className="random-symbol"><Shuffle size={42} strokeWidth={1.2} /></div>
      <div><h2>Sem planos? Melhor ainda.</h2><p>Sorteie um lugar do catálogo.</p></div>
      <button className="button terracotta" disabled={!places.length} onClick={surprise}><Shuffle size={18} /> Bora pra onde?</button>
    </section>
  </>;
}
