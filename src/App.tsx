import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Moon, Sun, Menu, X, MapPin, Shuffle, Mountain } from 'lucide-react';
import { useApp } from './context';
import { randomPlace } from './lib/catalog';
import { useInterfaceMotion } from './lib/interfaceMotion';
import { EmptyState } from './components/ui';
import Home from './pages/Home';

const Explore = lazy(() => import('./pages/Explore'));
const Detail = lazy(() => import('./pages/Detail'));
const Suggest = lazy(() => import('./pages/Suggest'));
const Events = lazy(() => import('./pages/Events'));

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  render() {
    return this.state.error ? <main className="container page-shell"><EmptyState title="Algo não saiu como esperado.">
      <p>Recarregue a página para tentar novamente.</p>
      <button className="button" onClick={() => window.location.reload()}>Recarregar</button>
    </EmptyState></main> : this.props.children;
  }
}

function Header() {
  const { favorites, theme, toggleTheme, places } = useApp();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (open) navigation.current?.querySelector('a')?.focus();
  }, [open]);

  return <header className="site-header" onKeyDown={event => {
    if (event.key !== 'Escape' || !open) return;
    setOpen(false);
    menuButton.current?.focus();
  }}>
    <div className="container header-inner">
      <Link className="brand" to="/" aria-label="Bora BC — início">
        <img src={`${import.meta.env.BASE_URL}logo-mark.svg`} width="35" height="42" alt="" />
        <span>Bora BC<span className="brand-dot">.</span></span>
      </Link>
      <nav ref={navigation} id="main-nav" aria-label="Navegação principal" className={`main-nav ${open ? 'is-open' : ''}`}>
        <NavLink to="/" end>Início</NavLink>
        <NavLink to="/explorar">Explorar</NavLink>
        <NavLink to="/mapa">No mapa</NavLink>
        <NavLink to="/eventos">Eventos</NavLink>
        <NavLink to="/sugerir">Sugira um lugar</NavLink>
      </nav>
      <div className="header-actions">
        <NavLink className="icon-button" to="/favoritos" aria-label={`Favoritos (${favorites.length})`}>
          <Heart size={21} />{favorites.length > 0 && <span className="favorite-count">{favorites.length}</span>}
        </NavLink>
        <button className="icon-button theme-toggle" onClick={toggleTheme} aria-label={`Ativar tema ${theme === 'light' ? 'escuro' : 'claro'}`}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <button className="button header-random" disabled={!places.length} onClick={() => {
          const place = randomPlace(places);
          if (place) navigate(`/lugar/${place.id}`);
        }}><Shuffle size={16} />Bora pra onde?</button>
        <button ref={menuButton} className="icon-button mobile-menu" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </div>
  </header>;
}

function Footer() {
  return <footer className="site-footer">
    <div className="container footer-grid">
      <div><Link className="brand" to="/"><Mountain size={30} strokeWidth={1.3} /><span>Bora BC.</span></Link><p>Sua cidade, novas descobertas.</p><p className="footer-location"><MapPin size={15} />Barão de Cocais · Minas Gerais</p></div>
      <div><h2>Encontre seu lugar</h2><Link to="/explorar">Explorar lugares</Link><Link to="/mapa">Explorar no mapa</Link><Link to="/favoritos">Meus favoritos</Link></div>
      <div><h2>Faça parte</h2><Link to="/sugerir">Sugira um lugar</Link><Link to="/eventos">Agenda da cidade</Link><a href="https://github.com/LuciusByFrost/lugareslegaisBC" target="_blank" rel="noopener noreferrer">Sobre o projeto</a></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} Bora BC · Projeto independente.</span><span>Catálogo fictício de demonstração · Fotos de lugares ilustrativas: Unsplash</span></div>
  </footer>;
}

function Loading({ children }: { children: ReactNode }) {
  return <div className="loading-state app-loading" role="status">
    <span className="loading-emblem" aria-hidden="true"><Mountain size={26} /></span>
    <span>{children}</span>
  </div>;
}

export default function App() {
  const { loading, error, retry, storageError } = useApp();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  useInterfaceMotion(main, pathname);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (previousPath.current !== pathname) main.current?.focus({ preventScroll: true });
    previousPath.current = pathname;
    const titles: Record<string, string> = { '/explorar': 'Explorar', '/mapa': 'No mapa', '/eventos': 'Eventos', '/favoritos': 'Favoritos', '/sugerir': 'Sugira um lugar' };
    document.title = `${pathname === '/' ? 'Sua cidade, novas descobertas' : titles[pathname] ?? 'Conheça um lugar'} | Bora BC`;
  }, [pathname]);

  return <>
    <a href="#main-content" className="skip-link" onClick={event => {
      event.preventDefault();
      main.current?.focus({ preventScroll: true });
      main.current?.scrollIntoView({ behavior: 'instant' });
    }}>Pular para o conteúdo</a>
    <Header />
    {storageError && <p className="storage-warning" role="status">O navegador não permitiu salvar suas preferências. As alterações ficam disponíveis apenas nesta sessão.</p>}
    <main id="main-content" tabIndex={-1} ref={main}>
      {loading ? <Loading>Preparando novas descobertas…</Loading> : error ? <div className="container page-shell">
        <EmptyState title="Não foi possível carregar os lugares."><button className="button" onClick={retry}>Tentar novamente</button></EmptyState>
      </div> : <Suspense fallback={<Loading>Carregando novas descobertas…</Loading>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explorar" element={<Explore key="explorar" />} />
          <Route path="/mapa" element={<Explore key="mapa" mapOnly />} />
          <Route path="/favoritos" element={<Explore key="favoritos" favoritesOnly />} />
          <Route path="/lugar/:id" element={<Detail key={pathname} />} />
          <Route path="/eventos" element={<Events />} />
          <Route path="/sugerir" element={<Suggest />} />
          <Route path="*" element={<div className="container page-shell"><EmptyState title="Esse caminho ainda não existe."><p>Que tal começar uma nova descoberta?</p><Link className="button" to="/">Voltar ao início</Link></EmptyState></div>} />
        </Routes>
      </Suspense>}
    </main>
    <Footer />
  </>;
}
