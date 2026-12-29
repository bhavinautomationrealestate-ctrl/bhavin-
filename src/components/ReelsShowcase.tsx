import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Instagram,
  MessageCircle,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatPropertyRentDisplay } from '../utils/format';
import { resolveSiteCopy } from '../data/siteDefaults';
import { getMediaBlobUrl, parseSafeVideoSource } from '../utils/mediaStore';
import { NEIGHBORHOOD_IMAGES, resolvePropertyImage } from '../utils/propertyImages';
import { PropertyVideoPlayer } from './PropertyVideoPlayer';

interface ReelsShowcaseProps {
  properties: Property[];
  settings: SiteSettings;
  savedIds?: string[];
  onToggleSave?: (id: string) => void;
  onOpenProperty: (id: string) => void;
}

type ReelFilter = 'All' | 'Sea View' | '3 BHK' | '4+ BHK' | 'Worli' | 'Mahalaxmi';

const REEL_FILTERS: ReelFilter[] = ['All', 'Sea View', '3 BHK', '4+ BHK', 'Worli', 'Mahalaxmi'];

interface ReelItem {
  id: string;
  propertyId: string;
  title: string;
  location: string;
  duration: string;
  rent: string;
  bhk: string;
  highlightTag: string;
  searchText: string;
  isSeaView: boolean;
  is3Bhk: boolean;
  is4PlusBhk: boolean;
  isWorli: boolean;
  isMahalaxmi: boolean;
  image: string;
  videoUrl?: string;
}

function formatDurationLabel(raw: string): string {
  const parts = raw.trim().split(':').map((n) => Number(n));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    const totalSeconds = parts[0] * 60 + parts[1];
    if (totalSeconds > 0 && totalSeconds < 90) return `${totalSeconds}s Tour`;
    if (totalSeconds >= 90) {
      const m = Math.floor(totalSeconds / 60);
      const s = totalSeconds % 60;
      return s > 0 ? `${m}m ${s}s Tour` : `${m}m Tour`;
    }
  }
  return raw ? `${raw} Tour` : 'Video Tour';
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function pickHighlightTag(p?: Property, location = '', bhk = ''): string {
  const hay = `${p?.title ?? ''} ${p?.location ?? ''} ${location} ${(p?.tags ?? []).join(' ')} ${(p?.highlights ?? []).join(' ')} ${p?.tenantNotes ?? ''}`;
  if (p?.tags?.includes('Sea View') || /sea[- ]?(view|facing)|arabian sea/i.test(hay)) {
    return 'Sea View';
  }
  if (/full[- ]?floor|private lift/i.test(hay)) return 'Full-Floor';
  if (/duplex|penthouse/i.test(hay)) return 'Duplex';
  if (p?.tags?.includes('Pet-Friendly')) return 'Pet-Friendly';
  if (p?.tags?.includes('Vaastu') || /\bvaastu\b|\bvastu\b/i.test(hay)) return 'Vaastu';
  if (p?.tags?.includes('EV Ready')) return 'EV Ready';
  if (/furnished/i.test(p?.furnishing ?? '')) return p!.furnishing;
  return bhk || 'Curated';
}

interface ReelCardProps {
  reel: ReelItem;
  prefersReducedMotion: boolean;
  onOpen: () => void;
}

