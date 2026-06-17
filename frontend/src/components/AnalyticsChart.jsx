import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function AnalyticsChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="sends" fill="#6366f1" radius={[4,4,0,0]} />
        <Bar dataKey="opens" fill="#10b981" radius={[4,4,0,0]} />
        <Bar dataKey="clicks" fill="#f59e0b" radius={[4,4,0,0]} />
        <Bar dataKey="conversions" fill="#ef4444" radius={[4,4,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
