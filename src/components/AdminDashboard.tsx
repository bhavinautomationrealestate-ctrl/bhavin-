import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Building2,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import type {
  AvailabilityStatus,
  BlogPost,
  ClosedMandate,
  Lead,
  LeadStatus,
  LeadType,
  Property,
  PropertyCategory,
  PropertyTag,
  SiteBackupData,
  SiteSettings,
  Testimonial,
} from '../types';
import { buildWhatsAppUrl, escapeCsvCell, formatDateLong, formatPropertyRentDisplay, formatRent, sanitizePhone } from '../utils/format';
import { EDITORIAL_PHOTO_PRESETS, resolvePropertyImage } from '../utils/propertyImages';
import { deleteMediaBlob, saveMediaBlob } from '../utils/mediaStore';
import { buildBackupPayload } from '../utils/storage';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminAiStudioTab } from './AdminAiStudioTab';
import { AdminSiteEditorTab } from './AdminSiteEditorTab';
import { AdminTrackRecordTab } from './AdminTrackRecordTab';
import { PropertyVideoPlayer } from './PropertyVideoPlayer';

type AdminTab = 'dashboard' | 'properties' | 'reels' | 'micro-markets' | 'blogs' | 'leads' | 'settings' | 'site-editor' | 'ai-studio' | 'track-record';

const ALL_PROPERTY_TAGS: PropertyTag[] = ['Sea View', 'Pet-Friendly', 'Vaastu', 'EV Ready'];
const ALL_LEAD_TYPES: LeadType[] = [
  'Curated Shortlist',
  'Private Portfolio',
  'Matchmaker',
  'Landlord Mandate',
  'Property Inquiry',
];

interface AdminDashboardProps {
  properties: Property[];
  blogs: BlogPost[];
  leads: Lead[];
  settings: SiteSettings;
  closings: ClosedMandate[];
  testimonials: Testimonial[];
  authToken: string;
  adminEmail: string;
  onAuthenticated: (token: string, email: string) => void;
  onLogout: () => void;
  onSaveProperty: (property: Property) => void;
  onQuickUpdateProperty?: (id: string, patch: Partial<Property>) => void;
  onReorderProperty?: (id: string, direction: 'up' | 'down') => void;
  onDeleteProperty: (id: string) => void;
  onTogglePropertyFeatured: (id: string) => void;
  onSaveBlog: (post: BlogPost) => void;
  onDeleteBlog: (id: string) => void;
  onUpdateLeadStatus: (id: string, status: LeadStatus) => void;
  onUpdateLeadNotes?: (id: string, internalNotes: string) => void;
  onDeleteLead: (id: string) => void;
  onSaveSettings: (settings: SiteSettings) => void;
  onSaveClosings: (items: ClosedMandate[]) => void;
  onSaveTestimonials: (items: Testimonial[]) => void;
  onImportBackup: (data: SiteBackupData) => void;
  onResetDefaults: () => void;
  onViewPublicSite: () => void;
}

const EMPTY_PROPERTY: Property = {
  id: '',
  title: '',
  category: '2bhk',
  location: '',
  bhk: '2 BHK',
  carpet: '',
  deposit: '3 months',
  furnishing: 'Furnished',
  availability: 'Available',
  tenantNotes: '',
  rent: 1.5,
  image: '',
  highlights: [],
  tenantPreferences: [],
  furnitureInclusions: [],
  featured: true,
  published: true,
};

const EMPTY_BLOG: BlogPost = {
  id: '',
  title: '',
  slug: '',
  excerpt: '',
  coverImage: '',
  date: new Date().toISOString().slice(0, 10),
  author: 'Bhavin Thakkar',
  authorRole: 'Hyperlocal Luxury Real Estate Broker',
  category: 'Market Insights',
  readTime: '4 min read',
  metaTitle: '',
  metaDescription: '',
  content: '',
  published: true,
};

function resizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Could not decode image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard({
  properties,
  blogs,
  leads,
  settings,
  closings,
  testimonials,
  authToken,
  adminEmail,
  onAuthenticated,
  onLogout,
  onSaveProperty,
  onQuickUpdateProperty,
  onReorderProperty,
  onDeleteProperty,
  onTogglePropertyFeatured,
  onSaveBlog,
  onDeleteBlog,
  onUpdateLeadStatus,
  onUpdateLeadNotes,
  onDeleteLead,
  onSaveSettings,
  onSaveClosings,
  onSaveTestimonials,
  onImportBackup,
  onResetDefaults,
  onViewPublicSite,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [highlightsText, setHighlightsText] = useState('');
  const [prefsText, setPrefsText] = useState('');
  const [furnitureText, setFurnitureText] = useState('');
  const [propSearch, setPropSearch] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [aiCopyLoading, setAiCopyLoading] = useState(false);
  const [confirmDeleteProp, setConfirmDeleteProp] = useState<string | null>(null);

  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [confirmDeleteBlog, setConfirmDeleteBlog] = useState<string | null>(null);

  const [leadStatusFilter, setLeadStatusFilter] = useState<'All' | LeadStatus>('All');
  const [leadTypeFilter, setLeadTypeFilter] = useState<'All' | LeadType>('All');
  const [leadSearch, setLeadSearch] = useState('');
  const [aiReplyLead, setAiReplyLead] = useState<Lead | null>(null);
  const [aiReplyText, setAiReplyText] = useState('');
  const [aiReplyLoading, setAiReplyLoading] = useState(false);

  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [toast, setToast] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const filteredProps = useMemo(() => {
    const q = propSearch.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.bhk.toLowerCase().includes(q)
    );
  }, [properties, propSearch]);

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return leads.filter((l) => {
      if (leadStatusFilter !== 'All' && l.status !== leadStatusFilter) return false;
      if (leadTypeFilter !== 'All' && (l.leadType || 'Curated Shortlist') !== leadTypeFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.message.toLowerCase().includes(q) ||
        (l.internalNotes || '').toLowerCase().includes(q)
      );
    });
  }, [leads, leadStatusFilter, leadTypeFilter, leadSearch]);

  const openPropertyEditor = (prop?: Property) => {
    const next = prop ? { ...prop } : { ...EMPTY_PROPERTY, id: String(Date.now()).slice(-4) };
    setEditingProperty(next);
    setHighlightsText(next.highlights.join(', '));
    setPrefsText(next.tenantPreferences.join(', '));
    setFurnitureText(next.furnitureInclusions.join(', '));
    setActiveTab('properties');
  };

  const handlePropertyImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProperty) return;
    try {
      const dataUrl = await resizeImageFile(file);
      setEditingProperty({ ...editingProperty, image: dataUrl });
      showNotice('Photo uploaded and ready to save.');
    } catch {
      showNotice('Could not read that image file.');
    }
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !editingProperty) return;
    try {
      const urls = await Promise.all(files.map((file) => resizeImageFile(file)));
      const nextGallery = [...(editingProperty.gallery || []), ...urls];
      setEditingProperty({ ...editingProperty, gallery: nextGallery });
      showNotice(`${urls.length} gallery photo${urls.length > 1 ? 's' : ''} added.`);
      e.target.value = '';
    } catch {
      showNotice('Could not read one or more image files.');
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim();
    if (!trimmed || !editingProperty) return;
    const nextGallery = [...(editingProperty.gallery || []), trimmed];
    setEditingProperty({ ...editingProperty, gallery: nextGallery });
    setGalleryUrlInput('');
    showNotice('Gallery image URL added.');
  };

  const handleRemoveGalleryPhoto = (idx: number) => {
    if (!editingProperty) return;
    const nextGallery = (editingProperty.gallery || []).filter((_, i) => i !== idx);
    setEditingProperty({ ...editingProperty, gallery: nextGallery });
  };

  const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProperty) return;
    if (file.size > 35 * 1024 * 1024) {
      showNotice('Please pick a video under 35 MB or paste a YouTube/Vimeo link.');
      e.target.value = '';
      return;
    }
    setUploadingVideo(true);
    try {
      const ref = await saveMediaBlob(file);
      const nextVideos = [...(editingProperty.videos || []), ref];
      setEditingProperty({ ...editingProperty, videos: nextVideos });
      showNotice('Video saved in media library.');
    } catch {
      showNotice('Could not store that video file.');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const handleAddVideoUrl = () => {
    const trimmed = videoUrlInput.trim();
    if (!trimmed || !editingProperty) return;
    setEditingProperty({ ...editingProperty, videos: [...(editingProperty.videos || []), trimmed] });
    setVideoUrlInput('');
    showNotice('Video link attached.');
  };

  const handleRemoveVideo = (idx: number) => {
    if (!editingProperty) return;
    const target = (editingProperty.videos || [])[idx];
    if (target && target.startsWith('idb:')) void deleteMediaBlob(target);
    setEditingProperty({
      ...editingProperty,
      videos: (editingProperty.videos || []).filter((_, i) => i !== idx),
    });
  };

  const handleDuplicateProperty = (prop: Property) => {
    const copy: Property = {
      ...prop,
      id: String(Date.now()).slice(-4),
      title: `${prop.title} (Copy)`,
      published: false,
    };
    onSaveProperty(copy);
    showNotice('Listing duplicated as Draft.');
  };

  const handleAiFillProperty = async () => {
    if (!editingProperty) return;
    setAiCopyLoading(true);
    try {
      const res = await fetch('/api/ai/listing-copy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title: editingProperty.title,
          location: editingProperty.location,
          bhk: editingProperty.bhk,
          carpet: editingProperty.carpet,
          rent: editingProperty.rent,
          notes: editingProperty.tenantNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice(data?.error || 'Could not generate AI copy.');
        return;
      }
      if (Array.isArray(data.highlights) && data.highlights.length > 0) {
        setHighlightsText(data.highlights.join(', '));
      }
      if (data.tenantNotes) {
        setEditingProperty({ ...editingProperty, tenantNotes: String(data.tenantNotes) });
      }
      showNotice('AI highlights and note drafted.');
    } catch {
      showNotice('Network error contacting AI Studio.');
    } finally {
      setAiCopyLoading(false);
    }
  };

  const handleAiLeadReply = async (lead: Lead) => {
    setAiReplyLead(lead);
    setAiReplyText('');
    setAiReplyLoading(true);
    try {
      const res = await fetch('/api/ai/lead-reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ lead, properties }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiReplyText(data?.error || 'Could not draft reply.');
      } else {
        setAiReplyText(String(data.reply || ''));
      }
    } catch {
      setAiReplyText('Connection error while drafting reply.');
    } finally {
      setAiReplyLoading(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordStatus('');
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordStatus(data?.error || 'Could not update passcode.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setPasswordStatus('Admin passcode updated successfully.');
    } catch {
      setPasswordStatus('Network error while updating passcode.');
    }
  };

  const handleExportFullBackup = () => {
    const json = buildBackupPayload({ properties, blogs, leads, settings, closings, testimonials });
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bhavin-real-estate-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('Full backup JSON downloaded.');
  };

  const handleImportFullBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<SiteBackupData>;
      if (!Array.isArray(parsed.properties) || !parsed.settings) {
        showNotice('Invalid backup file format.');
        return;
      }
      onImportBackup({
        exportedAt: parsed.exportedAt || new Date().toISOString(),
        properties: parsed.properties,
        blogs: Array.isArray(parsed.blogs) ? parsed.blogs : blogs,
        leads: Array.isArray(parsed.leads) ? parsed.leads : leads,
        settings: parsed.settings,
        closings: Array.isArray(parsed.closings) ? parsed.closings : closings,
        testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : testimonials,
      });
      setSettingsDraft(parsed.settings);
      showNotice('Backup restored successfully.');
    } catch {
      showNotice('Could not read that backup JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSavePropertySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingProperty) return;
    const splitList = (val: string) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    onSaveProperty({
      ...editingProperty,
      id: editingProperty.id.trim() || String(Date.now()).slice(-4),
      title: editingProperty.title.trim(),
      location: editingProperty.location.trim(),
      carpet: editingProperty.carpet.trim(),
      highlights: splitList(highlightsText),
      tenantPreferences: splitList(prefsText),
      furnitureInclusions: splitList(furnitureText),
    });
    setEditingProperty(null);
    showNotice('Property listing saved.');
  };

  const openBlogEditor = (post?: BlogPost) => {
    const next = post ? { ...post } : { ...EMPTY_BLOG, id: `post-${Date.now()}` };
    setEditingBlog(next);
    setActiveTab('blogs');
  };

  const handleBlogImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBlog) return;
    try {
      const dataUrl = await resizeImageFile(file);
      setEditingBlog({ ...editingBlog, coverImage: dataUrl });
      showNotice('Cover image attached.');
    } catch {
      showNotice('Could not read that image file.');
    }
  };

  const handleSaveBlogSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;
    const slug =
      editingBlog.slug.trim() ||
      editingBlog.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    onSaveBlog({
      ...editingBlog,
      slug,
      metaTitle: editingBlog.metaTitle || `${editingBlog.title} | ${settings.businessName}`,
      metaDescription: editingBlog.metaDescription || editingBlog.excerpt,
    });
    setEditingBlog(null);
    showNotice('Journal article saved.');
  };

  const handleSettingsSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveSettings(settingsDraft);
    showNotice('Website settings saved.');
  };

  const exportLeadsCsv = () => {
    const header = ['Date', 'Name', 'Phone', 'Email', 'Location', 'Config', 'Budget', 'Status', 'Source', 'Message'];
    const rows = leads.map((l) =>
      [l.createdAt, l.name, l.phone, l.email, l.location, l.config, l.budget, l.status, l.source, l.message]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bhavin-real-estate-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!authToken) {
    return (
      <AdminAuthGate
        settings={settings}
        onAuthenticated={onAuthenticated}
        onBackHome={onViewPublicSite}
      />
    );
  }

  const featuredCount = properties.filter((p) => p.featured).length;
  const publishedBlogs = blogs.filter((b) => b.published).length;
  const newLeadsCount = leads.filter((l) => l.status === 'New').length;

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'Listings Manager', icon: Building2 },
    { id: 'reels', label: 'Walkthrough Reels', icon: Film },
    { id: 'micro-markets', label: 'Micro-Markets', icon: MapPin },
    { id: 'blogs', label: 'Journal', icon: FileText },
    { id: 'leads', label: 'Leads CRM', icon: Inbox },
    { id: 'settings', label: 'Global Settings', icon: Settings },
    { id: 'site-editor', label: 'Full Site Editor', icon: SlidersHorizontal },
    { id: 'track-record', label: 'Track Record', icon: Award },
    { id: 'ai-studio', label: 'AI Studio', icon: Sparkles },
  ];

  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none';
  const labelClass = 'mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted';

  return (
    <div className="flex min-h-screen bg-alabaster">
      {/* Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-hairline bg-surface lg:flex">
        <div className="border-b border-hairline px-6 py-5">
          <p className="font-heading text-xl font-medium text-charcoal">Admin Portal</p>
          <p className="mt-0.5 text-[10px] uppercase tracking-wider text-bronze">
            /admin-portal · noindex
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setEditingProperty(null);
                  setEditingBlog(null);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium cursor-pointer ${
                  active
                    ? 'bg-forest text-white'
                    : 'text-muted hover:bg-stone-subtle hover:text-charcoal'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-hairline p-4">
          <p className="truncate text-xs text-muted">{adminEmail}</p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-hairline px-3 py-2 text-xs font-medium text-charcoal hover:bg-stone-subtle cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-surface px-5 py-4 sm:px-8">
          <div>
            <h1 className="font-heading text-3xl font-medium text-charcoal">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <div className="mt-2 flex flex-wrap gap-1.5 lg:hidden">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setEditingProperty(null);
                    setEditingBlog(null);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-forest text-white'
                      : 'border border-hairline text-muted'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {toast && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest">
                <CheckCircle2 className="h-4 w-4" />
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={onViewPublicSite}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-hairline px-4 py-2 text-xs font-medium text-charcoal hover:border-charcoal/40 cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Website
            </button>
          </div>
        </div>

        <div className="flex-1 p-5 sm:p-8">
          {/* OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                <div className="p-6">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Total Properties</p>
                  <p className="mt-2 font-heading text-4xl font-medium text-charcoal tabular-nums">
                    {properties.length}
                  </p>
                </div>
                <div className="p-6">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Featured</p>
                  <p className="mt-2 font-heading text-4xl font-medium text-charcoal tabular-nums">
                    {featuredCount}
                  </p>
                </div>
                <div className="p-6">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Published Journal</p>
                  <p className="mt-2 font-heading text-4xl font-medium text-charcoal tabular-nums">
                    {publishedBlogs}
                  </p>
                </div>
                <div className="p-6">
                  <p className="text-[11px] uppercase tracking-wider text-muted">New Leads</p>
                  <p className="mt-2 font-heading text-4xl font-medium text-charcoal tabular-nums">
                    {newLeadsCount}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-hairline bg-surface p-6">
                <h2 className="font-heading text-2xl font-medium text-charcoal">Quick Actions</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openPropertyEditor()}
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Property
                  </button>
                  <button
                    type="button"
                    onClick={() => openBlogEditor()}
                    className="inline-flex items-center gap-2 rounded-full border border-hairline px-5 py-2.5 text-sm font-medium text-charcoal hover:border-charcoal/40 cursor-pointer"
                  >
                    <FileText className="h-4 w-4" />
                    Write Article
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className="inline-flex items-center gap-2 rounded-full border border-hairline px-5 py-2.5 text-sm font-medium text-charcoal hover:border-charcoal/40 cursor-pointer"
                  >
                    <Inbox className="h-4 w-4" />
                    View Leads
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('site-editor')}
                    className="inline-flex items-center gap-2 rounded-full border border-bronze/40 bg-alabaster px-5 py-2.5 text-sm font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-bronze" />
                    Edit Entire Website
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsDraft(settings);
                      setActiveTab('settings');
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-hairline px-5 py-2.5 text-sm font-medium text-charcoal hover:border-charcoal/40 cursor-pointer"
                  >
                    <Settings className="h-4 w-4" />
                    Site Settings
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5 text-xs text-muted">
                  <span>All property photos, details, articles, and leads are stored in this browser.</span>
                  {confirmReset ? (
                    <div className="flex items-center gap-2">
                      <span>Restore original 19 listings &amp; 3 articles?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onResetDefaults();
                          setConfirmReset(false);
                          showNotice('Restored default portfolio.');
                        }}
                        className="rounded-full bg-red-700 px-3 py-1 font-medium text-white cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-full border border-hairline px-3 py-1 font-medium text-charcoal cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-charcoal cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Defaults
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* FULL SITE EDITOR / DEDICATED REELS & MICRO-MARKETS */}
          {(activeTab === 'site-editor' || activeTab === 'reels' || activeTab === 'micro-markets') && (
            <AdminSiteEditorTab
              settings={settings}
              properties={properties}
              initialSubTab={
                activeTab === 'reels'
                  ? 'reels'
                  : activeTab === 'micro-markets'
                  ? 'neighborhoods'
                  : 'branding'
              }
              onSaveSettings={(next) => {
                onSaveSettings(next);
                setSettingsDraft(next);
              }}
              onNotify={showNotice}
            />
          )}

          {/* PROPERTIES LIST */}
          {activeTab === 'properties' && !editingProperty && (
            <div className="rounded-xl border border-hairline bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline p-5">
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={propSearch}
                    onChange={(e) => setPropSearch(e.target.value)}
                    placeholder="Search building, locality, ID..."
                    className="w-full rounded-full border border-hairline bg-alabaster py-2 pl-10 pr-4 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => openPropertyEditor()}
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Property
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-hairline bg-alabaster text-[11px] uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-3 py-3 font-medium">Order</th>
                      <th className="px-4 py-3 font-medium">Photo</th>
                      <th className="px-4 py-3 font-medium">Building &amp; Locality</th>
                      <th className="px-4 py-3 font-medium">Config</th>
                      <th className="px-4 py-3 font-medium text-right">Rent</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">1-Click Toggles</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {filteredProps.map((prop, rowIdx) => {
                      const rd = formatPropertyRentDisplay(prop.rent, prop.rentBand);
                      const quickUpdate = (patch: Partial<Property>) => {
                        if (onQuickUpdateProperty) onQuickUpdateProperty(prop.id, patch);
                        else onSaveProperty({ ...prop, ...patch });
                      };
                      return (
                      <tr key={prop.id} className="hover:bg-alabaster/70">
                        <td className="px-3 py-3 whitespace-nowrap">
                          <div className="flex flex-col items-center gap-0.5">
                            <button
                              type="button"
                              disabled={!onReorderProperty || rowIdx === 0 || !!propSearch.trim()}
                              onClick={() => onReorderProperty?.(prop.id, 'up')}
                              aria-label={`Move ${prop.title} up`}
                              className="rounded border border-hairline p-0.5 text-muted hover:text-charcoal disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={!onReorderProperty || rowIdx === filteredProps.length - 1 || !!propSearch.trim()}
                              onClick={() => onReorderProperty?.(prop.id, 'down')}
                              aria-label={`Move ${prop.title} down`}
                              className="rounded border border-hairline p-0.5 text-muted hover:text-charcoal disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <img
                            src={resolvePropertyImage(prop)}
                            alt={prop.title}
                            className="h-11 w-16 rounded-md border border-hairline object-cover"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-charcoal">{prop.title}</p>
                          <p className="text-xs text-muted">
                            #{prop.id} · {prop.location.replace(/, South Mumbai$/i, '')}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-charcoal">
                          {prop.bhk} · {prop.carpet}
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-charcoal tabular-nums whitespace-nowrap">
                          {rd.primary}
                          {rd.showPerMonth ? '/mo' : ''}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <select
                            aria-label={`Status for ${prop.title}`}
                            value={prop.availability === 'Rented' ? 'Recently Leased' : prop.availability}
                            onChange={(e) => {
                              quickUpdate({ availability: e.target.value as AvailabilityStatus });
                              showNotice(
                                e.target.value === 'Recently Leased'
                                  ? `${prop.title} moved to Recently Leased.`
                                  : `${prop.title} status updated.`
                              );
                            }}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer focus:outline-none ${
                              prop.availability === 'Recently Leased' || prop.availability === 'Rented'
                                ? 'border-bronze/40 bg-bronze/10 text-bronze'
                                : 'border-forest/30 bg-forest/5 text-forest'
                            }`}
                          >
                            <option value="Available Now">Available Now</option>
                            <option value="Available">Available</option>
                            <option value="Recently Leased">Recently Leased</option>
                            <option value="Under Negotiation">Under Negotiation</option>
                            <option value="Coming Soon">Coming Soon</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1">
                            <button
                              type="button"
                              onClick={() => quickUpdate({ showInHero: !prop.showInHero })}
                              title="Show in Hero Slider"
                              className={`rounded px-2 py-0.5 text-[10px] font-medium border cursor-pointer ${
                                prop.showInHero
                                  ? 'border-charcoal bg-charcoal text-white'
                                  : 'border-hairline text-muted hover:border-charcoal'
                              }`}
                            >
                              Hero
                            </button>
                            <button
                              type="button"
                              onClick={() => quickUpdate({ signatureAddress: !prop.signatureAddress })}
                              title="Signature Address"
                              className={`rounded px-2 py-0.5 text-[10px] font-medium border cursor-pointer ${
                                prop.signatureAddress
                                  ? 'border-bronze bg-bronze text-white'
                                  : 'border-hairline text-muted hover:border-bronze'
                              }`}
                            >
                              Sig
                            </button>
                            <button
                              type="button"
                              onClick={() => quickUpdate({ privatePocket: !prop.privatePocket })}
                              title="Private Pocket Listing"
                              className={`rounded px-2 py-0.5 text-[10px] font-medium border cursor-pointer ${
                                prop.privatePocket
                                  ? 'border-espresso-dark bg-espresso-dark text-bronze-soft'
                                  : 'border-hairline text-muted hover:border-charcoal'
                              }`}
                            >
                              Pocket
                            </button>
                            <button
                              type="button"
                              onClick={() => onTogglePropertyFeatured(prop.id)}
                              aria-label={`Toggle featured for ${prop.title}`}
                              title="Featured Listing"
                              className={`ml-1 cursor-pointer ${
                                prop.featured ? 'text-forest' : 'text-hairline hover:text-muted'
                              }`}
                            >
                              <Star className="h-3.5 w-3.5" fill={prop.featured ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openPropertyEditor(prop)}
                              className="inline-flex items-center gap-1 rounded-full border border-hairline px-3 py-1 text-xs font-medium text-charcoal hover:bg-stone-subtle cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateProperty(prop)}
                              aria-label={`Duplicate ${prop.title}`}
                              title="Duplicate listing"
                              className="rounded-full border border-hairline p-1.5 text-muted hover:text-charcoal cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            {confirmDeleteProp === prop.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProperty(prop.id);
                                  setConfirmDeleteProp(null);
                                  showNotice('Listing deleted.');
                                }}
                                className="rounded-full bg-red-700 px-3 py-1 text-xs font-medium text-white cursor-pointer"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProp(prop.id)}
                                aria-label={`Delete ${prop.title}`}
                                className="rounded-full border border-hairline p-1.5 text-muted hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PROPERTY EDITOR WITH LIVE PHOTO PREVIEW, UPLOAD & PRESETS */}
          {activeTab === 'properties' && editingProperty && (
            <div className="max-w-4xl rounded-xl border border-hairline bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-heading text-3xl font-medium text-charcoal">
                  {properties.some((p) => p.id === editingProperty.id) ? 'Edit Property' : 'Add Property'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProperty(null)}
                  className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-charcoal cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              </div>

              <form onSubmit={handleSavePropertySubmit} className="mt-6 space-y-6">
                {/* Visual Photo Control Panel */}
                <div className="rounded-xl border border-hairline bg-alabaster p-5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                    Property Cover Photo
                  </p>
                  <div className="mt-3 grid gap-5 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <img
                        src={resolvePropertyImage(editingProperty)}
                        alt={editingProperty.title || 'Preview'}
                        className="aspect-[4/3] w-full rounded-lg border border-hairline object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between gap-4 sm:col-span-7">
                      <div className="space-y-3">
                        <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-medium text-white hover:bg-forest-hover sm:w-auto">
                          <Upload className="h-3.5 w-3.5" />
                          Upload Photo from Device
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePropertyImageUpload}
                            className="hidden"
                          />
                        </label>
                        <div>
                          <label className={labelClass}>Or Paste Image URL</label>
                          <input
                            type="url"
                            value={editingProperty.image}
                            onChange={(e) =>
                              setEditingProperty({ ...editingProperty, image: e.target.value })
                            }
                            placeholder="https://..."
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">
                          Or Choose Preset Photo
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {EDITORIAL_PHOTO_PRESETS.map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() =>
                                setEditingProperty({ ...editingProperty, image: preset.src })
                              }
                              className="group relative overflow-hidden rounded-md border border-hairline cursor-pointer"
                              title={preset.label}
                            >
                              <img
                                src={preset.src}
                                alt={preset.label}
                                className="h-10 w-14 object-cover transition-transform group-hover:scale-105"
                              />
                            </button>
                          ))}
                          {editingProperty.image && (
                            <button
                              type="button"
                              onClick={() => setEditingProperty({ ...editingProperty, image: '' })}
                              className="self-center text-xs text-muted underline underline-offset-2 hover:text-charcoal cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Additional Gallery Photos */}
                  <div className="mt-5 border-t border-hairline pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                          Additional Gallery Photos ({(editingProperty.gallery || []).length})
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          Leave empty to use curated editorial suite photos automatically.
                        </p>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Gallery Photos
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleGalleryUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <input
                        type="url"
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                        placeholder="Paste gallery image URL and press Add..."
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={handleAddGalleryUrl}
                        className="shrink-0 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    {(editingProperty.gallery || []).length > 0 && (
                      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                        {(editingProperty.gallery || []).map((src, idx) => (
                          <div key={`${src.slice(0, 24)}-${idx}`} className="group relative overflow-hidden rounded-lg border border-hairline bg-surface">
                            <img
                              src={src}
                              alt={`Gallery ${idx + 1}`}
                              className="aspect-[4/3] w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveGalleryPhoto(idx)}
                              aria-label={`Remove gallery photo ${idx + 1}`}
                              className="absolute right-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-espresso-dark/80 text-white hover:bg-red-700 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Property Walkthrough Videos (Upload MP4/WebM or YouTube/Vimeo Link) */}
                  <div className="mt-5 border-t border-hairline pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted">
                          <Video className="h-3.5 w-3.5 text-bronze" />
                          Walkthrough Videos ({(editingProperty.videos || []).length})
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          Upload short MP4/WebM/MOV clips (up to 35 MB) or paste YouTube / Vimeo links.
                        </p>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze">
                        {uploadingVideo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                        {uploadingVideo ? 'Saving...' : 'Upload Video'}
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleVideoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <input
                        type="url"
                        value={videoUrlInput}
                        onChange={(e) => setVideoUrlInput(e.target.value)}
                        placeholder="Paste YouTube, Vimeo, or direct MP4 URL..."
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={handleAddVideoUrl}
                        className="shrink-0 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                      >
                        Add Video
                      </button>
                    </div>

                    {(editingProperty.videos || []).length > 0 && (
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {(editingProperty.videos || []).map((vSrc, idx) => (
                          <div key={`${vSrc.slice(0, 24)}-${idx}`} className="relative space-y-2 rounded-xl border border-hairline bg-surface p-2.5">
                            <PropertyVideoPlayer src={vSrc} title={`Preview video ${idx + 1}`} />
                            <div className="flex items-center justify-between px-1 text-[11px] text-muted">
                              <span className="truncate">{vSrc.startsWith('idb:') ? 'Uploaded video file' : vSrc}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveVideo(idx)}
                                className="ml-2 shrink-0 text-red-700 hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* One-click AI Copy Generator inside Property Editor */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-bronze/25 bg-stone-subtle/60 px-5 py-3.5">
                  <p className="text-xs text-charcoal">
                    Need refined highlights? Let AI draft luxury highlights &amp; tenant positioning from the details below.
                  </p>
                  <button
                    type="button"
                    disabled={aiCopyLoading || !editingProperty.title}
                    onClick={() => void handleAiFillProperty()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-1.5 text-xs font-medium text-white hover:bg-forest-hover disabled:opacity-50 cursor-pointer"
                  >
                    {aiCopyLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    Draft with AI
                  </button>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Building / Project Name</label>
                    <input
                      required
                      type="text"
                      value={editingProperty.title}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, title: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>BHK Layout</label>
                    <select
                      value={editingProperty.bhk}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, bhk: e.target.value })
                      }
                      className={inputClass}
                    >
                      {['1 BHK', '2 BHK', '2.5 BHK', '3 BHK', '3.5 BHK', '4 BHK', '4.5 BHK', 'Penthouse / Duplex'].map(
                        (b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Filter Category</label>
                    <select
                      value={editingProperty.category}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          category: e.target.value as PropertyCategory,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="1bhk">1 BHK</option>
                      <option value="2bhk">2 BHK</option>
                      <option value="3bhk">3 BHK</option>
                      <option value="4bhk">4+ BHK</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Locality</label>
                    <input
                      required
                      type="text"
                      value={editingProperty.location}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, location: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Carpet Area</label>
                    <input
                      required
                      type="text"
                      value={editingProperty.carpet}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, carpet: e.target.value })
                      }
                      placeholder="e.g. 1200 Sq. Ft."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Monthly Rent (Lakhs ₹, numeric)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editingProperty.rent}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          rent: parseFloat(e.target.value) || 0,
                        })
                      }
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Display Rent Band (e.g. ₹2.5L–₹3.2L)</label>
                    <input
                      type="text"
                      value={editingProperty.rentBand || ''}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, rentBand: e.target.value })
                      }
                      placeholder="e.g. ₹2.5L–₹3.2L"
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Deposit</label>
                    <input
                      type="text"
                      value={editingProperty.deposit}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, deposit: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Furnishing</label>
                    <select
                      value={editingProperty.furnishing}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          furnishing: e.target.value as Property['furnishing'],
                        })
                      }
                      className={inputClass}
                    >
                      <option value="Furnished">Fully Furnished</option>
                      <option value="Semi-Furnished">Semi-Furnished</option>
                      <option value="Bare Shell">Bare Shell</option>
                      <option value="Unfurnished">Unfurnished</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Availability Status</label>
                    <select
                      value={editingProperty.availability}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          availability: e.target.value as AvailabilityStatus,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="Available Now">Available Now</option>
                      <option value="Available">Available</option>
                      <option value="Recently Leased">Recently Leased (moves to Track Record)</option>
                      <option value="Under Negotiation">Under Negotiation</option>
                      <option value="Coming Soon">Coming Soon</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Tenant Notes</label>
                    <input
                      type="text"
                      value={editingProperty.tenantNotes}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, tenantNotes: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Highlights (comma-separated)</label>
                    <textarea
                      rows={2}
                      value={highlightsText}
                      onChange={(e) => setHighlightsText(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Tenant Preferences (comma-separated)</label>
                    <textarea
                      rows={2}
                      value={prefsText}
                      onChange={(e) => setPrefsText(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Furniture &amp; Inclusions (comma-separated)</label>
                    <textarea
                      rows={2}
                      value={furnitureText}
                      onChange={(e) => setFurnitureText(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2 rounded-xl border border-hairline bg-alabaster/70 p-4">
                    <p className={labelClass}>Lifestyle &amp; Feature Tags</p>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {ALL_PROPERTY_TAGS.map((tag) => {
                        const checked = (editingProperty.tags || []).includes(tag);
                        return (
                          <label key={tag} className="inline-flex items-center gap-2 text-xs font-medium text-charcoal cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const cur = editingProperty.tags || [];
                                const next = e.target.checked
                                  ? Array.from(new Set([...cur, tag]))
                                  : cur.filter((t) => t !== tag);
                                setEditingProperty({ ...editingProperty, tags: next });
                              }}
                              className="accent-forest"
                            />
                            {tag}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <div className="sm:col-span-2 grid gap-3 sm:grid-cols-3">
                    <label className="flex items-center gap-2 rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-xs font-medium text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProperty.showInHero)}
                        onChange={(e) =>
                          setEditingProperty({ ...editingProperty, showInHero: e.target.checked })
                        }
                        className="accent-forest"
                      />
                      Show in Hero Slider
                    </label>
                    <label className="flex items-center gap-2 rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-xs font-medium text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProperty.signatureAddress)}
                        onChange={(e) =>
                          setEditingProperty({ ...editingProperty, signatureAddress: e.target.checked })
                        }
                        className="accent-bronze"
                      />
                      Signature Address
                    </label>
                    <label className="flex items-center gap-2 rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-xs font-medium text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProperty.privatePocket)}
                        onChange={(e) =>
                          setEditingProperty({ ...editingProperty, privatePocket: e.target.checked })
                        }
                        className="accent-charcoal"
                      />
                      Private Pocket Listing
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProperty.featured}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, featured: e.target.checked })
                      }
                      className="accent-forest"
                    />
                    Featured property
                  </label>
                  <label className="flex items-center gap-2 text-sm text-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProperty.published}
                      onChange={(e) =>
                        setEditingProperty({ ...editingProperty, published: e.target.checked })
                      }
                      className="accent-forest"
                    />
                    Published &amp; visible to public
                  </label>
                </div>

                <div className="flex justify-end gap-3 border-t border-hairline pt-5">
                  <button
                    type="button"
                    onClick={() => setEditingProperty(null)}
                    className="rounded-full border border-hairline px-5 py-2.5 text-sm font-medium text-charcoal hover:bg-stone-subtle cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
                  >
                    Save Property
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* AI STUDIO TAB */}
          {activeTab === 'ai-studio' && (
            <AdminAiStudioTab
              authToken={authToken}
              properties={properties}
              onApplyToProperty={(id, patch) => {
                const target = properties.find((p) => p.id === id);
                if (!target) return;
                onSaveProperty({ ...target, ...patch });
                showNotice(`Applied AI copy to ${target.title}.`);
              }}
              onCreateBlogFromAi={(draft) => {
                openBlogEditor({
                  ...EMPTY_BLOG,
                  id: `post-${Date.now()}`,
                  title: draft.title,
                  excerpt: draft.excerpt,
                  category: draft.category,
                  readTime: draft.readTime,
                  content: draft.content,
                  published: false,
                });
                showNotice('AI article draft ready to review.');
              }}
              onNotify={showNotice}
            />
          )}

          {/* TRACK RECORD TAB (Recently Leased + Testimonials) */}
          {activeTab === 'track-record' && (
            <AdminTrackRecordTab
              closings={closings}
              testimonials={testimonials}
              onSaveClosings={onSaveClosings}
              onSaveTestimonials={onSaveTestimonials}
              onNotify={showNotice}
            />
          )}

          {/* JOURNAL TAB */}
          {activeTab === 'blogs' && !editingBlog && (
            <div className="rounded-xl border border-hairline bg-surface">
              <div className="flex items-center justify-between border-b border-hairline p-5">
                <h2 className="font-heading text-2xl font-medium text-charcoal">Journal Articles</h2>
                <button
                  type="button"
                  onClick={() => openBlogEditor()}
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Write Article
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-hairline bg-alabaster text-[11px] uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-5 py-3 font-medium">Title</th>
                      <th className="px-5 py-3 font-medium">Category</th>
                      <th className="px-5 py-3 font-medium">Date</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {blogs.map((post) => (
                      <tr key={post.id} className="hover:bg-alabaster/70">
                        <td className="px-5 py-3.5 font-medium text-charcoal">{post.title}</td>
                        <td className="px-5 py-3.5 text-xs text-muted">{post.category}</td>
                        <td className="px-5 py-3.5 text-xs text-muted tabular-nums">
                          {formatDateLong(post.date)}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-muted">
                          {post.published ? 'Published' : 'Draft'}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openBlogEditor(post)}
                              className="inline-flex items-center gap-1 rounded-full border border-hairline px-3 py-1 text-xs font-medium text-charcoal hover:bg-stone-subtle cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            {confirmDeleteBlog === post.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBlog(post.id);
                                  setConfirmDeleteBlog(null);
                                  showNotice('Article deleted.');
                                }}
                                className="rounded-full bg-red-700 px-3 py-1 text-xs font-medium text-white cursor-pointer"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteBlog(post.id)}
                                aria-label={`Delete ${post.title}`}
                                className="rounded-full border border-hairline p-1.5 text-muted hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BLOG EDITOR */}
          {activeTab === 'blogs' && editingBlog && (
            <div className="max-w-3xl rounded-xl border border-hairline bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-heading text-3xl font-medium text-charcoal">
                  {blogs.some((b) => b.id === editingBlog.id) ? 'Edit Article' : 'Write Article'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-charcoal cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              </div>
              <form onSubmit={handleSaveBlogSubmit} className="mt-6 space-y-5">
                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    required
                    type="text"
                    value={editingBlog.title}
                    onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Category</label>
                    <input
                      type="text"
                      value={editingBlog.category}
                      onChange={(e) => setEditingBlog({ ...editingBlog, category: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Date</label>
                    <input
                      type="date"
                      value={editingBlog.date}
                      onChange={(e) => setEditingBlog({ ...editingBlog, date: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Read Time</label>
                    <input
                      type="text"
                      value={editingBlog.readTime}
                      onChange={(e) => setEditingBlog({ ...editingBlog, readTime: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Cover Image URL</label>
                    <input
                      type="url"
                      value={editingBlog.coverImage}
                      onChange={(e) =>
                        setEditingBlog({ ...editingBlog, coverImage: e.target.value })
                      }
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Or Upload Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBlogImageUpload}
                      className="w-full rounded-lg border border-hairline bg-alabaster px-3 py-2 text-xs text-muted"
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Excerpt</label>
                  <textarea
                    required
                    rows={2}
                    value={editingBlog.excerpt}
                    onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Body Content (paragraphs or &lt;h2&gt;, &lt;p&gt;, &lt;ul&gt;&lt;li&gt;)
                  </label>
                  <textarea
                    required
                    rows={10}
                    value={editingBlog.content}
                    onChange={(e) => setEditingBlog({ ...editingBlog, content: e.target.value })}
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-charcoal">
                  <input
                    type="checkbox"
                    checked={editingBlog.published}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, published: e.target.checked })
                    }
                  />
                  Publish article on website
                </label>
                <div className="flex justify-end gap-3 border-t border-hairline pt-5">
                  <button
                    type="button"
                    onClick={() => setEditingBlog(null)}
                    className="rounded-full border border-hairline px-5 py-2.5 text-sm font-medium text-charcoal cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
                  >
                    Save Article
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* LEADS CRM */}
          {activeTab === 'leads' && (
            <div className="rounded-xl border border-hairline bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Search leads..."
                      className="rounded-full border border-hairline bg-alabaster py-2 pl-10 pr-4 text-sm focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>
                  <select
                    value={leadTypeFilter}
                    onChange={(e) => setLeadTypeFilter(e.target.value as 'All' | LeadType)}
                    className="rounded-full border border-hairline bg-alabaster px-4 py-2 text-xs font-medium text-charcoal focus:border-forest focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Lead Types</option>
                    {ALL_LEAD_TYPES.map((lt) => (
                      <option key={lt} value={lt}>
                        {lt}
                      </option>
                    ))}
                  </select>
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value as 'All' | LeadStatus)}
                    className="rounded-full border border-hairline bg-alabaster px-4 py-2 text-xs font-medium text-charcoal focus:border-forest focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Statuses</option>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Visit Done">Visit Done</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={exportLeadsCsv}
                  disabled={leads.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-4 py-2 text-xs font-medium text-charcoal hover:bg-stone-subtle disabled:opacity-45 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>

              {filteredLeads.length === 0 ? (
                <div className="p-14 text-center">
                  <p className="font-heading text-2xl text-charcoal">No matching leads yet</p>
                  <p className="mt-1.5 text-sm text-muted">
                    Submissions from Curated Shortlist, Private Portfolio, Matchmaker, and List Your Residence appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-hairline bg-alabaster text-[11px] uppercase tracking-wider text-muted">
                      <tr>
                        <th className="px-4 py-3 font-medium">Date &amp; Type</th>
                        <th className="px-4 py-3 font-medium">Client</th>
                        <th className="px-4 py-3 font-medium">Requirement</th>
                        <th className="px-4 py-3 font-medium">Internal Notes</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {filteredLeads.map((lead) => {
                        const cleanPhone = sanitizePhone(lead.phone);
                        const quickWaUrl = buildWhatsAppUrl(
                          cleanPhone.length >= 10 ? cleanPhone : settings.whatsapp,
                          `Hi ${lead.name !== 'Shortlist Request' ? lead.name : 'there'}, thank you for contacting Bhavin Real Estate regarding ${lead.location} (${lead.config}, ${lead.budget}). When would be a convenient time for a quick call or private viewing?`
                        );
                        return (
                        <tr key={lead.id} className="hover:bg-alabaster/70 align-top">
                          <td className="px-4 py-3.5 text-xs text-muted tabular-nums whitespace-nowrap">
                            <p>{formatDateLong(lead.createdAt)}</p>
                            <span className="mt-1 inline-block rounded border border-bronze/30 bg-bronze/10 px-2 py-0.5 text-[10px] font-medium text-bronze">
                              {lead.leadType || 'Curated Shortlist'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-charcoal">{lead.name}</p>
                            <p className="text-xs text-muted tabular-nums">{lead.phone}</p>
                            {lead.email && <p className="text-xs text-muted">{lead.email}</p>}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-charcoal">
                            <p className="font-medium">{lead.location}</p>
                            <p className="text-muted">
                              {lead.config} · {lead.budget}
                            </p>
                            {lead.message && (
                              <p className="mt-1 max-w-xs text-[11px] text-muted">{lead.message}</p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 min-w-[200px]">
                            <textarea
                              rows={2}
                              value={lead.internalNotes || ''}
                              onChange={(e) => onUpdateLeadNotes?.(lead.id, e.target.value)}
                              placeholder="Add private follow-up notes..."
                              className="w-full rounded-md border border-hairline bg-alabaster px-2.5 py-1.5 text-xs text-charcoal focus:border-forest focus:bg-white focus:outline-none"
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={lead.status}
                              onChange={(e) =>
                                onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)
                              }
                              className="rounded-full border border-hairline bg-alabaster px-3 py-1 text-xs font-medium text-charcoal focus:border-forest focus:outline-none cursor-pointer"
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Visit Done">Visit Done</option>
                              <option value="Follow-up">Follow-up</option>
                              <option value="Closed">Closed</option>
                            </select>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                              <a
                                href={quickWaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-[11px] font-medium text-white hover:bg-forest-hover whitespace-nowrap"
                              >
                                <MessageCircle className="h-3 w-3" />
                                WhatsApp Reply
                              </a>
                              <button
                                type="button"
                                onClick={() => void handleAiLeadReply(lead)}
                                className="inline-flex items-center gap-1 rounded-full border border-hairline px-2.5 py-1 text-[11px] font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
                              >
                                <Sparkles className="h-3 w-3 text-bronze" />
                                AI Draft
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteLead(lead.id)}
                                aria-label={`Remove lead from ${lead.name}`}
                                className="rounded-full border border-hairline p-1.5 text-muted hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {aiReplyLead && (
                <div className="border-t border-hairline bg-alabaster p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-bronze">
                      <Sparkles className="h-3.5 w-3.5" />
                      AI WhatsApp Reply for {aiReplyLead.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => setAiReplyLead(null)}
                      className="text-xs text-muted hover:text-charcoal cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  {aiReplyLoading ? (
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                      <Loader2 className="h-4 w-4 animate-spin text-bronze" />
                      Drafting reply with matching residences...
                    </div>
                  ) : (
                    <div className="mt-3 space-y-3">
                      <textarea
                        rows={4}
                        value={aiReplyText}
                        onChange={(e) => setAiReplyText(e.target.value)}
                        className={inputClass}
                      />
                      <div className="flex flex-wrap gap-2">
                        {sanitizePhone(aiReplyLead.phone).length >= 10 && (
                          <a
                            href={buildWhatsAppUrl(sanitizePhone(aiReplyLead.phone), aiReplyText)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2 text-xs font-medium text-white hover:bg-forest-hover"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Send on WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl rounded-xl border border-hairline bg-surface p-6 sm:p-8">
              <h2 className="border-b border-hairline pb-4 font-heading text-3xl font-medium text-charcoal">
                Website Settings
              </h2>
              <form onSubmit={handleSettingsSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Business Name</label>
                  <input
                    required
                    type="text"
                    value={settingsDraft.businessName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, businessName: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Featured Property</label>
                  <select
                    value={settingsDraft.heroFeaturedId || '147'}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroFeaturedId: e.target.value })
                    }
                    className={inputClass}
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        #{p.id} — {p.title} ({formatRent(p.rent)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    required
                    type="text"
                    value={settingsDraft.phone}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp Number</label>
                  <input
                    required
                    type="text"
                    value={settingsDraft.whatsapp}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Email Address</label>
                  <input
                    required
                    type="email"
                    value={settingsDraft.email}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, email: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>MahaRERA Registration ID</label>
                  <input
                    required
                    type="text"
                    value={settingsDraft.reraId}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, reraId: e.target.value })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Focus Areas / Address</label>
                  <input
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, address: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Hero Headline</label>
                  <input
                    type="text"
                    value={settingsDraft.heroTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Hero Subtext</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.heroDesc}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroDesc: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Founder Quote (About Section)</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.founderQuote || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, founderQuote: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Advisory Monthly Range Stat</label>
                  <input
                    type="text"
                    value={settingsDraft.advisoryMonthlyRange || '₹1L–₹27L+'}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, advisoryMonthlyRange: e.target.value })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Broker Partners Stat</label>
                  <input
                    type="text"
                    value={settingsDraft.founderPartnersStat || '100+'}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, founderPartnersStat: e.target.value })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div className="flex justify-end border-t border-hairline pt-5 sm:col-span-2">
                  <button
                    type="submit"
                    className="rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
                  >
                    Save Settings
                  </button>
                </div>
              </form>

              {/* Inline Client Testimonials Editor */}
              <div className="mt-10 border-t border-hairline pt-8">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-heading text-2xl font-medium text-charcoal">
                    Client Testimonials ({testimonials.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveTestimonials([
                        ...testimonials,
                        {
                          id: `test-${Date.now()}`,
                          quote: 'Discreet, seamless South Mumbai leasing advisory from shortlist to handover.',
                          author: 'New Client',
                          role: 'Worli Resident',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-forest px-3.5 py-1.5 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Quote
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {testimonials.map((t, idx) => (
                    <div key={t.id} className="grid gap-3 rounded-xl border border-hairline bg-alabaster p-4 sm:grid-cols-2">
                      <textarea
                        rows={2}
                        value={t.quote}
                        onChange={(e) =>
                          onSaveTestimonials(
                            testimonials.map((item, i) => (i === idx ? { ...item, quote: e.target.value } : item))
                          )
                        }
                        className={`${inputClass} sm:col-span-2`}
                      />
                      <input
                        type="text"
                        value={t.author}
                        onChange={(e) =>
                          onSaveTestimonials(
                            testimonials.map((item, i) => (i === idx ? { ...item, author: e.target.value } : item))
                          )
                        }
                        placeholder="Author"
                        className={inputClass}
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={t.role}
                          onChange={(e) =>
                            onSaveTestimonials(
                              testimonials.map((item, i) => (i === idx ? { ...item, role: e.target.value } : item))
                            )
                          }
                          placeholder="Role / Enclave"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => onSaveTestimonials(testimonials.filter((_, i) => i !== idx))}
                          aria-label="Remove testimonial"
                          className="shrink-0 rounded-lg border border-hairline px-2.5 text-muted hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Change Admin Passcode */}
              <div className="mt-10 border-t border-hairline pt-8">
                <h3 className="inline-flex items-center gap-2 font-heading text-2xl font-medium text-charcoal">
                  <Lock className="h-4.5 w-4.5 text-bronze" />
                  Admin Passcode
                </h3>
                <form onSubmit={handleChangePassword} className="mt-4 grid gap-4 sm:grid-cols-3">
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current passcode"
                    className={inputClass}
                  />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New passcode (6+ chars)"
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    className="rounded-full border border-hairline bg-alabaster px-5 py-2.5 text-sm font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
                  >
                    Update Passcode
                  </button>
                </form>
                {passwordStatus && <p className="mt-2.5 text-xs text-muted">{passwordStatus}</p>}
              </div>

              {/* Full Data Backup & Restore */}
              <div className="mt-10 border-t border-hairline pt-8">
                <h3 className="font-heading text-2xl font-medium text-charcoal">
                  Full Backup &amp; Restore
                </h3>
                <p className="mt-1 text-xs text-muted">
                  Export or restore all listings, articles, leads, track record, testimonials, and settings as JSON.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportFullBackup}
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Backup JSON
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-hairline bg-alabaster px-5 py-2.5 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze">
                    <Upload className="h-3.5 w-3.5" />
                    Restore Backup JSON
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportFullBackup}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
