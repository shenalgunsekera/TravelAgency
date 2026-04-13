'use client';
import { useEffect, useState, useMemo } from 'react';
import { subscribeToLeads, updateLead, deleteLead } from '@/lib/firebase/firestore';
import type { Lead, LeadStatus } from '@/lib/firebase/firestore';
import { Search, Download, Trash2, ChevronDown, Filter, Mail, Phone, Tag, TrendingUp, Users, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const STATUS_CONFIG: Record<LeadStatus, { label: string; classes: string; dot: string }> = {
  new:       { label: 'New',       classes: 'bg-blue-50 text-blue-700 border-blue-200',   dot: 'bg-blue-500' },
  contacted: { label: 'Contacted', classes: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  qualified: { label: 'Qualified', classes: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-500' },
  converted: { label: 'Converted', classes: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-500' },
  lost:      { label: 'Lost',      classes: 'bg-red-50 text-red-600 border-red-200',      dot: 'bg-red-400' },
};

const SOURCE_LABELS: Record<string, string> = {
  contact_form:     'Contact Form',
  package_inquiry:  'Package Inquiry',
  chatbot:          'Chatbot',
  manual:           'Manual',
};

const STATUSES = Object.keys(STATUS_CONFIG) as LeadStatus[];

function formatTs(ts: unknown): string {
  if (!ts) return '—';
  const t = ts as { seconds: number };
  return new Date(t.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function exportCSV(leads: Lead[]) {
  const rows = [
    ['Name', 'Email', 'Phone', 'Subject', 'Package Interest', 'Source', 'Status', 'Date'],
    ...leads.map(l => [
      l.name, l.email, l.phone || '', l.subject,
      l.packageInterest || '', SOURCE_LABELS[l.source] || l.source,
      l.status, formatTs(l.createdAt),
    ]),
  ];
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a'); a.href = url; a.download = 'leads.csv'; a.click();
  URL.revokeObjectURL(url);
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToLeads(data => { setLeads(data); setLoading(false); });
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    return leads.filter(l => {
      const matchSearch = !search ||
        l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.email.toLowerCase().includes(search.toLowerCase()) ||
        l.subject.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || l.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [leads, search, statusFilter]);

  const stats = useMemo(() => ({
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    converted: leads.filter(l => l.status === 'converted').length,
    conversionRate: leads.length ? Math.round((leads.filter(l => l.status === 'converted').length / leads.length) * 100) : 0,
  }), [leads]);

  async function handleStatusChange(id: string, status: LeadStatus) {
    setSaving(id);
    await updateLead(id, { status });
    setSaving(null);
  }

  async function handleSaveNotes(id: string) {
    setSaving(id + '-notes');
    await updateLead(id, { notes: editingNotes[id] ?? '' });
    setSaving(null);
    setExpandedId(null);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this lead? This cannot be undone.')) return;
    await deleteLead(id);
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-sand-900">Lead Tracking</h1>
          <p className="text-sand-400 text-sm mt-1">Manage and follow up with potential customers</p>
        </div>
        <button
          onClick={() => exportCSV(filtered)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-sand-200 text-sand-600 text-sm font-semibold hover:bg-sand-50 transition-all"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Leads',      value: stats.total,          icon: Users,       color: 'text-blue-600',   bg: 'bg-blue-50' },
          { label: 'New',              value: stats.new,            icon: TrendingUp,  color: 'text-amber-600',  bg: 'bg-amber-50' },
          { label: 'Converted',        value: stats.converted,      icon: CheckCircle, color: 'text-green-600',  bg: 'bg-green-50' },
          { label: 'Conversion Rate',  value: `${stats.conversionRate}%`, icon: Tag,  color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-sand-200 p-5">
            <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center mb-3', bg)}>
              <Icon className={cn('h-4 w-4', color)} />
            </div>
            <p className="text-2xl font-bold text-sand-900">{value}</p>
            <p className="text-xs text-sand-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sand-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, subject..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand-200 bg-white text-sm text-sand-900 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-sand-400 shrink-0" />
          <div className="flex gap-1.5 flex-wrap">
            {(['all', ...STATUSES] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all',
                  statusFilter === s
                    ? s === 'all' ? 'bg-sand-900 text-white border-sand-900' : `${STATUS_CONFIG[s as LeadStatus].classes} border`
                    : 'bg-white text-sand-500 border-sand-200 hover:border-sand-300'
                )}
              >
                {s === 'all' ? 'All' : STATUS_CONFIG[s as LeadStatus].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 text-sand-300 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <Users className="h-10 w-10 text-sand-200 mb-3" />
            <p className="font-semibold text-sand-500">No leads found</p>
            <p className="text-sm text-sand-400 mt-1">Leads from the contact form will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-sand-100">
            {filtered.map(lead => {
              const sc = STATUS_CONFIG[lead.status] || STATUS_CONFIG.new;
              const isExpanded = expandedId === lead.id;
              return (
                <div key={lead.id} className="hover:bg-sand-50 transition-colors">
                  <div className="px-5 py-4 flex items-center gap-4">
                    {/* Avatar */}
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                      {lead.name[0]?.toUpperCase()}
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sand-900 text-sm">{lead.name}</p>
                        <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border', sc.classes)}>
                          <span className={cn('h-1.5 w-1.5 rounded-full', sc.dot)} />
                          {sc.label}
                        </span>
                        {lead.source && (
                          <span className="text-xs text-sand-400 bg-sand-100 px-2 py-0.5 rounded-full">
                            {SOURCE_LABELS[lead.source] || lead.source}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-sand-500 mt-0.5 truncate">{lead.subject}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-xs text-sand-400">
                          <Mail className="h-3 w-3" />{lead.email}
                        </span>
                        {lead.phone && (
                          <span className="flex items-center gap-1 text-xs text-sand-400">
                            <Phone className="h-3 w-3" />{lead.phone}
                          </span>
                        )}
                        {lead.packageInterest && (
                          <span className="flex items-center gap-1 text-xs text-sand-400 capitalize">
                            <Tag className="h-3 w-3" />{lead.packageInterest}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Date */}
                    <p className="text-xs text-sand-400 shrink-0 hidden sm:block">{formatTs(lead.createdAt)}</p>

                    {/* Status dropdown */}
                    <div className="relative shrink-0">
                      <select
                        value={lead.status}
                        onChange={e => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                        disabled={saving === lead.id}
                        className="appearance-none pl-3 pr-7 py-1.5 rounded-xl border border-sand-200 text-xs font-semibold bg-white text-sand-700 focus:outline-none focus:ring-2 focus:ring-forest-400 cursor-pointer"
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                        ))}
                      </select>
                      {saving === lead.id
                        ? <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-sand-400 animate-spin" />
                        : <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-sand-400 pointer-events-none" />
                      }
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setExpandedId(isExpanded ? null : lead.id);
                          if (!isExpanded) setEditingNotes(p => ({ ...p, [lead.id]: lead.notes || '' }));
                        }}
                        className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-sand-100 text-sand-400 hover:text-sand-700 transition-all text-xs font-medium"
                        title="View details"
                      >
                        <ChevronDown className={cn('h-4 w-4 transition-transform', isExpanded && 'rotate-180')} />
                      </button>
                      <button
                        onClick={() => handleDelete(lead.id)}
                        className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-red-50 text-sand-300 hover:text-red-500 transition-all"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded detail row */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 bg-sand-50 border-t border-sand-100">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-semibold text-sand-500 uppercase tracking-wide mb-2">Message</p>
                          <p className="text-sm text-sand-700 leading-relaxed whitespace-pre-wrap">{lead.message}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-sand-500 uppercase tracking-wide mb-2">Internal Notes</p>
                          <textarea
                            value={editingNotes[lead.id] ?? lead.notes ?? ''}
                            onChange={e => setEditingNotes(p => ({ ...p, [lead.id]: e.target.value }))}
                            rows={3}
                            placeholder="Add notes about this lead..."
                            className="w-full rounded-xl border border-sand-200 bg-white px-3 py-2 text-sm text-sand-800 placeholder:text-sand-300 focus:outline-none focus:ring-2 focus:ring-forest-400 resize-none"
                          />
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              onClick={() => handleSaveNotes(lead.id)}
                              disabled={saving === lead.id + '-notes'}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-forest-600 text-white text-xs font-semibold rounded-xl hover:bg-forest-700 disabled:opacity-50 transition-all"
                            >
                              {saving === lead.id + '-notes' ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />}
                              Save Notes
                            </button>
                            <a
                              href={`mailto:${lead.email}?subject=Re: ${encodeURIComponent(lead.subject)}`}
                              className="flex items-center gap-1.5 px-3 py-1.5 border border-sand-200 text-sand-600 text-xs font-semibold rounded-xl hover:bg-sand-100 transition-all"
                            >
                              <Mail className="h-3 w-3" /> Reply by Email
                            </a>
                            {lead.phone && (
                              <a
                                href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
                                target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3 py-1.5 border border-green-200 text-green-700 text-xs font-semibold rounded-xl hover:bg-green-50 transition-all"
                              >
                                WhatsApp
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
