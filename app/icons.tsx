const strokes = {
  play:<path d="M7 5 19 12 7 19z" fill="currentColor"/>,
  pause:<path strokeWidth="1.8" d="M8 5v14m8-14v14"/>,
  menu:<path d="M1 8h22M1 16h22"/>,
  close:<path d="M4 4l16 16M20 4 4 20"/>,
  back:<path d="M21 12H3m8-8-8 8 8 8"/>,
  next:<path d="M3 12h18m-8-8 8 8-8 8"/>,
  mouse:<><rect x="5" y="1" width="14" height="22" rx="7"/><path d="M12 6v4"/></>,
  open:<><path d="M3 7h12v14H3z"/><path d="M9 5V2h12v14h-3"/></>,
  lens:<><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6M7 10.5h7m-3.5-3.5v7"/></>,
};

export function Icon({name,size=22}:{name:keyof typeof strokes;size?:number}) {
  return <svg viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" fill="none" strokeWidth="1.4" aria-hidden="true">{strokes[name]}</svg>;
}

export function Wordmark() {
  return <a className="wordmark" href="#home" aria-label="LoseYoung 数字岛屿首页">
    <svg viewBox="0 0 64 42" width="53" height="36" fill="none" aria-hidden="true">
      <path d="M2 32C10 22 17 20 24 21C31 22 30 33 42 23Q50 16 50 7Q56 19 46 27C32 40 22 18 2 32Z" fill="currentColor"/>
      <path d="M48 13C46 6 36 8 34 1Q44 0 50 8C54 2 59 3 63 2C59 9 54 7 50 14Z" fill="currentColor"/>
      <path d="M7 35C25 23 30 44 45 32M19 36Q30 42 36 39" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M19 2Q20 11 27 11Q20 12 19 20Q18 12 11 11Q18 10 19 2" fill="currentColor"/>
    </svg>
    <span lang="en">LoseYoung</span>
  </a>;
}
