import React, { useEffect, useState } from 'react';
import { X, MessageSquare, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const DEFAULT_EMBED_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfRvczZoFy3E_t8b15dJ2kwWq5dQQPfyZDPHhHNP0rSIzj7mw/viewform?embedded=true';

const COPY = {
    en: {
        badge: 'Feedback',
        title: 'Share Feedback or Report an Issue',
        subtitle: 'Your response is submitted privately via Google Forms.',
        loading: 'Loading feedback form…',
        close: 'Close feedback dialog',
    },
    te: {
        badge: 'అభిప్రాయం',
        title: 'అభిప్రాయం లేదా సమస్యను తెలియజేయండి',
        subtitle: 'మీ సమాధానం Google Forms ద్వారా వ్యక్తిగతంగా పంపబడుతుంది.',
        loading: 'ఫారం లోడ్ అవుతోంది…',
        close: 'మూసివేయి',
    },
};

export default function FeedbackModal({ open, onClose, lang }) {
    const t = COPY[lang] || COPY.en;
    const [loading, setLoading] = useState(true);

    const embedUrl = (import.meta.env.VITE_FEEDBACK_FORM_EMBED_URL || DEFAULT_EMBED_URL).trim();

    useEffect(() => {
        if (!open) return;
        setLoading(true);
        const timer = window.setTimeout(() => setLoading(false), 1500);
        return () => window.clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[105] flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t.title}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="w-full max-w-2xl h-[85vh] max-h-[760px] rounded-2xl border border-border/90 bg-card shadow-[0_32px_90px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col animate-panel-enter">
                {/* Header */}
                <div className="px-5 py-4 border-b border-border/80 flex items-start justify-between gap-3 shrink-0">
                    <div className="space-y-1.5 min-w-0">
                        <Badge variant="gold">
                            <MessageSquare className="w-3 h-3" />
                            {t.badge}
                        </Badge>
                        <h2 className="text-base font-bold text-foreground leading-snug">{t.title}</h2>
                        <p className="text-xs text-muted-foreground leading-relaxed">{t.subtitle}</p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label={t.close}
                        className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/70 transition-colors shrink-0"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Embedded Google Form */}
                <div className="relative flex-1 min-h-0 bg-white">
                    {loading && (
                        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-card/90 text-muted-foreground text-xs">
                            <Loader2 className="w-5 h-5 animate-spin text-primary" />
                            <span>{t.loading}</span>
                        </div>
                    )}
                    <iframe
                        src={embedUrl}
                        title={t.title}
                        onLoad={() => setLoading(false)}
                        className="w-full h-full border-0"
                        frameBorder="0"
                        marginHeight="0"
                        marginWidth="0"
                        referrerPolicy="no-referrer-when-downgrade"
                    >
                        {t.loading}
                    </iframe>
                </div>
            </div>
        </div>
    );
}
