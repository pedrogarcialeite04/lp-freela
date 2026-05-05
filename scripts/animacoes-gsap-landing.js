function syncHeroBurgerWithLogoCenter() {
    /* Hook reservado: evita ReferenceError (chamado no load/resize). */
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionOk = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion;

if (motionOk) {
    gsap.registerPlugin(ScrollTrigger);

    const heroEase = 'power4.out';
    const isMobileHero = window.matchMedia('(max-width: 640px)').matches;
    
    const isDesktopHero = window.matchMedia('(min-width: 1024px)').matches;
    /* Desktop: mesmos valores originais. Mobile: mesma proporÃ§Ã£o (~0,55Ã—) sem micro-tween no wrapper (evita somar com o transform da img). */
    const burgerEnter = isMobileHero
        ? { pao: 70, alface: 57, tomate: 44, carne: 34, finalScale: 1.015, finalYStart: -9, finalYEnd: -14 }
        : isDesktopHero
            ? { pao: 126, alface: 102, tomate: 80, carne: 62, finalScale: 1.03, finalYStart: -10, finalYEnd: -22 }
            : { pao: 116, alface: 82, tomate: 76, carne: 56, finalScale: 1.02, finalYStart: -14, finalYEnd: -24 };

    const heroIntroTl = gsap.timeline({ defaults: { ease: heroEase }, delay: 0.08 });
    heroIntroTl
        .from('.js-hero-editorial-frame', { autoAlpha: 0, scale: 1.02, duration: 1.35, ease: 'power2.out' }, 0)
        .from('.hero-deco-line--v1', { scaleY: 0, autoAlpha: 0, duration: 1.05, ease: 'power3.out', transformOrigin: '50% 0%' }, 0.22)
        .from('.hero-deco-line--h2', { scaleX: 0, autoAlpha: 0, duration: 1.18, ease: 'power3.out', transformOrigin: '0% 50%' }, 0.32)
        .from('.hero-deco-line--v2', { scaleY: 0, autoAlpha: 0, duration: 0.95, ease: 'power3.out', transformOrigin: '50% 100%' }, 0.42)
        .from('.hero-deco-line--h3', { scaleX: 0, autoAlpha: 0, duration: 1.12, ease: 'power3.out', transformOrigin: '100% 50%' }, 0.52)
        .from('.js-hero-kicker', { y: 26, autoAlpha: 0, duration: 0.85 }, 0.12)
        .from('.js-hero-line', { yPercent: 110, duration: 1.02, stagger: 0.11 }, '-=0.48')
        .from('.js-hero-quote', { y: 22, autoAlpha: 0, duration: 0.78 }, '-=0.52')
        .from('.js-hero-sub', { y: 18, autoAlpha: 0, duration: 0.72 }, '-=0.48')
        .from('.js-hero-cta > *', { y: 16, autoAlpha: 0, duration: 0.62, stagger: 0.07 }, '-=0.42')
        .from('.js-hero-meta > *', { y: 14, autoAlpha: 0, duration: 0.58, stagger: 0.06 }, '-=0.38')
        .from('.hero-frame-main', { y: 72, scale: 0.9, autoAlpha: 0, duration: 1.12, ease: 'power3.out' }, '-=0.88')
        .from('.js-burger-layer--pao', { x: isMobileHero ? -54 : -86, autoAlpha: 0, rotation: -3, duration: 0.62, ease: 'power3.out' }, '-=0.86')
        .from('.js-burger-layer--alface', { x: isMobileHero ? 44 : 74, autoAlpha: 0, rotation: 2.5, duration: 0.58, ease: 'power3.out' }, '-=0.44')
        .from('.js-burger-layer--tomate', { x: isMobileHero ? -38 : -62, autoAlpha: 0, rotation: -2, duration: 0.56, ease: 'power3.out' }, '-=0.42')
        .from('.js-burger-layer--carne', { x: isMobileHero ? 30 : 52, autoAlpha: 0, rotation: 1.5, duration: 0.54, ease: 'power3.out' }, '-=0.4');

    if (!isMobileHero) {
        heroIntroTl
            .to('.js-burger-layer--alface', { y: '+=8', duration: 0.26, ease: 'power2.out' }, '-=0.16')
            .to('.js-burger-layer--tomate', { y: '+=6', duration: 0.26, ease: 'power2.out' }, '<')
            .to('.js-burger-layer--carne', { y: '+=4', duration: 0.26, ease: 'power2.out' }, '<');
    } else {
        heroIntroTl.add(() => {
            gsap.set('.hero-burger-layer', { clearProps: 'transform' });
        });
    }

    heroIntroTl
        .to('.hero-burger-layer', { autoAlpha: 0, y: '+=3', duration: 0.62, stagger: 0.045, ease: 'power2.inOut' }, '-=0.2')
        .fromTo('.hero-burger-final', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.66, ease: 'power2.out' }, '<+=0.04')
        .fromTo(
            '.hero-burger-final img',
            { scale: burgerEnter.finalScale, y: burgerEnter.finalYStart, rotate: 0.01, force3D: true },
            {
                scale: isMobileHero ? 0.965 : 0.985,
                y: burgerEnter.finalYEnd,
                rotate: 0,
                duration: 1.22,
                ease: 'expo.out',
                force3D: true,
                modifiers: {
                    y: (y) => Math.round(parseFloat(y) || 0) + 'px',
                },
            },
            '-=0.52'
        );

    heroIntroTl.eventCallback('onComplete', function () {
        var burgerImg = document.querySelector('.hero-burger-final img');
        if (burgerImg) {
            var yPx = parseFloat(gsap.getProperty(burgerImg, 'y', 'px')) || 0;
            var sc = parseFloat(gsap.getProperty(burgerImg, 'scaleX')) || 1;
            gsap.set(burgerImg, {
                y: Math.round(yPx),
                scale: Math.round(sc * 1000) / 1000,
                force3D: true,
            });
        }
        window._heroIntroComplete = true;
        window.dispatchEvent(new CustomEvent('heroIntroComplete'));
    });

    gsap.from('.hero-watermark', {
        autoAlpha: 0,
        scale: 0.94,
        duration: 1.5,
        ease: 'power2.out',
        delay: 0.15,
    });

    gsap.to('.hero-bg', {
        scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.5,
        },
        y: 90,
        ease: 'none',
    });

    if (isDesktopHero) {
        gsap.to('.hero-visual-panel', {
            scrollTrigger: {
                trigger: '.hero-section',
                start: 'top top',
                end: 'bottom top',
                scrub: 1.5,
            },
            y: -52,
            ease: 'none',
        });
    }

    gsap.to('.hero-watermark', {
        scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.5,
        },
        y: 140,
        opacity: 0.12,
        ease: 'none',
    });

    gsap
        .timeline({
            scrollTrigger: {
                trigger: '#manifesto',
                start: 'top 82%',
                once: true,
            },
            defaults: { ease: 'power3.out' },
        })
        .from('.js-manifesto-eyebrow', { y: 18, autoAlpha: 0, letterSpacing: '0.42em', duration: 0.72 })
        .from(
            '.js-manifesto-head',
            { y: 40, autoAlpha: 0, duration: 1.05 },
            '-=0.38'
        )
        .from('.js-manifesto-sub', { y: 26, autoAlpha: 0, duration: 0.82 }, '-=0.58');

    document.querySelectorAll('.js-draw-line').forEach((path) => {
        const len = path.getTotalLength();
        path.style.strokeDasharray = String(len);
        path.style.strokeDashoffset = String(len);
        gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.45,
            ease: 'power2.inOut',
            scrollTrigger: {
                trigger: path.closest('.section-curve'),
                start: 'top 88%',
                once: true,
            },
        });
    });

    gsap.utils.toArray('.js-rise').forEach((el) => {
        gsap.from(el, {
            scrollTrigger: {
                trigger: el,
                start: 'top 89%',
                toggleActions: 'play none none none',
            },
            y: 46,
            autoAlpha: 0,
            duration: 0.95,
            ease: 'power3.out',
        });
    });

    gsap.from('.js-pain-card', {
        scrollTrigger: { trigger: '#problema', start: 'top 68%' },
        y: 34,
        autoAlpha: 0,
        duration: 0.92,
        stagger: 0,
        ease: 'power3.out',
        onComplete: () => gsap.set('.js-pain-card', { clearProps: 'transform,opacity,visibility' }),
    });

    gsap.from('.js-plan-card', {
        scrollTrigger: { trigger: '#planos', start: 'top 72%' },
        y: 84,
        autoAlpha: 0,
        duration: 1.08,
        stagger: 0.14,
        ease: 'power3.out',
    });

    window.addEventListener('load', () => {
        ScrollTrigger.refresh();
        syncHeroBurgerWithLogoCenter();
    });
    window.addEventListener('resize', () => {
        ScrollTrigger.refresh();
        syncHeroBurgerWithLogoCenter();
    });
} else {
    const burgerFinal = document.querySelector('.hero-burger-final');
    const burgerLayers = document.querySelectorAll('.hero-burger-layer');
    if (burgerFinal) burgerFinal.style.opacity = '1';
    burgerLayers.forEach((layer) => {
        layer.style.opacity = '0';
    });
}

