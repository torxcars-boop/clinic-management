import { useState } from 'react';
import { useAuthStore } from './store/useAuthStore';
import Login from './components/Login';
import DashboardView from './components/DashboardView';
import PatientsView from './components/PatientsView';
import DoctorsView from './components/DoctorsView';
import AppointmentsView from './components/AppointmentsView';
import InvoicesView from './components/InvoicesView';
import { LogOut, Activity, LayoutDashboard, Users, UserCheck, Calendar, FileText } from 'lucide-react';

export default function App() {
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!user) {
    return <Login />;
  }

  const menuItems = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'patients', label: 'المرضى', icon: Users },
    { id: 'doctors', label: 'الأطباء', icon: UserCheck },
    { id: 'appointments', label: 'المواعيد', icon: Calendar },
    { id: 'invoices', label: 'الفواتير', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-l border-slate-800 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-3 px-4 py-6 border-b border-slate-800 mb-6">
            <div className="p-2.5 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/30">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">عيادات كنز</h1>
              <p className="text-xs text-slate-400 mt-0.5">Clinic Management</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Info & Logout */}
        <div className="pt-4 border-t border-slate-800">
          <div className="flex items-center justify-between px-2">
            <div>
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-slate-400">{user.role}</p>
            </div>
            <button
              onClick={logout}
              title="تسجيل الخروج"
              className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {menuItems.find((m) => m.id === activeTab)?.label}
            </h1>
            <p className="text-sm text-slate-400 mt-1">نظام إدارة العيادة والمواعيد الطبية</p>
          </div>
        </header>

        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'patients' && <PatientsView />}
        {activeTab === 'doctors' && <DoctorsView />}
        {activeTab === 'appointments' && <AppointmentsView />}
        {activeTab === 'invoices' && <InvoicesView />}
      </main>
    </div>
  );
}
