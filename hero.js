/* ==========================================================================
   RideLoop — Scroll-Linked Hero Subtle Scale & Parallax
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const hero = document.getElementById('hero');
    if (!hero) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const update = () => {
        const progress = Math.min(Math.max(window.scrollY / 420, 0), 1);
        hero.style.setProperty('--shrink', progress.toFixed(3));
    };

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            update();
            ticking = false;
        });
    }, { passive: true });

    update();
});
