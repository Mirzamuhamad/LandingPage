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
                const targetPosition = targetElement.offsetTop - 20; // Offset for fixed header
                const distance = Math.abs(targetPosition - window.scrollY);
                // Dynamically calculate duration based on distance (longer distance = slightly longer scroll time)
                const duration = Math.min(Math.max(distance * 0.4, 700), 1200);

                smoothScrollTo(targetPosition, duration);
            }
        });
    });

    // ==========================================
    // AI FLOATING CHATBOT CONTROLLER
    // ==========================================
    const chatToggle = document.getElementById('ai-chat-toggle');
    const chatClose = document.getElementById('ai-chat-close');
    const chatWindow = document.getElementById('ai-chat-window');
    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const chatMessages = document.getElementById('ai-chat-messages');
    const suggestionChips = document.querySelectorAll('.suggestion-chip');

    // Toggle Chat Window
    if (chatToggle && chatWindow && chatClose) {
        chatToggle.addEventListener('click', () => {
            chatWindow.classList.toggle('active');
            chatInput.focus();
        });

        chatClose.addEventListener('click', () => {
            chatWindow.classList.remove('active');
        });

        // Close on escape key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && chatWindow.classList.contains('active')) {
                chatWindow.classList.remove('active');
            }
        });
    }

    // Knowledge base for AI matching
    const kb = [
        {
            keywords: ['hi', 'hello', 'halo', 'hey', 'pagi', 'siang', 'sore', 'malam', 'assalamualaikum', 'permisi', 'hai'],
            answer: 'Halo! Selamat datang di Dataprima. Saya <strong>Prima</strong>, asisten AI Anda. Senang sekali bisa menyapa Anda! Ada yang bisa saya bantu hari ini? <br><br>Anda bisa menanyakan tentang produk <strong>CatalystERP</strong> kami, <strong>biaya pembuatan website/aplikasi</strong>, atau melihat <strong>portofolio</strong> terbaru kami.'
        },
        {
            keywords: ['erp', 'catalysterp', 'catalyst erp', 'sistem erp'],
            answer: '<strong>CatalystERP</strong> adalah platform Enterprise Resource Planning (ERP) modern buatan Dataprima yang mencakup modul keuangan, inventaris gudang, manajemen SDM, pembukuan, dan analytics. ERP ini didesain scalable untuk mempercepat digitalisasi bisnis Anda.'
        },
        {
            keywords: ['harga', 'biaya', 'tarif', 'bayar', 'jasa'],
            answer: 'Biaya pembuatan sistem bervariasi bergantung kompleksitas proyek. Pembuatan <strong>Landing Page/Website Profil Bisnis</strong> mulai dari <strong>Rp 5 juta</strong> (2-3 minggu). Untuk sistem ERP kustom dan aplikasi mobile (Android/iOS) dikerjakan secara profesional selama 2-6 bulan dengan penawaran harga yang disesuaikan secara transparan. Anda bisa berkonsultasi gratis melalui formulir kontak kami!'
        },
        {
            keywords: ['portfolio', 'portofolio', 'karya', 'klien', 'contoh'],
            answer: 'Portofolio utama kami di antaranya: <strong>Sistem E-Commerce B2B Terintegrasi ERP</strong>, <strong>Analytics Dashboard Real-Time</strong>, <strong>Fintech Mobile App</strong>, <strong>System POS Retail</strong>, dan <strong>Sistem Informasi KAWASAN</strong>. Klien kami berkisar dari UMKM hingga korporasi besar seperti PT. Maju Bersama.'
        },
        {
            keywords: ['kontak', 'hubungi', 'telepon', 'whatsapp', 'wa', 'email', 'alamat', 'lokasi', 'kantor'],
            answer: 'Anda dapat menghubungi tim sales/developer kami secara instan via WhatsApp di <strong>+62 812 3456 7890</strong> atau melalui email ke <strong>hello@dataprima.id</strong>. Kantor pusat kami berlokasi di Gedung Tech Lantai 5, Jl. Sudirman No. 123, Jakarta Selatan.'
        },
        {
            keywords: ['layanan', 'web', 'aplikasi', 'mobile', 'android', 'ios', 'custom software', 'desain', 'ui', 'ux'],
            answer: 'Dataprima menyediakan 6 layanan unggulan: <br>1. <strong>Web Development</strong> (Web apps & Landing Page)<br>2. <strong>Mobile App Development</strong> (Native & Cross-Platform Android/iOS)<br>3. <strong>Custom Software</strong> (Sistem ERP/CRM sesuai alur bisnis)<br>4. <strong>UI/UX Design</strong> (Desain antarmuka modern)<br>5. <strong>Cloud Solutions</strong> (AWS/GCP migration)<br>6. <strong>Maintenance & Technical Support</strong>.'
        },
        {
            keywords: ['pos', 'kasir', 'point of sale', 'retail', 'penjualan'],
            answer: '<strong>System POS</strong> kami adalah solusi mesin kasir retail modern berbasis cloud yang terintegrasi dengan manajemen stok real-time, laporan laba rugi otomatis, multi-cabang, barcode scanning, cetak struk, dan integrasi metode pembayaran digital (QRIS & E-Wallet).'
        },
        {
            keywords: ['kawasan', 'kawasan industri', 'smart region', 'properti', 'apartemen', 'perumahan'],
            answer: '<strong>Sistem KAWASAN</strong> adalah solusi manajemen properti dan kawasan industri pintar yang terintegrasi. Mencakup billing tagihan air/listrik/IPL otomatis, portal pengaduan tenant, manajemen parkir, pemantauan CCTV berbasis AI, serta sistem perizinan masuk digital.'
        },
        {
            keywords: ['keunggulan', 'kelebihan', 'kenapa', 'mengapa', 'bagus', 'terbaik'],
            answer: 'Ada 4 alasan utama memilih Dataprima: <br>1. <strong>Kualitas Kode Premium</strong> (scalable & minim bug).<br>2. <strong>Kecepatan Delivery</strong> (tenggat waktu terjamin).<br>3. <strong>Desain UI/UX Mewah</strong> (antarmuka berkelas dan responsif).<br>4. <strong>Transparansi</strong> (laporan progres berkala dan komunikasi intens).'
        },
        {
            keywords: ['visi', 'misi', 'sejarah', 'sejak kapan', 'tujuan'],
            answer: 'Visi Dataprima adalah menjadi partner utama transformasi digital di Indonesia dengan menghadirkan solusi software kelas dunia yang efisien dan memberikan ROI (Return on Investment) nyata untuk mengakselerasi profit bisnis mitra kami.'
        },
        {
            keywords: ['teknologi', 'bahasa', 'stack', 'framework', 'database', 'tools'],
            answer: 'Kami menggunakan tech stack modern & berkinerja tinggi: <br>• <strong>Frontend</strong>: React, Next.js, TailwindCSS, Flutter (Mobile).<br>• <strong>Backend</strong>: Node.js, Go (Golang), Laravel.<br>• <strong>Database</strong>: PostgreSQL, MySQL, Redis.<br>• <strong>Cloud & DevOps</strong>: AWS, Google Cloud, Docker, Kubernetes.'
        }
    ];

    // Helper to auto-scroll chat body
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Function to add a chat message bubble
    function addMessage(text, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = isUser ? 'flex justify-end' : 'flex gap-2.5 items-start';
        
        const avatarHtml = isUser ? '' : `
            <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 border border-primary/20">
                <span class="material-symbols-outlined text-sm text-primary">smart_toy</span>
            </div>
        `;

        const bubbleClasses = isUser 
            ? 'max-w-[75%] rounded-2xl rounded-tr-none bg-primary text-on-primary p-3 text-body-md shadow-sm'
            : 'max-w-[75%] rounded-2xl rounded-tl-none bg-surface-container p-3 text-body-md text-on-surface shadow-sm border border-outline-variant/10';

        messageDiv.innerHTML = `
            ${avatarHtml}
            <div class="${bubbleClasses}">
                <p class="leading-relaxed">${text}</p>
            </div>
        `;

        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    // Trigger AI response with a thinking state
    function getAIResponse(userText) {
        const lowerText = userText.toLowerCase();
        let matchedAnswer = 'Terima kasih atas pertanyaannya! Tim ahli kami siap membantu Anda mentransformasi bisnis Anda. Anda juga bisa langsung menjadwalkan konsultasi gratis melalui form di bagian bawah halaman atau chat WhatsApp kami.';

        // Search in KB
        for (const item of kb) {
            const matches = item.keywords.some(keyword => lowerText.includes(keyword));
            if (matches) {
                matchedAnswer = item.answer;
                break;
            }
        }

        // Create typing indicator bubble
        const typingIndicator = document.createElement('div');
        typingIndicator.id = 'ai-typing-indicator';
        typingIndicator.className = 'flex gap-2.5 items-start';
        typingIndicator.innerHTML = `
            <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 border border-primary/20">
                <span class="material-symbols-outlined text-sm text-primary">smart_toy</span>
            </div>
            <div class="rounded-2xl rounded-tl-none bg-surface-container p-3 text-body-md text-on-surface-variant flex gap-1.5 items-center shadow-sm border border-outline-variant/10">
                <span class="w-2 h-2 rounded-full bg-primary-container typing-dot"></span>
                <span class="w-2 h-2 rounded-full bg-primary-container typing-dot"></span>
                <span class="w-2 h-2 rounded-full bg-primary-container typing-dot"></span>
            </div>
        `;
        
        chatMessages.appendChild(typingIndicator);
        scrollToBottom();

        // Simulate thinking time and typewriter typing delay
        setTimeout(() => {
            // Remove typing indicator
            const indicatorEl = document.getElementById('ai-typing-indicator');
            if (indicatorEl) indicatorEl.remove();

            // Add the dynamic AI bubble
            addMessage(matchedAnswer, false);
        }, 1200);
    }

    // Handle Form Submit
    if (chatForm && chatInput) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = chatInput.value.trim();
            if (!message) return;

            // Add user message
            addMessage(message, true);
            chatInput.value = '';

            // Get bot reply
            getAIResponse(message);
        });
    }

    // Suggestion chips handler
    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.textContent.trim();
            addMessage(query, true);
            getAIResponse(query);
        });
    });
});
