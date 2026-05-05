const navFadeCtas = Array.from(document.querySelectorAll('.nav-cta-fade'));
const NAV_CTA_FADE_DISTANCE = 180;

const updateNavCtasOnScroll = () => {
    if (!navFadeCtas.length) return;

    const progress = Math.max(0, Math.min(window.scrollY / NAV_CTA_FADE_DISTANCE, 1));
    const opacity = 1 - progress;
    const translateY = progress * -12;

    navFadeCtas.forEach((cta) => {
        cta.style.opacity = opacity.toFixed(3);
        cta.style.transform = `translateY(${translateY.toFixed(2)}px)`;
        cta.style.pointerEvents = progress > 0.94 ? 'none' : 'auto';
    });
};

updateNavCtasOnScroll();
window.addEventListener('scroll', updateNavCtasOnScroll, { passive: true });
