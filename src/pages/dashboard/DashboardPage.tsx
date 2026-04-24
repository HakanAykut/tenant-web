import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import type { Stats } from '../../lib/types';
import {
  Users, Building2, CreditCard, AlertCircle,
  CheckCircle, Clock, TrendingUp, Home
} from 'lucide-react';

function StatCard({
  label, value, sub, icon: Icon, color
}: {
  label: string; value: number; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
      {sub && <p className="text-sm text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery<{ data: Stats }>({
    queryKey: ['stats'],
    queryFn: () => api.get('/admin/stats').then((r) => r.data),
  });

  const stats = data?.data;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        İstatistikler yüklenemedi.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Sistem genel durumu</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Toplam Kullanıcı"
          value={stats?.users.total ?? 0}
          sub={`${stats?.users.tenants ?? 0} kiracı, ${stats?.users.landlords ?? 0} ev sahibi`}
          icon={Users}
          color="bg-blue-500"
        />
        <StatCard
          label="Toplam Bina"
          value={stats?.buildings.total ?? 0}
          sub={`${stats?.units.total ?? 0} toplam daire`}
          icon={Building2}
          color="bg-indigo-500"
        />
        <StatCard
          label="Dolu Daireler"
          value={stats?.units.occupied ?? 0}
          sub={`${stats?.units.vacant ?? 0} boş daire`}
          icon={Home}
          color="bg-emerald-500"
        />
        <StatCard
          label="Aktif Kiracı"
          value={stats?.users.tenants ?? 0}
          icon={Users}
          color="bg-purple-500"
        />
      </div>

      <h2 className="text-lg font-semibold text-slate-900 mb-4">Ödeme Durumu</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Toplam Ödeme"
          value={stats?.payments.total ?? 0}
          icon={CreditCard}
          color="bg-slate-500"
        />
        <StatCard
          label="Ödendi"
          value={stats?.payments.paid ?? 0}
          icon={CheckCircle}
          color="bg-green-500"
        />
        <StatCard
          label="Onay Bekliyor"
          value={stats?.payments.awaitingApproval ?? 0}
          icon={Clock}
          color="bg-yellow-500"
        />
        <StatCard
          label="Gecikmiş"
          value={stats?.payments.overdue ?? 0}
          icon={TrendingUp}
          color="bg-red-500"
        />
      </div>

      <h2 className="text-lg font-semibold text-slate-900 mb-4">Sorun Durumu</h2>
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Bekleyen Sorunlar"
          value={stats?.issues.pending ?? 0}
          icon={AlertCircle}
          color="bg-red-500"
        />
        <StatCard
          label="İnceleniyor"
          value={stats?.issues.inProgress ?? 0}
          icon={Clock}
          color="bg-yellow-500"
        />
        <StatCard
          label="Çözüldü"
          value={stats?.issues.resolved ?? 0}
          icon={CheckCircle}
          color="bg-green-500"
        />
      </div>
    </div>
  );
}
