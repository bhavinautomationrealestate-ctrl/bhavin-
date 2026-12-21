// blog.js — Public blog listing page
// Connected to Supabase for instant real-time articles

document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    loadBlogPosts();
});

// Mobile Navigation Toggle
function initMobileNav() {
    const hamburger = document.getElementById("hamburger-menu");
    const navMenu = document.getElementById("nav-menu");
    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });
    }
}

// Fetch posts from Supabase database and render them
async function loadBlogPosts() {
    const container = document.getElementById("blog-posts-container");
    if (!container) return;

    container.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
            <i class="fas fa-spinner fa-spin" style="font-size:2rem;color:var(--primary-color);"></i>
            <p style="margin-top:12px;color:var(--text-muted);">Loading articles...</p>
        </div>`;

    let allPosts = [];

    try {
        if (typeof fetchPublicBlogs === "function") {
            allPosts = await fetchPublicBlogs();
        }
    } catch (err) {
        console.error("Failed to load blog posts from Supabase:", err);
    }

    // Fallback if empty or offline
    if (!allPosts || allPosts.length === 0) {
        if (typeof BLOG_POSTS !== "undefined") {
            allPosts = BLOG_POSTS;
        }
    }

    if (!allPosts || allPosts.length === 0) {
        container.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
                <p style="font-size:1.1rem;color:var(--text-muted);">No articles published yet. Check back soon!</p>
            </div>`;
        return;
    }

    container.innerHTML = "";
    allPosts.forEach(post => {
        const card = createBlogCard(post);
        container.appendChild(card);
    });
}

// Create a blog card element
function createBlogCard(post) {
    const card = document.createElement("div");
    card.className = "blog-card";

    const postLink = post.id
        ? `blog-post.html?id=${encodeURIComponent(post.id)}`
        : `blog-post.html?slug=${encodeURIComponent(post.slug || '')}`;

    let displayDate = post.date || "";
    try {
        const d = new Date(post.date);
        if (!isNaN(d)) displayDate = d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    } catch(e) {}

    const imageSrc = post.image || post.coverImage || 'images/placeholder.png';

    card.innerHTML = `
        <a href="${postLink}" class="blog-card-img-link">
            <div class="blog-card-img-wrapper">
                <img src="${imageSrc}" alt="${post.title}" class="blog-card-img" loading="lazy" onerror="this.src='images/placeholder.png'">
                <div class="blog-card-category">${post.category || "General"}</div>
            </div>
        </a>
        <div class="blog-card-body">
            <p class="blog-card-date"><i class="far fa-calendar-alt" style="margin-right:5px;"></i>${displayDate}</p>
            <h3 class="blog-card-title">
                <a href="${postLink}">${post.title}</a>
            </h3>
            <p class="blog-card-excerpt">${post.excerpt || ""}</p>
            <a href="${postLink}" class="blog-card-read-more">
                Read Article <i class="fas fa-arrow-right" style="margin-left:6px;"></i>
            </a>
        </div>
    `;
    return card;
}
