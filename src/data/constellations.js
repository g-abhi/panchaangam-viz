// Stylised asterism figures for the 27 Nakshatras.
//
// These are recognisable drawings, NOT star-catalogue positions: coordinates are
// normalised to [0, 1] with [0.5, 0.5] at the centre. `edges` lists explicit point
// pairs to join, and `yogataras` marks the principal (junction) star of each figure.
export const NAKSHATRA_CONSTELLATIONS = {
    // 1. Ashwini — Horse's head arc in Aries (Hamal, Sheratan, Mesarthim)
    "Ashwini": {
        label: "Aries (β/γ Ari)",
        points: [[0.18, 0.48], [0.44, 0.62], [0.68, 0.58], [0.84, 0.34]],
        edges: [[0, 1], [1, 2], [2, 3]],
        yogataras: [1]
    },
    // 2. Bharani — Musca Borealis triangle (35, 39, 41 Ari)
    "Bharani": {
        label: "41 Arietis",
        points: [[0.25, 0.30], [0.50, 0.80], [0.76, 0.35]],
        edges: [[0, 1], [1, 2], [2, 0]],
        yogataras: [1]
    },
    // 3. Krittika — Pleiades (7 Sisters) / Flame-razor
    "Krittika": {
        label: "Flame · Pleiades (M45)",
        points: [
            [0.20, 0.42], [0.36, 0.54], [0.50, 0.60],
            [0.64, 0.72], [0.80, 0.56], [0.76, 0.34], [0.56, 0.36],
            [0.44, 0.76]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2], [2, 7]],
        yogataras: [2]
    },
    // 4. Rohini — Chariot V-shape (Hyades & Aldebaran)
    "Rohini": {
        label: "Chariot · Aldebaran",
        points: [
            [0.14, 0.84], [0.32, 0.58], [0.50, 0.30], [0.68, 0.58], [0.86, 0.84]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
        yogataras: [3]
    },
    // 5. Mrigashira — Deer's head with branching antlers
    "Mrigashira": {
        label: "Deer's Head (λ Ori)",
        points: [
            [0.50, 0.20], [0.36, 0.52], [0.64, 0.52], [0.50, 0.64], // face
            [0.26, 0.86], [0.16, 0.70], [0.74, 0.86], [0.84, 0.70]  // antlers
        ],
        edges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [1, 5], [2, 6], [2, 7]],
        yogataras: [3]
    },
    // 6. Arudra — Teardrop / radiant diamond (Betelgeuse)
    "Arudra": {
        label: "Teardrop · Betelgeuse",
        points: [
            [0.50, 0.88], [0.30, 0.46], [0.50, 0.16], [0.70, 0.46]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]],
        yogataras: [2]
    },
    // 7. Punarvasu — Bow & arrow (Castor & Pollux)
    "Punarvasu": {
        label: "Bow · Castor & Pollux",
        points: [
            [0.26, 0.84], [0.60, 0.68], [0.68, 0.50], [0.60, 0.32], [0.26, 0.16], // bow arc
            [0.18, 0.50], [0.86, 0.50]                                            // arrow
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4], [5, 6]],
        yogataras: [0, 4]
    },
    // 8. Pushyami — Lotus blossom (δ Cnc)
    "Pushyami": {
        label: "Lotus · Cancer (δ Cnc)",
        points: [
            [0.50, 0.16], [0.50, 0.34], // stem
            [0.50, 0.84], [0.30, 0.68], [0.70, 0.68], // center & inner petals
            [0.16, 0.48], [0.84, 0.48]                // outer petals
        ],
        edges: [[0, 1], [1, 3], [1, 4], [3, 2], [4, 2], [1, 5], [5, 3], [1, 6], [6, 4]],
        yogataras: [1]
    },
    // 9. Ashlesha — Coiled serpent head of Hydra (ε Hyd)
    "Ashlesha": {
        label: "Hydra's Head",
        points: [
            [0.22, 0.62], [0.30, 0.80], [0.52, 0.82], [0.64, 0.64], [0.52, 0.48], [0.34, 0.46],
            [0.62, 0.34], [0.82, 0.18] // neck trailing down
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7]],
        yogataras: [2]
    },
    // 10. Magha — Iconic Leo Sickle / backwards question mark (Regulus)
    "Magha": {
        label: "Leo Sickle · Regulus",
        points: [
            [0.68, 0.18], [0.66, 0.44], [0.50, 0.58], [0.34, 0.68], [0.36, 0.84], [0.56, 0.88]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
        yogataras: [0]
    },
    // 11. Purva Phalguni — Couch / hindquarters box of Leo (Zosma / Chertan)
    "Purva Phalguni": {
        label: "Leo Hindquarters",
        points: [
            [0.24, 0.72], [0.66, 0.76], [0.76, 0.34], [0.28, 0.30]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0]],
        yogataras: [1]
    },
    // 12. Uttara Phalguni — Lion's tail triangle (Denebola / β Leo)
    "Uttara Phalguni": {
        label: "Denebola (β Leo)",
        points: [
            [0.28, 0.76], [0.28, 0.28], [0.80, 0.50]
        ],
        edges: [[0, 1], [1, 2], [2, 0]],
        yogataras: [2]
    },
    // 13. Hasta — Open Hand / 5-finger palm (associated with Corvus)
    "Hasta": {
        label: "Open Hand (Corvus)",
        points: [
            [0.36, 0.16], [0.62, 0.16],               // wrist
            [0.28, 0.44], [0.68, 0.46],               // palm sides
            [0.14, 0.56],                             // thumb tip
            [0.28, 0.80],                             // index finger
            [0.44, 0.88],                             // middle finger
            [0.58, 0.82],                             // ring finger
            [0.74, 0.70]                              // pinky finger
        ],
        edges: [
            [0, 1], [1, 3], [3, 2], [2, 0],           // palm
            [2, 4], [2, 5], [2, 6], [3, 6], [3, 7], [3, 8] // 5 splayed fingers
        ],
        yogataras: [3]
    },
    // 14. Chitra — Bright jewel Spica in Virgo (α Vir)
    "Chitra": {
        label: "Spica (α Vir)",
        points: [
            [0.50, 0.50], [0.24, 0.76], [0.76, 0.72], [0.50, 0.16], [0.50, 0.86]
        ],
        edges: [[1, 0], [2, 0], [3, 0], [4, 0]],
        yogataras: [0]
    },
    // 15. Swati — Boötes kite with Arcturus at the base (α Boo)
    "Swati": {
        label: "Boötes · Arcturus",
        points: [
            [0.50, 0.16], [0.30, 0.44], [0.72, 0.46],
            [0.24, 0.70], [0.50, 0.88], [0.74, 0.72]
        ],
        edges: [[0, 1], [0, 2], [1, 3], [3, 4], [4, 5], [5, 2], [1, 2]],
        yogataras: [0]
    },
    // 16. Vishakha — Triumphal archway / torana (Libra)
    "Vishakha": {
        label: "Archway · Libra",
        points: [
            [0.20, 0.16], [0.22, 0.62], [0.50, 0.84], [0.78, 0.62], [0.80, 0.16]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]],
        yogataras: [1, 3]
    },
    // 17. Anuradha — Scorpius three-prong crown / lotus arc (β/δ/π Sco)
    "Anuradha": {
        label: "Scorpius Crown",
        points: [
            [0.34, 0.80], [0.52, 0.58], [0.46, 0.34], [0.28, 0.18], // curved brow
            [0.76, 0.52]                                             // stem toward Antares
        ],
        edges: [[0, 1], [1, 2], [2, 3], [1, 4]],
        yogataras: [1]
    },
    // 18. Jyeshtha — Antares heart flanked by σ/τ Sco (α Sco)
    "Jyeshtha": {
        label: "Antares (α Sco)",
        points: [
            [0.26, 0.72], [0.50, 0.54], [0.72, 0.34], [0.84, 0.18]
        ],
        edges: [[0, 1], [1, 2], [2, 3]],
        yogataras: [1]
    },
    // 19. Mula — Scorpius tail hook & stinger (λ/υ Sco · Shaula)
    "Mula": {
        label: "Scorpius Sting",
        points: [
            [0.22, 0.84], [0.28, 0.56], [0.40, 0.32], [0.60, 0.24], [0.78, 0.34], [0.82, 0.54], [0.68, 0.58]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
        yogataras: [5]
    },
    // 20. Purvashadha — Sagittarius Teapot bow & spout (δ/ε Sgr)
    "Purvashadha": {
        label: "Sagittarius Spout",
        points: [
            [0.22, 0.32], [0.56, 0.20], [0.54, 0.62], [0.78, 0.80], [0.84, 0.50]
        ],
        edges: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]],
        yogataras: [2]
    },
    // 21. Uttarashadha — Sagittarius Teapot handle (σ/ζ Sgr · Nunki)
    "Uttarashadha": {
        label: "Sagittarius Handle (σ Sgr)",
        points: [
            [0.26, 0.68], [0.54, 0.82], [0.78, 0.64], [0.74, 0.28], [0.30, 0.26]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2]],
        yogataras: [2]
    },
    // 22. Shravana — Aquila flying eagle / 3-star Altair line
    "Shravana": {
        label: "Aquila · Altair",
        points: [
            [0.34, 0.72], [0.50, 0.58], [0.66, 0.44], // Tarazed, Altair, Alshain
            [0.18, 0.42], [0.82, 0.70],               // wings
            [0.44, 0.18]                              // tail
        ],
        edges: [[0, 1], [1, 2], [0, 3], [2, 4], [1, 5]],
        yogataras: [1]
    },
    // 23. Dhanishta — Hourglass drum (Damaru / Delphinus)
    "Dhanishta": {
        label: "Drum (Delphinus)",
        points: [
            [0.26, 0.80], [0.74, 0.80], [0.50, 0.50], [0.26, 0.20], [0.74, 0.20]
        ],
        edges: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4]],
        yogataras: [2]
    },
    // 24. Shatabhisha — Circular ring of Aquarius (λ Aqr)
    "Shatabhisha": {
        label: "Aquarius Ring",
        points: [
            [0.50, 0.86], [0.76, 0.76], [0.86, 0.50], [0.76, 0.24],
            [0.50, 0.14], [0.24, 0.24], [0.14, 0.50], [0.24, 0.76]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
        yogataras: [0]
    },
    // 25. Purva Bhadrapada — West side of Great Square of Pegasus
    "Purva Bhadrapada": {
        label: "Pegasus (West)",
        points: [
            [0.32, 0.80], [0.68, 0.80], [0.68, 0.24], [0.32, 0.24]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0]],
        yogataras: [3]
    },
    // 26. Uttara Bhadrapada — East side of Great Square + Andromeda link
    "Uttara Bhadrapada": {
        label: "Pegasus · Algenib",
        points: [
            [0.24, 0.78], [0.64, 0.78], [0.64, 0.22], [0.24, 0.22], [0.86, 0.88]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4]],
        yogataras: [2]
    },
    // 27. Revati — Clear swimming fish silhouette (ζ Psc)
    "Revati": {
        label: "Fish · Pisces (ζ Psc)",
        points: [
            [0.14, 0.72], [0.14, 0.28], [0.34, 0.50], // tail fin
            [0.58, 0.72], [0.84, 0.50], [0.58, 0.28]  // fish body & head
        ],
        edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]],
        yogataras: [4]
    }
};
