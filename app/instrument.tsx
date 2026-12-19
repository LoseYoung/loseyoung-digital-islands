import type { Island } from "./islands";

const engravings = {
  photos: <>
    <path d="M22 51h20m-16-3 3-27h6l3 27m-9-24h6m-7 11 8-4m-9 12 10-5M27 21v-8l5-4 5 4v8zm0-8h10m-5-7V3M20 14l-11-3m11 7H5m15 4-9 3m33-11 11-3m-11 7h15m-15 4 9 3"/>
    <path d="M7 54q6-3 12 0t12 0 12 0 12 0M14 59q4-2 9 0t10 0 10 0 8 0"/>
    <path strokeWidth="3" d="M32 17v1"/>
  </>,
  faerie: <>
    <path d="M12 52C6 29 18 17 32 6c15 12 26 23 20 46M21 55V35q1-12 11-18 10 6 11 18v20m-28 1V36q0-12 17-26 17 14 17 26v20M7 55h15m20 0h15M25 59h14"/>
    <path d="M36 29a7 7 0 1 1-9 8 7 7 0 0 0 9-8ZM15 44l-9-7m43 11 9-9M10 40v-7m43 11 1-8M32 12V3"/>
  </>,
  gridwake: <>
    <path d="M7 53 16 49V32l7-6v23l4-2V15l5-7 5 7v32l4 2V26l7 6v17l9 4zM32 3v42M19 36v9m26-9v9m-29 12h32m-22 4h12"/>
    <path d="M24 13A19 19 0 0 0 13 34m38 0a19 19 0 0 0-11-21M17 12l-3-4m33 4 3-4M11 20l-5-3m47 3 5-3"/>
  </>,
  roamisle: <>
    <path d="M6 45q24 5 52-1l-9 8H16zm30 0V6M32 12C26 23 19 33 9 41l23-1zm8 6q10 10 13 22H40zM19 38l10-14M36 9l-9-2 9-3M8 56q6-3 12 0t12 0 12 0 12 0M21 61q5-2 10 0t11 0"/>
    <path d="m18 13 1.4 4.5L24 19l-4.6 1.5L18 25l-1.6-4.5L12 19l4.4-1.5z"/>
  </>,
};
export function Emblem({ id }: { id: Island["id"] }) {
  return <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{engravings[id]}</svg>;
}
