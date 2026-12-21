// app.js — Bhavin Real Estate Public Engine
// Connected to Supabase Cloud Database for real-time dynamic properties, settings & leads

let liveProperties = [];

// Wait for DOM content to be fully loaded
document.addEventListener("DOMContentLoaded", async () => {
    initHeaderScroll();
    initMobileNav();
    await loadDynamicSettings();
    await loadDynamicProperties();
    initPropertyFilters();
    initFormSubmission();
    initLeadGenFeatures();
});

// 1. Header Scroll Styling Effect
function initHeaderScroll() {
    const header = document.getElementById("main-header");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });
}

// 2. Mobile Responsive Nav Menu (Hamburger)
function initMobileNav() {
    const hamburger = document.getElementById("hamburger-menu");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");

    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });

        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                hamburger.classList.remove("active");
                navMenu.classList.remove("active");
            });
        });
    }
}

// 3. Load Website Settings Dynamically from Supabase
async function loadDynamicSettings() {
    try {
        if (typeof fetchWebsiteSettings === "function") {
            const s = await fetchWebsiteSettings();
            if (!s) return;

            // Update Phone links
            if (s.phone) {
                document.querySelectorAll('a[href^="tel:"]').forEach(el => {
                    el.href = `tel:${s.phone.replace(/\s+/g, '')}`;
                    if (el.textContent.includes("+91")) el.textContent = s.phone;
                });
            }

            // Update WhatsApp links
            if (s.whatsapp) {
                const cleanWa = s.whatsapp.replace(/[^0-9]/g, '');
                document.querySelectorAll('a[href*="wa.me"]').forEach(el => {
                    const currentHref = el.getAttribute("href");
                    const urlParams = currentHref.split("?")[1] || "";
                    el.href = `https://wa.me/${cleanWa}${urlParams ? '?' + urlParams : ''}`;
                });
            }

            // Update Email
            if (s.email) {
                document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
                    el.href = `mailto:${s.email}`;
                    el.textContent = s.email;
                });
            }

            // Update Hero Content
            if (s.hero_title) {
                const heroTitleEl = document.querySelector("#home .hero-content h1");
                if (heroTitleEl) heroTitleEl.textContent = s.hero_title;
            }
            if (s.hero_desc) {
                const heroDescEl = document.querySelector("#home .hero-content p");
                if (heroDescEl) heroDescEl.textContent = s.hero_desc;
            }
        }
    } catch (err) {
        console.warn("Could not load dynamic settings:", err);
    }
}

// 4. Fetch & Render Properties from Netlify CMS (with instant local fallback)
async function loadDynamicProperties() {
    const container = document.getElementById("properties-container");
    if (!container) return;

    // Render static portfolio immediately so visitors & crawlers never wait on a blank grid
    if (typeof properties !== "undefined" && Array.isArray(properties) && properties.length > 0) {
        liveProperties = properties;
        renderProperties(liveProperties);
    }

    try {
        if (typeof fetchPublicProperties === "function") {
            const fetched = await fetchPublicProperties();
            if (fetched && fetched.length > 0) {
                liveProperties = fetched;
                renderProperties(liveProperties);
            }
        }
    } catch (err) {
        console.error("Error fetching live properties:", err);
    }
}

