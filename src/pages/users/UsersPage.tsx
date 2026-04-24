import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import type { User } from '../../lib/types';
import { Plus, Pencil, Trash2, X, Search, AlertTriangle, CheckCircle } from 'lucide-react';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin', landlord: 'Ev Sahibi', tenant: 'Kiracı'
};
const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700',
  landlord: 'bg-blue-100 text-blue-700',
  tenant: 'bg-green-100 text-green-700',
};

interface UserForm {
  name: string; email: string; username: string;
  phone: string; role: string; password: string;
}

function UserModal({ user, onClose }: { user?: User; onClose: () => void }) {
  const qc = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm<UserForm>({
    defaultValues: user ? { ...user, password: '' } : { role: 'tenant' },
  });

  const mutation = useMutation({
    mutationFn: (data: UserForm) =>
      user ? api.put(`/users/${user.id}`, data) : api.post('/users', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast.success(user ? 'Kullanıcı güncellendi' : 'Kullanıcı oluşturuldu');
      onClose();
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Hata oluştu'),
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{user ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Ad Soyad</label>
              <input {...register('name', { required: true })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.name && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Kullanıcı Adı</label>
              <input {...register('username', { required: true })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.username && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">E-posta</label>
            <input {...register('email', { required: true })} type="email"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.email && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Telefon</label>
              <input {...register('phone')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Rol</label>
              <select {...register('role', { required: true })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="tenant">Kiracı</option>
                <option value="landlord">Ev Sahibi</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {user ? 'Şifre (boş bırakılırsa değişmez)' : 'Şifre'}
            </label>
            <input {...register('password', { required: !user })} type="password"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.password && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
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

interface DeletionRequest {
  id: string;
  name: string;
  username: string;
  email: string;
  role: string;
  deletionRequestedAt: string;
}

function DeletionRequestsSection() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['deletion-requests'],
    queryFn: () => api.get('/admin/deletion-requests').then((r) => r.data),
  });

  const confirmMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/users/${id}/confirm-deletion`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['deletion-requests'] });
      qc.invalidateQueries({ queryKey: ['users'] });
      toast.success('Kullanıcı silindi');
    },
    onError: () => toast.error('Silme başarısız'),
  });

  const requests: DeletionRequest[] = data?.data ?? [];

  if (!isLoading && requests.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle size={18} className="text-red-500" />
        <h2 className="text-lg font-semibold text-slate-900">Hesap Silme Talepleri</h2>
        {requests.length > 0 && (
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold">
            {requests.length}
          </span>
        )}
      </div>
      <div className="bg-red-50 border border-red-100 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-16">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-500"></div>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-red-100/60 border-b border-red-100">
              <tr>
                <th className="text-left text-xs font-medium text-red-700 uppercase px-6 py-3">Kullanıcı</th>
                <th className="text-left text-xs font-medium text-red-700 uppercase px-6 py-3">Rol</th>
                <th className="text-left text-xs font-medium text-red-700 uppercase px-6 py-3">Talep Tarihi</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-100">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-red-50/80">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{req.name}</p>
                      <p className="text-xs text-slate-500">{req.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-white text-slate-600 border border-slate-200">
                      {ROLE_LABELS[req.role] ?? req.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(req.deletionRequestedAt).toLocaleDateString('tr-TR', {
                      day: '2-digit', month: 'long', year: 'numeric'
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        if (confirm(`"${req.name}" adlı kullanıcıyı ve tüm verilerini kalıcı olarak silmek istiyor musunuz?`))
                          confirmMutation.mutate(req.id);
                      }}
                      disabled={confirmMutation.isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
                    >
                      <CheckCircle size={13} /> Onayla & Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [modal, setModal] = useState<{ open: boolean; user?: User }>({ open: false });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['users', search, roleFilter],
    queryFn: () =>
      api.get('/users', { params: { limit: 100, search: search || undefined, role: roleFilter || undefined } })
         .then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Kullanıcı silindi'); },
    onError: () => toast.error('Silme başarısız'),
  });

  const users: User[] = data?.data ?? [];

  return (
    <div>
      <DeletionRequestsSection />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kullanıcılar</h1>
          <p className="text-slate-500 mt-1">{users.length} kullanıcı</p>
        </div>
        <button
          onClick={() => setModal({ open: true })}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Plus size={16} /> Yeni Kullanıcı
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 mb-4 p-4 flex gap-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ad, email veya kullanıcı adı ara..."
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tüm Roller</option>
          <option value="tenant">Kiracı</option>
          <option value="landlord">Ev Sahibi</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Kullanıcı</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Kullanıcı Adı</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Telefon</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Rol</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase px-6 py-3">Kayıt Tarihi</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{user.username}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{user.phone || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${ROLE_COLORS[user.role]}`}>
                      {ROLE_LABELS[user.role]}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(user.createdAt).toLocaleDateString('tr-TR')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setModal({ open: true, user })}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Kullanıcıyı silmek istediğinizden emin misiniz?'))
                            deleteMutation.mutate(user.id);
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal.open && <UserModal user={modal.user} onClose={() => setModal({ open: false })} />}
    </div>
  );
}
