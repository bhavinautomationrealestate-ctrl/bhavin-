// supabase-client.js - Central Netlify CMS API Client (Replaced Supabase for 100% uptime, zero pausing)
// Bhavin Real Estate CMS — backed by /api/cms-api and /api/submit-lead (Netlify Functions + Netlify Blobs)

const CMS_API_BASE = "/api/cms-api";
const LEAD_API_URL = "/api/submit-lead";
const AUTH_TOKEN_KEY = "bre_cms_auth_token";
const AUTH_EMAIL_KEY = "bre_cms_auth_email";

function getStoredToken() {
    try {
        return localStorage.getItem(AUTH_TOKEN_KEY) || "";
    } catch {
        return "";
    }
}

function setStoredAuth(token, email) {
    try {
        if (token) {
            localStorage.setItem(AUTH_TOKEN_KEY, token);
            localStorage.setItem(AUTH_EMAIL_KEY, email || "");
        } else {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem(AUTH_EMAIL_KEY);
        }
    } catch {
        // Ignore storage errors
    }
}

async function apiRequest(action, { method = "GET", body = null, auth = false } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (auth) {
        const token = getStoredToken();
        if (!token) throw new Error("Not authenticated. Please sign in.");
        headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${CMS_API_BASE}?action=${encodeURIComponent(action)}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        if (res.status === 401 && auth) {
            setStoredAuth("", "");
        }
        throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
}

// ── Authentication API ──────────────────────────────────────────────────────────
async function adminSignIn(email, password) {
    const data = await apiRequest("login", {
        method: "POST",
        body: { email, password }
    });
    if (data.token && data.user) {
        setStoredAuth(data.token, data.user.email);
    }
    return data;
}

async function adminSignOut() {
    setStoredAuth("", "");
}

async function getAdminUser() {
    const token = getStoredToken();
    if (!token) return null;
    try {
        const data = await apiRequest("me", { auth: true });
        return data.user || null;
    } catch {
        setStoredAuth("", "");
        return null;
    }
}

// ── Properties API ─────────────────────────────────────────────────────────────
async function fetchPublicProperties(category = null) {
    try {
        const action = category && category !== "all"
            ? `properties&category=${encodeURIComponent(category)}`
            : "properties";
        const res = await fetch(`${CMS_API_BASE}?action=${action}`);
        if (!res.ok) return [];
        const data = await res.json();
        return data.items || [];
    } catch (err) {
        console.error("Error fetching properties:", err);
        return [];
    }
}

async function fetchFeaturedProperties() {
    try {
        const res = await fetch(`${CMS_API_BASE}?action=properties&featured=true`);
        if (!res.ok) return [];
        const data = await res.json();
        return data.items || [];
    } catch (err) {
        console.error("Error fetching featured properties:", err);
        return [];
    }
}

async function fetchPropertyByIdOrSlug(idOrSlug) {
    try {
        const res = await fetch(`${CMS_API_BASE}?action=property&id=${encodeURIComponent(idOrSlug)}`);
        if (!res.ok) return null;
        const data = await res.json();
        return data.item || null;
    } catch (err) {
        console.error("Error fetching property:", err);
        return null;
    }
}

async function adminFetchAllProperties() {
    const data = await apiRequest("admin-properties", { auth: true });
    return data.items || [];
}

async function adminSaveProperty(propertyData) {
    const data = await apiRequest("save-property", {
        method: "POST",
        body: propertyData,
        auth: true
    });
    return data.item;
}

async function adminDeleteProperty(id) {
    await apiRequest("delete-property", {
        method: "POST",
        body: { id },
        auth: true
    });
    return true;
}

// ── Blogs API ──────────────────────────────────────────────────────────────────
async function fetchPublicBlogs() {
    try {
        const res = await fetch(`${CMS_API_BASE}?action=blogs`);
        if (!res.ok) return [];
        const data = await res.json();
        return data.items || [];
    } catch (err) {
        console.error("Error fetching blogs:", err);
        return [];
    }
}

async function fetchBlogByIdOrSlug(idOrSlug) {
    try {
        const res = await fetch(`${CMS_API_BASE}?action=blog&id=${encodeURIComponent(idOrSlug)}`);
        if (!res.ok) return null;
        const data = await res.json();
        return data.item || null;
    } catch (err) {
        console.error("Error fetching blog:", err);
        return null;
    }
}

async function adminFetchAllBlogs() {
    const data = await apiRequest("admin-blogs", { auth: true });
    return data.items || [];
}

async function adminSaveBlog(blogData) {
    const data = await apiRequest("save-blog", {
        method: "POST",
        body: blogData,
        auth: true
    });
    return data.item;
}

async function adminDeleteBlog(id) {
    await apiRequest("delete-blog", {
        method: "POST",
        body: { id },
        auth: true
    });
    return true;
}

// ── Website Settings API ───────────────────────────────────────────────────────
async function fetchWebsiteSettings() {
    try {
        const res = await fetch(`${CMS_API_BASE}?action=settings`);
        if (!res.ok) return null;
        const data = await res.json();
        return data.item || null;
    } catch (err) {
        console.error("Error fetching website settings:", err);
        return null;
    }
}

async function adminSaveWebsiteSettings(settingsData) {
    const data = await apiRequest("save-settings", {
        method: "POST",
        body: settingsData,
        auth: true
    });
    return data.item;
}

// ── Leads / Enquiries API ─────────────────────────────────────────────────────
async function submitPublicLead(leadData, options = {}) {
    const res = await fetch(LEAD_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadData),
        keepalive: !!options.keepalive
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
        throw new Error(data.error || `Lead submission failed (${res.status})`);
    }
    return data;
}

async function adminFetchAllLeads() {
    const data = await apiRequest("admin-leads", { auth: true });
    return data.items || [];
}

async function adminUpdateLeadStatus(id, status, notes = null) {
    const data = await apiRequest("update-lead-status", {
        method: "POST",
        body: { id, status, notes },
        auth: true
    });
    return data.item;
}

// ── File / Image Upload to Netlify Blobs ───────────────────────────────────────
function fileToCompressedBase64(file, maxDim = 1600, quality = 0.85) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read file."));
        reader.onload = () => {
            const result = String(reader.result || "");
            if (!file.type.startsWith("image/") || file.size <= 900 * 1024) {
                const base64 = result.split(",")[1] || "";
                return resolve({ base64, contentType: file.type || "image/jpeg" });
            }
            const img = new Image();
            img.onerror = () => {
                const base64 = result.split(",")[1] || "";
                resolve({ base64, contentType: file.type || "image/jpeg" });
            };
            img.onload = () => {
                let { width, height } = img;
                if (width > maxDim || height > maxDim) {
                    const ratio = Math.min(maxDim / width, maxDim / height);
                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);
                }
                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                const outType = file.type === "image/png" ? "image/png" : "image/jpeg";
                const dataUrl = canvas.toDataURL(outType, quality);
                resolve({ base64: dataUrl.split(",")[1] || "", contentType: outType });
            };
            img.src = result;
        };
        reader.readAsDataURL(file);
    });
}

async function adminUploadMedia(file, folder = "properties") {
    const { base64, contentType } = await fileToCompressedBase64(file);
    const data = await apiRequest("upload-media", {
        method: "POST",
        body: {
            filename: file.name || "upload.jpg",
            contentType,
            base64,
            folder
        },
        auth: true
    });
    return data.url;
}
