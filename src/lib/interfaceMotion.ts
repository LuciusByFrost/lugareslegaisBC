import { useEffect, type RefObject } from 'react';

export function useInterfaceMotion(main: RefObject<HTMLElement | null>, pathname: string) {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
    const root = main.current;
    const selector = '[data-reveal], .page-heading, .detail-heading, .place-card';
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (motion.matches) entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    function observe(element: Element) {
      if (element.matches(selector) && !element.classList.contains('revealed')) observer.observe(element);
      element.querySelectorAll(selector).forEach(child => {
        if (!child.classList.contains('revealed')) observer.observe(child);
      });
    }
    const content = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => { if (node instanceof Element) observe(node); });
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element) || root?.contains(node)) return;
          observer.unobserve(node);
          node.querySelectorAll(selector).forEach(child => observer.unobserve(child));
        });
      }
    });
    if (root) {
      observe(root);
      content.observe(root, { childList: true, subtree: true });
    }

    let card: HTMLElement | undefined;
    let button: HTMLElement | undefined;
    let latest: PointerEvent | undefined;
    let frame = 0;

    function update(next: HTMLElement | undefined, previous: HTMLElement | undefined, x: number, y: number) {
      if (previous && next !== previous) previous.removeAttribute('data-pointer-active');
      if (!next) return;
      const bounds = next.getBoundingClientRect();
      next.style.setProperty('--pointer-x', String(Math.max(-1, Math.min(1, (x - bounds.left) / bounds.width * 2 - 1))));
      next.style.setProperty('--pointer-y', String(Math.max(-1, Math.min(1, (y - bounds.top) / bounds.height * 2 - 1))));
      next.setAttribute('data-pointer-active', '');
    }

    function reset() {
      card?.removeAttribute('data-pointer-active');
      button?.removeAttribute('data-pointer-active');
      card = button = undefined;
      latest = undefined;
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function move(event: PointerEvent) {
      if (!motion.matches || !mouse.matches || event.pointerType !== 'mouse') return;
      latest = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const target = latest?.target;
        if (!(target instanceof Element) || !latest) return;
        const nextCard = target.closest<HTMLElement>('.place-card') ?? undefined;
        const nextButton = target.closest<HTMLElement>('.button:not(:disabled)') ?? undefined;
        const { clientX, clientY } = latest;
        update(nextCard, card, clientX, clientY);
        update(nextButton, button, clientX, clientY);
        card = nextCard;
        button = nextButton;
      });
    }

    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('scroll', reset, { passive: true });
    motion.addEventListener('change', reset);
    mouse.addEventListener('change', reset);
    return () => {
      observer.disconnect();
      content.disconnect();
      reset();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('scroll', reset);
      motion.removeEventListener('change', reset);
      mouse.removeEventListener('change', reset);
    };
  }, [main, pathname]);
}
