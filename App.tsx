import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import LoadingScreen from './components/LoadingScreen';
import Login from './components/Login';
import ErrorBoundary from './components/ErrorBoundary';
import Sidebar from './components/Sidebar';

// Static imports for core performance
import TodoDashboard from './components/TodoDashboard';
import Why from './components/Why';
import Contact from './components/Contact';
import Profile from './components/Profile';
import CalendarView from './components/CalendarView';
import FocusMode from './components/FocusMode';
import KanbanBoard from './components/KanbanBoard';
import HealthActivityChart from './components/HealthActivityChart';
import ActivityPage from './components/ActivityPage';
import StudentChart from './components/StudentChart';
import CertificatePage from './components/CertificatePage';
import CertificatesPage from './components/CertificatesPage';
import Connect from './components/Connect';
import Challenge21Days from './components/Challenge21Days';
import Testimonials from './components/Testimonials';

// Keep Admin and Modals lazy to save initial bundle size
const AdminPage = lazy(() => import('./components/AdminPage'));

import BackgroundWrapper from './components/BackgroundWrapper';
import GlobalSearch from './components/GlobalSearch';
import OnboardingTutorial from './components/OnboardingTutorial';
import MaintenancePage from './components/MaintenancePage';
import GlobalAnnouncement from './components/GlobalAnnouncement';
import { db } from './utils/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

import { SearchIcon, MenuIcon } from './components/Icons'; // Ensure Icons are exported
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
// import { useSound } from './hooks/useSound';

import { View } from './types';

// type View removed (imported)

const AuthenticatedApp: React.FC = () => {
  const navigate = useNavigate();
  const { user, userRole, loading } = useAuth();
  const [bypassMaintenance, setBypassMaintenance] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Reset bypass when user changes
  React.useEffect(() => {
    if (user) {
      setBypassMaintenance(false);
    }
  }, [user]);
  const [announcement, setAnnouncement] = useState('');
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [currentView, setCurrentView] = useState<View>('home');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [viewParams, setViewParams] = useState<any>(null); // State to hold params for views
  const [showSearch, setShowSearch] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Helper handling navigation with params
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleNavigate = (view: View, params?: any) => {
    setCurrentView(view);
    setViewParams(params || null);
    setIsSidebarOpen(false);
  };

  // Global Keyboard Shortcuts (Search)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Listen for System Settings
  React.useEffect(() => {
    const settingsRef = doc(db, 'system_settings', 'global');
    const unsubscribe = onSnapshot(settingsRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setMaintenanceMode(data.maintenanceMode || false);
        setAnnouncement(data.announcement || '');
        const show = data.showAnnouncement || false;
        setShowAnnouncement(show);
      }
    }, (error) => {
      console.error("Error listening to settings:", error);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <LoadingScreen />;



  // Effect to handle maintenance redirection/blocking
  // We need to check role. userRole is available from useAuth().

  // Refactored return to handle Maintenance


  if (maintenanceMode && !bypassMaintenance && userRole !== 'admin') {
    return <MaintenancePage onLogin={() => setBypassMaintenance(true)} />;
  }

  if (!user) return <Login />;

  return (
    <div className="flex bg-[#F4F7FE] min-h-screen font-sans selection:bg-theme-primary/20 overflow-hidden flex-col">

      <div className="flex flex-1 overflow-hidden">
        {/* 1. Sidebar (Fixed Left) */}
        <Sidebar
          currentView={currentView}
          onNavigate={(view) => {
            if (view === 'admin') {
              navigate('/admin');

            } else {
              handleNavigate(view);
            }
          }}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* 2. Main Content Area (Right) */}
        <main className="flex-1 md:ml-64 ml-0 h-full overflow-y-auto relative transition-all duration-300 flex flex-col">
          <BackgroundWrapper /> {/* Subtle background if any */}

          {/* Global Announcement Banner */}
          {showAnnouncement && announcement && <GlobalAnnouncement message={announcement} />}

          <div className="p-4 md:p-8 flex-1">

            {/* Admin Maintenance Indicator */}
            {maintenanceMode && userRole === 'admin' && (
              <div className="absolute top-4 right-4 z-50 bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
                Maintenance Mode Active
              </div>
            )}

            {/* Global Search Interface */}
            <GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} onNavigate={(view: View) => handleNavigate(view)} />

            {/* Top Header / Dashboard Bar - Hide on Certificate Page for Full Immersion */}
            {currentView !== 'certificate' && (
              <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <MenuIcon size={24} />
                  </button>
                  <div>
                    {currentView === 'home' ? (
                      <div className="hidden md:block">
                        {/* Hidden on mobile/default to let Dashboard handle greeting, or just keep it minimal */}
                      </div>
                    ) : (
                      <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-theme-dark capitalize">
                          {currentView}
                        </h2>
                        <p className="text-slate-400 text-sm hidden md:block">Overview and statistics</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white p-2 rounded-full shadow-sm">
                  {/* Search Bar Visual */}
                  <div
                    onClick={() => setShowSearch(true)}
                    className="flex items-center gap-2 bg-[#F4F7FE] px-4 py-2 rounded-full w-64 cursor-pointer text-slate-400 hover:text-theme-primary transition-colors"
                  >
                    <SearchIcon size={16} />
                    <span className="text-sm">Search here...</span>
                  </div>

                  {/* Settings & Icons */}
                  <div
                    onClick={() => handleNavigate('profile')}
                    className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 cursor-pointer hover:ring-2 hover:ring-theme-primary transition-all"
                    title="View Profile"
                  >
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-theme-primary text-white flex items-center justify-center font-bold">
                        {user.displayName?.charAt(0)}
                      </div>
                    )}
                  </div>
                </div>
              </header>
            )}

            {/* Content View */}
            <div className="animate-fade-in pb-10">
              <Suspense fallback={<LoadingScreen />}>
                {currentView === 'home' && <TodoDashboard key="home" onNavigate={handleNavigate} />}
                {currentView === 'kanban' && <KanbanBoard />}
                {currentView === 'calendar' && <CalendarView />}
                {currentView === 'focus' && <FocusMode />}
                {currentView === 'why' && <Why />}
                {currentView === 'contact' && <Contact />}
                {currentView === 'profile' && <Profile />}
                {currentView === 'healthChart' && <HealthActivityChart />}
                {currentView === 'activity' && <ActivityPage />}
                {currentView === 'connect' && <Connect onNavigate={handleNavigate} groupId={viewParams?.groupId} />}
                {currentView === 'studentChart' && <StudentChart />}
                {currentView === 'certificates' && <CertificatesPage onNavigate={handleNavigate} />}
                {currentView === 'challenge' && <Challenge21Days />}
                {currentView === 'testimonials' && <Testimonials />}
                {currentView === 'certificate' && (
                  <CertificatePage
                    type={viewParams?.type}
                    level={viewParams?.level}
                    onBack={() => handleNavigate('certificates')}
                  />
                )}
              </Suspense>
            </div>

            {/* Creator Watermark */}


            {/* First Time User Onboarding */}
            <OnboardingTutorial />

          </div>{/* End of p-4 container */}
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <ErrorBoundary>
              <Routes>
                {/* Main App Route */}
                <Route path="/" element={<AuthenticatedApp />} />

                {/* Admin Page Route (Separate Page) */}
                <Route
                  path="/admin/*"
                  element={
                    <Suspense fallback={<LoadingScreen />}>
                      <AdminPage />
                    </Suspense>
                  }
                />

                {/* Redirect any unknown routes to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ErrorBoundary>
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;