// NAVBAR SCROLL STATE, PROGRESS BAR & ACTIVE SECTION

const header = document.getElementById('navbar-header');
const scrollProgress = document.getElementById('scroll-progress');
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');
const backToTopBtn = document.getElementById('back-to-top');
const navLinks = document.querySelectorAll('.nav-links a');
const trackedSections = Array.from(navLinks)
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

function closeMobileMenu() {
    if (!menuToggle || !navMenu) return;
    menuToggle.classList.remove('open');
    navMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
}

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        menuToggle.classList.toggle('open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileMenu();
        }
    });

    document.addEventListener('click', (e) => {
        if (header && !header.contains(e.target)) {
            closeMobileMenu();
        }
    });
}

function updateNavbarOnScroll() {
    const scrollY = window.scrollY !== undefined ? window.scrollY : (window.pageYOffset || 0);
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

    if (header) {
        header.classList.toggle('scrolled', scrollY > 20);
    }

    if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', scrollY > 320);
    }

    if (scrollProgress) {
        const docHeight = document.documentElement.scrollHeight - viewportHeight;
        const progress = docHeight > 0 ? Math.min((scrollY / docHeight) * 100, 100) : 0;
        scrollProgress.style.width = `${progress}%`;
    }

    // Highlight the section currently in view
    const offset = 140;
    let currentId = (trackedSections[0] && trackedSections[0].id) || '';
    const atPageBottom = viewportHeight + scrollY >= document.documentElement.scrollHeight - 20;

    if (atPageBottom && trackedSections.length > 0) {
        currentId = trackedSections[trackedSections.length - 1].id;
    } else {
        for (const section of trackedSections) {
            if (section.offsetTop - offset <= scrollY) {
                currentId = section.id;
            }
        }
    }

    navLinks.forEach(link => {
        const matches = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('active', matches);
    });
}

if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if ('scrollBehavior' in document.documentElement.style) {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        } else {
            window.scrollTo(0, 0);
        }
    });
}

// SCROLL REVEAL ANIMATION

const cards = document.querySelectorAll(
    '.topic-card, .service-box, .info-box'
);

function revealVisibleCards() {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.top < viewportHeight - 30) {
            card.classList.remove('reveal-pending');
            card.classList.add('reveal-visible');
        }
    });
}

window.addEventListener('scroll', () => {
    updateNavbarOnScroll();
    revealVisibleCards();
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 900) {
        closeMobileMenu();
    }
    updateNavbarOnScroll();
    revealVisibleCards();
});

cards.forEach(card => {
    card.classList.add('reveal-pending');
});

updateNavbarOnScroll();
revealVisibleCards();

// IMAGE SLIDESHOW

const slideshow = document.getElementById('slideshow');
const slides = document.querySelectorAll('.slide');
const slideDots = document.querySelectorAll('.slide-dot');
const prevBtn = document.getElementById('slide-prev');
const nextBtn = document.getElementById('slide-next');
const slideCounter = document.getElementById('slide-counter');
const slidePlayBtn = document.getElementById('slide-play-btn');

if (slideshow && slides.length > 0) {
    let currentSlide = 0;
    let isAutoPlaying = true;
    let slideTimer = null;
    let touchStartX = 0;

    function formatIndex(num) {
        return String(num).padStart(2, '0');
    }

    function showSlide(index) {
        currentSlide = (index + slides.length) % slides.length;

        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === currentSlide);
        });

        slideDots.forEach((dot, i) => {
            const active = i === currentSlide;
            dot.classList.toggle('active', active);
            dot.setAttribute('aria-selected', String(active));
        });

        if (slideCounter) {
            slideCounter.textContent = `${formatIndex(currentSlide + 1)} / ${formatIndex(slides.length)}`;
        }
    }

    function stopAutoSlide() {
        if (slideTimer) {
            clearInterval(slideTimer);
            slideTimer = null;
        }
    }

    function startAutoSlide() {
        stopAutoSlide();
        if (!isAutoPlaying) return;
        slideTimer = setInterval(() => {
            showSlide(currentSlide + 1);
        }, 4500);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            showSlide(currentSlide - 1);
            startAutoSlide();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            showSlide(currentSlide + 1);
            startAutoSlide();
        });
    }

    slideDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const target = Number(dot.dataset.slide);
            if (!Number.isNaN(target)) {
                showSlide(target);
                startAutoSlide();
            }
        });
    });

    if (slidePlayBtn) {
        slidePlayBtn.addEventListener('click', () => {
            isAutoPlaying = !isAutoPlaying;
            slidePlayBtn.textContent = isAutoPlaying ? 'Pause' : 'Play';
            slidePlayBtn.setAttribute('aria-label', isAutoPlaying ? 'Pause slideshow' : 'Play slideshow');
            if (isAutoPlaying) {
                startAutoSlide();
            } else {
                stopAutoSlide();
            }
        });
    }

    slideshow.addEventListener('mouseenter', stopAutoSlide);
    slideshow.addEventListener('mouseleave', startAutoSlide);

    slideshow.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            showSlide(currentSlide - 1);
            startAutoSlide();
        } else if (e.key === 'ArrowRight') {
            showSlide(currentSlide + 1);
            startAutoSlide();
        }
    });

    slideshow.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    slideshow.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 40) {
            showSlide(diff > 0 ? currentSlide - 1 : currentSlide + 1);
            startAutoSlide();
        }
    }, { passive: true });

    showSlide(0);
    startAutoSlide();
}