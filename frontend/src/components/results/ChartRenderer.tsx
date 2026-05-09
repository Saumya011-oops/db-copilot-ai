import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { motion } from 'framer-motion'
import type { ChartSuggestion, QueryResultTable } from '@/types'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899']

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean
  payload?: Array<{ value: unknown; name?: string; color?: string }>
  label?: string
}) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-white/8 bg-zinc-900 p-3 shadow-xl text-xs">
      <p className="text-zinc-400 mb-1.5 font-medium">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-zinc-300">{String(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

interface ChartRendererProps {
  suggestion: ChartSuggestion
  data: QueryResultTable
}

export function ChartRenderer({ suggestion, data }: ChartRendererProps) {
  const chartData = data.rows.map((row) => ({
    [suggestion.x_key]: row[suggestion.x_key],
    [suggestion.y_key]: row[suggestion.y_key],
  }))

  const axisStyle = { fill: '#71717a', fontSize: 11, fontFamily: 'Inter' }
  const gridStyle = { stroke: 'rgba(255,255,255,0.04)' }

  const renderChart = () => {
    switch (suggestion.type.toLowerCase()) {
      case 'bar':
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
            <XAxis dataKey={suggestion.x_key} tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey={suggestion.y_key} fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        )

      case 'line':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
            <XAxis dataKey={suggestion.x_key} tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey={suggestion.y_key}
              stroke="#6366f1"
              strokeWidth={2}
              dot={{ fill: '#6366f1', r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        )

      case 'pie':
        return (
          <PieChart>
            <Pie
              data={chartData}
              dataKey={suggestion.y_key}
              nameKey={suggestion.x_key}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={90}
              paddingAngle={3}
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span style={{ color: '#a1a1aa', fontSize: 11 }}>{value}</span>
              )}
            />
          </PieChart>
        )

      default:
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
            <XAxis dataKey={suggestion.x_key} tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey={suggestion.y_key} fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        )
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full flex flex-col gap-3 p-4"
    >
      <div>
        <p className="text-sm font-semibold text-zinc-200">{suggestion.title}</p>
        <p className="text-xs text-zinc-500">{suggestion.type} chart</p>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}
