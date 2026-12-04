import styles from "./Hud.module.css";

const RING_R = 265;
const RING_ARCS: [number, number][] = [
  [121, 257],
  [270, 338],
  [27, 60],
];
const SCAN_YS = Array.from({ length: 51 }, (_, i) => -201 + i * 8);
const SPOKES = Array.from({ length: 24 }, (_, i) => i * 15);
const MESH_RADII = [150, 190];

const f = (n: number) => n.toFixed(2);
const xy = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)] as const;
};
const point = (deg: number, r: number) => {
  const [x, y] = xy(deg, r);
  return `${f(x)} ${f(y)}`;
};
const arc = ([from, to]: [number, number]) =>
  `M ${point(from, RING_R)} A ${RING_R} ${RING_R} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, RING_R)}`;
const circle = (r: number, from: number) => // from −90 = the top, 90 = the bottom
  `M ${point(from, r)} A ${r} ${r} 0 1 1 ${point(from + 180, r)} A ${r} ${r} 0 1 1 ${point(from, r)}`;

/** The eye scanner. A centred wrapper div; GSAP animates the svg inside it. */
export default function Hud() {
  return (
    <div className={styles.wrap}>
      <svg className={styles.svg} data-scene="hud" viewBox="-320 -320 640 640" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="why-scan-clip">
            <circle r="205" />
          </clipPath>
          <filter id="why-bloom" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="tightBlur" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="wideBlur" />
            <feFlood style={{ floodColor: "var(--hud-glow)" }} floodOpacity="1" result="glow" />
            <feComposite in="glow" in2="tightBlur" operator="in" result="tightGlow" />
            <feComposite in="glow" in2="wideBlur" operator="in" result="wideGlow" />
            <feMerge>
              <feMergeNode in="wideGlow" />
              <feMergeNode in="tightGlow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g className={styles.scan} data-scene="hud-scan" clipPath="url(#why-scan-clip)">
          {SCAN_YS.map((y) => (
            <path key={y} d={`M -205 ${y} H 205`} />
          ))}
        </g>

        <g className={styles.mesh} data-scene="hud-mesh">
          {MESH_RADII.map((r) => (
            <circle key={r} r={r} />
          ))}
          {SPOKES.map((a) => (
            <path key={a} d={`M ${point(a, 105)} L ${point(a, 190)}`} />
          ))}
          {SPOKES.flatMap((a) =>
            MESH_RADII.map((r) => {
              const [x, y] = xy(a, r);
              return <circle key={`${a}-${r}`} cx={f(x)} cy={f(y)} r={1.6} className={styles.dot} />;
            })
          )}
        </g>

        <g className={styles.strokes} filter="url(#why-bloom)">
          <g data-scene="hud-ring">
            {RING_ARCS.map((a) => (
              <path key={a[0]} data-draw pathLength={1} d={arc(a)} />
            ))}
          </g>
          <path data-draw pathLength={1} d="M 0 0 H -300" />
          <path data-draw pathLength={1} d="M 0 0 H 305" />
          <path data-draw pathLength={1} className={styles.pupil} d={circle(80, -90)} />
          <path data-draw pathLength={1} className={styles.pupil} d={circle(105, 90)} />
        </g>
      </svg>
    </div>
  );
}