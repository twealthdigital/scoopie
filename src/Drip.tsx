import type { CSSProperties } from 'react'

// Each drip: [centre x, half width, tip y, start delay in s, run time in s]
const wine = [[42, 20, 192, .55, 1.2], [115, 20, 296, .35, 1.6], [190, 20, 178, .7, 1.1], [290, 22, 172, .45, 1.3], [366, 16, 292, .6, 1.5]]
const white = [[46, 22, 180, .95, 1.2], [118, 16, 255, .8, 1.6], [196, 26, 130, 1.1, 1.1], [276, 18, 240, .85, 1.5], [352, 20, 165, 1.05, 1.3]]

type Props = { drips: number[][]; edge: number; color: string; shine: string; start: number }

// A poured layer: liquid lands in the middle, spreads out, then drips run down one by one
function Pour({ drips, edge, color, shine, start }: Props) {
  return (
    <>
      <path className="sheet" style={{ animationDelay: `${start}s` }} d={`M0 -20H400V${edge}H0Z`} fill={color} />
      {drips.map(([x, w, tip, delay, time]) => (
        <g key={x} className="run" style={{ '--from': `${-tip - 10}px`, animationDelay: `${delay}s`, animationDuration: `${time}s` } as CSSProperties}>
          <path fill={color} d={`M${x - w - 12} -300H${x + w + 12}V${edge - 2}C${x + w + 4} ${edge - 2} ${x + w} ${edge + 8} ${x + w} ${edge + 24}V${tip - w}A${w} ${w} 0 0 1 ${x - w} ${tip - w}V${edge + 24}C${x - w} ${edge + 8} ${x - w - 4} ${edge - 2} ${x - w - 12} ${edge - 2}Z`} />
          <path d={`M${x - w / 2} ${edge + 25}V${tip - w}`} stroke={shine} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
    </>
  )
}

export default function Drip() {
  return (
    <>
      {/* White cream pours over the lower half; the wine behind it is uncovered top-down */}
      <svg className="lower" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H400V300H0Z" fill="#72092b" />
        <Pour drips={white} edge={26} color="#fff" shine="#ffe6c2" start={.55} />
      </svg>
      <svg className="upper" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
        <Pour drips={wine} edge={66} color="#72092b" shine="#b8456a" start={0} />
      </svg>
      {[[10.5, 63], [28.7, 37], [91.5, 62]].map(([left, top], i) => (
        <i key={i} className="wine-drop" style={{ left: `${left}%`, top: `${top * 0.38}vh`, animationDelay: `${1.3 + i * 0.2}s` }} />
      ))}
    </>
  )
}