function renderProperties(items) {
    const container = document.getElementById("properties-container");
    if (!container) return;

    container.innerHTML = "";

    if (!items || items.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px 20px;">
                <p style="font-size: 1.1rem; color: var(--text-muted);">No matching listings found at the moment.</p>
            </div>
        `;
        return;
    }

    items.forEach(prop => {
        const card = document.createElement("div");
        card.className = "property-card";
        card.setAttribute("data-category", prop.category || "other");

        const imageSrc = prop.cover_image || (prop.images && prop.images[0]) || prop.image || "images/placeholder.png";
        const detailLink = prop.detailUrl || `property-${prop.id}.html`;
        const rentDisplay = prop.rent_display || (prop.rent ? `₹${prop.rent}L` : 'Contact');
        const carpetDisplay = prop.carpet_area || prop.carpet || "N/A";
        const furnishingDisplay = prop.furnishing || "Furnished";

        card.innerHTML = `
            <div class="property-img-wrapper">
                <img src="${imageSrc}" alt="${prop.title}" class="property-img" loading="lazy" onerror="this.src='images/placeholder.png'">
                <div class="property-badge">${prop.bhk}</div>
                <div class="property-price-tag">${rentDisplay} / mo</div>
            </div>
            <div class="property-details">
                <div class="property-location">
                    <i class="fas fa-map-marker-alt"></i> ${prop.location}
                </div>
                <h3 class="property-title">${prop.title}</h3>
                <p class="property-desc">
                    Premium verified rental in South Mumbai. ${prop.tenant_notes || prop.status ? 'Tenant note: ' + (prop.tenant_notes || prop.status) + '.' : 'Contact for availability.'}
                </p>
                <div class="property-specs">
                    <div class="spec-item">
                        <i class="fas fa-expand"></i> <span>${carpetDisplay}</span>
                    </div>
                    <div class="spec-item">
                        <i class="fas fa-couch"></i> <span>${furnishingDisplay}</span>
                    </div>
                    <div class="spec-item">
                        <i class="fas fa-key"></i> <span>ID: ${prop.id}</span>
                    </div>
                </div>
            </div>
            <a href="${detailLink}" target="_blank" rel="noopener" class="property-card-action">
                View Full Details
            </a>
        `;
        container.appendChild(card);
    });
}

// 5. Property Portfolio Filtering Logic
function initPropertyFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    
    buttons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            buttons.forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            
            const filterValue = e.target.getAttribute("data-filter");
            
            if (filterValue === "all") {
                renderProperties(liveProperties);
            } else {
                const filtered = liveProperties.filter(p => p.category === filterValue);
                renderProperties(filtered);
            }
        });
    });
}

// 6. Lead Capture Form Submission (Saves directly to Supabase & forwards to serverless)
function initFormSubmission() {
    const form = document.getElementById("lead-capture-form");
    const statusMsg = document.getElementById("form-status-message");
    const submitBtn = document.getElementById("submit-lead-btn");

    if (!form || !statusMsg || !submitBtn) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        statusMsg.style.display = "none";
        statusMsg.className = "form-status";
        statusMsg.innerHTML = "";

        // 1. Honeypot check
        const honeypot = document.getElementById("client-website");
        if (honeypot && honeypot.value.trim() !== "") {
            statusMsg.className = "form-status success";
            statusMsg.innerHTML = `<i class="fas fa-check-circle"></i> Thank you — I'll get back to you shortly with a curated shortlist`;
            form.reset();
            return;
        }

        // 2. Gather Form Data
        const name = document.getElementById("client-name").value.trim();
        const phone = document.getElementById("client-phone").value.trim();
        const email = document.getElementById("client-email").value.trim();
        const location = document.getElementById("preferred-location").value;
        const config = document.getElementById("property-config").value;
        const budget = document.getElementById("rent-budget").value;
        const message = document.getElementById("client-message").value.trim();

        if (!name || !phone || !email || !location || !config || !budget) {
            statusMsg.className = "form-status error";
            statusMsg.innerHTML = `<i class="fas fa-exclamation-circle"></i> Please fill in all required fields.`;
            return;
        }

        const cleanPhone = phone.replace(/[^0-9]/g, '');
        if (cleanPhone.length < 10) {
            statusMsg.className = "form-status error";
            statusMsg.innerHTML = `<i class="fas fa-exclamation-circle"></i> Please enter a valid 10-digit mobile number.`;
            return;
        }

        const formData = {
            name,
            phone: cleanPhone,
            email,
            location,
            config,
            budget,
            message,
            source: "Website (bhavinrealestate.in)",
            status: "New"
        };

        const originalBtnHTML = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin" style="margin-right: 8px;"></i> Submitting...`;
        statusMsg.style.display = "block";
        statusMsg.className = "form-status";
        statusMsg.innerText = "Sending your inquiry...";

        try {
            // Save lead to Netlify Blobs (Admin CRM) & forward to Google Sheets if configured
            if (typeof submitPublicLead === "function") {
                await submitPublicLead(formData);
            } else {
                const res = await fetch("/api/submit-lead", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });
                const resJson = await res.json().catch(() => ({}));
                if (!res.ok || !resJson.success) {
                    throw new Error(resJson.error || "Unable to submit inquiry.");
                }
            }

            statusMsg.className = "form-status success";
            statusMsg.innerHTML = `<i class="fas fa-check-circle"></i> Thank you — I'll get back to you shortly with a curated shortlist`;
            form.reset();
        } catch (error) {
            console.error("Form Submission Error:", error);
            statusMsg.className = "form-status error";
            statusMsg.innerHTML = `<i class="fas fa-exclamation-circle"></i> Error: ${error.message}. Please try again or contact me directly via WhatsApp.`;
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
        }
    });
}

