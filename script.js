document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: stop observing once visible
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all sections and elements with 'reveal' class
    const revealElements = document.querySelectorAll('section, .reveal');
    revealElements.forEach(el => {
        el.classList.add('reveal'); // Ensure they have the base class
        observer.observe(el);
    });

    // Custom ultra-smooth ease-in-out-cubic scrolling function
    function smoothScrollTo(targetPosition, duration) {
        const startPosition = window.scrollY || window.pageYOffset;
        const distance = targetPosition - startPosition;
        let startTime = null;

        function easeInOutCubic(t) {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = easeInOutCubic(Math.min(timeElapsed / duration, 1));

            window.scrollTo(0, startPosition + distance * progress);

            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
        }

        requestAnimationFrame(animation);
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                const targetPosition = targetElement.offsetTop - 60; // Offset for fixed header
                const distance = Math.abs(targetPosition - window.scrollY);
                // Dynamically calculate duration based on distance (longer distance = slightly longer scroll time)
                const duration = Math.min(Math.max(distance * 0.4, 700), 1200);

                smoothScrollTo(targetPosition, duration);
            }
        });
    });
});
