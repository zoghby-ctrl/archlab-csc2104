import { useId } from "react";

export type Mood = "wave" | "joy" | "kind" | "focus" | "rest";
export function Byte({
  mood = "wave",
  className = "",
}: {
  mood?: Mood;
  className?: string;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const ref = (k: string) => "url(#" + id + k + ")";
  const happy = mood === "joy",
    asleep = mood === "rest",
    kind = mood === "kind";
  return (
    <svg
      className={"byte " + className + " mood-" + mood}
      viewBox="0 0 320 296"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {Object.entries({
          pins: ["#fff8b9", "#ffbf37", "#ef7b15", "#994821"],
          body: ["#c5c1ff", "#8674ff", "#5940dc", "#33238b"],
          frost: ["#fff", "#fafaff", "#dedfff", "#b6acf7"],
          edge: ["#fff", "#f3f4ff", "#dcdaff", "#ada3eb"],
          inner: ["#9889dd", "#aba3ee", "#eeecff", "#fff"],
          glass: ["#3e397f", "#22205a", "#141338", "#383077"],
          arm: ["#b3aaff", "#7961fa", "#5c41d9", "#362485"],
          shine: ["#a7f5ff", "#84eaff", "#4edbff", "#37bef4"],
        }).map(([key, colors]) => (
          <linearGradient
            key={key}
            id={id + key}
            x1=".23"
            y1="0"
            x2=".63"
            y2="1"
          >
            {colors.map((c, i) => (
              <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id={id + "display"} cx=".45" cy=".48" r=".6">
          <stop stopColor="#151438" />
          <stop offset=".77" stopColor="#1e1a50" />
          <stop offset="1" stopColor="#373172" />
        </radialGradient>
        <filter id={id + "glow"} x="-75%" y="-75%" width="250%" height="250%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <g id={id + "pin"}>
          <rect
            width="18"
            height="30"
            rx="6"
            fill={ref("pins")}
            stroke="#c36d20"
            strokeWidth="1"
          />
          <path
            d="M3 15V6Q3 3 8 3H12"
            stroke="#fff2b0"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <g id={id + "shoe"}>
          <path d="M-9 -38H10L14 3H-10Z" fill={ref("arm")} />
          <rect
            x="-22"
            y="-8"
            width="41"
            height="28"
            rx="14"
            fill={ref("body")}
          />
          <rect
            x="-23"
            y="-14"
            width="42"
            height="28"
            rx="14"
            fill={ref("frost")}
          />
          <ellipse
            cx="-11"
            cy="-6"
            rx="7"
            ry="3"
            fill="white"
            transform="rotate(-20)"
          />
        </g>
        <g id={id + "eye"}>
          {happy || asleep ? (
            <path
              d={happy ? "M-13 6Q0 -18 13 6" : "M-13 1Q0 13 13 1"}
              stroke="#78efff"
              strokeWidth="8"
              strokeLinecap="round"
            />
          ) : (
            <>
              <rect
                x="-11"
                y="-18"
                width="22"
                height="38"
                rx="11"
                fill={ref("shine")}
              />
              <ellipse cx="-3" cy="-10" rx="4.5" ry="5.5" fill="white" />
              <circle cx="4" cy="4" r="2.3" fill="#efffff" />
            </>
          )}
        </g>
        <g id={id + "hand"}>
          <path
            d="M-12 16Q-28 5 -30 -8C-31 -15 -23 -18 -18 -10L-14 -6L-17 -24C-18 -34 -6 -34 -5 -26L-2 -11L0 -32C2 -41 13 -38 12 -29L10 -10L17 -24C22 -31 31 -25 27 -16L20 -2C27 -10 35 -3 30 5L17 22Q6 31 -12 16Z"
            fill={ref("frost")}
            stroke="#b4a9ed"
            strokeWidth="1.3"
          />
          <path
            d="M-10 -2Q-3 -8 9 0M-11 11Q-1 19 12 15"
            stroke="#c6bdf6"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M-24 -8L-18 1M-11 -24L-9 -16M5 -31L4 -19M21 -22L17 -15"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      </defs>
      <g transform={kind ? "rotate(6 160 152)" : "rotate(-9 160 152)"}>
        <g transform="translate(107 251) rotate(20)">
          <use href={"#" + id + "shoe"} />
        </g>
        <g transform="translate(192 257) rotate(-13)">
          <use href={"#" + id + "shoe"} />
        </g>
        <path
          d="M86 155Q52 155 37 196"
          stroke={ref("arm")}
          strokeWidth="17"
          strokeLinecap="round"
        />
        <g transform="translate(33 198) rotate(-135) scale(.71)">
          <use href={"#" + id + "hand"} />
        </g>
        <path
          d="M220 175Q278 187 276 115"
          stroke={ref("arm")}
          strokeWidth="17"
          strokeLinecap="round"
        />
        <path
          d="M247 170Q268 166 271 147"
          stroke="#ac9fff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g className="wavehand">
          <g transform="translate(281 103) rotate(19) scale(.85)">
            <use href={"#" + id + "hand"} />
          </g>
        </g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <use href={"#" + id + "pin"} x={95 + i * 32} y="37" />
            <use href={"#" + id + "pin"} x={94 + i * 32} y="204" />
            <use
              href={"#" + id + "pin"}
              transform={"translate(37 " + (187 - i * 29) + ") rotate(-90)"}
            />
            <use
              href={"#" + id + "pin"}
              transform={"translate(230 " + (184 - i * 29) + ") rotate(-90)"}
            />
          </g>
        ))}
        <rect
          x="55"
          y="53"
          width="190"
          height="168"
          rx="45"
          fill={ref("body")}
          stroke="#6550c5"
          strokeWidth="2"
        />
        <path
          d="M232 74Q241 84 241 104V162"
          stroke="#b6aaff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="53"
          y="48"
          width="182"
          height="166"
          rx="44"
          fill={ref("edge")}
          stroke="#eeeaff"
          strokeWidth="2"
        />
        <path
          d="M61 113V91Q64 55 101 55H178"
          stroke="white"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="145" cy="63" r="4" fill="#aa9aef" />
        <circle cx="144" cy="62" r="2.4" fill="#7154ef" />
        <rect
          x="65"
          y="72"
          rx="35"
          width="158"
          height="121"
          fill={ref("inner")}
        />
        <rect
          x="69"
          y="77"
          rx="31"
          width="149"
          height="110"
          fill={ref("glass")}
          stroke="#272153"
          strokeWidth="2"
        />
        <rect
          x="73"
          y="80"
          rx="29"
          width="141"
          height="102"
          fill={ref("display")}
        />
        <path
          d="M75 124V109Q75 82 104 82H184Q195 82 202 89Q139 90 75 124Z"
          fill="#a4c7ff"
          opacity=".13"
        />
        <path
          d="M79 102Q83 87 99 86"
          stroke="#c5daff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".6"
        />
        <g className="eyepair">
          {[109, 173].map((x) => (
            <g key={x} transform={"translate(" + x + " 125)"}>
              <use href={"#" + id + "eye"} filter={ref("glow")} opacity=".65" />
              <use href={"#" + id + "eye"} />
            </g>
          ))}
        </g>
        <g fill="#fa91c7">
          <ellipse cx="94" cy="150" rx="10" ry="4.8" />
          <ellipse cx="190" cy="150" rx="10" ry="4.8" />
        </g>
        {!asleep && (
          <path
            d={kind ? "M134 152Q142 157 150 150" : "M131 149Q141 164 152 149"}
            stroke="#88ebff"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
        <rect x="127" y="198" width="35" height="7" rx="3.5" fill="#9483db" />
        <rect x="129" y="199" width="20" height="4" rx="2" fill="#68f9ff" />
        {kind && (
          <path
            d="M97 100L111 96M170 96L184 100"
            stroke="#98ddff"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}
      </g>
    </svg>
  );
}

function Spark({
  x,
  y,
  r = 12,
  gold = false,
}: {
  x: number;
  y: number;
  r?: number;
  gold?: boolean;
}) {
  return (
    <path
      transform={"translate(" + x + " " + y + ") scale(" + r / 10 + ")"}
      d="M0 -12C2 -3 3 -2 10 0C3 2 2 3 0 12C-2 3 -3 2 -10 0C-3 -2 -2 -3 0 -12"
      fill={gold ? "#ffcb55" : "#fff"}
      stroke={gold ? "#fff0a9" : "#ffffff52"}
      strokeWidth="1"
    />
  );
}
export function Sky({ stars = true }: { stars?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 680 300"
      className="sky"
      preserveAspectRatio="xMaxYMid slice"
      fill="none"
    >
      <defs>
        <linearGradient id="peach" x1=".22" y1=".1" x2=".9" y2=".86">
          <stop stopColor="#fff7d9" />
          <stop offset=".37" stopColor="#ffcc96" />
          <stop offset=".68" stopColor="#ff96a0" />
          <stop offset="1" stopColor="#c576df" />
        </linearGradient>
        <linearGradient id="orb" x1=".23" y1=".13" x2=".83" y2=".87">
          <stop stopColor="#fcfaff" />
          <stop offset=".38" stopColor="#c1cdff" />
          <stop offset="1" stopColor="#8466eb" />
        </linearGradient>
        <linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".88" />
          <stop offset="1" stopColor="#fff" stopOpacity=".2" />
        </linearGradient>
        <linearGradient id="teal" x2="1" y2=".75">
          <stop stopColor="#9dffed" />
          <stop offset="1" stopColor="#4abcec" />
        </linearGradient>
      </defs>
      <g className="orbital">
        <ellipse
          cx="424"
          cy="154"
          rx="300"
          ry="107"
          transform="rotate(-21 424 154)"
          stroke="white"
          strokeOpacity=".62"
          strokeWidth="1.3"
        />
        <ellipse
          cx="415"
          cy="160"
          rx="252"
          ry="91"
          transform="rotate(-27 415 160)"
          stroke="white"
          strokeOpacity=".75"
          strokeDasharray="4 9"
          strokeWidth="1.4"
        />
        <circle cx="164" cy="198" r="5" fill="#fff" />
        <circle cx="638" cy="23" r="6" fill="url(#orb)" />
      </g>
      <g transform="translate(218 87) rotate(-24)">
        <ellipse rx="60" ry="12" stroke="#fff" strokeWidth="5" opacity=".7" />
        <circle r="38" fill="url(#peach)" />
        <path
          d="M-33 -18 Q0 -9 33 -18 M-37 -5Q0 4 37 -5M-30 22Q0 26 30 22"
          stroke="white"
          strokeWidth="4"
          opacity=".23"
        />
        <path
          d="M-60 0A60 12 0 0 0 60 0"
          stroke="#fff4e7"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <g transform="translate(605 173) rotate(18)">
        <path d="M0 -25L26 -13L0 1L-26 -13Z" fill="#b4fff4" />
        <path d="M-26 -13L0 1V30L-26 16Z" fill="url(#teal)" />
        <path d="M0 1L26 -13V16L0 30Z" fill="#49adcf" />
        <path
          d="M-25 -13L0 1L26 -13M0 1V29M-10 -20L16 -8V-3"
          stroke="white"
          strokeWidth="2"
          opacity=".8"
        />
      </g>
      <g transform="translate(258 207) rotate(-22)">
        <path d="M0 -22L23 -11L0 2L-23 -11Z" fill="#e6e0ff" />
        <path d="M-23 -11L0 2V27L-23 15Z" fill="#ae9efb" />
        <path d="M0 2L23 -11V15L0 27Z" fill="#8262e2" />
        <path
          d="M-23 -11L0 2L23 -11M0 2V25"
          stroke="white"
          strokeWidth="1.5"
          opacity=".7"
        />
      </g>
      <circle cx="638" cy="77" r="14" fill="url(#orb)" />
      <circle cx="310" cy="28" r="8" fill="#faf2ff" />
      <path
        d="M28 305Q85 245 150 260C161 225 212 216 238 252C284 250 310 269 329 296Q365 284 382 300Z"
        fill="url(#cloud)"
        opacity=".6"
      />
      <path
        d="M467 309C483 279 510 269 542 275C540 243 571 217 610 232C620 191 669 180 701 193V321H467Z"
        fill="url(#cloud)"
        opacity=".88"
      />
      <path
        d="M508 315Q571 249 633 273Q663 229 706 250V321"
        fill="url(#cloud)"
        opacity=".77"
      />
      {stars && (
        <g>
          <Spark x={291} y={139} r={14} gold />
          <Spark x={577} y={66} r={17} gold />
          <Spark x={531} y={225} r={11} />
          <Spark x={154} y={145} r={8} />
          <Spark x={336} y={248} r={8} />
          <Spark x={90} y={72} r={7} />
          <Spark x={638} y={131} r={9} />
          <Spark x={311} y={77} r={7} />
          <Spark x={275} y={37} r={7} />
          <Spark x={196} y={210} r={9} gold />
          {[
            [102, 196],
            [167, 32],
            [570, 190],
            [281, 246],
            [529, 53],
            [491, 263],
            [376, 24],
            [136, 97],
            [594, 99],
            [551, 29],
            [621, 218],
            [645, 48],
            [231, 157],
            [182, 176],
            [89, 143],
            [606, 40],
            [316, 211],
          ].map(([x, y]) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={x % 3 === 0 ? 3 : 2}
              fill="white"
              opacity=".8"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
