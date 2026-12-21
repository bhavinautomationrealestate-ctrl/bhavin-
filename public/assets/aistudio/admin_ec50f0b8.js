// admin.js - Interactive Controller for Bhavin Real Estate CMS Dashboard

let uploadedPropertyImages = [];
let uploadedBlogImage = "";

document.addEventListener("DOMContentLoaded", async () => {
    initAuth();
    initNavigation();
    initPropertyForm();
    initBlogForm();
    initSettingsForm();
});

// ── 1. Authentication ─────────────────────────────────────────────────────────
async function initAuth() {
    const loginForm = document.getElementById("admin-login-form");
    const errorMsg = document.getElementById("login-error-msg");
    const loginBtn = document.getElementById("login-submit-btn");
    const authContainer = document.getElementById("auth-container");
    const appLayout = document.getElementById("app-layout");
    const logoutBtn = document.getElementById("logout-btn");
    const userEmailEl = document.getElementById("sidebar-user-email");

    // Check if user is already logged in
    const user = await getAdminUser();
    if (user) {
        authContainer.style.display = "none";
        appLayout.style.display = "flex";
        if (userEmailEl) userEmailEl.textContent = user.email;
        loadDashboardData();
    } else {
        authContainer.style.display = "flex";
        appLayout.style.display = "none";
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("login-email").value.trim();
            const password = document.getElementById("login-password").value;

            errorMsg.style.display = "none";
            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';

            try {
                const data = await adminSignIn(email, password);
                if (data.user) {
                    authContainer.style.display = "none";
                    appLayout.style.display = "flex";
                    if (userEmailEl) userEmailEl.textContent = data.user.email;
                    loadDashboardData();
                }
            } catch (err) {
                errorMsg.textContent = err.message || "Invalid login credentials.";
                errorMsg.style.display = "block";
            } finally {
                loginBtn.disabled = false;
                loginBtn.innerHTML = '<i class="fas fa-lock-open"></i> Sign In to Dashboard';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            await adminSignOut();
            window.location.reload();
        });
    }
}

// ── 2. Navigation ─────────────────────────────────────────────────────────────
function initNavigation() {
    const navItems = document.querySelectorAll(".sidebar-nav .nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", () => {
            const viewName = item.getAttribute("data-view");
            switchView(viewName);
        });
    });
}

function switchView(viewName) {
    document.querySelectorAll(".sidebar-nav .nav-item").forEach(el => {
        el.classList.toggle("active", el.getAttribute("data-view") === viewName);
    });

    document.querySelectorAll(".cms-view").forEach(v => v.style.display = "none");
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.style.display = "block";

    const headings = {
        dashboard: "Dashboard Overview",
        properties: "Property Inventory Management",
        blogs: "Blog Articles & Market Insights",
        leads: "Client Inquiries & CRM",
        settings: "Website Information & SEO Settings"
    };
    const headingEl = document.getElementById("page-heading");
    if (headingEl) headingEl.textContent = headings[viewName] || "Dashboard";

    // Refresh view specific data
    if (viewName === "dashboard") loadDashboardData();
    if (viewName === "properties") loadPropertiesTable();
    if (viewName === "blogs") loadBlogsTable();
    if (viewName === "leads") loadLeadsTable();
    if (viewName === "settings") loadSettingsData();
}

// ── 3. Dashboard Overview ──────────────────────────────────────────────────────
async function loadDashboardData() {
    try {
        const [props, blogs, leads] = await Promise.all([
            adminFetchAllProperties(),
            adminFetchAllBlogs(),
            adminFetchAllLeads()
        ]);

        document.getElementById("stat-total-props").textContent = props.length;
        document.getElementById("stat-featured-props").textContent = props.filter(p => p.is_featured).length;
        document.getElementById("stat-total-blogs").textContent = blogs.length;
        document.getElementById("stat-new-leads").textContent = leads.filter(l => l.status === "New").length;
    } catch (err) {
        console.error("Error loading dashboard stats:", err);
    }
}

