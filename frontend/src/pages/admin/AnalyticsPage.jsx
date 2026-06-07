import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, MapPin, Calendar, Clock } from 'lucide-react';
import { getAnalytics } from '../../services/analytics.service.js';
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, LineElement, PointElement, ArcElement } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

export default function AnalyticsPage() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getAnalytics().then((r) => setData(r.data)).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  const COLORS = ['rgba(59,130,246,0.8)','rgba(99,102,241,0.8)','rgba(16,185,129,0.8)','rgba(245,158,11,0.8)','rgba(239,68,68,0.8)','rgba(6,182,212,0.8)','rgba(168,85,247,0.8)','rgba(236,72,153,0.8)','rgba(20,184,166,0.8)','rgba(251,146,60,0.8)'];

  const dailyData = { labels: data?.dailyScans?.map((d) => d._id) || [], datasets: [{ label: 'Scans', data: data?.dailyScans?.map((d) => d.count) || [], fill: true, backgroundColor: 'rgba(59,130,246,0.1)', borderColor: 'rgba(59,130,246,1)', tension: 0.4, pointBackgroundColor: 'rgba(59,130,246,1)' }] };
  const weeklyData = { labels: data?.weeklyScans?.map((d) => `Week ${d._id}`) || [], datasets: [{ label: 'Scans', data: data?.weeklyScans?.map((d) => d.count) || [], backgroundColor: 'rgba(99,102,241,0.7)', borderRadius: 6 }] };
  const topLocData = { labels: data?.topLocations?.map((l) => l.name || 'Unknown') || [], datasets: [{ data: data?.topLocations?.map((l) => l.count) || [], backgroundColor: COLORS, borderWidth: 2, borderColor: 'white' }] };

  const chartOpts = { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } };
  const lineOpts  = { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } };
  const dOpts     = { responsive: true, plugins: { legend: { position: 'right', labels: { font: { size: 11 } } } } };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Scan activity and building occupancy insights</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Scans',  value: data?.summary?.totalScans,   Icon: BarChart3,  color: 'text-brand-600'  },
          { label: 'Locations',    value: data?.summary?.totalLocations, Icon: MapPin,    color: 'text-green-600'  },
          { label: 'Daily Avg',    value: data?.dailyScans?.length ? Math.round(data.dailyScans.reduce((a,d)=>a+d.count,0)/data.dailyScans.length) : 0, Icon: Calendar, color: 'text-purple-600' },
          { label: 'This Week',    value: data?.weeklyScans?.slice(-1)[0]?.count ?? 0, Icon: TrendingUp, color: 'text-orange-600' },
        ].map(({ label, value, Icon, color }) => (
          <div key={label} className="card">
            <Icon size={20} className={`${color} mb-2`} />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value ?? 0}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-brand-600" />Daily Scans — Last 7 Days</h2>
          {data?.dailyScans?.length ? <Line data={dailyData} options={lineOpts} /> : <p className="text-sm text-gray-400 text-center py-8">No data</p>}
        </div>
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><Calendar size={16} className="text-purple-600" />Weekly Scans — Last 4 Weeks</h2>
          {data?.weeklyScans?.length ? <Bar data={weeklyData} options={chartOpts} /> : <p className="text-sm text-gray-400 text-center py-8">No data</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><MapPin size={16} className="text-green-600" />Top 10 Locations by Scans</h2>
          {data?.topLocations?.length ? <Doughnut data={topLocData} options={dOpts} /> : <p className="text-sm text-gray-400 text-center py-8">No data</p>}
        </div>
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><Clock size={16} className="text-orange-600" />Recent Scan Activity</h2>
          {data?.recentScans?.length ? (
            <div className="space-y-2 overflow-y-auto max-h-72">
              {data.recentScans.map((s) => (
                <div key={s._id} className="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div><p className="text-sm font-medium">{s.locationId?.name || '—'}</p><p className="text-xs text-gray-400">{s.userId?.username || 'Guest'}</p></div>
                  <p className="text-xs text-gray-400">{new Date(s.scannedAt).toLocaleTimeString()}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-gray-400 text-center py-8">No recent activity</p>}
        </div>
      </div>
    </div>
  );
}
