import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import SubmitComplaintPage from './pages/SubmitComplaintPage';
import ComplaintsPage from './pages/ComplaintsPage';
import MapPage from './pages/MapPage';

import { getComplaints } from './services/api';
import { translations } from './i18n';

import './App.css';

function App() {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem('wastewatch-language');
    return savedLanguage || 'en';
  });

  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);
  const [complaintsError, setComplaintsError] = useState('');

  const t = useMemo(() => translations[language] || translations.en, [language]);

  useEffect(() => {
    document.documentElement.lang = language === 'hi' ? 'hi' : language === 'ta' ? 'ta' : 'en';
  }, [language]);

  const loadComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    setComplaintsError('');
    try {
      const data = await getComplaints();
      const list = Array.isArray(data) ? data : data.complaints || [];
      setComplaints(list);
    } catch (error) {
      console.error(error);
      setComplaintsError(t.fetchError || 'Failed to fetch complaints');
    } finally {
      setLoadingComplaints(false);
    }
  }, [t.fetchError]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    localStorage.setItem('wastewatch-language', language);
  }, [language]);

  return (
    <div className="app-shell app-shell-india">
      <div className="india-flag-strip" aria-hidden="true" />
      <Navbar currentLanguage={language} onLanguageChange={setLanguage} t={t} />

      <Routes>
        <Route path="/" element={<HomePage complaints={complaints} t={t} />} />

        <Route
          path="/submit"
          element={
            <SubmitComplaintPage t={t} language={language} onComplaintCreated={loadComplaints} />
          }
        />

        <Route
          path="/complaints"
          element={
            <ComplaintsPage
              complaints={complaints}
              loading={loadingComplaints}
              error={complaintsError}
              t={t}
              onRefresh={loadComplaints}
            />
          }
        />

        <Route path="/map" element={<MapPage complaints={complaints} t={t} />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
