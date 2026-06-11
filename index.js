document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. DYNAMIC THEME SYSTEM
    // ==========================================================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Check system preference or localStorage
    const savedTheme = localStorage.getItem('theme');
    const systemThemeDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
    } else {
        htmlElement.setAttribute('data-theme', systemThemeDark ? 'dark' : 'light');
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem('theme', nextTheme);
    });

    // ==========================================================================
    // 2. MOBILE NAVIGATION DRAWER
    // ==========================================================================
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link, .btn-mobile-hire');

    function toggleMenu() {
        hamburgerBtn.classList.toggle('active');
        mobileNav.classList.toggle('active');
        
        // Prevent background scrolling when open
        if (mobileNav.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    hamburgerBtn.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileNav.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    // Close mobile nav on resize if screen becomes larger
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && mobileNav.classList.contains('active')) {
            toggleMenu();
        }
    });

    // ==========================================================================
    // 3. DESKTOP INTERACTIVE CUSTOM CURSOR & AMBIENT GLOW
    // ==========================================================================
    const customCursor = document.getElementById('custom-cursor');
    const customCursorDot = document.getElementById('custom-cursor-dot');
    const ambientGlow = document.getElementById('ambient-glow');

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Dot follows cursor immediately
        if (customCursorDot) {
            customCursorDot.style.left = `${mouseX}px`;
            customCursorDot.style.top = `${mouseY}px`;
        }

        // Ambient radial light following cursor
        if (ambientGlow) {
            // Apply slight displacement style parameters to the glow circles
            const glowBefore = ambientGlow.querySelector('::before');
            ambientGlow.style.setProperty('--mouse-x', `${mouseX}px`);
            ambientGlow.style.setProperty('--mouse-y', `${mouseY}px`);
        }
    });

    // Smooth cursor outer circle follow animation
    function animateCursor() {
        const dx = mouseX - cursorX;
        const dy = mouseY - cursorY;
        
        // Linear interpolation for smooth trailing
        cursorX += dx * 0.15;
        cursorY += dy * 0.15;

        if (customCursor) {
            customCursor.style.left = `${cursorX}px`;
            customCursor.style.top = `${cursorY}px`;
        }

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        if (customCursor) customCursor.style.opacity = '0';
        if (customCursorDot) customCursorDot.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
        if (customCursor) customCursor.style.opacity = '1';
        if (customCursorDot) customCursorDot.style.opacity = '1';
    });

    // Add scale/glow effects when hovering interactive elements
    const clickables = document.querySelectorAll('a, button, input, textarea, .project-card, .skills-category-card');
    clickables.forEach(item => {
        item.addEventListener('mouseenter', () => {
            if (customCursor) {
                customCursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
                customCursor.style.borderColor = 'var(--secondary)';
            }
        });
        item.addEventListener('mouseleave', () => {
            if (customCursor) {
                customCursor.style.transform = 'translate(-50%, -50%) scale(1)';
                customCursor.style.borderColor = 'var(--primary)';
            }
        });
    });

    // ==========================================================================
    // 4. HERO DYNAMIC TYPING EFFECT
    // ==========================================================================
    const typingSpan = document.getElementById('typing-text');
    if (typingSpan) {
        const words = JSON.parse(typingSpan.getAttribute('data-words'));
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typeSpeed = 100;

        function type() {
            const currentWord = words[wordIndex];
            
            if (isDeleting) {
                typingSpan.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
                typeSpeed = 50; // Deletes faster
            } else {
                typingSpan.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
                typeSpeed = 100;
            }

            if (!isDeleting && charIndex === currentWord.length) {
                isDeleting = true;
                typeSpeed = 2000; // Pause at full word
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 500; // Pause before typing next word
            }

            setTimeout(type, typeSpeed);
        }
        
        // Start typing after a short delay
        setTimeout(type, 1000);
    }

    // ==========================================================================
    // 5. NAVIGATION SCROLL TRACKER (ACTIVE STATE)
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNavLink() {
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 120; // offset for sticky header

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', updateActiveNavLink);
    updateActiveNavLink();

    // ==========================================================================
    // 6. SCROLL REVEAL & SKILLS FILL INTERSECTION OBSERVERS
    // ==========================================================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    // General Scroll Entrance Animator
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target); // Animates once
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.scroll-reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    // Skills Progress Bar Animator
    const skillsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBars = entry.target.querySelectorAll('.progress-bar');
                progressBars.forEach(bar => {
                    const targetProgress = bar.getAttribute('data-progress');
                    bar.style.width = targetProgress;
                });
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const skillsSection = document.getElementById('skills');
    if (skillsSection) {
        skillsObserver.observe(skillsSection);
    }

    // ==========================================================================
    // 7. INTERACTIVE PROJECT MATRIX FILTER
    // ==========================================================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active state from other buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                // Animate filter transitions using css scales/opacity
                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300); // match standard transition timing
                }
            });
        });
    });

    // ==========================================================================
    // 8. CONTACT FORM VALIDATION & INTERACTIVE OVERLAY
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const successOverlay = document.getElementById('form-success-overlay');
    const closeSuccessBtn = document.getElementById('close-success-btn');

    if (contactForm) {
        const formFields = {
            name: {
                input: document.getElementById('form-name'),
                error: document.getElementById('name-error'),
                validate: (val) => val.trim().length > 0
            },
            email: {
                input: document.getElementById('form-email'),
                error: document.getElementById('email-error'),
                validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
            },
            subject: {
                input: document.getElementById('form-subject'),
                error: document.getElementById('subject-error'),
                validate: (val) => val.trim().length > 0
            },
            message: {
                input: document.getElementById('form-message'),
                error: document.getElementById('message-error'),
                validate: (val) => val.trim().length > 0
            }
        };

        // Validate individual fields and update visual classes
        function validateField(fieldKey) {
            const field = formFields[fieldKey];
            const isValid = field.validate(field.input.value);
            const parentGroup = field.input.closest('.form-group');
            
            if (isValid) {
                parentGroup.classList.remove('invalid');
            } else {
                parentGroup.classList.add('invalid');
            }
            return isValid;
        }

        // Setup real-time keyup validation triggers
        Object.keys(formFields).forEach(key => {
            const field = formFields[key];
            field.input.addEventListener('blur', () => validateField(key));
            field.input.addEventListener('input', () => {
                // Remove error style instantly as user types valid characters
                if (field.validate(field.input.value)) {
                    field.input.closest('.form-group').classList.remove('invalid');
                }
            });
        });

        // Form Submit handler
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            let isFormValid = true;
            Object.keys(formFields).forEach(key => {
                const isValid = validateField(key);
                if (!isValid) isFormValid = false;
            });

            if (isFormValid) {
                // Mocking submit workflow
                const submitBtn = document.getElementById('submit-btn');
                const originalText = submitBtn.innerHTML;
                
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span>Sending...</span>';

                // Simulate database latency
                setTimeout(() => {
                    // Activate success overlay slide-in
                    successOverlay.classList.add('active');
                    
                    // Reset fields
                    contactForm.reset();
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                }, 1200);
            }
        });

        // Success Close handler
        if (closeSuccessBtn && successOverlay) {
            closeSuccessBtn.addEventListener('click', () => {
                successOverlay.classList.remove('active');
            });
        }
    }
});
