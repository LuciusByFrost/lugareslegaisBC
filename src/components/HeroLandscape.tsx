import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Landscape } from '../lib/landscape';

export default function HeroLandscape() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const landscape = useRef<Landscape | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const surface = canvas.current;
    const hero = surface?.closest('section');
    if (!surface || !hero) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = matchMedia('(pointer: fine)');
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    let timer = 0;
    let revision = 0;
    let stopped = false;
    let visible = false;

    function release() {
      revision++;
      window.clearTimeout(timer);
      landscape.current?.dispose();
      landscape.current = undefined;
    }

    function prepare() {
      release();
      setReady(false);
      setPaused(false);
      if (!visible || motion.matches || !pointer.matches || device.connection?.saveData ||
          (device.hardwareConcurrency > 0 && device.hardwareConcurrency <= 2) ||
          (device.deviceMemory !== undefined && device.deviceMemory <= 2)) return;

      const request = revision;
      timer = window.setTimeout(async () => {
        try {
          const { createLandscape } = await import('../lib/landscape');
          if (stopped || request !== revision) return;
          landscape.current = createLandscape(surface!, hero!, () => setReady(false));
          setReady(Boolean(landscape.current));
        } catch {
          setReady(false);
        }
      }, 360);
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries[0]?.isIntersecting) return;
      observer.disconnect();
      visible = true;
      prepare();
    });
    observer.observe(hero);
    motion.addEventListener('change', prepare);
    pointer.addEventListener('change', prepare);
    return () => {
      stopped = true;
      observer.disconnect();
      motion.removeEventListener('change', prepare);
      pointer.removeEventListener('change', prepare);
      release();
    };
  }, []);

  return <>
    <div className="hero-landscape" aria-hidden="true">
      <picture>
        <source media="(max-width: 700px)" srcSet={import.meta.env.BASE_URL + 'serra-amanhecer-960.jpg'} />
        <img className="hero-poster" src={import.meta.env.BASE_URL + 'serra-amanhecer.jpg'} alt="" fetchPriority="high" width="1672" height="941" />
      </picture>
      <canvas ref={canvas} className="hero-canvas" data-ready={ready || undefined} />
    </div>
    {ready && <button className="scene-toggle" type="button" aria-label={paused ? 'Retomar animação da paisagem' : 'Pausar animação da paisagem'} onClick={() => {
      landscape.current?.setPaused(!paused);
      setPaused(!paused);
    }}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>}
  </>;
}
