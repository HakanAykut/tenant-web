import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import type { Payment } from '../../lib/types';
import { CheckCircle, Clock, XCircle, AlertCircle, ExternalLink } from 'lucide-react';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Bekliyor',
  awaitingApproval: 'Onay Bekliyor',
  paid: 'Ödendi',
  overdue: 'Gecikmiş',
  rejected: 'Reddedildi',
};
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  awaitingApproval: 'bg-blue-100 text-blue-700',
  paid: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
  rejected: 'bg-orange-100 text-orange-700',
};
const STATUS_ICONS: Record<string, React.ElementType> = {
  pending: Clock,
  awaitingApproval: AlertCircle,
  paid: CheckCircle,
  overdue: XCircle,
  rejected: XCircle,
};

export default function PaymentsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['payments', statusFilter, page],
    queryFn: () =>
      api.get('/payments', { params: { page, limit: 20, status: statusFilter || undefined } })
         .then((r) => r.data),
  });

  const payments: Payment[] = data?.data ?? [];
  const pagination = data?.pagination;

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.post(`/payments/${id}/approve`, {}),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payments'] }); toast.success('Ödeme onaylandı'); },
    onError: () => toast.error('Onaylama başarısız'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      api.post(`/payments/${id}/reject`, { rejectionReason: reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Ödeme reddedildi');
      setRejectingId(null);
      setRejectReason('');
    },
    onError: () => toast.error('Reddetme başarısız'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ödemeler</h1>
          <p className="text-slate-500 mt-1">{pagination?.total ?? 0} kayıt</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 mb-4 p-4">
        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'awaitingApproval', 'paid', 'overdue', 'rejected'].map((s) => (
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
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Kiracı</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Mülk</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Tutar</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Vade</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Durum</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Dekont</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => {
                  const Icon = STATUS_ICONS[payment.status];
                  return (
                    <tr key={payment.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-900">
                          {payment.tenant?.user?.name ?? '-'}
                        </p>
                        <p className="text-xs text-slate-500">{payment.tenant?.user?.email}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {payment.unit?.building?.name} - {payment.unit?.apartmentNumber}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {Number(payment.amount).toLocaleString('tr-TR')} ₺
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(payment.dueDate).toLocaleDateString('tr-TR')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[payment.status]}`}>
                          <Icon size={12} />
                          {STATUS_LABELS[payment.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {payment.dekontUrl && (
                          <a
                            href={`/api${payment.dekontUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
                          >
                            <ExternalLink size={14} /> Görüntüle
                          </a>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {payment.status === 'awaitingApproval' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => approveMutation.mutate(payment.id)}
                              disabled={approveMutation.isPending}
                              className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 disabled:opacity-50"
                            >
                              Onayla
                            </button>
                            <button
                              onClick={() => setRejectingId(payment.id)}
                              className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700"
                            >
                              Reddet
                            </button>
                          </div>
                        )}
                        {payment.status === 'rejected' && payment.rejectionReason && (
                          <span className="text-xs text-orange-600" title={payment.rejectionReason}>
                            Sebep: {payment.rejectionReason.length > 30
                              ? payment.rejectionReason.slice(0, 30) + '…'
                              : payment.rejectionReason}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                <p className="text-sm text-slate-500">
                  {(page - 1) * 20 + 1}–{Math.min(page * 20, pagination.total)} / {pagination.total}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:bg-slate-50"
                  >
                    Önceki
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    disabled={page === pagination.totalPages}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:bg-slate-50"
                  >
                    Sonraki
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {rejectingId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Ödemeyi Reddet</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Red sebebini yazın..."
              rows={3}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => { setRejectingId(null); setRejectReason(''); }}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm hover:bg-slate-50"
              >
                İptal
              </button>
              <button
                onClick={() => {
                  if (!rejectReason.trim()) { toast.error('Red sebebi zorunludur'); return; }
                  rejectMutation.mutate({ id: rejectingId, reason: rejectReason.trim() });
                }}
                disabled={rejectMutation.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                Reddet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