// ── 4. Properties Management ───────────────────────────────────────────────────
async function loadPropertiesTable() {
    const tbody = document.getElementById("properties-table-body");
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px;"><i class="fas fa-spinner fa-spin"></i> Loading properties...</td></tr>';

    try {
        const props = await adminFetchAllProperties();
        if (props.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--admin-text-muted);">No properties found. Add your first property!</td></tr>';
            return;
        }

        tbody.innerHTML = "";
        props.forEach(p => {
            const tr = document.createElement("tr");
            const thumb = p.cover_image || (p.images && p.images[0]) || "images/placeholder.png";
            const featuredBadge = p.is_featured 
                ? '<span class="badge badge-warning"><i class="fas fa-star"></i> Featured</span>' 
                : '<span style="color:var(--admin-text-muted); font-size:12px;">Standard</span>';
            
            const statusClass = p.status === "Available" ? "badge-success" : "badge-info";

            tr.innerHTML = `
                <td>
                    <img src="${thumb}" style="width: 54px; height: 42px; object-fit: cover; border-radius: 6px;" onerror="this.src='images/placeholder.png'">
                </td>
                <td>
                    <strong style="color: var(--admin-primary);">${p.title}</strong>
                    <div style="font-size: 12px; color: var(--admin-text-muted);">${p.location}</div>
                </td>
                <td>${p.bhk}</td>
                <td><strong>${p.rent_display || '₹' + p.rent + 'L'}</strong></td>
                <td><span class="badge ${statusClass}">${p.status || 'Available'}</span></td>
                <td>${featuredBadge}</td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button class="btn btn-secondary btn-sm" onclick="editProperty(${p.id})"><i class="fas fa-edit"></i></button>
                        <a href="property-${p.id}.html" target="_blank" class="btn btn-secondary btn-sm" title="Preview"><i class="fas fa-eye"></i></a>
                        <button class="btn btn-danger btn-sm" onclick="deleteProperty(${p.id}, '${p.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--admin-danger);">Error loading properties: ${err.message}</td></tr>`;
    }
}

function openPropertyForm(editData = null) {
    document.getElementById("properties-list-container").style.display = "none";
    document.getElementById("property-form-container").style.display = "block";
    const form = document.getElementById("property-editor-form");
    form.reset();
    uploadedPropertyImages = [];
    renderImagesPreview();

    const titleEl = document.getElementById("property-form-title");
    if (editData) {
        titleEl.innerHTML = `<i class="fas fa-edit"></i> Edit Property (ID: ${editData.id})`;
        document.getElementById("prop-id").value = editData.id;
        document.getElementById("prop-title").value = editData.title || "";
        document.getElementById("prop-bhk").value = editData.bhk || "2 BHK";
        document.getElementById("prop-category").value = editData.category || "2bhk";
        document.getElementById("prop-location").value = editData.location || "";
        document.getElementById("prop-carpet").value = editData.carpet_area || "";
        document.getElementById("prop-rent").value = editData.rent || "";
        document.getElementById("prop-deposit").value = editData.deposit || "";
        document.getElementById("prop-furnishing").value = editData.furnishing || "Furnished";
        document.getElementById("prop-status").value = editData.status || "Available";
        document.getElementById("prop-tenant-notes").value = editData.tenant_notes || "";
        document.getElementById("prop-highlights").value = Array.isArray(editData.highlights) ? editData.highlights.join(", ") : "";
        document.getElementById("prop-furniture").value = Array.isArray(editData.furniture_amenities) ? editData.furniture_amenities.join(", ") : "";
        document.getElementById("prop-is-featured").checked = !!editData.is_featured;
        document.getElementById("prop-is-published").checked = editData.is_published !== false;
        
        uploadedPropertyImages = Array.isArray(editData.images) && editData.images.length > 0 
            ? editData.images 
            : (editData.cover_image ? [editData.cover_image] : []);
        renderImagesPreview();
    } else {
        titleEl.innerHTML = `<i class="fas fa-plus-circle"></i> Add New Property`;
        document.getElementById("prop-id").value = "";
    }
}

function closePropertyForm() {
    document.getElementById("property-form-container").style.display = "none";
    document.getElementById("properties-list-container").style.display = "block";
    loadPropertiesTable();
}

function initPropertyForm() {
    const fileInput = document.getElementById("prop-image-file");
    const form = document.getElementById("property-editor-form");
    const statusMsg = document.getElementById("prop-save-status");
    const saveBtn = document.getElementById("save-property-btn");

    if (fileInput) {
        fileInput.addEventListener("change", async () => {
            if (!fileInput.files || fileInput.files.length === 0) return;
            for (const file of fileInput.files) {
                try {
                    const url = await adminUploadMedia(file, "properties");
                    uploadedPropertyImages.push(url);
                } catch (err) {
                    alert("Failed to upload image: " + err.message);
                }
            }
            renderImagesPreview();
            fileInput.value = "";
        });
    }

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            statusMsg.style.display = "none";
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

            const id = document.getElementById("prop-id").value;
            const rentVal = parseFloat(document.getElementById("prop-rent").value) || 0;
            const title = document.getElementById("prop-title").value.trim();
            const location = document.getElementById("prop-location").value.trim();

            const highlightsRaw = document.getElementById("prop-highlights").value;
            const highlights = highlightsRaw.split(",").map(s => s.trim()).filter(Boolean);

            const furnitureRaw = document.getElementById("prop-furniture").value;
            const furniture = furnitureRaw.split(",").map(s => s.trim()).filter(Boolean);

            const payload = {
                title,
                location,
                bhk: document.getElementById("prop-bhk").value,
                category: document.getElementById("prop-category").value,
                carpet_area: document.getElementById("prop-carpet").value.trim(),
                rent: rentVal,
                rent_display: `₹${rentVal}L`,
                deposit: document.getElementById("prop-deposit").value.trim(),
                furnishing: document.getElementById("prop-furnishing").value,
                status: document.getElementById("prop-status").value,
                tenant_notes: document.getElementById("prop-tenant-notes").value.trim(),
                highlights,
                furniture_amenities: furniture,
                images: uploadedPropertyImages,
                cover_image: uploadedPropertyImages[0] || "images/placeholder.png",
                is_featured: document.getElementById("prop-is-featured").checked,
                is_published: document.getElementById("prop-is-published").checked
            };

            if (id) payload.id = parseInt(id);

            try {
                await adminSaveProperty(payload);
                statusMsg.className = "badge badge-success";
                statusMsg.textContent = "Property saved successfully!";
                statusMsg.style.display = "inline-block";
                setTimeout(() => closePropertyForm(), 1200);
            } catch (err) {
                statusMsg.className = "badge badge-danger";
                statusMsg.textContent = "Error saving property: " + err.message;
                statusMsg.style.display = "inline-block";
            } finally {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Property Listing';
            }
        });
    }
}

