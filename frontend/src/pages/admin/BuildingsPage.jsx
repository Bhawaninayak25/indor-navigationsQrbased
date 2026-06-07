import React, { useState, useEffect } from 'react';
import { Building2, Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getBuildings, createBuilding, updateBuilding, deleteBuilding } from '../../services/buildings.service.js';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx';

const EMPTY_FORM = { name: '', address: '', description: '' };

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId]   = useState(null);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);

  const load = () => {
    setLoading(true);
    getBuildings().then((r) => setBuildings(r.data)).catch(() => toast.error('Failed to load buildings')).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit   = (b)  => { setEditing(b); setForm({ name: b.name, address: b.address, description: b.description }); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await updateBuilding(editing._id, form); toast.success('Building updated'); }
      else { await createBuilding(form); toast.success('Building created'); }
      setModalOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteBuilding(deleteId); toast.success('Building deleted'); setDeleteId(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error deleting'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Buildings</h1>
          <p className="text-sm text-gray-500 mt-1">{buildings.length} building{buildings.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} />New Building</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : buildings.length === 0 ? (
        <EmptyState icon={Building2} title="No buildings yet" description="Add your first building to get started."
          action={<button className="btn-primary" onClick={openCreate}><Plus size={16} />Add Building</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {buildings.map((b) => (
            <div key={b._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center">
                  <Building2 size={18} className="text-brand-600 dark:text-brand-400" />
                </div>
                <div className="flex gap-1">
                  <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => openEdit(b)}><Pencil size={14} /></button>
                  <button className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500" onClick={() => setDeleteId(b._id)}><Trash2 size={14} /></button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{b.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{b.address}</p>
              {b.description && <p className="text-xs text-gray-400 mt-2 line-clamp-2">{b.description}</p>}
              <p className="text-xs text-gray-400 mt-3">{new Date(b.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Building' : 'New Building'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Name *</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Address *</label><input className="input" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div><label className="label">Description</label><textarea className="input resize-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Building" message="This will permanently delete the building. This cannot be undone." loading={deleting} />
    </div>
  );
}
