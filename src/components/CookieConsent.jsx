import React from 'react';
import { ShieldCheck } from 'lucide-react';

const COPY = {
    en: {
        title: 'Privacy & Usage Analytics',
        body: 'We would like to use optional cookies (Google Analytics) to understand how the site is used and improve it. No ads or cross-site tracking. Analytics stay off unless you accept.',
        accept: 'Accept',
        decline: 'Decline',
        close: 'Close',
    },
    te: {
        title: 'గోప్యత & వినియోగ గణాంకాలు',
        body: 'ఈ వెబ్‌సైట్‌ను మెరుగుపరచడానికి ఐచ్ఛిక కుకీలను (Google Analytics) ఉపయోగించాలనుకుంటున్నాము. ప్రకటనలు లేదా వ్యక్తిగత ట్రాకింగ్ ఉండదు. మీరు అంగీకరించే వరకు ఇది ఆఫ్‌లోనే ఉంటుంది.',
        accept: 'అంగీకరించు',
        decline: 'తిరస్కరించు',
        close: 'మూసివేయి',
    },
};

export default function CookieConsent({ open, lang, currentChoice, onAccept, onDecline, onClose }) {
    if (!open) return null;
    const t = COPY[lang] || COPY.en;

    return (
        <div
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-[90] rounded-2xl border border-border/90 bg-popover/95 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.85)] p-4 text-foreground animate-panel-enter"
            role="dialog"
            aria-label={t.title}
        >
            <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5 min-w-0">
                    <div className="text-xs font-semibold tracking-wide text-white flex items-center justify-between gap-2">
                        <span>{t.title}</span>
                        {currentChoice && onClose && (
                            <button
                                onClick={onClose}
                                className="text-[11px] font-normal text-white/45 hover:text-white transition-colors"
                                aria-label={t.close}
                            >
                                ✕
                            </button>
                        )}
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-white/65">
                        {t.body}
                    </p>
                </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                    onClick={onDecline}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                        currentChoice === 'declined'
                            ? 'bg-white/15 border-white/30 text-white'
                            : 'bg-white/5 hover:bg-white/10 border-white/15 text-white/80'
                    }`}
                >
                    {t.decline}
                </button>
                <button
                    onClick={onAccept}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                        currentChoice === 'accepted'
                            ? 'bg-yellow-400 border-yellow-300 text-black'
                            : 'bg-yellow-400 hover:bg-yellow-300 border-yellow-400 text-black'
                    }`}
                >
                    {t.accept}
                </button>
            </div>
        </div>
    );
}
