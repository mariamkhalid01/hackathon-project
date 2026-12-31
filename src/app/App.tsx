import {MotionConfig} from 'motion/react';
import {HashRouter, Route, Routes} from 'react-router';
import {CameraPage} from '@/features/explore/CameraPage';
import {ExplorePage} from '@/features/explore/ExplorePage';
import {RoomPage} from '@/features/room/RoomPage';
import {HomePage} from '@/features/home/HomePage';
import {PracticePage} from '@/features/practice/PracticePage';
import {SessionPage} from '@/features/practice/SessionPage';
import {ProgressPage} from '@/features/progress/ProgressPage';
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
              <Route path="practice" element={<PracticePage />} />
              <Route path="practice/review" element={<SessionPage key="review" kind="review" />} />
              <Route path="practice/articles" element={<SessionPage key="articles" kind="articles" />} />
              <Route path="practice/challenge" element={<SessionPage key="challenge" kind="challenge" />} />
              <Route path="practice/cards" element={<SessionPage key="cards" kind="cards" />} />
              <Route path="progress" element={<ProgressPage />} />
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
