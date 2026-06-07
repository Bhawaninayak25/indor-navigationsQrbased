import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Pencil, Trash2, Link2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getBuildings } from '../../services/buildings.service.js';
import { getFloors } from '../../services/floors.service.js';
import { getLocations, createLocation, updateLocation, deleteLocation, connectLocation } from '../../services/locations.service.js';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx';
import FloorMap from '../../components/map/FloorMap.jsx';

const TYPES = ['entrance', 'reception', 'elevator', 'stairs', 'room', 'exit', 'restroom', 'other'];
const EMPTY_FORM = { buildingId: '', floorId: '', name: '', xCoordinate: '', yCoordinate: '', type: 'room', description: '' };

export default function LocationsPage() {
  const [buildings, setBuildings]   = useState([]);
  const [floors, setFloors]         = useState([]);
  const [locations, setLocations]   = useState([]);
  const [loading, setLoading]       = useState(false);
  const [saving, setSaving]         = useState(false);
  const [deleting, setDeleting]     = useState(false);
  const [filterBld, setFilterBld]   = useState('');
  const [filterFloor, setFilterFloor] = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [connectModal, setConnectModal] = useState(false);
  const [deleteId, setDeleteId]     = useState(null);
  const [editing, setEditing]       = useState(null);
  const [connectingId, setConnectingId] = useState(null);
  const [connForm, setConnForm]     = useState({ targetId: '', distance: 1 });
  const [form, setForm]             = useState(EMPTY_FORM);
  const [formFloors, setFormFloors] = useState([]);

  useEffect(() => { getBuildings().then((r) => setBuildings(r.data)).catch(() => {}); }, []);
  useEffect(() => {
    if (filterBld) getFloors(filterBld).then((r) => setFloors(r.data)).catch(() => {});
    else { setFloors([]); setFilterFloor(''); }
  }, [filterBld]);

  const load = () => {
    if (!filterBld) { setLocations([]); return; }
    setLoading(true);
    const params = { buildingId: filterBld };
    if (filterFloor) params.floorId = filterFloor;
    getLocations(params).then((r) => setLocations(r.data)).catch(() => toast.error('Failed to load locations')).finally(() => setLoading(false));
  };
  useEffect(load, [filterBld, filterFloor]); // eslint-disable-line

  useEffect(() => {
    if (form.buildingId) getFloors(form.buildingId).then((r) => setFormFloors(r.data)).catch(() => {});
    else setFormFloors([]);
  }, [form.buildingId]);

  const openCreate = () => { setEditing(null); setForm({ ...EMPTY_FORM, buildingId: filterBld, floorId: filterFloor }); setModalOpen(true); };
  const openEdit = (l) => {
    setEditing(l);
    setForm({ buildingId: l.buildingId?._id || l.buildingId, floorId: l.floorId?._id || l.floorId, name: l.name, xCoordinate: l.xCoordinate, yCoordinate: l.yCoordinate, type: l.type, description: l.description });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, xCoordinate: Number(form.xCoordinate), yCoordinate: Number(form.yCoordinate) };
      if (editing) { await updateLocation(editing._id, payload); toast.success('Location updated'); }
      else { await createLocation(payload); toast.success('Location created'); }
      setModalOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteLocation(deleteId); toast.success('Location deleted'); setDeleteId(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error deleting'); }
    finally { setDeleting(false); }
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    try { await connectLocation(connectingId, { targetId: connForm.targetId, distance: Number(connForm.distance) }); toast.success('Connection added'); setConnectModal(false); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error connecting'); }
  };

  const typeColors = { entrance: 'bg-green-100 text-green-700', exit: 'bg-red-100 text-red-700', elevator: 'bg-purple-100 text-purple-700', stairs: 'bg-yellow-100 text-yellow-700', restroom: 'bg-cyan-100 text-cyan-700', reception: 'bg-blue-100 text-blue-700', room: 'bg-gray-100 text-gray-700', other: 'bg-gray-100 text-gray-600' };
  const mapLocations = filterFloor ? locations.filter((l) => (l.floorId?._id || l.floorId) === filterFloor) : locations;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Locations</h1>
          <p className="text-sm text-gray-500 mt-1">{locations.length} location{locations.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select className="input w-auto" value={filterBld} onChange={(e) => setFilterBld(e.target.value)}>
            <option value="">Select Building</option>
            {buildings.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
          <select className="input w-auto" value={filterFloor} onChange={(e) => setFilterFloor(e.target.value)} disabled={!filterBld}>
            <option value="">All Floors</option>
            {floors.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
          </select>
          <button className="btn-primary" onClick={openCreate} disabled={!filterBld}><Plus size={16} />New Location</button>
        </div>
      </div>

      {!filterBld ? (
        <div className="card text-center py-12 text-gray-400"><MapPin size={32} className="mx-auto mb-2" /><p>Select a building to manage its locations</p></div>
      ) : loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : locations.length === 0 ? (
        <EmptyState icon={MapPin} title="No locations yet" description="Add locations to this building's floors."
          action={<button className="btn-primary" onClick={openCreate}><Plus size={16} />Add Location</button>} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="card p-0 overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">X / Y</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Links</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {locations.map((l) => (
                  <tr key={l._id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                    <td className="px-4 py-2 font-medium">{l.name}</td>
                    <td className="px-4 py-2"><span className={`badge capitalize ${typeColors[l.type] || typeColors.other}`}>{l.type}</span></td>
                    <td className="px-4 py-2 text-gray-400 text-xs">{l.xCoordinate}, {l.yCoordinate}</td>
                    <td className="px-4 py-2 text-gray-400">{l.connections?.length || 0}</td>
                    <td className="px-4 py-2">
                      <div className="flex gap-1 justify-end">
                        <button className="p-1.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500" onClick={() => { setConnectingId(l._id); setConnForm({ targetId: '', distance: 1 }); setConnectModal(true); }}><Link2 size={13} /></button>
                        <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => openEdit(l)}><Pencil size={13} /></button>
                        <button className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500" onClick={() => setDeleteId(l._id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <FloorMap locations={mapLocations} />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Location' : 'New Location'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Building *</label>
              <select className="input" required value={form.buildingId} onChange={(e) => setForm({ ...form, buildingId: e.target.value, floorId: '' })}>
                <option value="">Select…</option>{buildings.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select></div>
            <div><label className="label">Floor *</label>
              <select className="input" required value={form.floorId} onChange={(e) => setForm({ ...form, floorId: e.target.value })} disabled={!form.buildingId}>
                <option value="">Select…</option>{formFloors.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
              </select></div>
          </div>
          <div><label className="label">Name *</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">X (0-800)</label><input type="number" className="input" required value={form.xCoordinate} onChange={(e) => setForm({ ...form, xCoordinate: e.target.value })} min={0} max={800} /></div>
            <div><label className="label">Y (0-600)</label><input type="number" className="input" required value={form.yCoordinate} onChange={(e) => setForm({ ...form, yCoordinate: e.target.value })} min={0} max={600} /></div>
            <div><label className="label">Type</label>
              <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select></div>
          </div>
          <div><label className="label">Description</label><input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={connectModal} onClose={() => setConnectModal(false)} title="Connect Locations" size="sm">
        <form onSubmit={handleConnect} className="space-y-4">
          <div><label className="label">Target Location *</label>
            <select className="input" required value={connForm.targetId} onChange={(e) => setConnForm({ ...connForm, targetId: e.target.value })}>
              <option value="">Select…</option>{locations.filter((l) => l._id !== connectingId).map((l) => <option key={l._id} value={l._id}>{l.name}</option>)}
            </select></div>
          <div><label className="label">Distance (meters)</label><input type="number" className="input" min={1} value={connForm.distance} onChange={(e) => setConnForm({ ...connForm, distance: e.target.value })} /></div>
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn-secondary" onClick={() => setConnectModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Connect</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Location" message="This will permanently delete this location." loading={deleting} />
    </div>
  );
}
