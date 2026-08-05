import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Plus, X, Printer, DollarSign } from 'lucide-react';

export default function InvoicesView() {
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patientId: '', amount: '', status: 'PAID' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, patRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/patients'),
      ]);
      setInvoices(invRes.data.invoices || []);
      setPatients(patRes.data.patients || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/invoices', form);
      setShowModal(false);
      setForm({ patientId: '', amount: '', status: 'PAID' });
      fetchData();
    } catch (err) {
      alert('حدث خطأ أثناء إصدار الفاتورة');
    }
  };

  // دالة طباعة الفاتورة
  const handlePrint = (inv) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html dir="rtl" lang="ar">
        <head>
          <title>فاتورة عيادات كنز</title>
          <style>
            body { font-family: Tahoma, sans-serif; padding: 20px; color: #333; }
            .invoice-box { max-width: 600px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, 0.15); border-radius: 10px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            .details { margin-bottom: 20px; }
            .total { font-size: 18px; font-weight: bold; text-align: left; margin-top: 20px; border-top: 1px solid #ddd; padding-top: 10px; }
            .badge { display: inline-block; padding: 5px 15px; border-radius: 5px; font-weight: bold; background: #e2f0d9; color: #385723; }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <div class="header">
              <h2>عيادات كنز - Clinic Management</h2>
              <p>إيصال سداد رسوم كشف طبي</p>
            </div>
            <div class="details">
              <p><strong>رقم الفاتورة:</strong> #${inv.id.slice(0, 8)}</p>
              <p><strong>اسم المريض:</strong> ${inv.patient?.name || 'غير محدد'}</p>
              <p><strong>تاريخ الإصدار:</strong> ${new Date(inv.createdAt).toLocaleDateString('ar-EG')}</p>
              <p><strong>حالة الدفع:</strong> <span class="badge">${inv.status === 'PAID' ? 'مدفوع' : 'غير مدفوع'}</span></p>
            </div>
            <div class="total">
              إجمالي المبلغ: ${inv.amount} ج.م
            </div>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">إدارة الفواتير والحسابات</h2>
          <p className="text-slate-400 text-sm mt-1">سجل الكشوفات والإيرادات المالية مع إمكانية الطباعة</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          إصدار فاتورة جديدة
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">جاري تحميل الفواتير...</div>
        ) : (
          <table className="w-full text-right text-slate-300">
            <thead className="bg-slate-800/50 text-slate-400 text-sm">
              <tr>
                <th className="p-4">المريض</th>
                <th className="p-4">القيمة الإجمالية</th>
                <th className="p-4">حالة الدفع</th>
                <th className="p-4">تاريخ الإصدار</th>
                <th className="p-4 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center p-8 text-slate-500">لا توجد فواتير صادرة حالياً</td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-4 font-medium text-white">{inv.patient?.name}</td>
                    <td className="p-4 font-bold text-amber-400">{inv.amount} ج.م</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${inv.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {inv.status === 'PAID' ? 'مدفوع' : 'غير مدفوع'}
                      </span>
                    </td>
                    <td className="p-4">{new Date(inv.createdAt).toLocaleDateString('ar-EG')}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handlePrint(inv)}
                        title="طباعة الإيصال"
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-xl transition inline-flex items-center gap-1.5 text-xs font-medium"
                      >
                        <Printer className="w-4 h-4" />
                        طباعة
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal إصدار فاتورة */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">إصدار فاتورة جديدة</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">اختر المريض</label>
                <select
                  required
                  value={form.patientId}
                  onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- اختر مريض --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">المبلغ (ج.م)</label>
                <input
                  type="number"
                  required
                  placeholder="250"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">حالة الدفع</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="PAID">مدفوع</option>
                  <option value="UNPAID">غير مدفوع</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-xl transition mt-4"
              >
                إصدار الفاتورة
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
