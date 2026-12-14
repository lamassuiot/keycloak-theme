import { useI18n } from "../../i18n";

/*
 * Left-hand brand panel of the login template. It mirrors the landing hero
 * (brand gradient, halftone dots, grain, 22px panel radius) and draws two
 * generative filament ribbons over it. Static: no animation. Styles live in
 * index.css (`.ls-*`).
 */

type Point = readonly [number, number];

/**
 * A ribbon is a field of strands stretched between two guide curves: strand k
 * interpolates point by point from `from` to `to`. Where the guides cross, the
 * strands pinch together, which reads as a twist in a 3D band.
 */
type Ribbon = { from: Point[]; to: Point[]; strands: number; className: string };

const ribbons: Ribbon[] = [
    {
        from: [
            [-80, 520],
            [140, 300],
            [360, 380],
            [560, 150],
            [760, -40]
        ],
        to: [
            [-80, 380],
            [160, 440],
            [380, 200],
            [580, 300],
            [760, 120]
        ],
        strands: 34,
        className: "ls-ribbon ls-ribbon--a"
    },
    {
        from: [
            [-60, 180],
            [180, 260],
            [380, 470],
            [560, 420],
            [760, 600]
        ],
        to: [
            [-60, 300],
            [200, 140],
            [400, 330],
            [600, 560],
            [760, 460]
        ],
        strands: 26,
        className: "ls-ribbon ls-ribbon--b"
    }
];

const lerp = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t
];

/** Smooth path through the points (Catmull-Rom converted to cubic Béziers). */
function smoothPath(points: Point[]) {
    const f = (n: number) => n.toFixed(1);
    let d = `M${f(points[0][0])} ${f(points[0][1])}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i - 1] ?? points[i];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2] ?? p2;
        const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += ` C${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
    }
    return d;
}

/* Watermark box in viewBox units: large, cropped by the right edge (495×476 artwork). */
const LOGO = { x: 354, y: 33, width: 349, height: 336 };
const LOGO_SRC = `${import.meta.env.BASE_URL}lamassu-logo-white.svg`;

function Filaments() {
    return (
        <svg
            viewBox="0 0 680 560"
            preserveAspectRatio="xMidYMid slice"
            className="ls-filaments absolute inset-0 -z-10 h-full w-full"
            aria-hidden="true"
            focusable="false"
        >
            <defs>
                <linearGradient id="ls-strand-a" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                    <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.9" />
                    <stop offset="0.7" stopColor="#7dfbd8" />
                    <stop offset="1" stopColor="#00e5ff" stopOpacity="0.2" />
                </linearGradient>
                <linearGradient id="ls-strand-b" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#c9bcff" stopOpacity="0" />
                    <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.75" />
                    <stop offset="1" stopColor="#4ac2f5" stopOpacity="0.1" />
                </linearGradient>

                {/* The watermark fades out towards its bottom. */}
                <linearGradient id="ls-logo-fade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0.55" stopColor="#ffffff" />
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
                <mask id="ls-logo-fade-mask">
                    <rect {...LOGO} fill="url(#ls-logo-fade)" />
                </mask>

                {/*
                 * Paints the artwork black (keeping its alpha), blurs it wide and
                 * boosts the alpha back up: a soft halo for use inside a mask.
                 * Avoid feMorphology (dilate) here: it is very costly, and if the
                 * strands are ever animated again the mask re-runs every frame
                 * (it dropped the panel from 60 to ~7 fps).
                 */}
                <filter id="ls-logo-halo" x="-25%" y="-25%" width="150%" height="150%">
                    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
                    <feGaussianBlur stdDeviation="26" />
                    <feComponentTransfer>
                        <feFuncA type="linear" slope="2.4" />
                    </feComponentTransfer>
                </filter>

                {/* Fades the strands out before they reach the watermark. */}
                <mask id="ls-logo-cut">
                    <rect x="-200" y="-200" width="1080" height="960" fill="#ffffff" />
                    <image href={LOGO_SRC} {...LOGO} filter="url(#ls-logo-halo)" />
                </mask>
            </defs>

            <g className="ls-strands opacity-40">
                {ribbons.map((ribbon, r) => (
                    <g key={r} className={ribbon.className}>
                        {Array.from({ length: ribbon.strands }, (_, k) => {
                            const t = k / (ribbon.strands - 1);
                            const points = ribbon.from.map((p, i) =>
                                lerp(p, ribbon.to[i], t)
                            );
                            // Brighter at the edges of the band, as light catches a fold.
                            const edge = Math.abs(t - 0.5) * 2;
                            return (
                                <path
                                    key={k}
                                    d={smoothPath(points)}
                                    stroke={`url(#ls-strand-${r === 0 ? "a" : "b"})`}
                                    strokeOpacity={0.18 + edge * edge * 0.62}
                                />
                            );
                        })}
                    </g>
                ))}
            </g>

            {/* Brand mark as a large watermark, cropped by the right edge. */}
            <g className="ls-logo" opacity={0.4} mask="url(#ls-logo-fade-mask)">
                <image href={LOGO_SRC} {...LOGO} />
            </g>
        </svg>
    );
}

export function Showcase() {
    const { msg } = useI18n();

    return (
        <aside className="ls-aside relative order-1 h-36 sm:h-44 md:h-56 lg:h-auto lg:p-2.5">
            <div className="ls-panel relative isolate flex h-full flex-col justify-end overflow-hidden text-white lg:rounded-[22px]">
                <Filaments />

                <div className="hidden px-12 pb-12 lg:block xl:px-16 xl:pb-16 2xl:px-20 2xl:pb-20">
                    <h2 className="max-w-[17em] text-balance text-[clamp(1.875rem,2.7vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.035em]">
                        {msg("showcaseTitle")}{" "}
                        <span className="ls-mark">{msg("showcaseTitleMark")}</span>
                    </h2>
                    <p className="mt-4 max-w-[34rem] text-pretty text-[0.95rem] leading-relaxed text-white/80 2xl:mt-6 2xl:max-w-[40rem] 2xl:text-lg">
                        {msg("showcaseDescription")}
                    </p>
                </div>
            </div>
        </aside>
    );
}
