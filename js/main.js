/* ==========================================================================
   ENSO PORTFOLIO INTERACTIVITY
   Core logic for portal gates, canvas circuit animations, modal lightboxes,
   form validations, theme management, and print triggers.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Core State
    let currentDomain = null; // 'design' or 'tech'
    
    // DOM Elements
    const themeToggleBtn = document.getElementById('theme-toggle');
    const quickPortalToggle = document.getElementById('quick-portal-toggle');
    const floatingControls = document.getElementById('floating-controls');
    
    const heroPortal = document.getElementById('hero-portal');
    const gateDesign = document.getElementById('gate-design');
    const gateTech = document.getElementById('gate-tech');
    
    const mainNav = document.getElementById('main-nav');
    const navLogoLink = document.getElementById('nav-logo-link');
    const navLinks = document.querySelectorAll('.nav-link-item');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    
    const domainSections = document.querySelectorAll('.domain-section');
    const designFilters = document.querySelectorAll('#design-filters .filter-btn');
    const designCards = document.querySelectorAll('#design-grid .project-card');
    
    const mediaModal = document.getElementById('media-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalMediaContainer = document.getElementById('modal-media-container');
    const modalMediaTitle = document.getElementById('modal-media-title');
    const modalMediaDesc = document.getElementById('modal-media-desc');
    const viewMediaBtns = document.querySelectorAll('.view-media-btn');
    
    const contactForm = document.getElementById('portfolio-contact-form');
    const successOverlay = document.getElementById('success-overlay');
    const resetFormBtn = document.getElementById('reset-form-btn');
    
    const downloadPdfBtn = document.getElementById('download-pdf-btn');

    /* --------------------------------------------------------------------------
       1. THEME MANAGEMENT (DARK / LIGHT WASHI MODE)
       -------------------------------------------------------------------------- */
    const initTheme = () => {
        const savedTheme = localStorage.getItem('enso-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
    };

    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('enso-theme', newTheme);
    };

    themeToggleBtn.addEventListener('click', toggleTheme);
    initTheme();

    /* --------------------------------------------------------------------------
       2. DUAL-DOMAIN PORTAL ROUTER
       -------------------------------------------------------------------------- */
    const enterDomain = (domain) => {
        currentDomain = domain;
        
        // Hide hero portal with slide-up effect
        heroPortal.style.transition = 'transform 0.8s cubic-bezier(0.77, 0, 0.175, 1), opacity 0.8s ease';
        heroPortal.style.transform = 'translateY(-100%)';
        heroPortal.style.opacity = '0';
        
        // Wait for hero to slide out
        setTimeout(() => {
            heroPortal.style.display = 'none';
            
            // Unveil navigation and content
            mainNav.classList.add('active');
            
            // Display active domain section
            domainSections.forEach(section => {
                if (section.getAttribute('data-domain') === domain) {
                    section.classList.add('active-domain');
                } else {
                    section.classList.remove('active-domain');
                }
            });
            
            // Update active nav link representation
            updateNavActiveState(domain);
            
            // Make quick portal toggle visible in controls
            quickPortalToggle.style.display = 'flex';
            
            // Scroll to top of content
            window.scrollTo({ top: 0, behavior: 'instant' });
        }, 800);
    };

    const switchDomain = () => {
        const newDomain = currentDomain === 'design' ? 'tech' : 'design';
        
        // Quick screen-flash fade effect during switch
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.4s ease';
        
        setTimeout(() => {
            enterDomain(newDomain);
            document.body.style.opacity = '1';
        }, 400);
    };

    const updateNavActiveState = (domain) => {
        navLinks.forEach(link => {
            if (link.getAttribute('data-target') === domain) {
                link.classList.add('active');
            } else if (link.getAttribute('data-target')) {
                link.classList.remove('active');
            }
        });
    };

    // Portal Gates Click Triggers
    gateDesign.addEventListener('click', () => enterDomain('design'));
    gateTech.addEventListener('click', () => enterDomain('tech'));
    
    // Controls domain switch
    quickPortalToggle.style.display = 'none'; // Hidden until domain is chosen
    quickPortalToggle.addEventListener('click', switchDomain);

    // Nav logo acts as a reset button to return to home portal
    navLogoLink.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Hide nav
        mainNav.classList.remove('active');
        quickPortalToggle.style.display = 'none';
        
        // Show Hero
        heroPortal.style.display = 'flex';
        // Force reflow
        heroPortal.offsetHeight;
        heroPortal.style.transform = 'translateY(0)';
        heroPortal.style.opacity = '1';
        
        // Deactivate sections
        domainSections.forEach(sec => sec.classList.remove('active-domain'));
        currentDomain = null;
    });

    // Nav items click handler
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetDomain = link.getAttribute('data-target');
            if (targetDomain && targetDomain !== currentDomain) {
                e.preventDefault();
                enterDomain(targetDomain);
            }
        });
    });

    /* --------------------------------------------------------------------------
       3. INTERACTIVE ECE CIRCUIT CANVAS BACKGROUND
       -------------------------------------------------------------------------- */
    const canvas = document.getElementById('circuit-canvas');
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    let width, height;

    const resizeCanvas = () => {
        width = gateTech.offsetWidth;
        height = gateTech.offsetHeight;
        canvas.width = width;
        canvas.height = height;
    };

    class TraceParticle {
        constructor(x, y, dx, dy, color) {
            this.x = x || Math.random() * width;
            this.y = y || Math.random() * height;
            // Align speed directions strictly to a grid (ECE PCB traces run at 90/45 degree angles)
            this.dx = dx !== undefined ? dx : (Math.random() > 0.5 ? 1.5 : -1.5) * (Math.random() > 0.5 ? 1 : 0);
            this.dy = dy !== undefined ? dy : (this.dx === 0 ? (Math.random() > 0.5 ? 1.5 : -1.5) : 0);
            this.color = color || 'rgba(59, 209, 204, 0.4)';
            this.life = 0;
            this.maxLife = 80 + Math.random() * 100;
            this.history = [];
        }

        update() {
            this.history.push({ x: this.x, y: this.y });
            if (this.history.length > 15) this.history.shift();

            this.x += this.dx;
            this.y += this.dy;
            this.life++;

            // ECE Trace Branching logic (randomly turns 90 degrees on grid paths)
            if (this.life % 30 === 0 && Math.random() < 0.25) {
                const temp = this.dx;
                this.dx = -this.dy;
                this.dy = temp;
            }
        }

        draw() {
            if (this.history.length < 2) return;
            
            ctx.beginPath();
            ctx.moveTo(this.history[0].x, this.history[0].y);
            for (let i = 1; i < this.history.length; i++) {
                ctx.lineTo(this.history[i].x, this.history[i].y);
            }
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            
            // Draw tiny glowing head node
            ctx.beginPath();
            ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#fcfaf2';
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
            ctx.fill();
            ctx.shadowBlur = 0; // reset shadow
        }
    }

    const initCircuitAnimation = () => {
        resizeCanvas();
        particles = [];
        // Populate initial PCB trace particles
        for (let i = 0; i < 15; i++) {
            particles.push(new TraceParticle());
        }
    };

    const animateCircuit = () => {
        ctx.fillStyle = 'rgba(17, 17, 19, 0.08)'; // Subtle frame trail
        ctx.fillRect(0, 0, width, height);

        // Draw grid lines in background
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
        ctx.lineWidth = 0.5;
        const gridGap = 40;
        for (let x = 0; x < width; x += gridGap) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += gridGap) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Handle particles
        particles.forEach((p, index) => {
            p.update();
            p.draw();

            // Recycle dead particles
            if (p.life > p.maxLife || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
                particles[index] = new TraceParticle();
            }
        });

        animationFrameId = requestAnimationFrame(animateCircuit);
    };

    // Interactive node generation on mouse movement over the Tech Gate
    gateTech.addEventListener('mousemove', (e) => {
        const rect = gateTech.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        if (Math.random() < 0.15 && particles.length < 35) {
            // Generate a trace branching from mouse coordinate
            const color = Math.random() > 0.5 ? 'rgba(59, 209, 204, 0.5)' : 'rgba(209, 59, 59, 0.4)';
            particles.push(new TraceParticle(mouseX, mouseY, undefined, undefined, color));
        }
    });

    window.addEventListener('resize', () => {
        if (heroPortal.style.display !== 'none') {
            resizeCanvas();
        }
    });

    // Start ECE Canvas Animation
    initCircuitAnimation();
    animateCircuit();

    /* --------------------------------------------------------------------------
       4. GALLERY FILTER CONTROLS (DESIGN STUDIO)
       -------------------------------------------------------------------------- */
    designFilters.forEach(button => {
        button.addEventListener('click', () => {
            // Update active filter button styling
            designFilters.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            // Show / Hide matching cards with clean transition
            designCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.style.display = 'flex';
                    // Trigger dynamic fade in
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    // Delay hiding from display grid
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 400);
                }
            });
        });
    });

    /* --------------------------------------------------------------------------
       5. UNIFIED LIGHTBOX / MEDIA MODAL SYSTEM
       -------------------------------------------------------------------------- */
    const openLightbox = (type, src, title, desc, muted = false) => {
        modalMediaContainer.innerHTML = ''; // Reset previous media
        modalMediaTitle.textContent = title;
        modalMediaDesc.textContent = desc;

        if (type === 'image') {
            const img = document.createElement('img');
            img.src = src;
            img.alt = title;
            modalMediaContainer.appendChild(img);
        } else if (type === 'video') {
            const video = document.createElement('video');
            video.src = src;
            video.autoplay = true;
            video.controls = true;
            video.style.width = '100%';
            if (muted) {
                video.muted = true;
            }
            modalMediaContainer.appendChild(video);
        } else if (type === 'pdf') {
            const iframe = document.createElement('iframe');
            iframe.src = src;
            iframe.style.width = '100%';
            iframe.style.height = '65vh';
            iframe.style.border = 'none';
            modalMediaContainer.appendChild(iframe);
        }

        // Add Direct Download link in Modal Actions Panel
        const actionsPanel = document.getElementById('modal-actions-panel');
        if (actionsPanel) {
            actionsPanel.innerHTML = '';
            const downloadBtn = document.createElement('a');
            downloadBtn.href = src;
            downloadBtn.download = title || 'enso_download';
            downloadBtn.className = 'modal-download-btn';
            downloadBtn.target = '_blank';
            downloadBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none" style="margin-right: 8px; vertical-align: middle;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                <span>Download Original File</span>
            `;
            actionsPanel.appendChild(downloadBtn);
        }

        mediaModal.classList.add('active');
        mediaModal.setAttribute('aria-hidden', 'false');
    };

    const closeLightbox = () => {
        mediaModal.classList.remove('active');
        mediaModal.setAttribute('aria-hidden', 'true');
        
        // Stop playing any video inside lightbox to kill audio immediately
        const activeVideo = modalMediaContainer.querySelector('video');
        if (activeVideo) {
            activeVideo.pause();
            activeVideo.src = '';
        }
        
        setTimeout(() => {
            modalMediaContainer.innerHTML = '';
            const actionsPanel = document.getElementById('modal-actions-panel');
            if (actionsPanel) actionsPanel.innerHTML = '';
        }, 500);
    };



    viewMediaBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid triggering card or overlay bubbled clicks
            const type = btn.getAttribute('data-type');
            const src = btn.getAttribute('data-src');
            const title = btn.getAttribute('data-title');
            const desc = btn.getAttribute('data-desc');
            const muted = btn.getAttribute('data-muted') === 'true';
            openLightbox(type, src, title, desc, muted);
        });
    });

    // Make thumbnail preview boxes clickable to trigger lightbox
    document.querySelectorAll('.thumbnail-preview-box').forEach(box => {
        box.addEventListener('click', (e) => {
            e.stopPropagation();
            const btn = box.nextElementSibling;
            if (btn && btn.classList.contains('view-media-btn')) {
                btn.click();
            }
        });
    });

    modalCloseBtn.addEventListener('click', closeLightbox);
    
    // Close on backdrop clicking
    mediaModal.addEventListener('click', (e) => {
        if (e.target === mediaModal) closeLightbox();
    });

    // Keyboard support: Escape closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mediaModal.classList.contains('active')) {
            closeLightbox();
        }
    });

    /* --------------------------------------------------------------------------
       6. HIGH-FIDELITY FORM VALIDATION & SUCCESS STAMP
       -------------------------------------------------------------------------- */
    const validateEmail = (email) => {
        const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    };

    const showInputError = (inputEl, state) => {
        const group = inputEl.closest('.form-group');
        if (state) {
            group.classList.add('has-error');
        } else {
            group.classList.remove('has-error');
        }
    };

    // Real-time error clearing on input
    const formFields = contactForm.querySelectorAll('.form-input');
    formFields.forEach(field => {
        field.addEventListener('input', () => {
            if (field.value.trim() !== '') {
                showInputError(field, false);
            }
        });
        
        field.addEventListener('change', () => {
            if (field.value !== '') {
                showInputError(field, false);
            }
        });
    });

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;
        
        // Grab values
        const nameInput = document.getElementById('contact-name');
        const emailInput = document.getElementById('contact-email');
        const domainSelect = document.getElementById('contact-domain');
        const messageText = document.getElementById('contact-message');
        
        // Name check
        if (nameInput.value.trim() === '') {
            showInputError(nameInput, true);
            isValid = false;
        } else {
            showInputError(nameInput, false);
        }

        // Email check
        if (emailInput.value.trim() === '' || !validateEmail(emailInput.value)) {
            showInputError(emailInput, true);
            isValid = false;
        } else {
            showInputError(emailInput, false);
        }

        // Domain check
        if (domainSelect.value === '') {
            showInputError(domainSelect, true);
            isValid = false;
        } else {
            showInputError(domainSelect, false);
        }

        // Message check
        if (messageText.value.trim() === '') {
            showInputError(messageText, true);
            isValid = false;
        } else {
            showInputError(messageText, false);
        }

        if (isValid) {
            // Perform submit animation
            const submitBtn = document.getElementById('submit-btn');
            const btnText = submitBtn.querySelector('.btn-text');
            
            submitBtn.disabled = true;
            btnText.textContent = 'Transmitting...';
            
            // Simulate networking delay (1.5s)
            setTimeout(() => {
                // Open success overlay
                successOverlay.classList.add('active');
                
                // Clear inputs
                contactForm.reset();
                formFields.forEach(field => showInputError(field, false));
                
                // Restore submit button
                submitBtn.disabled = false;
                btnText.textContent = 'Transmit Inquiry';
            }, 1500);
        }
    });

    // Success overlay reset trigger
    resetFormBtn.addEventListener('click', () => {
        successOverlay.classList.remove('active');
    });

    /* --------------------------------------------------------------------------
       7. DYNAMIC PDF PRINT EXPORT TRIGGER
       -------------------------------------------------------------------------- */
    downloadPdfBtn.addEventListener('click', () => {
        window.print();
    });
});
