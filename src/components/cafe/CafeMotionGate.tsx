'use client';
// Decorative loops on /cafe (the goods floating and their route dots, the app's live dot, the ask card's pulsing dot
// and turning wallpaper) run only while their part of the page is on screen, or about to be. Off screen the part is
// marked [data-off]: cafe.css pauses every keyframe animation inside it, and its SVG clocks (SMIL) are paused here.
// Otherwise they keep a phone redrawing every frame for things nobody can see. (The bento's cards mark themselves:
// they come and go as they open into their dialog.)
// Rendered last on the page, so the parts are all in the DOM when it looks for them.
import { useEffect } from 'react';

const PARTS = '.cafe-hero, .cafe-goods, .cct-card';

export function CafeMotionGate() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        const off = !e.isIntersecting;
        if (el.hasAttribute('data-off') === off) continue;
        el.toggleAttribute('data-off', off);
        // (no layout is read here: this runs while the page scrolls, and a read would force one)
        el.querySelectorAll('svg').forEach((s) => (off ? s.pauseAnimations() : s.unpauseAnimations()));
      }
    }, { rootMargin: '160px 0px' });
    document.querySelectorAll(PARTS).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
