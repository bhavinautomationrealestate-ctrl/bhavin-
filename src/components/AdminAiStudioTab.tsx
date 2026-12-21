import { useState, type FormEvent } from 'react';
import { Check, Copy, Loader2, MessageCircle, Sparkles, Video } from 'lucide-react';
import type { Property } from '../types';
import { formatRent } from '../utils/format';

interface AdminAiStudioTabProps {
  authToken: string;
  properties: Property[];
  onApplyToProperty?: (id: string, patch: { highlights: string[]; tenantNotes: string }) => void;
  onCreateBlogFromAi?: (draft: {
    title: string;
    excerpt: string;
    category: string;
    readTime: string;
    content: string;
  }) => void;
  onNotify: (msg: string) => void;
}

export function AdminAiStudioTab({
  authToken,
  properties,
  onApplyToProperty,
  onCreateBlogFromAi,
  onNotify,
}: AdminAiStudioTabProps) {
  const [selectedPropId, setSelectedPropId] = useState(properties[0]?.id || '');
  const [extraNotes, setExtraNotes] = useState('');
  const [copyLoading, setCopyLoading] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [copyResult, setCopyResult] = useState<{
    highlights: string[];
    tenantNotes: string;
    whatsappPitch: string;
    videoScript: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string>('');

  const [blogTopic, setBlogTopic] = useState('');
  const [blogLoading, setBlogLoading] = useState(false);
  const [blogError, setBlogError] = useState('');

  const selectedProp = properties.find((p) => p.id === selectedPropId);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      onNotify(`${label} copied.`);
      window.setTimeout(() => setCopiedField(''), 2000);
    } catch {
      onNotify('Could not copy automatically.');
    }
  };

  const handleGenerateCopy = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProp) return;
    setCopyLoading(true);
    setCopyError('');
    setCopyResult(null);
    try {
      const res = await fetch('/api/ai/listing-copy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title: selectedProp.title,
          location: selectedProp.location,
          bhk: selectedProp.bhk,
          carpet: selectedProp.carpet,
          rent: selectedProp.rent,
          notes: extraNotes || selectedProp.tenantNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCopyError(data?.error || 'Could not generate copy.');
        return;
      }
      setCopyResult({
        highlights: Array.isArray(data.highlights) ? data.highlights : [],
        tenantNotes: String(data.tenantNotes || ''),
        whatsappPitch: String(data.whatsappPitch || ''),
        videoScript: String(data.videoScript || ''),
      });
    } catch {
      setCopyError('Network error while calling AI Studio.');
    } finally {
      setCopyLoading(false);
    }
  };

  const handleGenerateBlog = async (e: FormEvent) => {
    e.preventDefault();
    if (!blogTopic.trim()) return;
    setBlogLoading(true);
    setBlogError('');
    try {
      const res = await fetch('/api/ai/blog-writer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ topic: blogTopic.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBlogError(data?.error || 'Could not generate journal article.');
        return;
      }
      onCreateBlogFromAi?.({
        title: String(data.title || blogTopic),
        excerpt: String(data.excerpt || ''),
        category: String(data.category || 'Market Insights'),
        readTime: String(data.readTime || '4 min read'),
        content: String(data.content || ''),
      });
      setBlogTopic('');
    } catch {
      setBlogError('Network error while calling AI Journal Writer.');
    } finally {
      setBlogLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal focus:border-bronze focus:bg-white focus:outline-none';

  return (
    <div className="space-y-8">
      {/* Tool 1: Listing Copy, WhatsApp Broadcast & Video Walkthrough Script */}
      <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-bronze">
              <Sparkles className="h-3.5 w-3.5" />
              AI Studio
            </p>
            <h2 className="mt-1 font-heading text-3xl font-medium text-charcoal">
              Listing Copy, WhatsApp Pitch &amp; Video Script
            </h2>
            <p className="mt-1 text-xs text-muted">
              Select any residence to instantly draft luxury highlights, a forwardable WhatsApp broadcast, and a 30-second walkthrough script.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerateCopy} className="mt-6 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted">
              Select Property
            </label>
            <select
              value={selectedPropId}
              onChange={(e) => setSelectedPropId(e.target.value)}
              className={inputClass}
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} — {p.title} ({formatRent(p.rent)})
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-5">
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted">
              Special Notes (optional)
            </label>
            <input
              type="text"
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder="e.g. Private lift lobby, sea view, immediate possession"
              className={inputClass}
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={copyLoading || !selectedProp}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-sm font-medium text-white hover:bg-forest-hover disabled:opacity-50 cursor-pointer"
            >
              {copyLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate
            </button>
          </div>
        </form>

        {copyError && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {copyError}
          </p>
        )}

        {copyResult && selectedProp && (
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-hairline bg-alabaster p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-wider text-bronze">
                  WhatsApp Broadcast Pitch
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopy(copyResult.whatsappPitch, 'WhatsApp pitch')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-charcoal hover:text-bronze cursor-pointer"
                >
                  {copiedField === 'WhatsApp pitch' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-charcoal">
                {copyResult.whatsappPitch}
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-muted">
                <MessageCircle className="h-3.5 w-3.5" />
                Ready to paste directly into WhatsApp Broadcast lists.
              </div>
            </div>

            <div className="rounded-xl border border-hairline bg-alabaster p-5">
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-bronze">
                  <Video className="h-3.5 w-3.5" />
                  30s Reel / Walkthrough Script
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopy(copyResult.videoScript, 'Video script')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-charcoal hover:text-bronze cursor-pointer"
                >
                  {copiedField === 'Video script' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-charcoal">
                {copyResult.videoScript}
              </p>
            </div>

            <div className="rounded-xl border border-hairline bg-alabaster p-5 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-bronze">
                    Suggested Highlights &amp; Positioning Note
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Subtitle: <strong className="text-charcoal">{copyResult.tenantNotes}</strong>
                  </p>
                </div>
                {onApplyToProperty && (
                  <button
                    type="button"
                    onClick={() =>
                      onApplyToProperty(selectedProp.id, {
                        highlights: copyResult.highlights,
                        tenantNotes: copyResult.tenantNotes,
                      })
                    }
                    className="rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                  >
                    Apply Directly to {selectedProp.title}
                  </button>
                )}
              </div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {copyResult.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-charcoal">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-bronze" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Tool 2: AI Journal Article Writer */}
      <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-bronze">
          Editorial Desk
        </p>
        <h2 className="mt-1 font-heading text-3xl font-medium text-charcoal">
          AI Journal Article Writer
        </h2>
        <p className="mt-1 text-xs text-muted">
          Enter any South Mumbai real estate topic and open a complete draft inside the Journal editor.
        </p>

        <form onSubmit={handleGenerateBlog} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={blogTopic}
            onChange={(e) => setBlogTopic(e.target.value)}
            placeholder="e.g. Why Coastal Road is lifting Worli & Prabhadevi rentals in 2026"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={blogLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-white hover:bg-forest-hover disabled:opacity-50 cursor-pointer"
          >
            {blogLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Write Draft Article
          </button>
        </form>

        {blogError && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {blogError}
          </p>
        )}
      </div>
    </div>
  );
}
