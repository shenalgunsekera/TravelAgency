'use client';
import { useState, useEffect } from 'react';
import { getAllUsers, updateUserRole } from '@/lib/firebase/firestore';
import { formatDate } from '@/lib/utils/formatters';
import type { UserProfile } from '@serendib/shared';
import { Users, Shield, Download, Search, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const ROLE_STYLES: Record<string, string> = {
  user:        'bg-sand-100 text-sand-700',
  admin:       'bg-forest-50 text-forest-700',
  super_admin: 'bg-gold-50 text-gold-700',
};

function exportUsersCSV(users: UserProfile[]) {
  const headers = ['Name', 'Email', 'Provider', 'Role', 'Total Bookings', 'Joined'];
  const rows = users.map(u => [
    u.displayName ?? '',
    u.email ?? '',
    u.provider ?? '',
    u.role ?? '',
    u.totalBookings ?? 0,
    u.createdAt ? formatDate(new Date(((u.createdAt as unknown as { seconds: number })?.seconds ?? 0) * 1000)) : '',
  ]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `serendib-users-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin' | 'super_admin'>('all');

  async function load() {
    setLoading(true);
    try {
      const u = await getAllUsers(200);
      setUsers(u);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  const handleRoleChange = async (uid: string, role: UserProfile['role']) => {
    try {
      await updateUserRole(uid, role);
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role } : u));
    } catch {
      alert('Failed to update role');
    }
  };

  const filtered = users
    .filter(u => roleFilter === 'all' || u.role === roleFilter)
    .filter(u => {
      if (!search) return true;
      const q = search.toLowerCase();
      return u.displayName?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    });

  return (
    <div className="p-6 lg:p-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-sand-900">Users</h1>
          <p className="text-sand-500 text-sm mt-0.5">{users.length} registered users</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white border border-sand-200 text-sand-500 hover:text-sand-900 transition-all">
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </button>
          <button onClick={() => exportUsersCSV(filtered)} className="btn-primary btn-sm flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sand-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand-200 bg-white text-sm text-sand-900 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
          />
        </div>
        <div className="flex gap-1 bg-white rounded-xl p-1 border border-sand-200">
          {(['all','user','admin','super_admin'] as const).map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={cn('px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all whitespace-nowrap',
                roleFilter === r ? 'bg-forest-600 text-white' : 'text-sand-500 hover:text-sand-900 hover:bg-sand-50'
              )}
            >
              {r.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-white rounded-xl border border-sand-200 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand-200 py-16 text-center shadow-soft">
          <Users className="h-10 w-10 text-sand-300 mx-auto mb-3" />
          <p className="text-sand-500 font-medium">No users found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-sand-50 border-b border-sand-200">
                  {['User', 'Provider', 'Bookings', 'Role', 'Joined', 'Manage Role'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {filtered.map(u => (
                  <tr key={u.uid} className="hover:bg-sand-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                          {u.displayName?.[0]?.toUpperCase() ?? '?'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-sand-900">{u.displayName}</p>
                          <p className="text-xs text-sand-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-semibold capitalize text-sand-500 bg-sand-100 px-2.5 py-1 rounded-full">
                        {u.provider ?? 'email'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold text-sand-900">{u.totalBookings ?? 0}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        {u.role !== 'user' && <Shield className="h-3.5 w-3.5 text-forest-500" />}
                        <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold capitalize', ROLE_STYLES[u.role] ?? 'bg-sand-100 text-sand-700')}>
                          {u.role?.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs text-sand-400">
                        {u.createdAt
                          ? formatDate(new Date(((u.createdAt as unknown as { seconds: number })?.seconds ?? 0) * 1000))
                          : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={u.role}
                        onChange={e => handleRoleChange(u.uid, e.target.value as UserProfile['role'])}
                        className="text-xs rounded-lg border border-sand-200 bg-white text-sand-800 px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-forest-400"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-sand-100 bg-sand-50 text-xs text-sand-400">
            Showing {filtered.length} of {users.length} users
          </div>
        </div>
      )}
    </div>
  );
}
