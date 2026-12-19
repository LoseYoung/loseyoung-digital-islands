const strokes = {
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
      <svg width="46" height="44" viewBox="0 0 48 44" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
          <path d="M8 25a16 16 0 1 1 32 0M2 29q9-4 20-.3T46 28M7 34q7-3 16 0t18-.7M14 39q4-2 10 0t10-.5" />
          <path d="m6 26 9-5 4 2 8-6 5 4 3-.5 7 5.5" />
        </g>
        <path d="M18 8q.6 5.5 5.5 6-5 .5-5.5 6-.5-5.5-5.5-6 5-.5 5.5-6Z" fill="currentColor" />
      </svg>
      Digital Islands
    </a>
  );
}
