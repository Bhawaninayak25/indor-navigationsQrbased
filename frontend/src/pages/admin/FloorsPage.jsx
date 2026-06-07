import React, { useState, useEffect } from 'react';
import { Layers, Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getBuildings } from '../../services/buildings.service.js';
import { getFloors, createFloor, updateFloor, deleteFloor } from '../../services/floors.service.js';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx';

const EMPTY_FORM = { buildingId: '', floorNumber: '', name: '', mapImage: '' };

export default function FloorsPage() {
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [filterBld, setFilterBld] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId]   = useState(null);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);

  useEffect(() => { getBuildings().then((r) => setBuildings(r.data)).catch(() => {}); }, []);

  const load = () => {
    setLoading(true);
    getFloors(filterBld || undefined).then((r) => setFloors(r.data)).catch(() => toast.error('Failed to load floors')).finally(() => setLoading(false));
  };
  useEffect(load, [filterBld]); // eslint-disable-line

  const openCreate = () => { setEditing(null); setForm({ ...EMPTY_FORM, buildingId: filterBld }); setModalOpen(true); };
  const openEdit = (f) => { setEditing(f); setForm({ buildingId: f.buildingId?._id || f.buildingId, floorNumber: f.floorNumber, name: f.name, mapImage: f.mapImage }); setModalOpen(true); };

  const handleImageUpload = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, mapImage: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, floorNumber: Number(form.floorNumber) };
      if (editing) { await updateFloor(editing._id, payload); toast.success('Floor updated'); }
      else { await createFloor(payload); toast.success('Floor created'); }
      setModalOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteFloor(deleteId); toast.success('Floor deleted'); setDeleteId(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error deleting'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Floors</h1>
          <p className="text-sm text-gray-500 mt-1">{floors.length} floor{floors.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-3">
          <select className="input w-auto" value={filterBld} onChange={(e) => setFilterBld(e.target.value)}>
            <option value="">All Buildings</option>
            {buildings.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
          <button className="btn-primary" onClick={openCreate}><Plus size={16} />New Floor</button>
        </div>
      </div>

      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      : floors.length === 0 ? <EmptyState icon={Layers} title="No floors yet" description="Add floors to your buildings."
          action={<button className="btn-primary" onClick={openCreate}><Plus size={16} />Add Floor</button>} />
      : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Floor</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Building</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Map</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {floors.map((f) => (
                <tr key={f._id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td className="px-4 py-3 font-semibold text-brand-600">F{f.floorNumber}</td>
                  <td className="px-4 py-3 font-medium">{f.name}</td>
                  <td className="px-4 py-3 text-gray-500">{f.buildingId?.name || '—'}</td>
                  <td className="px-4 py-3">
                    {f.mapImage ? <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Uploaded</span>
                    : <span className="badge bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">None</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => openEdit(f)}><Pencil size={14} /></button>
                      <button className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500" onClick={() => setDeleteId(f._id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Floor' : 'New Floor'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Building *</label>
            <select className="input" required value={form.buildingId} onChange={(e) => setForm({ ...form, buildingId: e.target.value })}>
              <option value="">Select building…</option>
              {buildings.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Floor Number *</label><input type="number" className="input" required value={form.floorNumber} onChange={(e) => setForm({ ...form, floorNumber: e.target.value })} /></div>
            <div><label className="label">Name *</label><input className="input" required placeholder="Ground Floor" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          </div>
          <div>
            <label className="label">Floor Map Image (optional)</label>
            <input type="file" accept="image/*" className="input" onChange={handleImageUpload} />
            {form.mapImage && <img src={form.mapImage} alt="preview" className="mt-2 w-full h-32 object-cover rounded-lg" />}
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Floor" message="This will permanently delete this floor." loading={deleting} />
    </div>
  );
}
