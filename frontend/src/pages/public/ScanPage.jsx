import React, { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { QrCode, ArrowLeft, Keyboard } from 'lucide-react';
import toast from 'react-hot-toast';
import { scanQR } from '../../services/qr.service.js';

export default function ScanPage() {
  const navigate = useNavigate();
  const [manualInput, setManualInput] = useState('');
  const [showManual, setShowManual]   = useState(false);
  const [loading, setLoading]         = useState(false);

  const handleScan = useCallback(async (rawData) => {
    if (!rawData) return;
    const qrData = typeof rawData === 'string' ? rawData : rawData?.text;
    if (!qrData) return;
    setLoading(true);
    try {
      const res = await scanQR(qrData);
      const location = res.data.location;
      toast.success(`Located: ${location.name}`);
      navigate('/navigate', { state: { currentLocation: location } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid QR code');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualInput.trim()) handleScan(manualInput.trim());
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <div className="flex items-center gap-4 px-4 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <Link to="/" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><ArrowLeft size={20} /></Link>
        <h1 className="font-semibold text-lg">Scan QR Code</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 gap-6">
        <div className="w-full max-w-sm">
          <div className="card p-8 flex flex-col items-center gap-4">
            <div className="w-32 h-32 rounded-2xl border-4 border-dashed border-brand-300 flex items-center justify-center bg-brand-50 dark:bg-brand-900/20">
              <QrCode size={56} className="text-brand-400" />
            </div>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              Camera scanning requires HTTPS or localhost.<br />
              Use the manual input below to paste QR data.
            </p>
          </div>
        </div>

        <button className="btn-secondary gap-2" onClick={() => setShowManual((s) => !s)}>
          <Keyboard size={16} />{showManual ? 'Hide' : 'Enter QR data manually'}
        </button>

        {showManual && (
          <form onSubmit={handleManualSubmit} className="w-full max-w-sm space-y-3">
            <textarea
              className="input resize-none h-24 font-mono text-xs"
              placeholder='Paste QR JSON: {"locationId":"...","name":"..."}'
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
            />
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Loading…' : 'Go to Location'}
            </button>
          </form>
        )}

        <div className="card w-full max-w-sm bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700">
          <p className="text-xs text-amber-700 dark:text-amber-300">
            <strong>Demo tip:</strong> Generate a QR in the Admin → QR Generator page, copy the JSON from the QR data field, and paste it here.
          </p>
        </div>
      </div>
    </div>
  );
}
