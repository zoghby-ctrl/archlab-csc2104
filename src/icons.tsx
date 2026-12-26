import { useId } from "react";
export function Bolt() {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="21"
      viewBox="0 0 24 26"
      fill="none"
    >
      <path
        d="M14 1 2 15h8l-1 10 13-15h-9l2-8Z"
        fill="#fcba21"
        stroke="#eb8c08"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M13 4 5 14h4"
        stroke="#ffe887"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Fire() {
  return (
    <svg aria-hidden="true" width="22" height="24" viewBox="0 0 24 26">
      <path
        d="M10 1C10 10 2 10 2 16a10 10 0 0 0 20 0c0-4-2-8-5-10q1 4-2 5Q15 4 10 1Z"
        fill="#ff7137"
      />
      <path d="M10 25q-7-3-3-10l1 3q4-3 5-7c7 6 5 12 0 14" fill="#ffbf37" />
      <path d="M9 24q0-3 4-6 4 5 0 7" fill="#fff1a8" />
    </svg>
  );
}
export function MissionIcon({ index }: { index: number }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="goal-icon"
      fill="none"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor={["#b599ff", "#63e1d2", "#ff9c6a"][index]} />
          <stop
            offset="1"
            stopColor={["#7351f6", "#11ad9d", "#f05655"][index]}
          />
        </linearGradient>
      </defs>
      {index === 0 ? (
        <g transform="rotate(-9 32 32)">
          <path
            d="M5 15L28 19L33 21L57 18Q60 18 60 21V51Q60 53 57 53L36 55Q31 61 26 55L6 51Q3 50 3 47V18Q3 15 5 15Z"
            fill="#5433ca"
          />
          <path
            d="M4 16Q4 12 8 13L31 17L54 12Q59 12 59 15V47Q59 50 56 50L32 54L6 49Q4 49 4 46Z"
            fill={`url(#${id})`}
          />
          <path d="M8 10Q23 8 31 15V50Q25 45 8 45Z" fill="#eae7ff" />
          <path d="M31 15Q41 7 55 9V45Q38 44 31 50Z" fill="#fff" />
          <path
            d="M13 20L25 23M13 27L25 30M13 34L21 36M37 22L49 19M37 29L49 26M37 36L44 34"
            stroke="#aaa0ec"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M39 11L46 9V25L42 22L39 26Z" fill="#ffb743" />
        </g>
      ) : index === 1 ? (
        <g>
          <rect
            x="4"
            y="16"
            width="36"
            height="43"
            rx="7"
            transform="rotate(-15 4 16)"
            fill="#0a988f"
          />
          <rect
            x="5"
            y="14"
            width="35"
            height="42"
            rx="6"
            transform="rotate(-15 5 14)"
            fill="#91efe6"
          />
          <g transform="rotate(10 37 32)">
            <rect x="16" y="10" width="40" height="48" rx="7" fill="#007e79" />
            <rect
              x="16"
              y="7"
              width="40"
              height="48"
              rx="7"
              fill={`url(#${id})`}
            />
            <path
              d="M40 14L24 33H34L32 47L48 26H38Z"
              fill="#fff4a7"
              stroke="#fffacf"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </g>
        </g>
      ) : (
        <g>
          <ellipse cx="30" cy="35" rx="27" ry="26" fill="#cf4346" />
          <circle cx="29" cy="32" r="26" fill={`url(#${id})`} />
          <circle cx="29" cy="32" r="18" stroke="white" strokeWidth="6" />
          <circle cx="29" cy="32" r="7" fill="#fff" />
          <path
            d="M29 32L52 10"
            stroke="#51468e"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M45 17L46 8L55 1V10L64 11L55 19Z" fill="#6948eb" />
          <path d="M45 17L46 8L55 1V10Z" fill="#a78bff" />
        </g>
      )}
    </svg>
  );
}
