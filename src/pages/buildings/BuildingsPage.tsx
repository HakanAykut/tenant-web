import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import type { Building, Unit, User, BuildingManager } from '../../lib/types';
import { Plus, Pencil, Trash2, X, ChevronDown, ChevronRight, Home, UserCog } from 'lucide-react';

interface BuildingForm {
  name: string; address: string; city: string; district: string;
  doorPassword?: string; wifiPassword?: string;
}

interface UnitForm {
  apartmentNumber: string; floor?: number; roomCount?: number;
  monthlyRent: number; landlordId: string;
  aidatAmount?: number; aidatPayer?: 'tenant' | 'landlord';
}

function BuildingModal({ building, onClose }: { building?: Building; onClose: () => void }) {
  const qc = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm<BuildingForm>({
    defaultValues: building,
  });

  const mutation = useMutation({
    mutationFn: (data: BuildingForm) =>
      building ? api.put(`/buildings/${building.id}`, data) : api.post('/buildings', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['buildings'] });
      toast.success(building ? 'Bina güncellendi' : 'Bina oluşturuldu');
      onClose();
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Hata'),
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{building ? 'Bina Düzenle' : 'Yeni Bina'}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bina Adı</label>
            <input {...register('name', { required: true })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.name && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Adres</label>
            <input {...register('address', { required: true })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.address && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Şehir</label>
              <input {...register('city', { required: true })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.city && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">İlçe</label>
              <input {...register('district', { required: true })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.district && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Kapı Şifresi</label>
              <input {...register('doorPassword')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">WiFi Şifresi</label>
              <input {...register('wifiPassword')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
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

function UnitModal({ buildingId, unit, onClose }: { buildingId: string; unit?: Unit; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: landlordData } = useQuery({
    queryKey: ['landlord-users'],
    queryFn: () => api.get('/users', { params: { role: 'landlord', limit: 100 } }).then((r) => r.data),
  });
  const landlordUsers: User[] = landlordData?.data ?? [];

  const { register, handleSubmit, formState: { errors } } = useForm<UnitForm>({
    defaultValues: unit ? {
      ...unit,
      monthlyRent: Number(unit.monthlyRent),
      aidatAmount: unit.aidatAmount ? Number(unit.aidatAmount) : undefined,
      aidatPayer: unit.aidatPayer ?? 'tenant',
    } : { aidatPayer: 'tenant' },
  });

  const mutation = useMutation({
    mutationFn: (data: UnitForm) =>
      unit
        ? api.put(`/units/${unit.id}`, { ...data, buildingId })
        : api.post('/units', { ...data, buildingId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['buildings'] });
      qc.invalidateQueries({ queryKey: ['units'] });
      toast.success(unit ? 'Daire güncellendi' : 'Daire oluşturuldu');
      onClose();
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Hata'),
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{unit ? 'Daire Düzenle' : 'Yeni Daire'}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Daire No</label>
              <input {...register('apartmentNumber', { required: true })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.apartmentNumber && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Kat</label>
              <input {...register('floor', { valueAsNumber: true })} type="number"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Oda Sayısı</label>
              <input {...register('roomCount', { valueAsNumber: true })} type="number"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Aylık Kira (₺)</label>
            <input {...register('monthlyRent', { required: true, valueAsNumber: true })} type="number"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.monthlyRent && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Ev Sahibi</label>
            <select {...register('landlordId', { required: true })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Seçiniz</option>
              {landlordUsers.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
            {errors.landlordId && <p className="text-red-500 text-xs mt-1">Gerekli</p>}
          </div>
          <div className="border-t border-slate-100 pt-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Aidat Ayarları</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Aidat Tutarı (₺)</label>
                <input {...register('aidatAmount', { valueAsNumber: true })} type="number" placeholder="0"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <p className="text-xs text-slate-400 mt-1">Boş bırakılırsa aidat uygulanmaz</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Aidatı Ödeyen</label>
                <select {...register('aidatPayer')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="tenant">Kiracı</option>
                  <option value="landlord">Ev Sahibi</option>
                </select>
              </div>
            </div>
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

function BuildingManagerSection({ buildingId }: { buildingId: string }) {
  const qc = useQueryClient();
  const [assigning, setAssigning] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');

  const { data: allManagersData } = useQuery({
    queryKey: ['building-managers'],
    queryFn: () => api.get('/admin/building-managers').then((r) => r.data.data ?? r.data),
  });
  const allManagers: BuildingManager[] = allManagersData ?? [];
  const currentManager = allManagers.find((m) => m.buildingId === buildingId);

  const { data: managerUsersData } = useQuery({
    queryKey: ['manager-users'],
    queryFn: () => api.get('/users', { params: { role: 'manager', limit: 100 } }).then((r) => r.data),
    enabled: assigning,
  });
  const managerUsers: User[] = managerUsersData?.data ?? [];

  const assignMutation = useMutation({
    mutationFn: (userId: string) => api.post('/admin/building-managers', { userId, buildingId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['building-managers'] });
      toast.success('Yönetici atandı');
      setAssigning(false);
      setSelectedUserId('');
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Atama başarısız'),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/building-managers/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['building-managers'] });
      toast.success('Yönetici kaldırıldı');
    },
    onError: () => toast.error('Kaldırma başarısız'),
  });

  return (
    <div className="mt-3 pt-3 border-t border-slate-200">
      <p className="text-sm font-medium text-slate-700 flex items-center gap-1.5 mb-2">
        <UserCog size={14} className="text-slate-400" /> Bina Yöneticisi
      </p>
      {currentManager ? (
        <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-slate-200">
          <div>
            <p className="text-sm font-medium text-slate-800">{(currentManager as any).user?.name ?? '—'}</p>
            <p className="text-xs text-slate-400">@{(currentManager as any).user?.username ?? ''}</p>
          </div>
          <button
            onClick={() => {
              if (confirm('Yöneticiyi kaldırmak istediğinizden emin misiniz?'))
                removeMutation.mutate(currentManager.id);
            }}
            disabled={removeMutation.isPending}
            className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 disabled:opacity-50"
          >
            Kaldır
          </button>
        </div>
      ) : assigning ? (
        <div className="flex gap-2">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Yönetici seçin...</option>
            {managerUsers.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          <button
            onClick={() => selectedUserId && assignMutation.mutate(selectedUserId)}
            disabled={!selectedUserId || assignMutation.isPending}
            className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {assignMutation.isPending ? '...' : 'Ata'}
          </button>
          <button
            onClick={() => { setAssigning(false); setSelectedUserId(''); }}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
          >
            İptal
          </button>
        </div>
      ) : (
        <button
          onClick={() => setAssigning(true)}
          className="flex items-center gap-1.5 px-3 py-2 border border-dashed border-slate-300 rounded-lg text-sm text-slate-400 hover:text-slate-600 hover:border-slate-400 w-full justify-center"
        >
          <Plus size={13} /> Yönetici Ata
        </button>
      )}
    </div>
  );
}

function BuildingRow({ building }: { building: Building }) {
  const [expanded, setExpanded] = useState(false);
  const [buildingModal, setBuildingModal] = useState(false);
  const [unitModal, setUnitModal] = useState<{ open: boolean; unit?: Unit }>({ open: false });
  const qc = useQueryClient();

  const { data: unitsData } = useQuery({
    queryKey: ['units', building.id],
    queryFn: () => api.get('/units', { params: { buildingId: building.id, limit: 100 } }).then((r) => r.data),
    enabled: expanded,
  });
  const units: Unit[] = unitsData?.data ?? [];

  const deleteBuildingMutation = useMutation({
    mutationFn: () => api.delete(`/buildings/${building.id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['buildings'] }); toast.success('Bina silindi'); },
    onError: () => toast.error('Silme başarısız'),
  });

  const deleteUnitMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/units/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['units', building.id] }); toast.success('Daire silindi'); },
    onError: () => toast.error('Silme başarısız'),
  });

  return (
    <>
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between p-4 bg-white hover:bg-slate-50 cursor-pointer"
          onClick={() => setExpanded(!expanded)}>
          <div className="flex items-center gap-3">
            {expanded ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
            <div>
              <p className="font-semibold text-slate-900">{building.name}</p>
              <p className="text-sm text-slate-500">{building.address}, {building.district}/{building.city}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 flex items-center gap-1">
              <Home size={14} /> {(building as any)._count?.units ?? building.units?.length ?? 0} daire
            </span>
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setBuildingModal(true)}
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                <Pencil size={15} />
              </button>
              <button onClick={() => {
                if (confirm('Binayı silmek istediğinizden emin misiniz? Tüm daireler de silinecek.'))
                  deleteBuildingMutation.mutate();
              }} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        </div>

        {expanded && (
          <div className="border-t border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-slate-700">Daireler</p>
              <button onClick={() => setUnitModal({ open: true })}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700">
                <Plus size={14} /> Daire Ekle
              </button>
            </div>
            {units.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Henüz daire yok</p>
            ) : (
              <div className="space-y-2">
                {units.map((unit) => (
                  <div key={unit.id} className="flex items-center justify-between bg-white rounded-lg p-3 border border-slate-200">
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${unit.isOccupied ? 'bg-green-500' : 'bg-slate-300'}`}></span>
                      <div>
                        <p className="text-sm font-medium">Daire {unit.apartmentNumber}</p>
                        <p className="text-xs text-slate-500">
                          {unit.floor ? `${unit.floor}. kat` : ''}{unit.roomCount ? ` · ${unit.roomCount}+1` : ''} ·
                          {Number(unit.monthlyRent).toLocaleString('tr-TR')} ₺/ay ·
                          {unit.isOccupied ? ' Dolu' : ' Boş'}
                          {unit.aidatAmount ? ` · Aidat: ${Number(unit.aidatAmount).toLocaleString('tr-TR')} ₺ (${unit.aidatPayer === 'landlord' ? 'Ev sahibi' : 'Kiracı'})` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setUnitModal({ open: true, unit })}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => {
                        if (confirm('Daireyi silmek istediğinizden emin misiniz?'))
                          deleteUnitMutation.mutate(unit.id);
                      }} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <BuildingManagerSection buildingId={building.id} />
          </div>
        )}
      </div>

      {buildingModal && <BuildingModal building={building} onClose={() => setBuildingModal(false)} />}
      {unitModal.open && (
        <UnitModal buildingId={building.id} unit={unitModal.unit} onClose={() => setUnitModal({ open: false })} />
      )}
    </>
  );
}

export default function BuildingsPage() {
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['buildings'],
    queryFn: () => api.get('/buildings', { params: { limit: 100, includeUnits: true } }).then((r) => r.data),
  });

  const buildings: Building[] = data?.data ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Binalar & Daireler</h1>
          <p className="text-slate-500 mt-1">{buildings.length} bina</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Plus size={16} /> Yeni Bina
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        </div>
      ) : buildings.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p>Henüz bina yok</p>
        </div>
      ) : (
        <div className="space-y-3">
          {buildings.map((b) => <BuildingRow key={b.id} building={b} />)}
        </div>
      )}

      {showModal && <BuildingModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
