import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ArrowLeft, Navigation, MapPin, ChevronRight, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import { getLocations } from '../../services/locations.service.js';
import { findRoute } from '../../services/navigation.service.js';
import FloorMap from '../../components/map/FloorMap.jsx';
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx';

export default function NavigationPage() {
  const { state } = useLocation();
  const currentLocation = state?.currentLocation || null;

  const [locations, setLocations]       = useState([]);
  const [destination, setDestination]   = useState('');
  const [route, setRoute]               = useState(null);
  const [loading, setLoading]           = useState(false);
  const [fetchingLocs, setFetchingLocs] = useState(false);
  const [algorithm, setAlgorithm]       = useState('dijkstra');
  const [activeFloor, setActiveFloor]   = useState(null);

  useEffect(() => {
    if (currentLocation) {
      const buildingId = currentLocation.buildingId?._id || currentLocation.buildingId;
      if (!buildingId) return;
      setFetchingLocs(true);
      getLocations({ buildingId })
        .then((res) => {
          setLocations(res.data);
          setActiveFloor(currentLocation.floorId?._id || currentLocation.floorId);
        })
        .catch(() => toast.error('Failed to load locations'))
        .finally(() => setFetchingLocs(false));
    }
  }, [currentLocation]);

  const handleFindRoute = async () => {
    if (!destination) return toast.error('Select a destination');
    if (!currentLocation) return toast.error('Scan a QR code first');
    setLoading(true);
    try {
      const res = await findRoute(currentLocation._id, destination, algorithm);
      setRoute(res.data);
      setActiveFloor(currentLocation.floorId?._id || currentLocation.floorId);
      toast.success(`Route found — ${res.data.path.length} stops`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No route found');
    } finally {
      setLoading(false);
    }
  };

  const floorIds = [...new Set(locations.map((l) => l.floorId?._id || l.floorId))];
  const floorLocations = locations.filter((l) => (l.floorId?._id || l.floorId) === activeFloor);
  const routeIds = route?.path?.map((p) => p.id) || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <div className="flex items-center gap-4 px-4 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <Link to="/" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><ArrowLeft size={20} /></Link>
        <h1 className="font-semibold text-lg">Navigate</h1>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left panel */}
        <div className="w-full lg:w-80 flex flex-col bg-white dark:bg-gray-900 border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
          <div className="p-4 space-y-4">
            <div>
              <label className="label">Your Location</label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-green-300 bg-green-50 dark:bg-green-900/20 dark:border-green-700">
                <MapPin size={16} className="text-green-600" />
                <span className="text-sm font-medium text-green-800 dark:text-green-300">
                  {currentLocation ? currentLocation.name : <Link to="/scan" className="underline text-brand-600">Scan a QR code first</Link>}
                </span>
              </div>
            </div>

            <div>
              <label className="label">Destination</label>
              {fetchingLocs ? <div className="flex justify-center py-4"><LoadingSpinner size="sm" /></div> : (
                <select className="input" value={destination} onChange={(e) => setDestination(e.target.value)} disabled={!currentLocation}>
                  <option value="">Select destination…</option>
                  {locations.filter((l) => l._id !== currentLocation?._id).map((l) => (
                    <option key={l._id} value={l._id}>{l.name} ({l.floorId?.name || 'Floor'})</option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="label">Algorithm</label>
              <div className="flex gap-2">
                {['dijkstra', 'astar'].map((a) => (
                  <button key={a} onClick={() => setAlgorithm(a)}
                    className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors ${algorithm === a ? 'bg-brand-600 text-white border-brand-600' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                    {a === 'dijkstra' ? 'Dijkstra' : 'A*'}
                  </button>
                ))}
              </div>
            </div>

            <button className="btn-primary w-full" onClick={handleFindRoute} disabled={loading || !currentLocation || !destination}>
              {loading ? <><div className="animate-spin h-4 w-4 rounded-full border-b-2 border-white" />Finding…</> : <><Navigation size={16} />Find Route</>}
            </button>
          </div>

          {route && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Navigation size={14} className="text-brand-600" />
                Instructions
                <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">~{Math.round(route.totalDistance)}m</span>
              </h3>
              <ol className="space-y-2">
                {route.instructions.map((step, i) => (
                  <li key={i} className="flex gap-2 items-start text-sm">
                    <span className="w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                    <span className="text-gray-700 dark:text-gray-300">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Map area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {floorIds.length > 1 && (
            <div className="flex gap-2 px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
              <Layers size={16} className="text-gray-400 flex-shrink-0 self-center" />
              {floorIds.map((fid) => {
                const floorName = locations.find((l) => (l.floorId?._id || l.floorId) === fid)?.floorId?.name || fid;
                return (
                  <button key={fid} onClick={() => setActiveFloor(fid)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${activeFloor === fid ? 'bg-brand-600 text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                    {floorName}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex-1 overflow-auto p-4">
            {floorLocations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
                <MapPin size={40} />
                <p className="text-sm">{currentLocation ? 'No locations on this floor' : 'Scan a QR code to see the map'}</p>
                {!currentLocation && <Link to="/scan" className="btn-primary">Scan QR</Link>}
              </div>
            ) : (
              <FloorMap locations={floorLocations} route={routeIds} currentId={currentLocation?._id} />
            )}
          </div>

          {route && (
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
              <div className="flex items-center gap-1 flex-wrap text-xs text-gray-600 dark:text-gray-400">
                {route.path.map((node, i) => (
                  <React.Fragment key={node.id}>
                    <span className={i === 0 || i === route.path.length - 1 ? 'font-semibold text-brand-600 dark:text-brand-400' : ''}>{node.name}</span>
                    {i < route.path.length - 1 && <ChevronRight size={12} className="text-gray-400" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
