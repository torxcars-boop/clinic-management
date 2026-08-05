import { useEffect, useState } from 'react';
import api from '../lib/api';
import { ShieldAlert, CheckCircle, XCircle, Users } from 'lucide-react';

export default function SuperAdminView() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClinics();
  }, []);

  const fetchClinics = async () => {
    try {
      const res = await api.get('/admin/clinics');
      setClinics(res.data.clinics || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await api.patch(`/admin/clinics/${id}/status`, { isActive: !currentStatus });
      fetchClinics();
    } catch (err) {
      alert('حدث خطأ أثناء تحديث الحالة');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-500" />
            لوحة تحكم المدير العام (إدارة الاشتراكات والعيادات)
          </h2>
          <p className="text-slate-400 text-sm mt-1">تفعيل أو إيقاف حسابات العيادات المتأخرة عن الدفع</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">جاري تحميل بيانات العيادات...</div>
        ) : (
          <table className="w-full text-right text-slate-300">
            <thead className="bg-slate-800/50 text-slate-400 text-sm">
              <tr>
                <th className="p-4">اسم العيادة / الحساب</th>
                <th className="p-4">البريد الإلكتروني</th>
                <th className="p-4">الصلاحية</th>
                <th className="p-4">حالة الاشتراك</th>
                <th className="p-4 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {clinics.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center p-8 text-slate-500">لا توجد حسابات مسجلة حالياً</td>
                </tr>
              ) : (
                clinics.map((clinic) => (
                  <tr key={clinic.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-4 font-medium text-white">{clinic.name}</td>
                    <td className="p-4 text-slate-400">{clinic.email}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {clinic.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 w-fit ${clinic.isActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {clinic.isActive ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {clinic.isActive ? 'نشط (مشترك)' : 'موقف (متأخر عن الدفع)'}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => toggleStatus(clinic.id, clinic.isActive)}
                        className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${clinic.isActive ? 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30' : 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-600/30'}`}
                      >
                        {clinic.isActive ? 'إيقاف الحساب' : 'تفعيل الحساب'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
