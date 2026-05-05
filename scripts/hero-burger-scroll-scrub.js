// scripts/hero-burger-scroll-scrub.js
// Proxy flutuante que move o hambúrguer da hero até o alvo circular no manifesto.
// Usa position:fixed + z-index alto para evitar problemas de overflow/stacking.

(function () {
    'use strict';

    var proxy = null;
    var parked = null;
    var scrubST = null;
    var state = null;
    var wrapperRef = null;

    function cleanup() {
        if (scrubST) { scrubST.kill(); scrubST = null; }
        if (proxy && proxy.parentNode) proxy.parentNode.removeChild(proxy);
        if (parked && parked.parentNode) parked.parentNode.removeChild(parked);
        proxy = null;
        parked = null;
        state = null;
        if (wrapperRef) {
            wrapperRef.style.opacity = '1';
            wrapperRef = null;
        }
    }

    function build() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(max-width: 1023px)').matches) { cleanup(); return; }

        var hero = document.querySelector('.hero-section');
        var wrapper = document.querySelector('.hero-burger-final[data-hero-image-wrapper]');
        var manifesto = document.querySelector('#manifesto');
        var target = document.querySelector('[data-hero-image-target]');

        if (!hero || !wrapper || !manifesto || !target) return;

        var img = wrapper.querySelector('img');
        if (!img) return;

        cleanup();
        wrapperRef = wrapper;

        var scrollY = window.scrollY || 0;
        var heroH = hero.offsetHeight || 800;
        var heroTop = hero.offsetTop || 0;

        var parallaxNow = -52 * Math.min(1, Math.max(0, (scrollY - heroTop) / heroH));

        var imgR = img.getBoundingClientRect();
        var tR = target.getBoundingClientRect();

        state = {
            startX: imgR.left + imgR.width / 2 + (window.scrollX || 0),
            startY: imgR.top + imgR.height / 2 + scrollY - parallaxNow,
            startW: imgR.width,
            startH: imgR.height,
            endX: tR.left + tR.width / 2 + (window.scrollX || 0),
            endY: tR.top + tR.height / 2 + scrollY,
            endW: tR.width,
            endH: tR.height,
            heroH: heroH,
            heroTop: heroTop,
        };

        state.endScale = Math.min(state.endW / state.startW, state.endH / state.startH) * 0.78;
        state.endScale = Math.max(state.endScale, 0.2);

        proxy = document.createElement('div');
        proxy.setAttribute('aria-hidden', 'true');
        proxy.style.cssText =
            'position:fixed;top:0;left:0;pointer-events:none;z-index:35;' +
            'will-change:transform,opacity;opacity:0;transform-origin:center center;' +
            'backface-visibility:hidden;-webkit-backface-visibility:hidden;' +
            'width:' + state.startW + 'px;height:' + state.startH + 'px;';

        var pImg = img.cloneNode(true);
        pImg.removeAttribute('fetchpriority');
        pImg.style.cssText =
            'width:100%;height:100%;object-fit:contain;object-position:center bottom;display:block;' +
            'position:static;margin:0;transform:translate3d(0,0,0);' +
            'backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform;' +
            'image-rendering:-webkit-optimize-contrast;';
        var cf = getComputedStyle(img).filter;
        if (cf && cf !== 'none') pImg.style.filter = cf;

        proxy.appendChild(pImg);
        document.body.appendChild(proxy);

        var scrubDist = manifesto.offsetTop + manifesto.offsetHeight * 0.42 - heroTop;
        scrubDist = Math.max(scrubDist, 500);

        scrubST = ScrollTrigger.create({
            trigger: hero,
            start: 'top top',
            end: '+=' + scrubDist,
            scrub: 1.5,
            onUpdate: function (self) { renderProxy(self.progress); },
            onLeaveBack: function () {
                if (proxy) proxy.style.opacity = '0';
                if (parked) parked.style.opacity = '0';
                if (wrapperRef) wrapperRef.style.opacity = '1';
            },
            onLeave: function () {
                parkAtFinalPosition();
                if (proxy) proxy.style.opacity = '0';
                if (parked) parked.style.opacity = '1';
                if (wrapperRef) wrapperRef.style.opacity = '0';
            },
            onEnterBack: function () {
                if (proxy) proxy.style.opacity = '1';
                if (parked) parked.style.opacity = '0';
                if (wrapperRef) wrapperRef.style.opacity = '0';
            },
        });
    }

    function parkAtFinalPosition() {
        if (!state || !proxy) return;

        if (parked && parked.parentNode) parked.parentNode.removeChild(parked);

        var s = state;
        var sc = s.endScale;
        var finalLeft = s.endX - s.startW * sc / 2;
        var finalTop = s.endY - s.startH * sc / 2;

        parked = proxy.cloneNode(true);
        parked.style.position = 'absolute';
        parked.style.left = Math.round(finalLeft) + 'px';
        parked.style.top = Math.round(finalTop) + 'px';
        parked.style.width = s.startW + 'px';
        parked.style.height = s.startH + 'px';
        parked.style.transform = 'scale(' + sc.toFixed(4) + ')';
        parked.style.opacity = '1';
        parked.style.zIndex = '12';
        parked.style.pointerEvents = 'none';
        parked.style.willChange = 'auto';

        document.body.appendChild(parked);
    }

    function renderProxy(p) {
        if (!proxy || !state || !wrapperRef) return;

        var s = state;
        var scroll = window.scrollY || 0;

        if (p < 0.03) {
            proxy.style.opacity = '0';
            wrapperRef.style.opacity = '1';
            return;
        }

        var ep = p * p * (3 - 2 * p);

        var plxP = Math.min(1, Math.max(0, (scroll - s.heroTop) / s.heroH));
        var plxY = -52 * plxP;

        var wVX = s.startX - (window.scrollX || 0);
        var wVY = s.startY + plxY - scroll;
        var tVX = s.endX - (window.scrollX || 0);
        var tVY = s.endY - scroll;

        var cx = wVX + (tVX - wVX) * ep;
        var cy = wVY + (tVY - wVY) * ep;
        var sc = 1 + (s.endScale - 1) * ep;

        var fadeIn = Math.min(1, (p - 0.03) / 0.12);
        var opacity = fadeIn;

        proxy.style.opacity = opacity.toFixed(3);
        wrapperRef.style.opacity = Math.max(0, 1 - fadeIn).toFixed(3);

        var tx = cx - s.startW * sc / 2;
        var ty = cy - s.startH * sc / 2;
        proxy.style.transform =
            'translate3d(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px,0) scale(' + sc.toFixed(4) + ')';
    }

    function init() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
        gsap.registerPlugin(ScrollTrigger);

        if (window._heroIntroComplete) {
            gsap.delayedCall(0.1, build);
        } else {
            window.addEventListener('heroIntroComplete', function () {
                gsap.delayedCall(0.2, build);
            }, { once: true });
            gsap.delayedCall(8, function () { if (!scrubST) build(); });
        }
    }

    var rT;
    window.addEventListener('resize', function () {
        clearTimeout(rT);
        rT = setTimeout(function () { if (window._heroIntroComplete) build(); }, 250);
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.killHeroBurgerScrollScrub = cleanup;
})();
