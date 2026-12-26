import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import { AppShell } from './components/AppShell';
import { MobileOnboardingSplash } from './components/MobileOnboardingSplash';
import { ReminderManager } from './components/ReminderManager';
import { repo } from './db/repository';
import { useThemeStore } from './hooks/useTheme';
import { DashboardPage } from './pages/DashboardPage';
import { BelajarPage } from './pages/BelajarPage';
import { MateriPage } from './pages/MateriPage';
import { TryoutPage } from './pages/TryoutPage';
import { HasilPage } from './pages/HasilPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { PengaturanPage } from './pages/PengaturanPage';
import { TesIqPage } from './pages/TesIqPage';

export function App() {
  const location = useLocation();
  const syncSystemTheme = useThemeStore((s) => s.syncSystemTheme);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateRunner, setUpdateRunner] = useState<(() => Promise<void>) | null>(null);
  const [examFullscreen, setExamFullscreen] = useState(false);

  useEffect(() => {
    void repo.pruneExpiredDailyParticipants();
  }, []);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return;
    const onChange = () => syncSystemTheme();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [syncSystemTheme]);

  useEffect(() => {
    try {
      const updateSW = registerSW({
        onNeedRefresh() {
          setUpdateAvailable(true);
          setUpdateRunner(() => () => updateSW(true));
        },
      });
    } catch {
      // Service worker opsional pada lingkungan non-PWA atau test.
    }
  }, []);

  useEffect(() => {
    if (!location.pathname.startsWith('/tryout') && !location.pathname.startsWith('/tes-iq')) {
      setExamFullscreen(false);
    }
  }, [location.pathname]);

  const handleApplyUpdate = () => {
    if (updateRunner) {
      void updateRunner();
    }
  };

  return (
    <AppShell
      hideNavigation={examFullscreen}
      updateAvailable={updateAvailable}
      onApplyUpdate={handleApplyUpdate}
    >
      <MobileOnboardingSplash />
      <ReminderManager />
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/belajar" element={<BelajarPage />} />
        <Route path="/belajar/:slug" element={<BelajarPage />} />
        <Route path="/materi" element={<MateriPage />} />
        <Route path="/materi/:slug" element={<MateriPage />} />
        <Route
          path="/tryout"
          element={<TryoutPage onExamActiveChange={setExamFullscreen} />}
        />
        <Route
          path="/tes-iq"
          element={<TesIqPage onExamActiveChange={setExamFullscreen} />}
        />
        <Route path="/hasil/:attemptId" element={<HasilPage />} />
        <Route path="/riwayat" element={<RiwayatPage />} />
        <Route path="/pengaturan" element={<PengaturanPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

