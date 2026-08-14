import type { ReactNode } from 'react'

interface LineChartProps<T extends { label: string | number }> {
  data: T[]
  keys: Array<{ key: Extract<keyof T, string>; name: string; color: string }>
  height?: number
}

export function LineChart<T extends { label: string | number }>({ data, keys, height = 260 }: LineChartProps<T>) {
  const width = 640
  const pad = { top: 16, right: 16, bottom: 28, left: 32 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom

  const maxVal = Math.max(1, ...data.flatMap((d) => keys.map((k) => Number(d[k.key]) || 0)))
  const niceMax = niceCeil(maxVal)

  const xAt = (i: number) => pad.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW)
  const yAt = (v: number) => pad.top + innerH - (v / niceMax) * innerH

  const gridLines = 4
  const yTicks = Array.from({ length: gridLines + 1 }, (_, i) => Math.round((niceMax / gridLines) * i))

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} role="img">
      {yTicks.map((tick) => (
        <g key={tick}>
          <line x1={pad.left} y1={yAt(tick)} x2={width - pad.right} y2={yAt(tick)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={pad.left - 6} y={yAt(tick) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">
            {tick}
          </text>
        </g>
      ))}

      {keys.map((k) => {
        const points = data.map((d, i) => `${xAt(i)},${yAt(Number(d[k.key]) || 0)}`).join(' ')
        const area = `${pad.left},${pad.top + innerH} ${points} ${xAt(data.length - 1)},${pad.top + innerH}`
        const gid = `grad-${k.key}`
        return (
          <g key={k.key}>
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={k.color} stopOpacity={0.25} />
                <stop offset="95%" stopColor={k.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <polygon points={area} fill={`url(#${gid})`} />
            <polyline points={points} fill="none" stroke={k.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        )
      })}

      {data.map((d, i) => (
        <text key={`x-${i}`} x={xAt(i)} y={height - 8} textAnchor="middle" fontSize={10} fill="#94a3b8">
          {String(d.label)}
        </text>
      ))}
    </svg>
  )
}

interface BarsChartProps<T extends { label: string | number }> {
  data: T[]
  keys: Array<{ key: Extract<keyof T, string>; name: string; color: string }>
  height?: number
}

export function BarsChart<T extends { label: string | number }>({ data, keys, height = 260 }: BarsChartProps<T>) {
  const width = 640
  const pad = { top: 16, right: 16, bottom: 28, left: 32 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom

  const maxVal = Math.max(1, ...data.flatMap((d) => keys.map((k) => Number(d[k.key]) || 0)))
  const niceMax = niceCeil(maxVal)

  const groupW = innerW / data.length
  const barW = Math.min(26, (groupW * 0.7) / keys.length)

  const yAt = (v: number) => pad.top + innerH - (v / niceMax) * innerH

  const gridLines = 4
  const yTicks = Array.from({ length: gridLines + 1 }, (_, i) => Math.round((niceMax / gridLines) * i))

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} role="img">
      {yTicks.map((tick) => (
        <g key={tick}>
          <line x1={pad.left} y1={yAt(tick)} x2={width - pad.right} y2={yAt(tick)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={pad.left - 6} y={yAt(tick) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">
            {tick}
          </text>
        </g>
      ))}

      {data.map((d, i) => {
        const gx = pad.left + i * groupW
        return (
          <g key={String(d.label)}>
            {keys.map((k, j) => {
              const v = Number(d[k.key]) || 0
              const x = gx + groupW / 2 - (barW * keys.length) / 2 + j * barW
              const y = yAt(v)
              return <rect key={k.key} x={x} y={y} width={barW} height={Math.max(0, pad.top + innerH - y)} rx={3} fill={k.color} />
            })}
            <text x={gx + groupW / 2} y={height - 8} textAnchor="middle" fontSize={10} fill="#94a3b8">
              {String(d.label)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

interface DonutProps {
  data: Array<{ name: string; value: number }>
  colors: string[]
  height?: number
}

export function DonutChart({ data, colors, height = 260 }: DonutProps) {
  const total = data.reduce((a, d) => a + d.value, 0)
  const cx = 120
  const cy = height / 2
  const r = 78
  const thickness = 30

  let acc = 0
  const arcs = data.map((d, i) => {
    const start = (acc / (total || 1)) * 360
    acc += d.value
    const end = (acc / (total || 1)) * 360
    return { ...d, start, end, color: colors[i % colors.length] }
  })

  return (
    <div className="flex items-center justify-center gap-6" style={{ minHeight: height }}>
      <svg viewBox={`0 0 ${cx * 2} ${height}`} className="w-40 shrink-0" style={{ height }} role="img">
        {arcs.map((a) => (
          <DonutArc key={a.name} cx={cx} cy={cy} r={r} thickness={thickness} start={a.start} end={a.end} color={a.color} />
        ))}
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize={22} fontWeight={700} fill="#0f172a">
          {total}
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize={11} fill="#94a3b8">
          tasks
        </text>
      </svg>
      <div className="space-y-1.5">
        {arcs.map((a) => (
          <div key={a.name} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: a.color }} />
            <span className="font-medium text-slate-700">{a.name}</span>
            <span className="font-bold text-slate-900">{a.value}</span>
          </div>
        ))}
        {arcs.length === 0 && <p className="text-sm text-slate-400">No data</p>}
      </div>
    </div>
  )
}

function DonutArc({
  cx,
  cy,
  r,
  thickness,
  start,
  end,
  color,
}: {
  cx: number
  cy: number
  r: number
  thickness: number
  start: number
  end: number
  color: string
}) {
  const arc = (angle: number, radius: number) => {
    const rad = ((angle - 90) * Math.PI) / 180
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) }
  }
  const outerR = r
  const innerR = r - thickness

  const p1 = arc(start, outerR)
  const p2 = arc(end, outerR)
  const p3 = arc(end, innerR)
  const p4 = arc(start, innerR)

  const largeArc = end - start > 180 ? 1 : 0

  const path =
    end - start >= 359.99
      ? `M ${cx} ${cy - outerR} A ${outerR} ${outerR} 0 1 1 ${cx - 0.01} ${cy - outerR} M ${cx - 0.01} ${cy - innerR} A ${innerR} ${innerR} 0 1 0 ${cx} ${cy - innerR}`
      : `M ${p1.x} ${p1.y} A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x} ${p4.y} Z`

  return <path d={path} fill={color} />
}

export function ChartLegend({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap justify-center gap-4">{children}</div>
}

export function ChartLegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}

function niceCeil(v: number): number {
  if (v <= 5) return 5
  const pow = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / pow
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return nice * pow
}
