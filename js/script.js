(function () {
    // ── Theme Toggle ──
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);

    const syncToggleState = () => {
        const isDark = html.getAttribute('data-theme') === 'dark';
        themeToggle.setAttribute('aria-pressed', String(!isDark));
        themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    };
    syncToggleState();

    themeToggle.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('portfolio-theme', next);
        syncToggleState();
    });

    // ── Scroll progress bar ──
    const scrollProgress = document.getElementById('scrollProgress');
    if (scrollProgress) {
        let ticking = false;
        const updateProgress = () => {
            const doc = document.documentElement;
            const max = doc.scrollHeight - doc.clientHeight;
            const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
            scrollProgress.style.width = pct + '%';
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(updateProgress);
            }
        }, { passive: true });
        updateProgress();
    }

    // ── Loader ──
    window.addEventListener('load', () => {
        document.getElementById('pageLoader').classList.add('hidden');
        setTimeout(() => {
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
        }, 60);
    });

    // ── Scroll reveal ──
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal:not(.visible)').forEach(el => observer.observe(el));

    // ── Lightbox ──
    const lightbox = document.getElementById('certLightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbClose = document.getElementById('lightboxClose');
    const lbInner = document.getElementById('lightboxInner');

    let lastFocused = null;

    function openLightbox(src, title) {
        lastFocused = document.activeElement;
        lbImg.src = src;
        lbImg.alt = title;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => { lbImg.src = ''; }, 350);
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    document.querySelectorAll('.mini-book[data-img]').forEach(item => {
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', 'View certificate: ' + (item.dataset.title || 'certificate'));
        item.addEventListener('click', function () {
            openLightbox(this.dataset.img, this.dataset.title || 'Certificate');
        });
        item.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(this.dataset.img, this.dataset.title || 'Certificate');
            }
        });
    });

    lbClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', function (e) {
        if (!lbInner.contains(e.target)) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
    });

    // ── Extra FX ──
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    // Cursor glow (desktop only)
    const glow = document.getElementById('cursorGlow');
    if (glow && finePointer && !prefersReduced) {
        let gx = 0, gy = 0, cx = 0, cy = 0, rafId = null;
        const animateGlow = () => {
            cx += (gx - cx) * 0.18; cy += (gy - cy) * 0.18;
            glow.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
            if (Math.abs(gx - cx) > 0.3 || Math.abs(gy - cy) > 0.3) { rafId = requestAnimationFrame(animateGlow); } else { rafId = null; }
        };
        window.addEventListener('mousemove', (e) => {
            gx = e.clientX; gy = e.clientY;
            document.body.classList.add('cursor-active');
            if (!rafId) rafId = requestAnimationFrame(animateGlow);
        }, { passive: true });
        document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
    }

    // 3D tilt + glare pada kartu
    if (finePointer && !prefersReduced) {
        document.querySelectorAll('.feature-card, .work-card').forEach((card) => {
            const glare = document.createElement('div');
            glare.className = 'tilt-glare';
            card.appendChild(glare);
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width;
                const py = (e.clientY - r.top) / r.height;
                card.classList.add('tilt-ready');
                card.style.setProperty('--mx', (px * 100) + '%');
                card.style.setProperty('--my', (py * 100) + '%');
                const rx = (0.5 - py) * 8, ry = (px - 0.5) * 8;
                card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
                glare.style.opacity = '1';
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
                glare.style.opacity = '0';
            });
        });
    }

    // Confetti easter egg: klik logo
    const logo = document.querySelector('header .logo');
    if (logo && !prefersReduced) {
        logo.style.cursor = 'pointer';
        logo.title = 'Click me ;)';
        const colors = ['#0077b6', '#00b4d8', '#48cae4', '#10b981', '#f59e0b', '#7c3aed', '#ec4899'];
        logo.addEventListener('click', () => {
            const r = logo.getBoundingClientRect();
            const ox = r.left + r.width / 2, oy = r.top + r.height / 2;
            for (let i = 0; i < 26; i++) {
                const p = document.createElement('div');
                p.className = 'confetti-piece';
                p.style.background = colors[i % colors.length];
                p.style.left = ox + 'px'; p.style.top = oy + 'px';
                document.body.appendChild(p);
                const ang = Math.random() * Math.PI * 2;
                const dist = 60 + Math.random() * 120;
                const dx = Math.cos(ang) * dist;
                const dy = Math.sin(ang) * dist - 60;
                p.animate([
                    { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
                    { transform: 'translate(' + dx + 'px,' + (dy + 140) + 'px) rotate(' + (Math.random() * 720 - 360) + 'deg) scale(.6)', opacity: 0 }
                ], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.3,1)' }).onfinish = () => p.remove();
            }
        });
    }
})();
