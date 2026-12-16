document.addEventListener('DOMContentLoaded', () => {
    const hero = document.getElementById('hero');
    if (!hero) return;

    const update = () => {
        // progress 0 → 1 over the first 400px of scrolling
        const progress = Math.min(window.scrollY / 400, 1);
        hero.style.setProperty('--shrink', progress.toFixed(3));
    };

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { update(); ticking = false; });
    }, { passive: true });

    update();
});