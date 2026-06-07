import React, { useEffect, useState } from 'react';
import { Building2, Layers, MapPin, QrCode, TrendingUp } from 'lucide-react';
import { getAnalytics } from '../../services/analytics.service.js';
import StatCard from '../../components/ui/StatCard.jsx';
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, LineElement, PointElement,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  }

  const dailyChartData = {
    labels: data?.dailyScans?.map((d) => d._id) || [],
    datasets: [{
      label: 'Scans',
      data: data?.dailyScans?.map((d) => d.count) || [],
      backgroundColor: 'rgba(59,130,246,0.7)',
      borderRadius: 6,
    }],
  };

  const topLocationsData = {
    labels: data?.topLocations?.map((l) => l.name || 'Unknown') || [],
    datasets: [{
      label: 'Scans',
      data: data?.topLocations?.map((l) => l.count) || [],
      backgroundColor: 'rgba(99,102,241,0.7)',
      borderRadius: 6,
    }],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Overview of your indoor navigation system</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Buildings"  value={data?.summary?.totalBuildings}  Icon={Building2} color="brand" />
        <StatCard label="Total Floors"     value={data?.summary?.totalFloors}     Icon={Layers}    color="purple" />
        <StatCard label="Total Locations"  value={data?.summary?.totalLocations}  Icon={MapPin}    color="green" />
        <StatCard label="Total QR Scans"   value={data?.summary?.totalScans}      Icon={QrCode}    color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-brand-600" />
            Daily Scans (Last 7 Days)
          </h2>
          {data?.dailyScans?.length ? (
            <Bar data={dailyChartData} options={chartOptions} />
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No scan data yet</p>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <MapPin size={18} className="text-purple-600" />
            Top Locations by Scans
          </h2>
          {data?.topLocations?.length ? (
            <Bar data={topLocationsData} options={chartOptions} />
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No scan data yet</p>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Scans</h2>
        {data?.recentScans?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left pb-2 font-medium text-gray-500">Location</th>
                  <th className="text-left pb-2 font-medium text-gray-500">Type</th>
                  <th className="text-left pb-2 font-medium text-gray-500">User</th>
                  <th className="text-left pb-2 font-medium text-gray-500">Time</th>
                </tr>
              </thead>
              <tbody>
                {data.recentScans.map((s) => (
                  <tr key={s._id} className="border-b border-gray-100 dark:border-gray-700/50 last:border-0">
                    <td className="py-2 font-medium">{s.locationId?.name || '—'}</td>
                    <td className="py-2">
                      <span className="badge bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 capitalize">
                        {s.locationId?.type || '—'}
                      </span>
                    </td>
                    <td className="py-2 text-gray-500">{s.userId?.username || 'Guest'}</td>
                    <td className="py-2 text-gray-400">{new Date(s.scannedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-6">No scans recorded yet</p>
        )}
      </div>
    </div>
  );
}
