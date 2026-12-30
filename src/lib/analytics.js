const CONSENT_KEY = 'panchaangam_analytics_consent_v1';
const GA_SCRIPT_ID = 'ga4-gtag-script';

export function getMeasurementId() {
    return (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
}

export function getStoredConsent() {
    try {
        const value = window.localStorage.getItem(CONSENT_KEY);
        if (value === 'accepted' || value === 'declined') return value;
    } catch {
        // Ignore storage errors (private browsing, blocked storage)
    }
    return null;
}

export function setStoredConsent(value) {
    try {
        if (value === null) {
            window.localStorage.removeItem(CONSENT_KEY);
        } else {
            window.localStorage.setItem(CONSENT_KEY, value);
        }
    } catch {
        // Ignore storage errors
    }
}

function clearGaCookies() {
    if (typeof document === 'undefined') return;
    const cookies = document.cookie.split(';');
    const hostname = window.location.hostname;
    const domains = ['', hostname, `.${hostname}`];

    for (const rawCookie of cookies) {
        const name = rawCookie.split('=')[0].trim();
        if (name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name === '_gat') {
            for (const domain of domains) {
                const domainPart = domain ? `; domain=${domain}` : '';
                document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainPart}`;
            }
        }
    }
}

function ensureGtagStub() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function gtag() {
            window.dataLayer.push(arguments);
        };
    }
}

/**
 * Loads Google Analytics 4 strictly after explicit user opt-in.
 * Configures Consent Mode v2 and disables ad personalization / Google Signals.
 */
export function enableAnalytics() {
    const measurementId = getMeasurementId();
    if (!measurementId || typeof window === 'undefined') return false;

    ensureGtagStub();

    if (!document.getElementById(GA_SCRIPT_ID)) {
        // Default denied before config, then grant only analytics_storage after opt-in
        window.gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied',
        });

        const script = document.createElement('script');
        script.id = GA_SCRIPT_ID;
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
        document.head.appendChild(script);

        window.gtag('js', new Date());
        window.gtag('config', measurementId, {
            anonymize_ip: true,
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_flags: 'SameSite=Lax;Secure',
        });
    }

    window.gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'granted',
    });

    return true;
}

/**
 * Revokes analytics consent and removes GA cookies.
 */
export function disableAnalytics() {
    if (typeof window === 'undefined') return;
    if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied',
        });
    }
    clearGaCookies();
}

/**
 * Optional helper for sending privacy-safe custom events once consent is granted.
 */
export function trackEvent(eventName, params = {}) {
    if (getStoredConsent() !== 'accepted') return;
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
    }
}
