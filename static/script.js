document.addEventListener('DOMContentLoaded', () => {
    // --- Shared Particle Sphere System (Supports Multiple Canvases) ---
    const initParticleSphere = (canvas) => {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let width, height;
        let mouse = { x: -1000, y: -1000 };
        let rotation = 0;
        
        // Configuration from data attributes or defaults
        const CONFIG = {
            radius: parseFloat(canvas.dataset.radius) || 185,
            count: parseInt(canvas.dataset.count) || 460,
            rotationSpeed: parseFloat(canvas.dataset.speed) || 0.002,
            dispersionMax: parseFloat(canvas.dataset.dispersion) || 3.5
        };

        const RED_PALETTE = ['#E50914', '#B80710', '#8A050C', '#660409'];

        class Particle {
            constructor(phi, theta, radius) {
                this.phi = phi;
                this.theta = theta;
                this.radius = radius;
                this.x3d = radius * Math.sin(phi) * Math.cos(theta);
                this.y3d = radius * Math.sin(phi) * Math.sin(theta);
                this.z3d = radius * Math.cos(phi);
                this.cx = this.x3d;
                this.cy = this.y3d;
                this.cz = this.z3d;
                this.size = Math.random() * 2 + 1.5;
                this.color = RED_PALETTE[Math.floor(Math.random() * RED_PALETTE.length)];
                this.opacity = Math.random() * 0.5 + 0.3;
            }

            update(rotation, scrollFactor) {
                const cos = Math.cos(CONFIG.rotationSpeed);
                const sin = Math.sin(CONFIG.rotationSpeed);
                const x1 = this.cx * cos - this.cz * sin;
                const z1 = this.cz * cos + this.cx * sin;
                this.cx = x1;
                this.cz = z1;

                const dispersion = 1 + scrollFactor * CONFIG.dispersionMax;
                const tx = this.cx * dispersion;
                const ty = this.cy * dispersion;
                const tz = this.cz * dispersion;

                const focalLength = 600;
                const scale = focalLength / (focalLength + tz);
                this.px = tx * scale + width / 2;
                this.py = ty * scale + height / 2;
                this.currentScale = scale;

                const dx = this.px - mouse.x;
                const dy = this.py - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 85) {
                    const force = (85 - dist) / 85;
                    this.px += (dx / dist) * force * 24;
                    this.py += (dy / dist) * force * 24;
                }
            }

            draw() {
                if (this.currentScale < 0.1) return;
                ctx.beginPath();
                ctx.arc(this.px, this.py, this.size * this.currentScale, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                const alpha = (this.currentScale * 0.8) * (document.body.classList.contains('light-mode') ? 0.6 : 1);
                ctx.globalAlpha = Math.min(alpha, 1);
                ctx.fill();
                if (!document.body.classList.contains('light-mode')) {
                    ctx.shadowBlur = 12 * this.currentScale;
                    ctx.shadowColor = this.color;
                } else {
                    ctx.shadowBlur = 0;
                }
            }
        }

        function init() {
            resize();
            particles = [];
            const goldenRatio = (1 + Math.sqrt(5)) / 2;
            for (let i = 0; i < CONFIG.count; i++) {
                const phi = Math.acos(1 - 2 * (i + 0.5) / CONFIG.count);
                const theta = 2 * Math.PI * i / goldenRatio;
                particles.push(new Particle(phi, theta, CONFIG.radius));
            }
        }

        function resize() {
            const container = canvas.parentElement;
            width = canvas.width = container.clientWidth;
            height = canvas.height = container.clientHeight;
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            particles.sort((a, b) => b.cz - a.cz);
            const scrollFactor = Math.min(window.scrollY / 1100, 1);
            particles.forEach(p => {
                p.update(rotation, scrollFactor);
                p.draw();
            });
            rotation += CONFIG.rotationSpeed;
            requestAnimationFrame(animate);
        }

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });
        window.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

        init();
        animate();
    };

    // Initialize all VFX canvases on the page
    document.querySelectorAll('.particle-canvas').forEach(canvas => {
        initParticleSphere(canvas);
    });

    // --- Theme & Reveal Logic ---
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const icon = themeToggle?.querySelector('i');

    const initializeTheme = () => {
        const savedTheme = localStorage.getItem('theme') || 'dark-mode';
        body.className = savedTheme;
        if (icon) icon.className = savedTheme === 'dark-mode' ? 'fas fa-sun' : 'fas fa-moon';
    };

    themeToggle?.addEventListener('click', () => {
        const isDark = body.classList.contains('dark-mode');
        const nextTheme = isDark ? 'light-mode' : 'dark-mode';
        body.className = nextTheme;
        localStorage.setItem('theme', nextTheme);
        if (icon) icon.className = nextTheme === 'dark-mode' ? 'fas fa-sun' : 'fas fa-moon';
    });

    initializeTheme();

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('active');
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
});
