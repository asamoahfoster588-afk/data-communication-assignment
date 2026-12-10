// NAVBAR SCROLL STATE, PROGRESS BAR & ACTIVE SECTION

const header = document.getElementById('navbar-header');
const scrollProgress = document.getElementById('scroll-progress');
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');
const backToTopBtn = document.getElementById('back-to-top');
const navLinks = document.querySelectorAll('.nav-links a');
const trackedSections = Array.from(navLinks)
    .map(link => {
        const href = link.getAttribute('href');
        return href && href.charAt(0) === '#' ? document.querySelector(href) : null;
    })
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

    // Highlight the section currently in view when on the main page
    if (trackedSections.length > 0) {
        const offset = 140;
        let currentId = (trackedSections[0] && trackedSections[0].id) || '';
        const atPageBottom = viewportHeight + scrollY >= document.documentElement.scrollHeight - 20;

        if (atPageBottom) {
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

// CONTACT FORM MESSAGE HANDLER

const contactForm = document.getElementById('contact-form');
const contactSubmit = document.getElementById('contact-submit');
const openMailtoBtn = document.getElementById('open-mailto-btn');
const formStatus = document.getElementById('form-status');

function setFormStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = 'form-status';
    if (type) {
        formStatus.classList.add(type);
    }
}

function buildMailtoUrl() {
    const nameEl = document.getElementById('contact-name');
    const emailEl = document.getElementById('contact-email');
    const phoneEl = document.getElementById('contact-phone');
    const subjectEl = document.getElementById('contact-subject');
    const messageEl = document.getElementById('contact-message');

    const name = nameEl ? nameEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const phone = phoneEl ? phoneEl.value.trim() : '';
    const subject = (subjectEl && subjectEl.value.trim()) || 'Message from Website';
    const message = messageEl ? messageEl.value.trim() : '';

    const bodyLines = [];
    if (name) bodyLines.push(`Name: ${name}`);
    if (email) bodyLines.push(`Email: ${email}`);
    if (phone) bodyLines.push(`Phone: ${phone}`);
    if (bodyLines.length > 0) bodyLines.push('');
    bodyLines.push(message || 'Hello Asamoah,');

    return `mailto:asamoahfoster588@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

if (openMailtoBtn) {
    openMailtoBtn.addEventListener('click', () => {
        window.location.href = buildMailtoUrl();
    });
}

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        if (typeof window.fetch !== 'function') {
            return;
        }

        e.preventDefault();
        setFormStatus('Sending your message...', '');

        if (contactSubmit) {
            contactSubmit.disabled = true;
            contactSubmit.textContent = 'Sending...';
        }

        try {
            const formData = new FormData(contactForm);
            const response = await fetch('https://formsubmit.co/ajax/asamoahfoster588@gmail.com', {
                method: 'POST',
                headers: {
                    Accept: 'application/json'
                },
                body: formData
            });

            const result = await response.json().catch(() => ({}));
            if (response.ok && result.success !== 'false') {
                setFormStatus('Message sent successfully! Thank you for reaching out.', 'success');
                contactForm.reset();
            } else {
                setFormStatus('Could not send automatically. Click "Open in Email App" to send directly.', 'error');
            }
        } catch (err) {
            setFormStatus('Network error. Click "Open in Email App" to send directly to asamoahfoster588@gmail.com.', 'error');
        } finally {
            if (contactSubmit) {
                contactSubmit.disabled = false;
                contactSubmit.textContent = 'Send Message';
            }
        }
    });
}

// CONTENT & IMAGE PROTECTION (DISABLE TEXT COPY & IMAGE SAVE/DRAG)

function isEditableTarget(target) {
    if (!target || !target.tagName) return false;
    const tag = target.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
}

document.querySelectorAll('img').forEach(img => {
    img.setAttribute('draggable', 'false');
});

document.addEventListener('contextmenu', (e) => {
    if (!isEditableTarget(e.target)) {
        e.preventDefault();
    }
});

document.addEventListener('selectstart', (e) => {
    if (!isEditableTarget(e.target)) {
        e.preventDefault();
    }
});

document.addEventListener('copy', (e) => {
    if (!isEditableTarget(e.target)) {
        e.preventDefault();
    }
});

document.addEventListener('cut', (e) => {
    if (!isEditableTarget(e.target)) {
        e.preventDefault();
    }
});

document.addEventListener('dragstart', (e) => {
    e.preventDefault();
});

document.addEventListener('keydown', (e) => {
    const key = e.key ? e.key.toLowerCase() : '';
    const hasModifier = e.ctrlKey || e.metaKey;

    if (hasModifier && !isEditableTarget(e.target)) {
        if (key === 'c' || key === 'x' || key === 'a' || key === 's' || key === 'u') {
            e.preventDefault();
        }
    } else if (hasModifier && key === 's') {
        e.preventDefault();
    }
});