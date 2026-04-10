// ==========================================
// Server Guide Page - Nexora2.0
// Copy to Clipboard & Animations
// ==========================================

// ==========================================
// Copy Code Button Functionality
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const copyButtons = document.querySelectorAll('.copy-btn');

    copyButtons.forEach(button => {
        button.addEventListener('click', async () => {
            const code = button.dataset.code;

            try {
                // Copy to clipboard
                await navigator.clipboard.writeText(code);

                // Visual feedback
                const originalText = button.textContent;
                button.textContent = '✓ Copied!';
                button.classList.add('copied');

                // Reset after 2 seconds
                setTimeout(() => {
                    button.textContent = originalText;
                    button.classList.remove('copied');
                }, 2000);

            } catch (error) {
                console.error('Failed to copy:', error);
                button.textContent = '✗ Failed';
                
                setTimeout(() => {
                    button.textContent = 'Copy';
                }, 2000);
            }
        });
    });

    // ==========================================
    // Smooth Scroll Animation on Page Load
    // ==========================================
    const stepCards = document.querySelectorAll('.step-card');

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

    stepCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // ==========================================
    // Navbar Hover Effect
    // ==========================================
    const navbar = document.querySelector('.navbar');
    
    navbar.addEventListener('mouseenter', () => {
        navbar.style.background = 'rgba(0, 0, 0, 0.5)';
    });

    navbar.addEventListener('mouseleave', () => {
        navbar.style.background = 'rgba(0, 0, 0, 0.4)';
    });

    // ==========================================
    // Keyboard Navigation
    // ==========================================
    document.addEventListener('keydown', (e) => {
        // Press 'B' to go back
        if (e.key === 'b' || e.key === 'B') {
            if (e.altKey) {
                window.location.href = 'index.html';
            }
        }

        // Press Escape to go back
        if (e.key === 'Escape') {
            window.location.href = 'index.html';
        }
    });
});
