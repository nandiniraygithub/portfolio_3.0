"use client";

import { gsap, useGSAP, registerGsap, MOTION_OK } from "@/lib/gsap";

registerGsap();

/**
 * Scroll motion for the intro section only (the hero is untouched):
 *  - paragraphs fade up in a stagger (the greeting has its own mask reveal);
 *  - the lime block slides in and rotates into place, the cutout follows slightly later;
 *  - while scrolling, the cutout drifts at ~0.8x scroll speed and the block at ~1.1x;
 *  - everything blurs, fades and lifts as it nears the top of the screen.
 * Only transform, opacity and filter are animated. Nothing is hidden by CSS, so
 * visitors who prefer reduced motion simply see the static section.
 */
export default function IntroMotion() {
  useGSAP(() => {
    const intro = document.getElementById("intro");
    if (!intro) return;
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const q = gsap.utils.selector(intro);
      const grid = q(".intro__grid")[0];
      const photo = q(".intro__photo")[0];
      const cutout = q(".intro__photo .slot")[0];
      const blob = q(".intro__blobwrap")[0];
      const heading = q(".intro__greeting")[0];
      const paras = q(".intro__text p");
      if (!grid || !photo || !cutout || !blob) return;

      // Entrance. Scrubbed, so it also plays backwards when scrolling up.
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: grid, start: "top 92%", end: "top 40%", scrub: 0.6 },
        })
        .fromTo(blob, { xPercent: -70, rotation: -8, opacity: 0 }, { xPercent: 0, rotation: 0, opacity: 1, duration: 1.1 }, 0)
        .fromTo(cutout, { xPercent: -30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.1 }, 0.15)
        .fromTo(paras, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.12 }, 0.2);

      // Depth: cutout ~0.8x scroll speed, lime block ~1.1x (relative drift of +/-0.1 to 0.2 of the travel).
      const travel = () => window.innerHeight + intro.offsetHeight;
      const drift = { trigger: intro, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true };
      gsap.fromTo(cutout, { y: () => -0.1 * travel() }, { y: () => 0.1 * travel(), ease: "none", scrollTrigger: drift });
      gsap.fromTo(blob, { y: () => 0.05 * travel() }, { y: () => -0.05 * travel(), ease: "none", scrollTrigger: drift });

      // Exit: blur, fade and lift as each piece reaches the top of the screen, heading first.
      gsap.fromTo(
        [heading, ...paras, photo].filter(Boolean),
        { filter: "blur(0px) opacity(1)", yPercent: 0 },
        {
          filter: "blur(8px) opacity(0)",
          yPercent: -40,
          ease: "none",
          duration: 1,
          stagger: 0.12,
          scrollTrigger: { trigger: grid, start: "top 12%", end: "bottom 22%", scrub: 0.4 },
        },
      );
    });

    return () => mm.revert();
  });

  return null;
}
