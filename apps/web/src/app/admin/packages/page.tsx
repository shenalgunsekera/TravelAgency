'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Pencil, Trash2, Eye, ToggleLeft, ToggleRight, Star, RefreshCw, Download, Sparkles } from 'lucide-react';
import { getPackages, deletePackage, updatePackage } from '@/lib/firebase/firestore';
import { formatCurrency, formatDuration } from '@/lib/utils/formatters';
import type { TravelPackage } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';

function exportPackagesCSV(packages: TravelPackage[]) {
  const headers = ['Title', 'Slug', 'Category', 'Duration (days)', 'Base Price (USD)', 'Rating', 'Reviews', 'Status', 'Featured'];
  const rows = packages.map(p => [
    p.title,
    p.slug,
    p.category?.join(', ') ?? '',
    p.durationDays,
    p.basePrice,
    p.rating?.toFixed(1) ?? '',
    p.reviewCount ?? 0,
    p.active ? 'Active' : 'Draft',
    p.featured ? 'Yes' : 'No',
  ]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `serendib-packages-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading,  setLoading]  = useState(true);

  async function load() {
    setLoading(true);
    try {
      const pkgs = await getPackages();
      setPackages(pkgs);
    } catch {
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function toggleActive(pkg: TravelPackage) {
    try {
      await updatePackage(pkg.id, { active: !pkg.active });
      setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, active: !p.active } : p));
    } catch { alert('Failed to update'); }
  }

  async function handleDelete(pkg: TravelPackage) {
    if (!confirm(`Delete "${pkg.title}"? This cannot be undone.`)) return;
    try {
      await deletePackage(pkg.id);
      setPackages(prev => prev.filter(p => p.id !== pkg.id));
    } catch { alert('Failed to delete'); }
  }

  const activeCount = packages.filter(p => p.active).length;

  async function seedIceland() {
    if (!confirm('Add the Iceland Adventure 8-day package to the database?')) return;
    try {
      const res = await fetch('/api/seed-iceland');
      const data = await res.json();
      if (data.success) { await load(); }
      else alert('Seed failed: ' + data.error);
    } catch { alert('Seed request failed.'); }
  }

  return (
    <div className="p-6 lg:p-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-sand-900">Packages</h1>
          <p className="text-sand-500 text-sm mt-0.5">{packages.length} total · {activeCount} active</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white border border-sand-200 text-sand-500 hover:text-sand-900 transition-all">
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </button>
          <button onClick={() => exportPackagesCSV(packages)} className="h-9 px-4 rounded-xl bg-white border border-sand-200 text-sand-700 text-sm font-semibold hover:border-sand-300 flex items-center gap-2 transition-all">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button onClick={seedIceland} className="h-9 px-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm font-semibold hover:bg-amber-100 flex items-center gap-2 transition-all">
            <Sparkles className="h-4 w-4" />
            Add Iceland Package
          </button>
          <Link href="/admin/packages/new" className="btn-primary btn-sm flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Package
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4].map(i => <div key={i} className="h-20 bg-white rounded-xl border border-sand-200 animate-pulse" />)}
        </div>
      ) : packages.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand-200 py-16 text-center shadow-soft">
          <p className="text-sand-500 font-medium">No packages yet</p>
          <Link href="/admin/packages/new" className="btn-primary btn-sm mt-4 inline-flex">Create First Package</Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-sand-50 border-b border-sand-200">
                  <th className="text-left px-6 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider">Package</th>
                  <th className="text-left px-4 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider">Duration</th>
                  <th className="text-left px-4 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider">Price</th>
                  <th className="text-left px-4 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider">Rating</th>
                  <th className="text-left px-4 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-6 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {packages.map(pkg => (
                  <tr key={pkg.id} className="hover:bg-sand-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 rounded-xl overflow-hidden shrink-0 bg-sand-100">
                          <Image src={pkg.coverImageUrl} alt={pkg.title} fill className="object-cover" sizes="64px" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sand-900 text-sm truncate max-w-xs">{pkg.title}</p>
                          <p className="text-xs text-sand-400 capitalize mt-0.5">{pkg.category?.slice(0, 2).join(' · ')}</p>
                          {pkg.featured && (
                            <span className="text-[10px] bg-gold-50 text-gold-700 px-2 py-0.5 rounded-full font-bold">Featured</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-sand-600">{formatDuration(pkg.durationDays)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm font-bold text-sand-900">{formatCurrency(pkg.basePrice)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-gold-400 fill-gold-400" />
                        <span className="text-sm font-semibold text-sand-900">{pkg.rating?.toFixed(1)}</span>
                        <span className="text-xs text-sand-400">({pkg.reviewCount})</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <button onClick={() => toggleActive(pkg)} className="flex items-center gap-2">
                        {pkg.active
                          ? <ToggleRight className="h-5 w-5 text-green-500" />
                          : <ToggleLeft  className="h-5 w-5 text-sand-300" />}
                        <span className={cn('text-xs font-semibold', pkg.active ? 'text-green-600' : 'text-sand-400')}>
                          {pkg.active ? 'Live' : 'Draft'}
                        </span>
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/packages/${pkg.slug}`}
                          target="_blank"
                          className="h-8 w-8 flex items-center justify-center rounded-lg text-sand-400 hover:text-sand-700 hover:bg-sand-100 transition-all"
                          title="Preview"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/admin/packages/${pkg.id}/edit`}
                          className="h-8 w-8 flex items-center justify-center rounded-lg text-sand-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(pkg)}
                          className="h-8 w-8 flex items-center justify-center rounded-lg text-sand-400 hover:text-red-600 hover:bg-red-50 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
