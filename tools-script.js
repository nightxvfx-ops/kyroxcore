// ==========================================
// Tools Page - Nexora2.0
// Animations and Interactions
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // Navbar Hover Effect
    // ==========================================
    const navbar = document.querySelector('.navbar');
    
    if (navbar) {
        navbar.addEventListener('mouseenter', () => {
            navbar.style.background = 'rgba(0, 0, 0, 0.5)';
        });

        navbar.addEventListener('mouseleave', () => {
            navbar.style.background = 'rgba(0, 0, 0, 0.4)';
        });
    }

    // ==========================================
    // Scroll Animations for Tool Cards
    // ==========================================
    const toolCards = document.querySelectorAll('.tool-card');
    const comingSoonBanner = document.querySelector('.coming-soon-banner');

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe tool cards
    toolCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Observe coming soon banner
    if (comingSoonBanner) {
        comingSoonBanner.style.opacity = '0';
        comingSoonBanner.style.transform = 'translateY(30px)';
        comingSoonBanner.style.transition = 'opacity 0.6s ease 0.3s, transform 0.6s ease 0.3s';
        observer.observe(comingSoonBanner);
    }

    // ==========================================
    // Tool Card Hover Effects Enhancement
    // ==========================================
    toolCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.borderColor = 'var(--neon-cyan)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.borderColor = 'var(--border-glow)';
        });
    });

    // ==========================================
    // Smooth Scroll for Anchor Links
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
        });
    });

    // ==========================================
    // Keyboard Navigation
    // ==========================================
    document.addEventListener('keydown', (e) => {
        // Press Escape to go back
        if (e.key === 'Escape') {
            window.location.href = 'index.html';
        }
    });

    // ==========================================
    // Button Click Feedback (Disabled)
    // ==========================================
    const toolButtons = document.querySelectorAll('.tool-btn');
    
    toolButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Visual feedback even though disabled
            btn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 150);
            
            // Show tooltip
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = 'This feature is coming soon!';
            tooltip.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(22, 33, 62, 0.95);
                color: var(--neon-cyan);
                padding: 20px 40px;
                border-radius: 15px;
                border: 2px solid var(--neon-cyan);
                font-weight: 600;
                font-size: 1.1rem;
                z-index: 10000;
                animation: fadeIn 0.3s ease;
                box-shadow: 0 10px 30px rgba(0, 212, 255, 0.3);
            `;
            
            document.body.appendChild(tooltip);
            
            setTimeout(() => {
                tooltip.style.opacity = '0';
                tooltip.style.transition = 'opacity 0.3s ease';
                setTimeout(() => tooltip.remove(), 300);
            }, 2000);
        });
    });

    // ==========================================
    // Parallax Effect on Hero (Subtle)
    // ==========================================
    const hero = document.querySelector('.hero');
    
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const heroHeight = hero.offsetHeight;
            
            if (scrolled < heroHeight) {
                hero.style.transform = `translateY(${scrolled * 0.3}px)`;
                hero.style.opacity = 1 - (scrolled / heroHeight);
            }
        });
    }

    console.log('Tools page loaded successfully! 🎨');
});