function ReelCard({ reel, prefersReducedMotion, onOpen }: ReelCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [progress, setProgress] = useState(0);

  const parsedVideo = useMemo(
    () => (reel.videoUrl ? parseSafeVideoSource(reel.videoUrl) : null),
    [reel.videoUrl]
  );
  const canHoverPlay = Boolean(parsedVideo && parsedVideo.kind === 'direct' && !prefersReducedMotion);

  const handleMouseEnter = () => {
    setHovered(true);
    if (canHoverPlay && videoRef.current) {
      const vid = videoRef.current;
      vid.muted = true;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setPreviewActive(true))
          .catch(() => setPreviewActive(false));
      } else {
        setPreviewActive(true);
      }
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setPreviewActive(false);
    setProgress(0);
    if (videoRef.current) {
      videoRef.current.pause();
      try {
        videoRef.current.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is loaded
      }
    }
  };

  const tourLabel = formatDurationLabel(reel.duration);

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.02, margin: '120px' }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onOpen}
      className="group relative flex w-[248px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/12 bg-[#120f0d] text-left transition-transform duration-300 ease-out hover:-translate-y-1.5 sm:w-[270px] cursor-pointer"
    >
      {/* Clean 9:16 Video Cover Thumbnail — zero bottom text overlap */}
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-black">
        <img
          src={reel.image}
          alt={`${reel.title} — ${reel.location}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`editorial-photo h-full w-full object-cover transition-[transform,filter,opacity] duration-700 ease-out will-change-transform ${
            previewActive
              ? 'opacity-0'
              : hovered && !prefersReducedMotion
                ? 'scale-[1.06] brightness-[1.04] opacity-100'
                : 'scale-100 brightness-[0.96] opacity-100'
          }`}
        />

        {canHoverPlay && parsedVideo && parsedVideo.kind === 'direct' && (
          <video
            ref={videoRef}
            src={parsedVideo.url}
            muted
            loop
            playsInline
            preload="metadata"
            onPlaying={() => {
              if (hovered) setPreviewActive(true);
            }}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration > 0) setProgress((v.currentTime / v.duration) * 100);
            }}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              previewActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Subtle top-only legibility fade for duration badge */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-espresso-dark/65 to-transparent" />

        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between text-[11px] font-medium text-white/95 tabular-nums">
          <span>{reel.bhk}</span>
          <span>{reel.duration}</span>
        </div>

        {/* Centered Play Button (softens during hover preview) */}
        <div
          className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
            previewActive ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="reel-play-ring inline-flex h-13 w-13 items-center justify-center rounded-full border border-white/45 bg-espresso-dark/55 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:border-bronze-soft group-hover:bg-bronze">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>
      </div>

      {/* Solid Dark Footer Bar BELOW Thumbnail */}
      <div className="relative flex flex-1 flex-col justify-between border-t border-white/10 bg-[#181412] px-4 py-4">
        <div>
          <p className="truncate text-[11px] font-light text-bronze-soft">
            {reel.location}
          </p>
          <h3 className="mt-1 truncate font-heading text-2xl font-normal leading-tight text-white group-hover:text-[#f0dfd0]">
            {reel.title}
          </h3>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="font-sans text-xs font-medium text-white/90 tabular-nums">
            {reel.rent}
          </p>
          <span className="truncate text-[11px] font-light text-white/55 tabular-nums">
            {tourLabel} · {reel.highlightTag}
          </span>
        </div>

        {/* Hover-only active playback progress bar (zero static gray line at rest) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden transition-opacity duration-200 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className={`h-full bg-bronze-soft ${
              canHoverPlay ? 'transition-[width] duration-150 ease-linear' : 'transition-all duration-[2400ms] ease-linear'
            }`}
            style={{
              width: canHoverPlay ? `${Math.max(progress, hovered ? 6 : 0)}%` : hovered && !prefersReducedMotion ? '100%' : '0%',
            }}
          />
        </div>
      </div>
    </motion.button>
  );
}

interface LightboxVideoStageProps {
  reel: ReelItem;
  prefersReducedMotion: boolean;
}

function LightboxVideoStage({ reel, prefersReducedMotion }: LightboxVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const parsed = useMemo(
    () => (reel.videoUrl ? parseSafeVideoSource(reel.videoUrl) : null),
    [reel.videoUrl]
  );
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setVideoError(false);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);

    if (parsed?.kind === 'idb') {
      getMediaBlobUrl(parsed.ref)
        .then((url) => {
          if (!active) {
            if (url) URL.revokeObjectURL(url);
            return;
          }
          createdUrl = url;
          setBlobUrl(url);
          if (!url) setVideoError(true);
        })
        .catch(() => {
          if (active) setVideoError(true);
        });
    } else {
      setBlobUrl(null);
    }

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [reel.id, parsed?.kind, parsed?.kind === 'idb' ? parsed.ref : '']);

  const resolvedSrc =
    parsed?.kind === 'idb' ? blobUrl : parsed?.kind === 'direct' ? parsed.url : null;

  // Attempt autoplay with sound; gracefully fall back to muted autoplay if browser blocks audio
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !resolvedSrc) return;
    vid.muted = isMuted;
    const p = vid.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (!vid.muted) {
          vid.muted = true;
          setIsMuted(true);
          vid.play().catch(() => setIsPlaying(false));
        } else {
          setIsPlaying(false);
        }
      });
    }
  }, [resolvedSrc]);

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = !vid.muted;
    vid.muted = next;
    setIsMuted(next);
  }, []);

  useEffect(() => {
    if (!resolvedSrc) return;
    const onSpace = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        togglePlay();
      }
      if (e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onSpace);
    return () => window.removeEventListener('keydown', onSpace);
  }, [resolvedSrc, togglePlay, toggleMute]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (!vid || !duration) return;
    const val = Number(e.target.value);
    vid.currentTime = val;
    setCurrentTime(val);
  };

  if (parsed && (parsed.kind === 'youtube' || parsed.kind === 'vimeo') && reel.videoUrl) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-black">
        <PropertyVideoPlayer
          src={reel.videoUrl}
          title={reel.title}
          className="h-full w-full rounded-none border-0 aspect-[9/16]"
        />
      </div>
    );
  }

  if (resolvedSrc && !videoError) {
    const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-black">
        <video
          ref={videoRef}
          src={resolvedSrc}
          poster={reel.image}
          playsInline
          loop
          muted={isMuted}
          onClick={togglePlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onError={() => setVideoError(true)}
          className="h-full w-full cursor-pointer object-cover"
        />

        {/* Top overlay controls: BHK/duration + mute/play */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/70 to-transparent" />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm tabular-nums">
            {reel.bhk} · {formatDurationLabel(reel.duration)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-sm transition-colors hover:border-bronze-soft hover:text-bronze-soft cursor-pointer"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-sm transition-colors hover:border-bronze-soft hover:text-bronze-soft cursor-pointer"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
            </button>
          </div>
        </div>

        {/* Center pause indicator */}
        {!isPlaying && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Resume playback"
            className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-black/55 text-white backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer"
          >
            <Play className="ml-1 h-7 w-7 fill-current" />
          </button>
        )}

        {/* Bottom scrub bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent" />
        <div className="absolute inset-x-4 bottom-3.5 flex items-center gap-3">
          <div className="relative flex-1">
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/25">
              <div className="h-full bg-bronze-soft" style={{ width: `${pct}%` }} />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Seek video"
              className="absolute inset-0 h-5 -top-2 w-full cursor-pointer opacity-0"
            />
          </div>
          <span className="shrink-0 font-sans text-[11px] font-medium text-white/90 tabular-nums">
            {formatSeconds(currentTime)} / {duration > 0 ? formatSeconds(duration) : reel.duration}
          </span>
        </div>
      </div>
    );
  }

  // Fallback cinematic Ken Burns photo preview (when reel has no direct video URL)
  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-black">
      <motion.img
        key={`img-${reel.id}`}
        src={reel.image}
        alt={reel.title}
        referrerPolicy="no-referrer"
        initial={prefersReducedMotion ? { scale: 1 } : { scale: 1 }}
        animate={prefersReducedMotion ? { scale: 1 } : { scale: 1.07 }}
        transition={{ duration: 7, ease: 'linear' }}
        className="absolute inset-0 h-full w-full object-cover will-change-transform"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-dark/75 via-transparent to-espresso-dark/45" />
      <div className="relative z-10 p-4">
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/25">
          <motion.div
            key={`bar-${reel.id}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 7, ease: 'linear' }}
            style={{ transformOrigin: 'left' }}
            className="h-full bg-bronze-soft"
          />
        </div>
        <p className="mt-3 text-[11px] font-medium text-white/85 tabular-nums">
          {reel.bhk} · {formatDurationLabel(reel.duration)}
        </p>
      </div>
    </div>
  );
}

