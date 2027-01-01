import plugin from 'tailwindcss/plugin';
import animate from "tailwindcss-animate"

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                border: "oklch(var(--border) / <alpha-value>)",
                input: "oklch(var(--input) / <alpha-value>)",
                ring: "oklch(var(--ring) / <alpha-value>)",
                background: "oklch(var(--background) / <alpha-value>)",
                foreground: "oklch(var(--foreground) / <alpha-value>)",
                solar: "oklch(var(--solar) / <alpha-value>)",
                lunar: "oklch(var(--lunar) / <alpha-value>)",
                live: "oklch(var(--live) / <alpha-value>)",
                eclipse: "oklch(var(--eclipse) / <alpha-value>)",
                primary: {
                    DEFAULT: "oklch(var(--primary) / <alpha-value>)",
                    foreground: "oklch(var(--primary-foreground) / <alpha-value>)",
                },
                secondary: {
                    DEFAULT: "oklch(var(--secondary) / <alpha-value>)",
                    foreground: "oklch(var(--secondary-foreground) / <alpha-value>)",
                },
                destructive: {
                    DEFAULT: "oklch(var(--destructive) / <alpha-value>)",
                    foreground: "oklch(var(--destructive-foreground) / <alpha-value>)",
                },
                muted: {
                    DEFAULT: "oklch(var(--muted) / <alpha-value>)",
                    foreground: "oklch(var(--muted-foreground) / <alpha-value>)",
                },
                accent: {
                    DEFAULT: "oklch(var(--accent) / <alpha-value>)",
                    foreground: "oklch(var(--accent-foreground) / <alpha-value>)",
                },
                popover: {
                    DEFAULT: "oklch(var(--popover) / <alpha-value>)",
                    foreground: "oklch(var(--popover-foreground) / <alpha-value>)",
                },
                card: {
                    DEFAULT: "oklch(var(--card) / <alpha-value>)",
                    foreground: "oklch(var(--card-foreground) / <alpha-value>)",
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            fontFamily: {
                sans: ['"Lora"', '"Noto Serif"', '"Noto Serif Telugu"', '"Noto Serif Devanagari"', 'Georgia', 'serif'],
                display: ['"Libre Baskerville"', '"Noto Serif"', '"Noto Serif Telugu"', '"Noto Serif Devanagari"', 'Georgia', 'serif'],
            },
            transitionTimingFunction: {
                observatory: "cubic-bezier(0.23, 1, 0.32, 1)",
            },
            keyframes: {
                "panel-enter": {
                    from: { opacity: 0, transform: "translateY(4px)" },
                    to: { opacity: 1, transform: "translateY(0)" },
                },
            },
            animation: {
                "panel-enter": "panel-enter 0.22s cubic-bezier(0.23, 1, 0.32, 1)",
            },
        },
    },
    plugins: [
        animate,
        // Side by side: computers, and phones held sideways. Keep in step with SIDE_BY_SIDE in useSplitPane.js.
        plugin(({ addVariant }) => {
            addVariant('wide', '@media (min-width: 1024px), (min-width: 560px) and (max-height: 500px) and (orientation: landscape)');
            addVariant('phone', '@media (max-width: 639px) and (orientation: portrait)');
        }),
    ],
}