function renderImagesPreview() {
    const grid = document.getElementById("prop-images-preview");
    if (!grid) return;
    grid.innerHTML = "";
    uploadedPropertyImages.forEach((imgUrl, idx) => {
        const div = document.createElement("div");
        div.className = "image-preview-item";
        div.innerHTML = `
            <img src="${imgUrl}" alt="Property Image">
            <button type="button" class="remove-img-btn" onclick="removePropertyImage(${idx})">&times;</button>
        `;
        grid.appendChild(div);
    });
}

window.removePropertyImage = function(idx) {
    uploadedPropertyImages.splice(idx, 1);
    renderImagesPreview();
};

window.editProperty = async function(id) {
    try {
        const prop = await fetchPropertyByIdOrSlug(id);
        if (prop) openPropertyForm(prop);
    } catch (err) {
        alert("Error loading property: " + err.message);
    }
};

window.deleteProperty = async function(id, title) {
    if (!confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) return;
    try {
        await adminDeleteProperty(id);
        loadPropertiesTable();
    } catch (err) {
        alert("Error deleting property: " + err.message);
    }
};

// ── 5. Blogs Management ────────────────────────────────────────────────────────
async function loadBlogsTable() {
    const tbody = document.getElementById("blogs-table-body");
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:30px;"><i class="fas fa-spinner fa-spin"></i> Loading articles...</td></tr>';

    try {
        const blogs = await adminFetchAllBlogs();
        if (blogs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:30px; color:var(--admin-text-muted);">No blog posts found. Write your first article!</td></tr>';
            return;
        }

        tbody.innerHTML = "";
        blogs.forEach(b => {
            const tr = document.createElement("tr");
            const thumb = b.image || "images/placeholder.png";
            tr.innerHTML = `
                <td><img src="${thumb}" style="width: 54px; height: 42px; object-fit: cover; border-radius: 6px;" onerror="this.src='images/placeholder.png'"></td>
                <td><strong style="color: var(--admin-primary);">${b.title}</strong></td>
                <td>${b.category || 'General'}</td>
                <td>${b.date || ''}</td>
                <td><span class="badge badge-success">Published</span></td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button class="btn btn-secondary btn-sm" onclick="editBlog('${b.id}')"><i class="fas fa-edit"></i></button>
                        <a href="blog-post.html?id=${b.id}" target="_blank" class="btn btn-secondary btn-sm" title="Preview"><i class="fas fa-eye"></i></a>
                        <button class="btn btn-danger btn-sm" onclick="deleteBlog('${b.id}', '${b.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--admin-danger);">Error loading blogs: ${err.message}</td></tr>`;
    }
}

function openBlogForm(editData = null) {
    document.getElementById("blogs-list-container").style.display = "none";
    document.getElementById("blog-form-container").style.display = "block";
    const form = document.getElementById("blog-editor-form");
    form.reset();
    uploadedBlogImage = "";
    document.getElementById("blog-image-preview").innerHTML = "";

    const titleEl = document.getElementById("blog-form-title");
    if (editData) {
        titleEl.innerHTML = `<i class="fas fa-edit"></i> Edit Article`;
        document.getElementById("blog-id").value = editData.id;
        document.getElementById("blog-title").value = editData.title || "";
        document.getElementById("blog-category").value = editData.category || "";
        document.getElementById("blog-date").value = editData.date || new Date().toISOString().split("T")[0];
        document.getElementById("blog-excerpt").value = editData.excerpt || "";
        document.getElementById("blog-content").value = editData.content || "";
        if (editData.image) {
            uploadedBlogImage = editData.image;
            document.getElementById("blog-image-preview").innerHTML = `<img src="${uploadedBlogImage}" style="max-height:120px; border-radius:8px;">`;
        }
    } else {
        titleEl.innerHTML = `<i class="fas fa-pen-nib"></i> Write Blog Post`;
        document.getElementById("blog-id").value = "";
        document.getElementById("blog-date").value = new Date().toISOString().split("T")[0];
    }
}

function closeBlogForm() {
    document.getElementById("blog-form-container").style.display = "none";
    document.getElementById("blogs-list-container").style.display = "block";
    loadBlogsTable();
}

function initBlogForm() {
    const fileInput = document.getElementById("blog-image-file");
    const form = document.getElementById("blog-editor-form");
    const statusMsg = document.getElementById("blog-save-status");
    const saveBtn = document.getElementById("save-blog-btn");

    if (fileInput) {
        fileInput.addEventListener("change", async () => {
            if (!fileInput.files || fileInput.files.length === 0) return;
            try {
                uploadedBlogImage = await adminUploadMedia(fileInput.files[0], "blogs");
                document.getElementById("blog-image-preview").innerHTML = `<img src="${uploadedBlogImage}" style="max-height:120px; border-radius:8px;">`;
            } catch (err) {
                alert("Image upload error: " + err.message);
            }
        });
    }

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            statusMsg.style.display = "none";
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publishing...';

            const id = document.getElementById("blog-id").value;
            const payload = {
                title: document.getElementById("blog-title").value.trim(),
                category: document.getElementById("blog-category").value.trim(),
                date: document.getElementById("blog-date").value,
                excerpt: document.getElementById("blog-excerpt").value.trim(),
                content: document.getElementById("blog-content").value.trim(),
                image: uploadedBlogImage || "images/placeholder.png",
                is_published: true
            };
            if (id) payload.id = id;

            try {
                await adminSaveBlog(payload);
                statusMsg.className = "badge badge-success";
                statusMsg.textContent = "Article published successfully!";
                statusMsg.style.display = "inline-block";
                setTimeout(() => closeBlogForm(), 1200);
            } catch (err) {
                statusMsg.className = "badge badge-danger";
                statusMsg.textContent = "Error: " + err.message;
                statusMsg.style.display = "inline-block";
            } finally {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Publish Article';
            }
        });
    }
}

