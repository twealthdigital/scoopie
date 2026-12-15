// Flat 2D chocolate drips: [centre x, half width, tip y, edge y], listed right to left
const shape = [[366, 16, 292, 90], [290, 22, 172, 70], [190, 20, 178, 76], [115, 20, 296, 96], [42, 20, 192, 66]]

const creamShape = [[352, 20, 165, 34], [276, 18, 240, 22], [196, 26, 130, 42], [118, 16, 255, 26], [46, 22, 180, 36]]

// Builds a dripping edge: everything above the edge is filled
const dripPath = (drips: number[][], right: number, left: number) => `M0 0H400V${right}` + drips.map(([x, w, tip, y]) =>
  `L${x + w + 12} ${y}C${x + w + 4} ${y} ${x + w} ${y + 8} ${x + w} ${y + 24}` +
  `V${tip - w}A${w} ${w} 0 0 1 ${x - w} ${tip - w}V${y + 24}` +
  `C${x - w} ${y + 8} ${x - w - 4} ${y} ${x - w - 12} ${y}`).join('') + `L0 ${left}Z`

export default function Drip() {
  return (
    <>
      <svg className="pour" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
        <path d={dripPath(shape, 90, 66)} fill="#4a1d0c" />
        <path d="M106 130V245M357 125V240M34 100V150M283 92V130" fill="none" stroke="#a5603a" strokeWidth="7" strokeLinecap="round" />
      </svg>
      {[[10.5, 63], [28.7, 37], [91.5, 62]].map(([left, start], i) => (
        <i key={i} className="choc-drop" style={{ left: `${left}%`, top: `${start * 0.38}vh`, animationDelay: `${0.85 + i * 0.18}s` }} />
      ))}
      {/* White cream dripping down into the wine */}
      <svg className="tide" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 8H400V300H0Z" fill="#72092b" />
        <g className="ooze">
          <path d={dripPath(creamShape, 30, 26)} fill="#fff" />
          <path d="M106 60V225M265 55V210M36 62V150M343 60V135" fill="none" stroke="#ffe6c2" strokeWidth="6" strokeLinecap="round" />
        </g>
      </svg>
    </>
  )
}
