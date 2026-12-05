import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { AppProvider } from './context';
import App, { ErrorBoundary } from './App';
import './styles.css';
import './visual.css';
createRoot(document.getElementById('root')!).render(<StrictMode><ErrorBoundary><HashRouter><AppProvider><App /></AppProvider></HashRouter></ErrorBoundary></StrictMode>);