window.editBlog = async function(id) {
    try {
        const blog = await fetchBlogByIdOrSlug(id);
        if (blog) openBlogForm(blog);
    } catch (err) {
        alert("Error loading blog: " + err.message);
    }
};

window.deleteBlog = async function(id, title) {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
        await adminDeleteBlog(id);
        loadBlogsTable();
    } catch (err) {
        alert("Error deleting article: " + err.message);
    }
};

// ── 6. Leads CRM ──────────────────────────────────────────────────────────────
let cachedLeads = [];

async function loadLeadsTable() {
    const tbody = document.getElementById("leads-table-body");
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:30px;"><i class="fas fa-spinner fa-spin"></i> Loading client inquiries...</td></tr>';

    try {
        const leads = await adminFetchAllLeads();
        cachedLeads = leads;
        if (leads.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:30px; color:var(--admin-text-muted);">No inquiries yet.</td></tr>';
            return;
        }

        tbody.innerHTML = "";
        leads.forEach(l => {
            const tr = document.createElement("tr");
            const d = new Date(l.created_at || l.submittedAt || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
            tr.innerHTML = `
                <td><small style="color:var(--admin-text-muted);">${d}</small><br><span class="badge badge-info" style="font-size:10px; margin-top:4px;">${l.source || 'Website'}</span></td>
                <td><strong>${l.name || 'Visitor'}</strong><br><small style="color:var(--admin-text-muted);">${l.email || ''}</small></td>
                <td><a href="tel:${l.phone}" style="color:var(--admin-primary); font-weight:600;"><i class="fas fa-phone"></i> ${l.phone || 'N/A'}</a></td>
                <td>${l.location || 'N/A'}<br><small style="color:var(--admin-text-muted);">${l.config || ''} • ${l.budget || ''}</small></td>
                <td><small>${l.message || 'General Enquiry'}</small></td>
                <td>
                    <select class="form-control" style="font-size:12px; padding:4px 8px; width:110px;" onchange="updateLeadStatus('${l.id}', this.value)">
                        <option value="New" ${l.status === 'New' ? 'selected' : ''}>New</option>
                        <option value="Contacted" ${l.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
                        <option value="Follow-up" ${l.status === 'Follow-up' ? 'selected' : ''}>Follow-up</option>
                        <option value="Closed" ${l.status === 'Closed' ? 'selected' : ''}>Closed</option>
                    </select>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--admin-danger);">Error loading leads: ${err.message}</td></tr>`;
    }
}

window.exportLeadsCSV = function() {
    if (!cachedLeads || cachedLeads.length === 0) {
        alert("No leads to export yet.");
        return;
    }
    const headers = ["Date", "Name", "Phone", "Email", "Location", "Config", "Budget", "Message", "Source", "Status"];
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = [
        headers.join(","),
        ...cachedLeads.map(l => [
            l.created_at || l.submittedAt || "",
            l.name || "",
            l.phone || "",
            l.email || "",
            l.location || "",
            l.config || "",
            l.budget || "",
            l.message || "",
            l.source || "",
            l.status || "New"
        ].map(escapeCell).join(","))
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bhavin-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

window.updateLeadStatus = async function(id, status) {
    try {
        await adminUpdateLeadStatus(id, status);
    } catch (err) {
        alert("Failed to update status: " + err.message);
    }
};

// ── 7. Website Settings ────────────────────────────────────────────────────────
async function loadSettingsData() {
    try {
        const s = await fetchWebsiteSettings();
        if (!s) return;

        document.getElementById("set-business-name").value = s.business_name || "";
        document.getElementById("set-tagline").value = s.tagline || "";
        document.getElementById("set-phone").value = s.phone || "";
        document.getElementById("set-whatsapp").value = s.whatsapp || "";
        document.getElementById("set-email").value = s.email || "";
        document.getElementById("set-rera").value = s.rera_id || "";
        document.getElementById("set-address").value = s.address || "";
        document.getElementById("set-hero-title").value = s.hero_title || "";
        document.getElementById("set-hero-desc").value = s.hero_desc || "";
    } catch (err) {
        console.error("Error loading settings:", err);
    }
}

function initSettingsForm() {
    const form = document.getElementById("website-settings-form");
    const statusMsg = document.getElementById("settings-save-status");
    const saveBtn = document.getElementById("save-settings-btn");

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            statusMsg.style.display = "none";
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

            const payload = {
                business_name: document.getElementById("set-business-name").value.trim(),
                tagline: document.getElementById("set-tagline").value.trim(),
                phone: document.getElementById("set-phone").value.trim(),
                whatsapp: document.getElementById("set-whatsapp").value.trim(),
                email: document.getElementById("set-email").value.trim(),
                rera_id: document.getElementById("set-rera").value.trim(),
                address: document.getElementById("set-address").value.trim(),
                hero_title: document.getElementById("set-hero-title").value.trim(),
                hero_desc: document.getElementById("set-hero-desc").value.trim()
            };

            try {
                await adminSaveWebsiteSettings(payload);
                statusMsg.className = "badge badge-success";
                statusMsg.textContent = "Website settings updated successfully! Live website will reflect changes immediately.";
                statusMsg.style.display = "inline-block";
            } catch (err) {
                statusMsg.className = "badge badge-danger";
                statusMsg.textContent = "Error saving settings: " + err.message;
                statusMsg.style.display = "inline-block";
            } finally {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Website Settings';
            }
        });
    }
}
