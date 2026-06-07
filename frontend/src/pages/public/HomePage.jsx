import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Map, Navigation, Shield, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

const features = [
  { Icon: QrCode,     title: 'QR-Based Location',    desc: 'Scan any QR code to instantly detect your position inside the building.' },
  { Icon: Map,        title: 'Interactive Floor Map', desc: 'View your current floor and see all available destinations on an SVG map.' },
  { Icon: Navigation, title: 'Shortest Route',        desc: 'AI-powered Dijkstra & A* algorithms find the optimal path to your destination.' },
  { Icon: Shield,     title: 'Multi-Floor Support',   desc: 'Navigate seamlessly between floors using elevators and staircases.' },
];

export default function HomePage() {
  const { dark, toggle } = useTheme();
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-blue-100 dark:from-gray-950 dark:to-gray-900">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <Navigation size={16} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 dark:text-white">Smart Indoor Navigator</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-white/50 dark:hover:bg-gray-700 transition-colors">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/admin/login" className="btn-secondary text-xs">Admin Login</Link>
        </div>
      </nav>

      <section className="text-center py-20 px-6 max-w-4xl mx-auto">
        <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 mb-4 inline-block">
          QR-Based Indoor Navigation
        </span>
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
          Navigate Any Building<br />
          <span className="text-brand-600">Without GPS</span>
        </h1>
        <p className="text-xl text-gray-500 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
          Scan a QR code to pinpoint your location, then let our intelligent routing guide you to any destination — floor by floor.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/scan" className="btn-primary text-base px-8 py-3"><QrCode size={20} />Scan QR Code</Link>
          <Link to="/navigate" className="btn-secondary text-base px-8 py-3"><Navigation size={20} />Start Navigating</Link>
        </div>
      </section>

      <section className="py-16 px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ Icon, title, desc }) => (
            <div key={title} className="card hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center mb-4">
                <Icon size={22} className="text-brand-600 dark:text-brand-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 max-w-4xl mx-auto text-center">
        <div className="card bg-brand-600 dark:bg-brand-700 text-white border-0">
          <h2 className="text-3xl font-bold mb-3">Ready to get started?</h2>
          <p className="text-brand-200 mb-6">Find a QR code at any entrance and begin navigating instantly.</p>
          <Link to="/scan" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-brand-700 rounded-lg font-semibold hover:bg-brand-50 transition-colors">
            <QrCode size={18} />Scan Now
          </Link>
        </div>
      </section>

      <footer className="text-center text-xs text-gray-400 py-6">
        © {new Date().getFullYear()} Smart Indoor Navigator
      </footer>
    </div>
  );
}
