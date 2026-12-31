import { useState } from 'react';
import { X } from 'lucide-react';
import Modal from './Modal';

const DEFAULT_EMBED_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfRvczZoFy3E_t8b15dJ2kwWq5dQQPfyZDPHhHNP0rSIzj7mw/viewform?embedded=true';
const embedUrl = (import.meta.env.VITE_FEEDBACK_FORM_EMBED_URL || DEFAULT_EMBED_URL).trim();

export default function FeedbackModal({ ui, onClose }) {
    const [loaded, setLoaded] = useState(false);
    return (
        <Modal label={ui.feedback} onClose={onClose} className="h-[85vh] max-h-[760px] max-w-2xl">
            <div className="flex shrink-0 items-start justify-between gap-3 border-b px-5 py-4">
                <div>
                    <h2 className="text-base font-bold leading-snug">{ui.feedback}</h2>
                    <p className="mt-1 text-[13px] text-muted-foreground">{ui.feedbackNote}</p>
                </div>
                <button type="button" onClick={onClose} aria-label={ui.close} className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                    <X className="h-4 w-4" />
                </button>
            </div>
            <div className="relative min-h-0 flex-1 bg-white">
                {!loaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-card text-[13px] text-muted-foreground">
                        {ui.feedbackLoading}
                    </div>
                )}
                <iframe src={embedUrl} title={ui.feedback} onLoad={() => setLoaded(true)} className="relative h-full w-full border-0" />
            </div>
        </Modal>
    );
}
