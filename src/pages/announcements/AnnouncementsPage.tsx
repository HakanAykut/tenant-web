import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import type { Announcement, Building } from '../../lib/types';
import { Plus, Pencil, Trash2, X, Megaphone } from 'lucide-react';

const TARGET_LABELS: Record<string, string> = {
  all: 'Herkes', tenants: 'Kiracılar', landlords: 'Ev Sahipleri'
};
const TARGET_COLORS: Record<string, string> = {
  all: 'bg-purple-100 text-purple-700',
  tenants: 'bg-green-100 text-green-700',
  landlords: 'bg-blue-100 text-blue-700',
};

interface AForm {
  title: string; content: string; target: string;
  buildingId?: string; expiryDate?: string;
}

function AnnouncementModal({ item, onClose }: { item?: Announcement; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: buildingData } = useQuery({
    queryKey: ['buildings-list'],
    queryFn: () => api.get('/buildings', { params: { limit: 100 } }).then((r) => r.data),
  });
  const buildings: Building[] = buildingData?.data ?? [];

  const { register, handleSubmit, formState: { errors } } = useForm<AForm>({
    defaultValues: item ? {
      title: item.title, content: item.content, target: item.target,
      buildingId: item.buildingId ?? '',
      expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : '',
    } : { target: 'all' },
  });

  const mutation = useMutation({
    mutationFn: (data: AForm) => {
      const payload = {
        ...data,
        buildingId: data.buildingId || undefined,
        expiryDate: data.expiryDate || undefined,
      };
      return item ? api.put(`/announcements/${item.id}`, payload) : api.post('/announcements', payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['announcements'] });
      toast.success(item ? 'Duyuru güncellendi' : 'Duyuru oluşturuldu');
      onClose();
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Hata'),
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{item ? 'Duyuru Düzenle' : 'Yeni Duyuru'}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Başlık</label>
            <input {...register('title', { required: true })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.title && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">İçerik</label>
            <textarea {...register('content', { required: true })} rows={4}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            {errors.content && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hedef Kitle</label>
              <select {...register('target', { required: true })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="all">Herkes</option>
                <option value="tenants">Kiracılar</option>
                <option value="landlords">Ev Sahipleri</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Son Geçerlilik</label>
              <input {...register('expiryDate')} type="date"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bina (opsiyonel)</label>
            <select {...register('buildingId')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Tüm Binalar</option>
              {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50">
              İptal
            </button>
            <button type="submit" disabled={mutation.isPending}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {mutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AnnouncementsPage() {
  const [modal, setModal] = useState<{ open: boolean; item?: Announcement }>({ open: false });
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => api.get('/announcements', { params: { limit: 100 } }).then((r) => r.data),
  });

  const announcements: Announcement[] = data?.data ?? [];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/announcements/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['announcements'] }); toast.success('Duyuru silindi'); },
    onError: () => toast.error('Silme başarısız'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Duyurular</h1>
          <p className="text-slate-500 mt-1">{announcements.length} duyuru</p>
        </div>
        <button
          onClick={() => setModal({ open: true })}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Plus size={16} /> Yeni Duyuru
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        </div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Megaphone size={40} className="mx-auto mb-3 opacity-30" />
          <p>Henüz duyuru yok</p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => (
            <div key={a.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h3 className="font-semibold text-slate-900">{a.title}</h3>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${TARGET_COLORS[a.target]}`}>
                      {TARGET_LABELS[a.target]}
                    </span>
                    {a.building && (
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                        {a.building.name}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{a.content}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                    <span>{new Date(a.createdAt).toLocaleDateString('tr-TR')}</span>
                    {a.expiryDate && (
                      <span>Son: {new Date(a.expiryDate).toLocaleDateString('tr-TR')}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => setModal({ open: true, item: a })}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => {
                    if (confirm('Duyuruyu silmek istediğinizden emin misiniz?'))
                      deleteMutation.mutate(a.id);
                  }} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal.open && <AnnouncementModal item={modal.item} onClose={() => setModal({ open: false })} />}
    </div>
  );
}
