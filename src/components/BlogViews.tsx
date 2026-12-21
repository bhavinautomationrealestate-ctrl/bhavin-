import { ArrowLeft, ArrowRight, Share2 } from 'lucide-react';
import type { BlogPost } from '../types';
import { formatDateLong } from '../utils/format';

interface BlogListViewProps {
  posts: BlogPost[];
  onOpenPost: (id: string) => void;
  onBackHome: () => void;
}

interface BlogPostViewProps {
  post: BlogPost;
  allPosts: BlogPost[];
  onOpenPost: (id: string) => void;
  onBackToBlog: () => void;
  onContact: () => void;
}

interface ParsedBlock {
  type: 'h2' | 'p' | 'ul';
  text?: string;
  items?: string[];
}

function stripTags(value: string): string {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseBlogContent(raw: string): ParsedBlock[] {
  const blocks: ParsedBlock[] = [];
  const cleaned = raw.replace(/\r\n/g, '\n').replace(/<br\s*\/?>/gi, '\n').trim();
  const tagRegex = /<(h2|p|ul)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null = null;
  let foundTags = false;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    foundTags = true;
    const tag = match[1].toLowerCase();
    const inner = match[2];
    if (tag === 'ul') {
      const items = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
        .map((m) => stripTags(m[1]))
        .filter(Boolean);
      if (items.length > 0) blocks.push({ type: 'ul', items });
    } else if (tag === 'h2') {
      const text = stripTags(inner);
      if (text) blocks.push({ type: 'h2', text });
    } else {
      const text = stripTags(inner);
      if (text) blocks.push({ type: 'p', text });
    }
  }

  if (!foundTags && cleaned) {
    cleaned.split(/\n{2,}/).forEach((chunk) => {
      const trimmed = stripTags(chunk);
      if (trimmed) blocks.push({ type: 'p', text: trimmed });
    });
  }

  return blocks;
}

export function BlogListView({ posts, onOpenPost, onBackHome }: BlogListViewProps) {
  const published = posts.filter((p) => p.published);

  return (
    <main className="min-h-screen bg-alabaster pb-24 pt-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-charcoal cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </button>

        <header className="mt-6 max-w-2xl border-b border-hairline pb-8">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-muted">
            Advisory Journal
          </p>
          <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-charcoal sm:text-5xl">
            South Mumbai Market Notes
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Calm, practical perspectives on pricing, premier towers, corporate leases, and neighborhood shifts.
          </p>
        </header>

        <div className="divide-y divide-hairline">
          {published.map((post) => (
            <article key={post.id} className="group py-10">
              <div className="flex flex-col gap-4 md:flex-row md:items-baseline md:justify-between">
                <p className="shrink-0 text-xs uppercase tracking-wider text-muted tabular-nums">
                  {formatDateLong(post.date)} · {post.category}
                </p>
                <div className="max-w-2xl flex-1 md:pl-10">
                  <h2 className="font-heading text-3xl font-medium leading-snug text-charcoal">
                    <button
                      type="button"
                      onClick={() => onOpenPost(post.id)}
                      className="text-left hover:text-forest cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                  <button
                    type="button"
                    onClick={() => onOpenPost(post.id)}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-forest-hover cursor-pointer"
                  >
                    Read Article
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export function BlogPostView({
  post,
  allPosts,
  onOpenPost,
  onBackToBlog,
  onContact,
}: BlogPostViewProps) {
  const blocks = parseBlogContent(post.content);
  const related = allPosts.filter((p) => p.published && p.id !== post.id).slice(0, 2);
  const shareUrl = encodeURIComponent(window.location.href);
  const shareText = encodeURIComponent(post.title);

  return (
    <main className="min-h-screen bg-alabaster pb-24 pt-28">
      <article className="mx-auto max-w-3xl px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackToBlog}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-charcoal cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          All Articles
        </button>

        <header className="mt-6 border-b border-hairline pb-7">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-muted tabular-nums">
            {post.category} · {formatDateLong(post.date)} · {post.readTime}
          </p>
          <h1 className="mt-3 font-heading text-4xl font-medium leading-[1.12] tracking-tight text-charcoal sm:text-5xl">
            {post.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
            <p>
              By <span className="font-medium text-charcoal">{post.author}</span> · {post.authorRole}
            </p>
            <div className="flex items-center gap-3">
              <Share2 className="h-3.5 w-3.5 text-forest" />
              <a
                href={`https://api.whatsapp.com/send?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-charcoal"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-charcoal"
              >
                LinkedIn
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-charcoal"
              >
                X
              </a>
            </div>
          </div>
        </header>

        {post.coverImage && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-hairline bg-stone-subtle">
            <img
              src={post.coverImage}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-9 space-y-5 text-[16px] leading-[1.8] text-charcoal/90">
          {blocks.map((block, index) => {
            if (block.type === 'h2') {
              return (
                <h2 key={index} className="pt-5 font-heading text-3xl font-medium text-charcoal">
                  {block.text}
                </h2>
              );
            }
            if (block.type === 'ul') {
              return (
                <ul key={index} className="space-y-2.5 pl-2">
                  {block.items?.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-3 h-1 w-1 shrink-0 rounded-full bg-forest" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              );
            }
            return <p key={index}>{block.text}</p>;
          })}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-y border-hairline py-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-heading text-2xl font-medium text-charcoal">
              Looking for verified South Mumbai residences?
            </h3>
            <p className="mt-1 text-sm text-muted">
              Request a private shortlist tailored to your area and budget.
            </p>
          </div>
          <button
            type="button"
            onClick={onContact}
            className="shrink-0 whitespace-nowrap rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
          >
            Request Shortlist
          </button>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="font-heading text-2xl font-medium text-charcoal">Further Reading</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col rounded-xl border border-hairline bg-surface p-6"
                >
                  <p className="text-xs text-muted tabular-nums">{formatDateLong(item.date)}</p>
                  <h3 className="mt-2 font-heading text-xl font-medium leading-snug text-charcoal">
                    <button
                      type="button"
                      onClick={() => onOpenPost(item.id)}
                      className="text-left hover:text-forest cursor-pointer"
                    >
                      {item.title}
                    </button>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onOpenPost(item.id)}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest cursor-pointer"
                  >
                    Read Article
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
