/** Loading screen shown while the workspace boots (removed by src/app/boot.js). */
const OUTER = [[16, 2.6], [22.7, 4.4], [27.6, 9.3], [29.4, 16], [27.6, 22.7], [22.7, 27.6], [16, 29.4], [9.3, 27.6], [4.4, 22.7], [2.6, 16], [4.4, 9.3], [9.3, 4.4]];
const INNER = [[16, 8.6], [22.4, 12.3], [22.4, 19.7], [16, 23.4], [9.6, 19.7], [9.6, 12.3]];

export default function Loader() {
  return (
    <div id="loader" role="status" aria-live="polite">
      <svg className="ld-mark" viewBox="0 0 32 32" aria-hidden="true">
        <g className="ring2" fill="#334155">
          {OUTER.map(([cx, cy], i) => (
            <circle key={i} className="dot" cx={cx} cy={cy} r="1" style={{ animationDelay: `${i / 10}s` }} />
          ))}
        </g>
        <g className="ring1" fill="#F1F5FF">
          {INNER.map(([cx, cy], i) => (
            <circle key={i} className="dot" cx={cx} cy={cy} r="1.7" style={i ? { animationDelay: `${i * 0.25}s` } : undefined} />
          ))}
        </g>
        <circle className="core" cx="16" cy="16" r="3.2" fill="#0056FF" />
      </svg>
      <div className="ld-word" data-noi18n="">YADROO <span>DATA</span></div>
      <div className="ld-tag">The intelligent core of enterprise data</div>
      <div className="ld-bar"><i id="ldBar" /></div>
      <div className="ld-step" id="ldStep">Initializing workspace…</div>
    </div>
  );
}
