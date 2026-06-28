import { ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts'

interface SparklineProps {
  data: number[]
  color?: string
  height?: number
}

export const Sparkline = ({ data, color = '#D08B6A', height = 40 }: SparklineProps) => {
  const chartData = data.map((value, i) => ({ i, value }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
        <Tooltip
          contentStyle={{ background: '#1A2229', border: '1px solid #2C3E50', borderRadius: 6, fontSize: 12 }}
          labelFormatter={() => ''}
          formatter={(val: number) => [`$${val.toLocaleString()}`, '']}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