export function ReelsShowcase({
  properties,
  settings,
  savedIds = [],
  onToggleSave,
  onOpenProperty,
}: ReelsShowcaseProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [activeFilter, setActiveFilter] = useState<ReelFilter>('All');
  const [activeReelIdx, setActiveReelIdx] = useState<number | null>(null);

  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const findProp = useCallback(
    (id: string) => properties.find((p) => p.id === id),
    [properties]
  );
  const copy = resolveSiteCopy(settings);

  const enrichedReels: ReelItem[] = useMemo(() => {
    return copy.reels.map((r) => {
      const p = findProp(r.propertyId);
      const rentInfo =
        r.rentOverride?.trim() && r.rentOverride.trim() !== 'On Request'
          ? {
              primary: r.rentOverride.trim().replace(/\s*\/\s*mo(nth)?$/i, ''),
              showPerMonth: r.rentOverride.includes('₹'),
            }
          : formatPropertyRentDisplay(p?.rent ?? 0, p?.rentBand);

      const title = r.title || p?.title || 'Walkthrough Tour';
      const location = r.location || p?.location || 'South Mumbai';
      const bhk = r.bhk || p?.bhk || '3 BHK';
      const searchText = `${title} ${location} ${bhk} ${p?.location ?? ''} ${p?.bhk ?? ''} ${(p?.tags ?? []).join(' ')} ${(p?.highlights ?? []).join(' ')} ${p?.tenantNotes ?? ''}`;

      const isSeaView =
        Boolean(p?.tags?.includes('Sea View')) ||
        /sea[- ]?(view|facing)|arabian sea/i.test(searchText);
      const is3Bhk =
        p?.category === '3bhk' ||
        /\b3(\.5)?\s*bhk\b/i.test(`${bhk} ${location} ${p?.bhk ?? ''}`) ||
        /(2|2\.5)\s*[–-]\s*(3|3\.5|5\.5)\s*bhk/i.test(`${bhk} ${location}`);
      const is4PlusBhk =
        p?.category === '4bhk' ||
        /\b([4-9]|1\d)(\.5)?\s*bhk\b|\bpenthouse\b/i.test(`${bhk} ${location} ${p?.bhk ?? ''} ${title}`) ||
        /[–-]\s*[4-9](\.5)?\s*bhk/i.test(`${bhk} ${location}`);
      const isWorli = /worli/i.test(`${location} ${p?.location ?? ''} ${title}`);
      const isMahalaxmi = /mahalaxmi/i.test(`${location} ${p?.location ?? ''} ${title}`);

      return {
        id: r.id,
        propertyId: r.propertyId,
        title,
        location,
        duration: r.duration || '0:30',
        rent: rentInfo.showPerMonth ? `${rentInfo.primary} / mo` : rentInfo.primary,
        bhk,
        highlightTag: pickHighlightTag(p, location, bhk),
        searchText,
        isSeaView,
        is3Bhk,
        is4PlusBhk,
        isWorli,
        isMahalaxmi,
        image:
          r.coverImage?.trim() ||
          r.image?.trim() ||
          (p ? resolvePropertyImage(p) : NEIGHBORHOOD_IMAGES.worli),
        videoUrl: r.videoUrl?.trim() || p?.videoUrl,
      };
    });
  }, [copy.reels, findProp]);

  const filteredReels = useMemo(() => {
    switch (activeFilter) {
      case 'Sea View':
        return enrichedReels.filter((r) => r.isSeaView);
      case '3 BHK':
        return enrichedReels.filter((r) => r.is3Bhk);
      case '4+ BHK':
        return enrichedReels.filter((r) => r.is4PlusBhk);
      case 'Worli':
        return enrichedReels.filter((r) => r.isWorli);
      case 'Mahalaxmi':
        return enrichedReels.filter((r) => r.isMahalaxmi);
      default:
        return enrichedReels;
    }
  }, [activeFilter, enrichedReels]);

  const activeReel = activeReelIdx !== null ? filteredReels[activeReelIdx] ?? null : null;
  const activeIsSaved = activeReel ? savedIds.includes(activeReel.propertyId) : false;

  useEffect(() => {
    setActiveReelIdx(null);
    if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
  }, [activeFilter]);

  useEffect(() => {
    if (activeReelIdx === null || filteredReels.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveReelIdx(null);
      if (e.key === 'ArrowRight') {
        setActiveReelIdx((prev) => (prev === null ? 0 : (prev + 1) % filteredReels.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveReelIdx((prev) =>
          prev === null ? 0 : (prev - 1 + filteredReels.length) % filteredReels.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeReelIdx, filteredReels.length]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 310, behavior: 'smooth' });
  };

  return (
    <section
      id="reels"
      aria-label="Inside South Mumbai video reels"
      className="linen-grain border-t border-white/10 bg-espresso-dark py-24 text-white sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/12 pb-7">
          <div>
            <p className="text-xs font-medium tracking-wide text-bronze-soft">
              Inside South Mumbai · Reels
            </p>
            <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-white sm:text-5xl">
              Walkthrough <span className="italic text-[#f0dfd0]">Previews</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={copy.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white/90 transition-colors hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark"
            >
              <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
              Follow {copy.instagramHandle}
            </a>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label="Scroll reels left"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label="Scroll reels right"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Subtle Quick Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter walkthrough videos"
          className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {REEL_FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-bronze-soft text-espresso-dark'
                    : 'border border-white/15 bg-white/[0.04] text-white/75 hover:border-bronze-soft/60 hover:text-white'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Horizontal Inertia Carousel with Drag/Arrow Snap */}
        {filteredReels.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/12 bg-white/[0.03] px-6 py-12 text-center">
            <p className="font-heading text-2xl font-normal text-white">
              No walkthroughs tagged under {activeFilter} yet.
            </p>
            <p className="mt-1.5 text-xs text-white/60">
              View all curated flat tours or enquire on WhatsApp for private video walkthroughs.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('All')}
              className="mt-4 rounded-full border border-bronze-soft px-5 py-2 text-xs font-medium text-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
            >
              Show All Walkthroughs
            </button>
          </div>
        ) : (
          <div
            ref={scrollerRef}
            onPointerDown={(e) => {
              const el = scrollerRef.current;
              if (!el) return;
              dragState.current = { active: true, startX: e.clientX, scrollLeft: el.scrollLeft };
            }}
            onPointerMove={(e) => {
              if (!dragState.current.active || !scrollerRef.current) return;
              const walk = e.clientX - dragState.current.startX;
              scrollerRef.current.scrollLeft = dragState.current.scrollLeft - walk;
            }}
            onPointerUp={() => {
              dragState.current.active = false;
            }}
            onPointerLeave={() => {
              dragState.current.active = false;
            }}
            className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scroll-smooth cursor-grab active:cursor-grabbing"
          >
            {filteredReels.map((reel, idx) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                prefersReducedMotion={prefersReducedMotion}
                onOpen={() => setActiveReelIdx(idx)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Full-Height In-Site Vertical Reels Lightbox Player */}
      <AnimatePresence>
        {activeReel && activeReelIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveReelIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeReel.title} vertical tour`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-dark/92 p-3 backdrop-blur-md sm:p-6"
          >
            <button
              type="button"
              onClick={() => setActiveReelIdx(null)}
              aria-label="Close video tour"
              className="absolute right-4 top-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-espresso-dark/70 text-white hover:border-bronze-soft hover:text-bronze-soft cursor-pointer sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            {filteredReels.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveReelIdx((prev) =>
                      prev === null ? 0 : (prev - 1 + filteredReels.length) % filteredReels.length
                    );
                  }}
                  aria-label="Previous reel"
                  className="absolute left-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-espresso-dark/70 text-white hover:border-bronze-soft hover:text-bronze-soft lg:inline-flex cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveReelIdx((prev) =>
                      prev === null ? 0 : (prev + 1) % filteredReels.length
                    );
                  }}
                  aria-label="Next reel"
                  className="absolute right-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-espresso-dark/70 text-white hover:border-bronze-soft hover:text-bronze-soft lg:inline-flex cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={activeReel.id}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-[390px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#181412] shadow-2xl md:max-w-[780px] md:flex-row"
            >
              {/* Left / Top: 9:16 Vertical Video Stage */}
              <div className="relative mx-auto aspect-[9/16] max-h-[58vh] w-full shrink-0 overflow-hidden bg-black md:mx-0 md:max-h-[88vh] md:w-[400px]">
                <LightboxVideoStage reel={activeReel} prefersReducedMotion={prefersReducedMotion} />
              </div>

              {/* Right / Bottom: Residence Details, Navigation & 3 Conversion CTAs */}
              <div className="flex flex-1 flex-col justify-between border-t border-white/10 bg-[#181412] p-5 text-white md:border-l md:border-t-0 md:p-7">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-white/55 tabular-nums">
                    <span className="font-medium tracking-wide text-bronze-soft">
                      Walkthrough {activeReelIdx + 1} of {filteredReels.length}
                    </span>
                    <div className="flex items-center gap-1.5 md:hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveReelIdx((prev) =>
                            prev === null ? 0 : (prev - 1 + filteredReels.length) % filteredReels.length
                          )
                        }
                        aria-label="Previous reel"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:border-bronze-soft cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveReelIdx((prev) =>
                            prev === null ? 0 : (prev + 1) % filteredReels.length
                          )
                        }
                        aria-label="Next reel"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:border-bronze-soft cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-xs font-light text-bronze-soft">
                    {activeReel.location}
                  </p>
                  <h3 className="mt-1 font-heading text-3xl font-normal leading-tight text-white md:text-4xl">
                    {activeReel.title}
                  </h3>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-white/10 py-3.5 text-xs text-white/85 tabular-nums">
                    <span className="font-semibold text-white">{activeReel.rent}</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span>{activeReel.bhk}</span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span className="text-bronze-soft">{activeReel.highlightTag}</span>
                  </div>

                  <p className="mt-4 hidden text-xs font-light leading-relaxed text-white/65 md:block">
                    Schedule a private in-person viewing or request floor plans, video files, and verified lease terms directly from our South Mumbai advisory desk.
                  </p>
                </div>

                {/* 3 Conversion CTAs */}
                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReelIdx(null);
                      onOpenProperty(activeReel.propertyId);
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-alabaster px-5 py-3 text-xs font-semibold text-espresso-dark transition-colors hover:bg-bronze-soft cursor-pointer"
                  >
                    View Full Residence
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsapp,
                      `Hi Bhavin, I watched the ${activeReel.title} walkthrough (${activeReel.location} · ${activeReel.rent}) and would like to book a viewing.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-bronze px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-bronze-soft hover:text-espresso-dark"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Book Viewing on WhatsApp
                  </a>

                  {onToggleSave && (
                    <button
                      type="button"
                      onClick={() => onToggleSave(activeReel.propertyId)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                        activeIsSaved
                          ? 'border-bronze-soft bg-bronze-soft/15 text-bronze-soft'
                          : 'border-white/25 bg-white/[0.04] text-white/90 hover:border-bronze-soft hover:text-bronze-soft'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${activeIsSaved ? 'fill-current' : ''}`}
                      />
                      {activeIsSaved ? 'Saved to Shortlist' : 'Save to Shortlist'}
                    </button>
                  )}

                  {filteredReels.length > 1 && (
                    <div className="mt-2 hidden items-center justify-between border-t border-white/10 pt-3 md:flex">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveReelIdx((prev) =>
                            prev === null ? 0 : (prev - 1 + filteredReels.length) % filteredReels.length
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs text-white/65 hover:text-white cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveReelIdx((prev) =>
                            prev === null ? 0 : (prev + 1) % filteredReels.length
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs text-white/65 hover:text-white cursor-pointer"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
