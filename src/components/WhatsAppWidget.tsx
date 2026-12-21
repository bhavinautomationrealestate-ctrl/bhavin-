import { Sparkles } from 'lucide-react';

interface WhatsAppWidgetProps {
  onOpenAiConcierge: () => void;
}

/**
 * Single compact, translucent floating "AI Finder" button.
 * Eliminates duplicate floating WhatsApp buttons that overlap copy on scroll.
 */
export function WhatsAppWidget({ onOpenAiConcierge }: WhatsAppWidgetProps) {
  return (
    <button
      type="button"
      onClick={onOpenAiConcierge}
      aria-label="Open AI Home Finder"
      className="print-hide fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-hairline/90 bg-surface/88 px-4 py-2.5 text-xs font-medium text-charcoal shadow-[0_10px_28px_rgba(35,31,29,0.14)] backdrop-blur-md hover:-translate-y-0.5 hover:border-bronze hover:bg-forest hover:text-white cursor-pointer sm:bottom-6 sm:right-6"
    >
      <Sparkles className="h-3.5 w-3.5 text-bronze group-hover:text-bronze-soft" aria-hidden="true" />
      <span className="whitespace-nowrap">AI Finder</span>
    </button>
  );
}
