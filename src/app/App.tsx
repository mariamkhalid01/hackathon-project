import {MotionConfig} from 'motion/react';
import {HashRouter, Route, Routes} from 'react-router';
import {CameraPage} from '@/features/explore/CameraPage';
import {ExplorePage} from '@/features/explore/ExplorePage';
import {RoomPage} from '@/features/room/RoomPage';
import {HomePage} from '@/features/home/HomePage';
import {SettingsPage} from '@/features/settings/SettingsPage';
import {VocabularyPage} from '@/features/vocabulary/VocabularyPage';
import {AppShell} from './AppShell';
import {ErrorBoundary} from './ErrorBoundary';
import {NotFoundPage} from './NotFoundPage';

// Hash routing, so deep links work on any static host without rewrite rules.
export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<HomePage />} />
              <Route path="explore" element={<ExplorePage />} />
              <Route path="explore/camera" element={<CameraPage />} />
              <Route path="explore/room" element={<RoomPage />} />
              <Route path="words" element={<VocabularyPage />} />
              <Route path="words/:wordId" element={<VocabularyPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
