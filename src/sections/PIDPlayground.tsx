import { useId, useMemo, useState } from 'react'
import { simulatePID } from '../simulations/pid'

export function PIDPlayground() {
  const [gains, setGains] = useState([3, .3, 2])
  const id = useId()
  const points = useMemo(() => simulatePID(gains[0], gains[1], gains[2]), [gains])
  const maximum = Math.max(1.5, ...points.map(p => p.position))
  const minimum = Math.min(-.1, ...points.map(p => p.position))
  const y = (position: number) => 130 - (position - minimum) / (maximum - minimum) * 110
  return (
    <div className="pid-demo">
      <div className="gain-controls">
        {['P', 'I', 'D'].map((label, i) => <label key={label} htmlFor={`${id}-${label}`}>{label} <output>{gains[i].toFixed(1)}</output><input id={`${id}-${label}`} type="range" min="0" max={i === 1 ? 3 : 8} step=".1" value={gains[i]} onChange={event => setGains(current => current.map((value, n) => n === i ? Number(event.target.value) : value))} /></label>)}
      </div>
      <svg className="response-plot" viewBox="0 0 500 150" role="img" aria-label={`PID step response. Final position ${points.at(-1)!.position.toFixed(2)}, target 1.`}>
        <line x1="10" x2="490" y1={y(1)} y2={y(1)} stroke="currentColor" strokeDasharray="5 5" opacity=".45" />
        <polyline points={points.map(p => `${10 + p.time / 8 * 480},${y(p.position)}`).join(' ')} fill="none" stroke="#007dba" strokeWidth="3" />
        <text x="10" y="148">0 s</text><text x="465" y="148">8 s</text>
      </svg>
      <p className="fine-print">Unit-mass plant, linear drag 0.8, 1-unit step. Force limited to ±8; 10 ms integration with integral clamping.</p>
      <a href="https://github.com/Cole789/PID-Sim">Explore my PID simulator ↗</a>
    </div>
  )
}
