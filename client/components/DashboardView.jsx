cat << 'EOF' > src/components/DashboardView.jsx
import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Users, UserCheck, Calendar, DollarSign, Clock } from 'lucide-react';

export default function DashboardView() {
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data.stats);
      setRecentAppointments(res.data.recentAppointments);
    } catch (err) {
      console.error('خطأ في جلب الإحصائيات:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-400">جاري تحميل البيانات...</div>;
  }

  const statCards = [
    { title: 'إجمالي المرضى', value: stats?.totalPatients || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'الأطباء الأكفاء', value: stats?.totalDoctors || 0, icon: UserCheck, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { title: 'إجمالي المواعيد', value: stats?.totalAppointments || 0, icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'إجمالي الإيرادات', value: `${stats?.totalRevenue || 0} ج.م`, icon: DollarSign, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  ];

  return (
    <div className="space-y-8">
      {/* كروت الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">{card.title}</p>
                <h3 className="text-2xl font-bold text-white">{card.value}</h3>
              </div>
              <div className={`p-4 rounded-xl ${card.bg}`}>
                <Icon className={`w-7 h-7 ${card.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* جدول المواعيد الأخيرة */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">أحدث المواعيد المسجلة</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-slate-300">
            <thead className="bg-slate-800/50 text-slate-400 text-sm">
              <tr>
                <th className="p-4 rounded-r-xl">اسم المريض</th>
                <th className="p-4">الطبيب المعالج</th>
                <th className="p-4">التاريخ والوقت</th>
                <th className="p-4 rounded-l-xl">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {recentAppointments.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center p-6 text-slate-500">لا توجد مواعيد حالية</td>
                </tr>
              ) : (
                recentAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-4 font-medium text-white">{app.patient?.name}</td>
                    <td className="p-4">{app.doctor?.user?.name || 'غير محدد'}</td>
                    <td className="p-4">{new Date(app.date).toLocaleString('ar-EG')}</td>
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
EOF
