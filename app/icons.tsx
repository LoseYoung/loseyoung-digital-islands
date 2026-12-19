const strokes = {
  expand: <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>,
  plus: <path d="M4 12h16M12 4v16"/>,
  minus: <path d="M4 12h16"/>,
  north: <path d="M6 18 18 6M6 6h12v12"/>,
  down: <path d="M12 2v20M5 15l7 7 7-7"/>,
  back: <path d="M22 12H2M9 5l-7 7 7 7"/>,
  arrow: <path d="M2 12h20m-7-7 7 7-7 7"/>,
  list: <g><path d="M8 5h14M8 12h14M8 19h14"/><path strokeWidth="2.5" d="M2 5h.2M2 12h.2M2 19h.2"/></g>,
  focus: <><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><path d="M6 14q3-1 6 0t6 0"/><path d="M9 11a3 3 0 0 1 6 0"/></>,
  compass: <><circle cx="12" cy="12" r="9.25" /><path d="m16.7 7.3-2.8 6.6-6.6 2.8 2.8-6.6 6.6-2.8Z" /><path fill="currentColor" d="m16.7 7.3-2.8 6.6-3.8-3.8Z" /></>,
  play: <path d="M7.5 4.8 19 12 7.5 19.2z" fill="currentColor" strokeWidth="1" />,
  pause: <path strokeWidth="2" d="M8.5 6v12m7-12v12" />,
  previous: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  next: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  up: <path d="m5 14.5 7-6.5 7 6.5" />,
  more: <path d="M2 8h20M2 16h20" />,
  close: <path d="m5 5 14 14M5 19 19 5" />,
  star: <path fill="currentColor" stroke="none" d="M12 0c1.6 9.5 2.5 10.5 12 12-9.5 1.5-10.4 2.5-12 12C10.4 14.5 9.5 13.5 0 12 9.5 10.5 10.4 9.5 12 0Z" />,
  link: <><path d="m10 13 4-4"/><path d="M11 6.5 14 3.6a4.53 4.53 0 0 1 6.4 6.4L16 14.5a4.5 4.5 0 0 1-6.4 0M13 17.5l-3 2.9A4.53 4.53 0 0 1 3.6 14L8 9.5a4.5 4.5 0 0 1 6.4 0"/></>,
};
export function Icon({ name, size = 20 }: { name: keyof typeof strokes; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{strokes[name]}</svg>;
}

export function Brand() {
  return (
    <a className="brand" lang="en" href="#top" aria-label="Digital Islands 首页">
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round">
          <path d="M5 32a20 20 0 1 1 38 0M8 36q5 2 16 1t16-2M14 41q5 1 11 .5t9-1.5"/>
          <path d="M23 9v20L8 32q10-8 15-23Zm4 6q10 8 12 13l-12 1z" fill="currentColor" fillOpacity=".15"/>
          <path d="m6 33 37-3-7 3-24 2z" fill="currentColor"/>
        </g>
        <path d="M32 6q.4 5 5 5-4.6.4-5 5-.4-4.6-5-5 4.6-.4 5-5Z" fill="currentColor"/>
      </svg>
      <span>LoseYoung</span>
    </a>
  );
}

export function Compass() {
  return <svg className="rose" width="94" height="94" viewBox="-50 -54 100 100" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden="true">
    <text x="0" y="-39" fontFamily="serif" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none">N</text>
    <circle r="30" opacity=".8"/><circle r="27" strokeDasharray=".6 2.934" strokeWidth="3" />
    <circle r="20" opacity=".6" />
    {Array.from({ length:8 }, (_,i) => <g key={i} transform={`rotate(${i*45}) scale(${i%2?.61:1})`}>
      <path d="M0-36 5-6 0 0l-5-6Z" fill="#061529"/><path d="M0-36 5-6 0 0Z" fill="currentColor"/>
    </g>)}
    <circle r="4" fill="#081120"/><circle r="1" fill="currentColor"/>
  </svg>;
}