// ── Lead Generation Features ─────────────────────────────────────────────────

// Initialise WA bubble smart trigger
function initLeadGenFeatures() {
    // Show WA bubble after user has been on page for 20 seconds
    setTimeout(() => {
        const bubble = document.getElementById("wa-bubble");
        if (bubble) {
            bubble.style.display = "block";
            // Hide bubble after 8 seconds automatically
            setTimeout(() => { bubble.style.display = "none"; }, 8000);
        }
    }, 20000);

    // Show context-aware bubble when user scrolls to property listings
    const listingsSection = document.getElementById("listings");
    if (listingsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        const bubble = document.getElementById("wa-bubble");
                        if (bubble && bubble.style.display !== "block") {
                            bubble.innerHTML = `<strong>🏢 Interested in a listing?</strong> Chat with Bhavin on WhatsApp for floor plans, availability & exclusive offers.`;
                            bubble.style.display = "block";
                            setTimeout(() => { bubble.style.display = "none"; }, 9000);
                        }
                    }, 5000);
                    observer.unobserve(listingsSection);
                }
            });
        }, { threshold: 0.4 });
        observer.observe(listingsSection);
    }
}

// Property Matchmaker: build WhatsApp message & open chat
window.submitMatchmaker = function() {
    const location = document.getElementById("quiz-location")?.value || "";
    const config   = document.getElementById("quiz-config")?.value || "";
    const budget   = document.getElementById("quiz-budget")?.value || "";
    const phone    = document.getElementById("quiz-phone")?.value.trim() || "";

    if (!location || !config || !budget) {
        alert("Please select your Preferred Area, Configuration, and Budget to get your shortlist.");
        return;
    }

    // Save lead to Admin CRM + Google Sheets with keepalive
    if (typeof submitPublicLead === "function") {
        submitPublicLead({
            name: "Matchmaker Lead",
            phone: phone || "Not provided",
            email: "",
            location,
            config,
            budget,
            source: "Property Matchmaker Quiz",
            status: "New",
            message: `Matchmaker Quiz — Location: ${location}, Config: ${config}, Budget: ${budget}`
        }, { keepalive: true }).catch(e => console.log("Lead save note:", e));
    }

    // Build personalized WhatsApp message
    const msg = encodeURIComponent(
        `Hi Bhavin! 👋\n\nI just used the Property Matchmaker on your website and would like a curated shortlist.\n\n📍 *Preferred Area:* ${location}\n🏠 *Configuration:* ${config}\n💰 *Monthly Budget:* ${budget}\n\nCould you please share the best available options?`
    );

    window.open(`https://wa.me/919137848224?text=${msg}`, "_blank");
};
