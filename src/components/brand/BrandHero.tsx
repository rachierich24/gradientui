'use client';
// Brand Portal hero: Central editorial design.
// "Gradient for Brands" with "Gradient" medium, "for" small, and "BRANDS" large typography
// on a clean white background.
import { useEffect, useRef } from 'react';
import { reduced } from './shared';
import FoldText from './FoldText';
import DotGrid from '@/components/ui/DotGrid';

export function BrandHero() {
  const film = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // --p: how far the film has risen (0 = its top at the bottom of the screen, 1 = it fills the screen), and the intro
  useEffect(() => {
    const el = film.current, v = video.current;
    if (!el || !v) return;
    const still = reduced();
    let raf = 0, near = false;
    const set = () => {
      raf = 0;
      const top = el.getBoundingClientRect().top, h = window.innerHeight;
      el.style.setProperty('--p', String(Math.max(0, Math.min(1, 1 - top / h))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(set); };
    // scrolling moves the film only while it's on screen; once it's scrolled past, there's nothing to measure here
    // (every handler that measures on each scroll costs a phone a layout per frame)
    const follow = (on: boolean) => {
      if (on === near || still) return;
      near = on;
      if (on) { window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); }
      else { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); }
      onScroll();
    };
    set();

    // The intro: once BRANDS has folded in, the film rises over the title by itself, with scrolling held. When it
    // lands, the page is scrolled to where the film now sits (the band is sticky, so nothing moves) and scrolling
    // is handed back. Trying to scroll first just starts the rise sooner. Skipped for reduced motion, or when the
    // page doesn't open at the top.
    type Lenis = { stop: () => void; start: () => void; scrollTo: (t: number, o?: object) => void };
    const lenis = () => (window as unknown as { lenis?: Lenis }).lenis;
    let wait = 0, held = false, rising: Animation[] = [];
    const keys = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
    const block = (e: Event) => {
      if (e instanceof KeyboardEvent && !keys.has(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      rise();
    };
    const hold = (on: boolean) => {
      held = on;
      for (const t of ['wheel', 'touchmove', 'keydown']) {
        if (on) window.addEventListener(t, block, { capture: true, passive: false }); else window.removeEventListener(t, block, { capture: true });
      }
      if (on) lenis()?.stop(); else lenis()?.start();
    };
    // The rise runs on the compositor (Web Animations, ease-in-out quart over 1.4s), not frame by frame in script,
    // so it stays smooth while the page behind it is still busy loading, as it often is on a phone. The video
    // settles from its zoom as it rises, as scrolling would have done.
    function rise() {
      if (rising.length || !held) return;
      clearTimeout(wait);
      const from = el!.getBoundingClientRect().top, p0 = Math.max(0, Math.min(1, 1 - from / window.innerHeight));
      const timing: KeyframeAnimationOptions = { duration: 1400, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' };
      rising = [
        el!.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: `translate3d(0, ${-from}px, 0)` }], timing),
        v!.animate([{ transform: `scale(${(1.14 - 0.14 * p0).toFixed(4)})` }, { transform: 'scale(1)' }], timing),
      ];
      // the page doesn't scroll while it rises, so the navbar is told each frame where the film is, and turns to
      // its over-the-film look as the film slides under it rather than all at once when it lands
      const tell = () => {
        window.dispatchEvent(new Event('brd-film-move'));
        if (rising[0]?.playState === 'running') requestAnimationFrame(tell);
      };
      requestAnimationFrame(tell);
      // once it lands, the page is scrolled to where the film now sits and the animations let go, in the one task,
      // so nothing moves
      rising[0].onfinish = () => {
        const top = from + window.scrollY;
        hold(false);
        const l = lenis();
        if (l) l.scrollTo(top, { immediate: true, force: true }); else window.scrollTo(0, top);
        set();
        rising.forEach((a) => a.cancel());
      };
    }
    if (!still && window.scrollY < 4 && !location.hash) {
      hold(true);
      wait = window.setTimeout(rise, 1500);
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !still) v.play().catch(() => { }); else v.pause();
      follow(e.isIntersecting);
    }, { threshold: 0 });
    io.observe(el);
    return () => { clearTimeout(wait); rising.forEach((a) => a.cancel()); if (held) hold(false); follow(false); cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <section className="brd-hero" id="brd-top" aria-labelledby="brd-hero-title">
      <div className="brd-band">
        {/* ─── REACT BITS DOTGRID BACKGROUND (WebGL2 Physics with Purplish Tone) ─── */}
        <div className="brd-hero-dotgrid-wrap" aria-hidden="true">
          <DotGrid
            dotSize={1.3}
            gap={11}
            baseColor="#B8A7D9"
            activeColor="#6B33D3"
            radius={160}
            force={12}
            spring={0.018}
            damping={0.82}
            rippleSpeed={420}
            rippleWidth={500}
            rippleF={11}
            rippleDecay={2.2}
            ambientRipples={true}
            opacity={0.85}
            intro={true}
            mouseInteraction={true}
            clickShock={true}
          />
        </div>
        <div className="brd-wrap brd-band-center">
          {/* Centered "Gradient for Brands" Lockup in Brand Purple */}
          <h1 id="brd-hero-title" className="brd-hero-title-lockup">
            <div className="brd-title-top">
              <span className="brd-txt-grad">Gradient</span>
              <span className="brd-txt-for">for</span>
            </div>

            {/* The giant BRANDS with FoldText */}
            <div className="brd-brands-stage">
              <FoldText
                text="BRANDS"
                foldStyle="paper"
                splitBy="char"
                hinge="top"
                trigger="mount"
                foldAngle={92}
                duration={0.7}
                stagger={0.05}
                staggerFrom="start"
                ease="power3.out"
                hoverRefold={true}
                refoldRadius={160}
                refoldAngle={45}
                perspective={800}
                creaseShading={0.5}
                fontSize="var(--brd-brands-fs, clamp(84px, 22.5vw, 340px))"
                fontWeight={900}
                className="brd-txt-brands"
              />
            </div>
          </h1>
        </div>
      </div>

      {/* Video Film Container with Top Overlap over the word "BRANDS" */}
      <div className="brd-film" ref={film}>
        <video ref={video} muted loop playsInline preload="metadata" poster="/brand/hero-billboard-poster.jpg" aria-hidden="true" tabIndex={-1}>
          <source src="/brand/hero-billboard-portrait.mp4" type="video/mp4" media="(orientation: portrait)" />
          <source src="/brand/hero-billboard.mp4" type="video/mp4" />
        </video>
        <div className="brd-film-shade" aria-hidden="true" />
      </div>
    </section>
  );
}
