import React, { useState, useEffect } from 'react';
import { QrCode, Download, RefreshCw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { getBuildings } from '../../services/buildings.service.js';
import { getFloors } from '../../services/floors.service.js';
import { getLocations } from '../../services/locations.service.js';
import { generateQR, getQR } from '../../services/qr.service.js';
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';

export default function QRGeneratorPage() {
  const [buildings, setBuildings]   = useState([]);
  const [floors, setFloors]         = useState([]);
  const [locations, setLocations]   = useState([]);
  const [qrMap, setQrMap]           = useState({});
  const [filterBld, setFilterBld]   = useState('');
  const [filterFloor, setFilterFloor] = useState('');
  const [search, setSearch]         = useState('');
  const [loading, setLoading]       = useState(false);
  const [generating, setGenerating] = useState({});

  useEffect(() => { getBuildings().then((r) => setBuildings(r.data)).catch(() => {}); }, []);

  useEffect(() => {
    if (filterBld) getFloors(filterBld).then((r) => setFloors(r.data)).catch(() => {});
    else { setFloors([]); setFilterFloor(''); }
  }, [filterBld]);

  useEffect(() => {
    if (!filterBld) { setLocations([]); return; }
    setLoading(true);
    const params = { buildingId: filterBld };
    if (filterFloor) params.floorId = filterFloor;
    getLocations(params).then(async (r) => {
      setLocations(r.data);
      const entries = await Promise.allSettled(r.data.map((l) => getQR(l._id)));
      const map = {};
      entries.forEach((e, i) => { if (e.status === 'fulfilled') map[r.data[i]._id] = e.value.data; });
      setQrMap(map);
    }).catch(() => toast.error('Failed to load locations')).finally(() => setLoading(false));
  }, [filterBld, filterFloor]);

  const handleGenerate = async (locationId) => {
    setGenerating((g) => ({ ...g, [locationId]: true }));
    try { const res = await generateQR(locationId); setQrMap((m) => ({ ...m, [locationId]: res.data })); toast.success('QR code generated'); }
    catch (err) { toast.error(err.response?.data?.message || 'Generation failed'); }
    finally { setGenerating((g) => ({ ...g, [locationId]: false })); }
  };

  const handleDownload = (qr, name) => {
    const a = document.createElement('a'); a.href = qr.qrImage; a.download = `QR_${name.replace(/\s+/g, '_')}.png`; a.click();
  };

  const filtered = locations.filter((l) => l.name.toLowerCase().includes(search.toLowerCase()));
  const typeColors = { entrance: 'bg-green-100 text-green-700', exit: 'bg-red-100 text-red-700', elevator: 'bg-purple-100 text-purple-700', room: 'bg-gray-100 text-gray-600' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">QR Code Generator</h1>
        <p className="text-sm text-gray-500 mt-1">Generate and download QR codes for each location</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <select className="input w-auto" value={filterBld} onChange={(e) => setFilterBld(e.target.value)}>
          <option value="">Select Building</option>
          {buildings.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
        <select className="input w-auto" value={filterFloor} onChange={(e) => setFilterFloor(e.target.value)} disabled={!filterBld}>
          <option value="">All Floors</option>
          {floors.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
        </select>
        <div className="relative flex-1 min-w-[180px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search locations…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {!filterBld ? (
        <div className="card text-center py-12 text-gray-400"><QrCode size={32} className="mx-auto mb-2" /><p>Select a building to manage QR codes</p></div>
      ) : loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={QrCode} title="No locations found" description="Add locations first." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((loc) => {
            const qr = qrMap[loc._id];
            const isGenerating = generating[loc._id];
            return (
              <div key={loc._id} className="card flex flex-col items-center gap-4">
                <div className="w-36 h-36 border-2 border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden flex items-center justify-center bg-white">
                  {qr ? <img src={qr.qrImage} alt={`QR for ${loc.name}`} className="w-full h-full object-contain" />
                  : <QrCode size={48} className="text-gray-300" />}
                </div>
                <div className="w-full text-center">
                  <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{loc.name}</p>
                  <span className={`badge text-xs mt-1 capitalize ${typeColors[loc.type] || typeColors.room}`}>{loc.type}</span>
                  <p className="text-xs text-gray-400 mt-1">Floor {loc.floorId?.floorNumber} — ({loc.xCoordinate}, {loc.yCoordinate})</p>
                </div>
                <div className="w-full flex gap-2">
                  <button className="btn-primary flex-1 text-xs py-1.5" onClick={() => handleGenerate(loc._id)} disabled={isGenerating}>
                    {isGenerating ? <><div className="animate-spin h-3 w-3 rounded-full border-b-2 border-white" />Generating…</>
                    : <><RefreshCw size={13} />{qr ? 'Regenerate' : 'Generate'}</>}
                  </button>
                  {qr && <button className="btn-secondary text-xs py-1.5 px-3" onClick={() => handleDownload(qr, loc.name)} title="Download"><Download size={13} /></button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
