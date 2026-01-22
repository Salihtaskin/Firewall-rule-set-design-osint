/*
  App Logic
*/

// Toggle Section Accordion
function toggleSection(headerElement) {
    const section = headerElement.parentElement;
    section.classList.toggle('collapsed');
}

// Scroll to Top
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Scroll Spy & Scroll Top Button Visibility
window.addEventListener('scroll', () => {
    // Show/Hide Scroll to top
    const btn = document.getElementById('scrollTopBtn');
    if (window.scrollY > 300) {
        btn.classList.add('visible');
    } else {
        btn.classList.remove('visible');
    }

    // Nav active state
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= (sectionTop - 150)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// Firewall Table Filtering
function filterFirewall(action) {
    const rows = document.querySelectorAll('#firewallTable tbody tr');
    const buttons = document.querySelectorAll('.filter-btn');

    // Update buttons
    buttons.forEach(btn => {
        if (btn.innerText.includes(action) || (action === 'ALL' && btn.innerText === 'Tümü')) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Filter Rows
    rows.forEach(row => {
        const rowAction = row.getAttribute('data-action');
        if (action === 'ALL' || rowAction === action) {
            row.classList.remove('hidden-row');
        } else {
            row.classList.add('hidden-row');
        }
    });
}

// Download PDF Function
function downloadPDF() {
    // 1. Prepare UI for PDF (expand sections, hide navs)
    document.body.classList.add('pdf-mode');

    // Expand all collapsed sections
    const collapsedSections = document.querySelectorAll('section.collapsed');
    collapsedSections.forEach(s => s.classList.remove('collapsed'));

    // Wait a brief moment for styles/layout to update
    setTimeout(() => {
        // Element to capture
        // We capture the 'main' element, but now it's styled by .pdf-mode
        const element = document.querySelector('main');

        // Config options for html2pdf
        const opt = {
            margin: [10, 10, 10, 10],
            filename: 'Salih_Taskin_Guvenlik_Raporu.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                scrollY: 0, // Critical: start capturing from top
                windowWidth: 1200 // Force wide enough window to avoid mobile layout
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] } // Helps properly break pages
        };

        // Generate
        html2pdf()
            .set(opt)
            .from(element)
            .save()
            .then(() => {
                // Restoration
                document.body.classList.remove('pdf-mode');

                // Note: we leave sections expanded to avoid user confusion,
                // or we could re-collapse them if we tracked them.
                // Re-collapsing might be jarring if the user wants to read what they just printed.
            })
            .catch(err => {
                console.error("PDF Generation Error: ", err);
                alert("PDF oluşturulurken bir hata oluştu. Lütfen 'Yazdır' butonunu deneyin.");
                document.body.classList.remove('pdf-mode');
            });

    }, 500); // 500ms delay to ensure DOM render
}
