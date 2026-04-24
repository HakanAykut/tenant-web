import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import type { Issue } from '../../lib/types';
import { ChevronDown } from 'lucide-react';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Bekliyor', inProgress: 'İnceleniyor', resolved: 'Çözüldü'
};
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-red-100 text-red-700',
  inProgress: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
};
const PRIORITY_LABELS: Record<string, string> = {
  low: 'Düşük', medium: 'Orta', high: 'Yüksek', urgent: 'Acil'
};
const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};
const CATEGORY_LABELS: Record<string, string> = {
  plumbing: 'Su/Tesisat', electrical: 'Elektrik', paint: 'Boya', other: 'Diğer'
};

export default function IssuesPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['issues', statusFilter, page],
    queryFn: () =>
      api.get('/issues', { params: { page, limit: 20, status: statusFilter || undefined } })
         .then((r) => r.data),
  });

  const issues: Issue[] = data?.data ?? [];
  const pagination = data?.pagination;

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.put(`/issues/${id}/status`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['issues'] }); toast.success('Durum güncellendi'); },
    onError: () => toast.error('Güncelleme başarısız'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sorunlar</h1>
          <p className="text-slate-500 mt-1">{pagination?.total ?? 0} kayıt</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 mb-4 p-4">
        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'inProgress', 'resolved'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s === '' ? 'Tümü' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Başlık</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Kiracı</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Mülk</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Kategori</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Öncelik</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Durum</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {issues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-900">{issue.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{issue.description}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {issue.tenant?.user?.name ?? '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {issue.unit?.building?.name} - {issue.unit?.apartmentNumber}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">{CATEGORY_LABELS[issue.category]}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[issue.priority]}`}>
                        {PRIORITY_LABELS[issue.priority]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative">
                        <select
                          value={issue.status}
                          onChange={(e) => updateMutation.mutate({ id: issue.id, status: e.target.value })}
                          className={`appearance-none pr-6 pl-2 py-1 rounded-full text-xs font-medium cursor-pointer border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 ${STATUS_COLORS[issue.status]}`}
                        >
                          <option value="pending">Bekliyor</option>
                          <option value="inProgress">İnceleniyor</option>
                          <option value="resolved">Çözüldü</option>
                        </select>
                        <ChevronDown size={10} className="absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(issue.reportedDate).toLocaleDateString('tr-TR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                <p className="text-sm text-slate-500">
                  {(page - 1) * 20 + 1}–{Math.min(page * 20, pagination.total)} / {pagination.total}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:bg-slate-50">
                    Önceki
                  </button>
                  <button onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))} disabled={page === pagination.totalPages}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:bg-slate-50">
                    Sonraki
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
