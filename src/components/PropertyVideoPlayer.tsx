import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { getMediaBlobUrl, parseSafeVideoSource } from '../utils/mediaStore';

interface PropertyVideoPlayerProps {
  src: string;
  title?: string;
  className?: string;
}

export function PropertyVideoPlayer({ src, title = 'Property Walkthrough', className = '' }: PropertyVideoPlayerProps) {
  const parsed = parseSafeVideoSource(src);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setError(false);

    if (parsed.kind === 'idb') {
      getMediaBlobUrl(parsed.ref)
        .then((url) => {
          if (!active) {
            if (url) URL.revokeObjectURL(url);
            return;
          }
          createdUrl = url;
          setBlobUrl(url);
          if (!url) setError(true);
        })
        .catch(() => {
          if (active) setError(true);
        });
    } else {
      setBlobUrl(null);
    }

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [src, parsed.kind]);

  if (parsed.kind === 'youtube' || parsed.kind === 'vimeo') {
    return (
      <div className={`relative overflow-hidden rounded-xl border border-hairline bg-espresso-dark aspect-video ${className}`}>
        <iframe
          src={parsed.embedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  const videoUrl = parsed.kind === 'idb' ? blobUrl : parsed.kind === 'direct' ? parsed.url : null;

  if (error || parsed.kind === 'invalid') {
    return (
      <div className={`flex aspect-video items-center justify-center rounded-xl border border-hairline bg-stone-subtle p-6 text-center text-xs text-muted ${className}`}>
        Video walkthrough unavailable or link unsupported.
      </div>
    );
  }

  if (!videoUrl) {
    return (
      <div className={`flex aspect-video items-center justify-center rounded-xl border border-hairline bg-espresso-dark text-white/70 ${className}`}>
        <Play className="h-6 w-6 animate-pulse" />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-xl border border-hairline bg-espresso-dark aspect-video ${className}`}>
      <video
        src={videoUrl}
        controls
        playsInline
        preload="metadata"
        className="h-full w-full object-contain"
        onError={() => setError(true)}
      >
        Your browser does not support video playback.
      </video>
    </div>
  );
}
