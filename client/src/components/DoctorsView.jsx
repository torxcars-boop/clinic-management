import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Stethoscope, Phone, Plus, X } from 'lucide-react';

export default function DoctorsView() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', specialty: '', phone: '' });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/doctors');
      setDoctors(res.data.doctors || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctors', form);
      setShowModal(false);
      setForm({ name: '', email: '', password: '', specialty: '', phone: '' });
      fetchDoctors();
    } catch (err) {
      alert('حدث خطأ أثناء إضافة الطبيب');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">إدارة الأطباء</h2>
          <p className="text-slate-400 text-sm mt-1">قائمة الأطباء المعتمدين وتخصصاتهم</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          إضافة طبيب جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-400">جاري التحميل...</div>
        ) : doctors.length === 0 ? (
          <div className="col-span-full bg-slate-900 border border-slate-800 p-8 text-center rounded-2xl text-slate-500">
            لا يوجد أطباء مسجلون حالياً
          </div>
        ) : (
          doctors.map((doc) => (
            <div key={doc.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">{doc.user?.name || 'دكتور'}</h3>
                  <p className="text-sm text-emerald-400">{doc.specialty}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-800 text-sm text-slate-400 flex items-center gap-2" dir="ltr">
                <Phone className="w-4 h-4 text-slate-500" />
                <span>{doc.phone}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal إضافة طبيب */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">إضافة طبيب جديد</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">اسم الطبيب</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  placeholder="د. أحمد محمد"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  placeholder="doctor@clinic.com"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">التخصص</label>
                <input
                  type="text"
                  required
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  placeholder="أسنان / باطنة / أطفال"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  placeholder="010xxxxxxx"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-xl transition mt-4"
              >
                حفظ الطبيب
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
