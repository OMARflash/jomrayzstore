'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Check, Edit, RefreshCw, Search, Plus, Trash2, X } from 'lucide-react';
import { formatEGP } from '@/lib/utils';

export default function AdminShippingPage() {
  const [rates, setRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editGov, setEditGov] = useState<string>('');
  const [editGovAr, setEditGovAr] = useState<string>('');
  const [editRate, setEditRate] = useState<string>('0');
  const [editDays, setEditDays] = useState<string>('');

  // Bulk update state
  const [bulkRate, setBulkRate] = useState<string>('');
  const [bulkDays, setBulkDays] = useState<string>('');
  const [bulkSaving, setBulkSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Add new zone modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGov, setNewGov] = useState('');
  const [newGovAr, setNewGovAr] = useState('');
  const [newRate, setNewRate] = useState('60');
  const [newDays, setNewDays] = useState('2-3 business days');
  const [addError, setAddError] = useState<string | null>(null);

  const fetchRates = async () => {
    try {
      const res = await fetch('/api/shipping');
      const data = await res.json();
      if (data.rates) setRates(data.rates);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const flashMessage = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleStartEdit = (r: any) => {
    setEditingId(r.id);
    setEditGov(r.governorate);
    setEditGovAr(r.governorateAr);
    setEditRate(String(r.rate ?? 0));
    setEditDays(r.estimatedDays || '');
  };

  const handleSaveRate = async (id: string) => {
    const parsedRate = Math.max(0, parseFloat(editRate) || 0);
    try {
      const res = await fetch('/api/shipping', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          governorate: editGov,
          governorateAr: editGovAr,
          rate: parsedRate,
          estimatedDays: editDays,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setRates(rates.map((r) => (r.id === id ? data.rate : r)));
        setEditingId(null);
        flashMessage('Shipping rate updated.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleActive = async (r: any) => {
    try {
      const res = await fetch('/api/shipping', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: r.id, isActive: !r.isActive }),
      });
      if (res.ok) {
        const data = await res.json();
        setRates(rates.map((item) => (item.id === r.id ? data.rate : item)));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBulkUpdate = async (overrideRate?: string) => {
    const targetRate = overrideRate !== undefined ? overrideRate : bulkRate;
    if (targetRate === '' && !bulkDays.trim()) return;
    setBulkSaving(true);
    try {
      const res = await fetch('/api/shipping', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bulk: true,
          rate: targetRate !== '' ? Math.max(0, parseFloat(targetRate) || 0) : undefined,
          estimatedDays: bulkDays.trim() || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.rates) setRates(data.rates);
        setBulkRate('');
        setBulkDays('');
        flashMessage('Updated all governorates successfully.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBulkSaving(false);
    }
  };

  const handleAddZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    try {
      const res = await fetch('/api/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          governorate: newGov,
          governorateAr: newGovAr || newGov,
          rate: Math.max(0, parseFloat(newRate) || 0),
          estimatedDays: newDays,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAddError(data.message || 'Failed to add governorate');
        return;
      }
      setRates([...rates, data.rate].sort((a, b) => a.governorate.localeCompare(b.governorate)));
      setShowAddModal(false);
      setNewGov('');
      setNewGovAr('');
      setNewRate('60');
      setNewDays('2-3 business days');
      flashMessage('New shipping zone added.');
    } catch {
      setAddError('Network error while adding zone.');
    }
  };

  const handleDeleteZone = async (r: any) => {
    if (!confirm(`Delete shipping rate for "${r.governorate}"?`)) return;
    try {
      const res = await fetch('/api/shipping', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: r.id }),
      });
      if (res.ok) {
        setRates(rates.filter((item) => item.id !== r.id));
        flashMessage('Shipping zone deleted.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredRates = rates.filter((r) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.governorate.toLowerCase().includes(q) || r.governorateAr.includes(q);
    }
    return true;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
          <div>
            <h1 className="font-stencil text-xl sm:text-3xl text-white">EGYPTIAN SHIPPING RATES</h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              Edit shipping prices, delivery estimates, active status, or apply one price to all governorates.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex-1 sm:flex-none px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Zone</span>
            </button>
            <button
              onClick={fetchRates}
              className="flex-1 sm:flex-none px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Bulk Update All Governorates */}
        <div className="p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">
                Bulk Update All Governorates
              </p>
              <p className="text-[11px] text-neutral-400">
                Set one shipping fee or delivery estimate across every governorate at once (enter 0 for Free Shipping).
              </p>
            </div>
            <button
              type="button"
              disabled={bulkSaving}
              onClick={() => handleBulkUpdate('0')}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold"
            >
              Set Free Shipping (0 EGP)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="number"
              min="0"
              value={bulkRate}
              onChange={(e) => setBulkRate(e.target.value)}
              placeholder="New rate for all (EGP), e.g. 75"
              className="sm:col-span-4 bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-red-500"
            />
            <input
              type="text"
              value={bulkDays}
              onChange={(e) => setBulkDays(e.target.value)}
              placeholder="New estimate (optional), e.g. 2-4 days"
              className="sm:col-span-5 bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
            />
            <button
              type="button"
              disabled={bulkSaving || (bulkRate === '' && !bulkDays.trim())}
              onClick={() => handleBulkUpdate()}
              className="sm:col-span-3 py-2 px-4 bg-white hover:bg-neutral-200 disabled:opacity-40 text-black font-extrabold text-xs rounded-xl transition-colors"
            >
              {bulkSaving ? 'Applying...' : 'Apply to All'}
            </button>
          </div>
        </div>

        {/* Quick Search */}
        <div className="relative max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search governorate (القاهرة, Alexandria...)"
            className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-2 pl-9 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
          />
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
        </div>

        {loading ? (
          <div className="text-xs text-neutral-400">Loading shipping rates...</div>
        ) : (
          <>
            {/* 1. MOBILE GOVERNORATES CARDS (< 640px) */}
            <div className="space-y-3 sm:hidden">
              {filteredRates.map((r) => {
                const isEditing = editingId === r.id;
                return (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-white text-xs">{r.governorate}</span>
                        <span className="text-neutral-400 text-xs ml-2 font-semibold font-sans">
                          ({r.governorateAr})
                        </span>
                      </div>
                      <button
                        onClick={() => handleToggleActive(r)}
                        className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                          r.isActive
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-neutral-800 text-neutral-500'
                        }`}
                      >
                        {r.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2 pt-1 border-t border-neutral-850">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-0.5">Name (EN)</label>
                            <input
                              type="text"
                              value={editGov}
                              onChange={(e) => setEditGov(e.target.value)}
                              className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1.5 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-0.5">Name (AR)</label>
                            <input
                              type="text"
                              value={editGovAr}
                              onChange={(e) => setEditGovAr(e.target.value)}
                              className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1.5 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-0.5">Rate (EGP)</label>
                            <input
                              type="number"
                              min="0"
                              value={editRate}
                              onChange={(e) => setEditRate(e.target.value)}
                              className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1.5 text-xs text-white font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-0.5">Estimate</label>
                            <input
                              type="text"
                              value={editDays}
                              onChange={(e) => setEditDays(e.target.value)}
                              className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1.5 text-xs text-white"
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => handleSaveRate(r.id)}
                            className="flex-1 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 bg-neutral-800 text-neutral-300 rounded-lg text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between pt-1 border-t border-neutral-850 text-xs">
                        <div>
                          <span className="font-mono font-black text-red-400 text-sm">
                            {r.rate === 0 ? 'FREE (0 EGP)' : formatEGP(r.rate)}
                          </span>
                          <span className="text-[10px] text-neutral-500 ml-2">{r.estimatedDays}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleStartEdit(r)}
                            className="px-3 py-1 bg-neutral-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <Edit className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteZone(r)}
                            className="p-1.5 bg-neutral-800 text-neutral-400 hover:text-red-400 rounded-lg"
                            title="Delete Zone"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 2. DESKTOP GOVERNORATES TABLE (>= 640px) */}
            <div className="hidden sm:block p-6 rounded-3xl bg-neutral-900/40 border border-neutral-800 overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-300">
                <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                  <tr>
                    <th className="py-3 px-3">Governorate (English)</th>
                    <th className="py-3 px-3">Governorate (Arabic)</th>
                    <th className="py-3 px-3">COD Rate (EGP)</th>
                    <th className="py-3 px-3">Delivery Estimate</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-850">
                  {filteredRates.map((r) => {
                    const isEditing = editingId === r.id;
                    return (
                      <tr key={r.id} className="hover:bg-neutral-800/30">
                        <td className="py-3 px-3 font-bold text-white">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editGov}
                              onChange={(e) => setEditGov(e.target.value)}
                              className="w-36 bg-neutral-950 border border-neutral-700 rounded px-2 py-1 text-white text-xs"
                            />
                          ) : (
                            r.governorate
                          )}
                        </td>
                        <td className="py-3 px-3 font-semibold text-neutral-300 font-sans">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editGovAr}
                              onChange={(e) => setEditGovAr(e.target.value)}
                              className="w-36 bg-neutral-950 border border-neutral-700 rounded px-2 py-1 text-white text-xs"
                            />
                          ) : (
                            r.governorateAr
                          )}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-red-400">
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              value={editRate}
                              onChange={(e) => setEditRate(e.target.value)}
                              className="w-24 bg-neutral-950 border border-neutral-700 rounded px-2 py-1 text-white font-mono"
                            />
                          ) : r.rate === 0 ? (
                            <span className="text-emerald-400">FREE (0 EGP)</span>
                          ) : (
                            formatEGP(r.rate)
                          )}
                        </td>
                        <td className="py-3 px-3 text-neutral-400">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editDays}
                              onChange={(e) => setEditDays(e.target.value)}
                              className="w-36 bg-neutral-950 border border-neutral-700 rounded px-2 py-1 text-white text-xs"
                            />
                          ) : (
                            r.estimatedDays
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleToggleActive(r)}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              r.isActive
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-neutral-800 text-neutral-500'
                            }`}
                          >
                            {r.isActive ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {isEditing ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleSaveRate(r.id)}
                                className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="px-2 py-1 bg-neutral-800 text-neutral-400 hover:text-white rounded-lg text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleStartEdit(r)}
                                className="p-1.5 text-neutral-400 hover:text-white bg-neutral-800 rounded-lg text-xs"
                                title="Edit"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteZone(r)}
                                className="p-1.5 text-neutral-400 hover:text-red-400 bg-neutral-800 rounded-lg text-xs"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add Governorate / Zone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h2 className="font-stencil text-lg text-white">ADD SHIPPING ZONE</h2>
              <button onClick={() => setShowAddModal(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {addError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
                {addError}
              </div>
            )}

            <form onSubmit={handleAddZone} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-neutral-300 block mb-1">
                  Governorate / Zone (English) *
                </label>
                <input
                  type="text"
                  value={newGov}
                  onChange={(e) => setNewGov(e.target.value)}
                  required
                  placeholder="e.g. New Administrative Capital"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 block mb-1">
                  Arabic Name
                </label>
                <input
                  type="text"
                  value={newGovAr}
                  onChange={(e) => setNewGovAr(e.target.value)}
                  placeholder="مثال: العاصمة الإدارية"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-neutral-300 block mb-1">
                    Rate (EGP) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newRate}
                    onChange={(e) => setNewRate(e.target.value)}
                    required
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-300 block mb-1">
                    Delivery Estimate
                  </label>
                  <input
                    type="text"
                    value={newDays}
                    onChange={(e) => setNewDays(e.target.value)}
                    placeholder="2-3 business days"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white"
                >
                  Add Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
