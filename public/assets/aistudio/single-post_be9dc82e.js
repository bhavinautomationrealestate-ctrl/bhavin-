// single-post.js — Renders individual blog post page
// Connected to Supabase for dynamic real-time articles

document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    loadSinglePost();
});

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

async function loadSinglePost() {
    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");
    const postSlug = params.get("slug");

    const bodyEl = document.getElementById("post-body");
    if (bodyEl) bodyEl.innerHTML = '<p style="color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Loading article...</p>';

    let post = null;
    let allPosts = [];

    try {
        if (typeof fetchBlogByIdOrSlug === "function") {
            const lookupKey = postId || postSlug;
            if (lookupKey) {
                post = await fetchBlogByIdOrSlug(lookupKey);
            }
        }
        if (typeof fetchPublicBlogs === "function") {
            allPosts = await fetchPublicBlogs();
        }
    } catch (err) {
        console.error("Failed to fetch post from Supabase:", err);
    }

    // Fallback if not found
    if (!post && typeof BLOG_POSTS !== "undefined" && BLOG_POSTS.length > 0) {
        allPosts = BLOG_POSTS;
        post = BLOG_POSTS.find(p => p.id === postId || p.slug === postSlug) || BLOG_POSTS[0];
    }

    if (!post) {
        if (bodyEl) bodyEl.innerHTML = '<p style="color:var(--text-muted);">Article not found. <a href="blog.html" style="color:var(--primary-color);">Go back to Blog</a></p>';
        return;
    }

    renderPost(post, allPosts);
}

function renderPost(post, allPosts) {
    const coverImage = post.image || post.coverImage || "images/placeholder.png";

    // 1. Meta title & description for SEO
    document.title = post.seo_title || post.metaTitle || `${post.title} | Bhavin Real Estate`;
    const metaDesc = document.getElementById("blog-meta-desc");
    if (metaDesc) metaDesc.setAttribute("content", post.seo_description || post.metaDescription || post.excerpt || "");

    // 2. Category & Title
    const catEl = document.getElementById("post-category");
    if (catEl) catEl.innerText = post.category || "Real Estate Insights";

    const titleEl = document.getElementById("post-title");
    if (titleEl) titleEl.innerText = post.title;

    // 3. Author & Date — use initials avatar if no custom photo is set
    const authorAvatar = document.getElementById("author-avatar");
    const avatarSrc = post.author_avatar || post.authorAvatar || "";
    if (authorAvatar) {
        const useInitials = !avatarSrc || avatarSrc === "images/photo.jpeg" || avatarSrc === "";
        if (useInitials) {
            const authorName = post.author || "Bhavin Thakkar";
            const initials = authorName.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
            const parent = authorAvatar.parentElement;
            const span = document.createElement("span");
            span.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:#0D4A3E;color:#C5A880;font-weight:700;font-size:1rem;flex-shrink:0;";
            span.textContent = initials;
            parent.replaceChild(span, authorAvatar);
        } else {
            authorAvatar.src = avatarSrc;
            authorAvatar.onerror = () => {
                const parent = authorAvatar.parentElement;
                const span = document.createElement("span");
                span.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:#0D4A3E;color:#C5A880;font-weight:700;font-size:1rem;flex-shrink:0;";
                span.textContent = "BT";
                parent.replaceChild(span, authorAvatar);
            };
        }
    }

    const authorName = document.getElementById("author-name");
    if (authorName) authorName.innerText = post.author || "Bhavin Thakkar";

    const postDateEl = document.getElementById("post-date");
    if (postDateEl) {
        let displayDate = post.dateFormatted || post.date || "";
        try {
            const d = new Date(post.date);
            if (!isNaN(d)) displayDate = d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
        } catch(e) {}
        postDateEl.innerText = displayDate + (post.read_time ? ` · ${post.read_time}` : (post.readTime ? ` · ${post.readTime}` : " · 4 min read"));
    }

    // 4. Cover Image
    const coverEl = document.getElementById("post-cover");
    if (coverEl) {
        coverEl.src = coverImage;
        coverEl.alt = post.title;
        coverEl.onerror = () => { coverEl.src = "images/placeholder.png"; };
    }

    // 5. Body Content
    const bodyEl = document.getElementById("post-body");
    if (bodyEl) bodyEl.innerHTML = post.content || "";

    // 6. Social Share Links
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(post.title);
    const shareWa = document.getElementById("share-wa");
    if (shareWa) shareWa.href = `https://api.whatsapp.com/send?text=${text}%20${url}`;
    const shareLi = document.getElementById("share-li");
    if (shareLi) shareLi.href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    const shareTw = document.getElementById("share-tw");
    if (shareTw) shareTw.href = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    const shareFb = document.getElementById("share-fb");
    if (shareFb) shareFb.href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;

    // 7. Schema.org Article Structured Data (JSON-LD for Google SEO)
    const schemaEl = document.getElementById("blog-schema-json");
    if (schemaEl) {
        schemaEl.textContent = JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": post.title,
            "image": [coverImage],
            "datePublished": post.date,
            "dateModified": post.date,
            "author": [{ "@type": "Person", "name": post.author || "Bhavin Thakkar", "url": "https://bhavinrealestate.in" }],
            "publisher": { "@type": "Organization", "name": "Bhavin Real Estate", "url": "https://bhavinrealestate.in" },
            "description": post.seo_description || post.excerpt || ""
        });
    }

    // 8. Related Articles
    renderRelatedPosts(post.id, allPosts);
}

function renderRelatedPosts(currentId, posts) {
    const container = document.getElementById("related-posts-container");
    if (!container) return;

    const related = posts.filter(p => p.id !== currentId).slice(0, 2);
    container.innerHTML = "";

    related.forEach(post => {
        const coverImage = post.image || post.coverImage || "images/placeholder.png";
        const postLink = post.id
            ? `blog-post.html?id=${encodeURIComponent(post.id)}`
            : `blog-post.html?slug=${encodeURIComponent(post.slug || '')}`;

        let displayDate = post.dateFormatted || post.date || "";
        try {
            const d = new Date(post.date);
            if (!isNaN(d)) displayDate = d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
        } catch(e) {}

        const card = document.createElement("article");
        card.className = "blog-card";
        card.innerHTML = `
            <div class="blog-card-img-wrapper">
                <img src="${coverImage}" alt="${post.title}" class="blog-card-img" loading="lazy" onerror="this.src='images/placeholder.png'">
                <span class="blog-card-category">${post.category || "Insights"}</span>
            </div>
            <div class="blog-card-body">
                <div class="blog-card-date">${displayDate}</div>
                <h4 class="blog-card-title" style="font-size:1.1rem;">${post.title}</h4>
                <a href="${postLink}" class="blog-card-read-more" style="margin-top:10px;">
                    Read Article <i class="fas fa-arrow-right"></i>
                </a>
            </div>
        `;
        container.appendChild(card);
    });
}
