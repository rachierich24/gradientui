'use client';
// Decorative loops on /brand (the map's pins and radar rings, the network's packets and its bot, the dashboard's
// live dots, the close's light) run only while their part of the page is on screen, or about to be. Off screen
// the part is marked [data-off]: brand.css pauses every keyframe animation inside it, and its SVG clocks (SMIL)
// are paused here. Otherwise all of them keep a phone redrawing every frame for things nobody can see.
// Rendered last on the page, so the parts are all in the DOM when it looks for them.
import { useEffect } from 'react';

const PARTS = '.bcx, .bfx-scene, .bdb-viewport-frame, .bmoat-card-wrap, .bbo-slot, .bcl';

export function BrandMotionGate() {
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
