import { HashRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import AppLayout from '@/components/Layout/AppLayout';
import HomePage from '@/pages/Home/HomePage';
import LibraryPage from '@/pages/Library/LibraryPage';
import AddExpressionPage from '@/pages/Library/AddExpressionPage';
import BatchImportPage from '@/pages/Library/BatchImportPage';
import FlashcardPage from '@/pages/Flashcard/FlashcardPage';
import QuizPage from '@/pages/Quiz/QuizPage';
import StatsPage from '@/pages/Stats/StatsPage';
import DiscoverPage from '@/pages/Discover/DiscoverPage';
import SettingsPage from '@/pages/Settings/SettingsPage';
import { useStore } from '@/store/useStore';

function App() {
  const initialize = useStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="library/add" element={<AddExpressionPage />} />
          <Route path="library/edit/:id" element={<AddExpressionPage />} />
          <Route path="library/import" element={<BatchImportPage />} />
          <Route path="flashcard" element={<FlashcardPage />} />
          <Route path="quiz" element={<QuizPage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="discover" element={<DiscoverPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
