import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import AppShell from './layouts/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import CinematicEntrance from './components/cinematic/CinematicEntrance';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PricingPage from './pages/PricingPage';
import ContactPage from './pages/ContactPage';

import Dashboard from './pages/Dashboard';
import QuestHubPage from './pages/QuestHubPage';
import AnalyticsPage from './pages/AnalyticsPage';
import WorkoutsPage from './pages/WorkoutsPage';
import SettingsPage from './pages/SettingsPage';

import AchievementsPage from './pages/AchievementsPage';
import StudyPage from './pages/StudyPage';
import MentalPage from './pages/MentalPage';
import HabitPage from './pages/HabitPage';
import ProfilePage from './pages/ProfilePage';
import ShadowArmyPage from './pages/ShadowArmyPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ChallengePage from './pages/ChallengePage';
import CreateChallengePage from './pages/CreateChallengePage';
import ChallengeDetailPage from './pages/ChallengeDetailPage';
import SkillTreePage from './pages/SkillTreePage';
import InventoryPage from './pages/InventoryPage';
import BossPage from './pages/BossPage';
import DungeonsPage from './pages/DungeonsPage';
import GuildsPage from './pages/GuildsPage';
import ComponentPreviewPage from './pages/ComponentPreviewPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  const [showEntrance, setShowEntrance] = useState(() => {
    try {
      return sessionStorage.getItem('sl_house_seen') !== '1';
    } catch {
      return false;
    }
  });

  const isDev = import.meta.env.DEV;

  return (
    <Router>
      {showEntrance && <CinematicEntrance onComplete={() => setShowEntrance(false)} />}
      <AppShell>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Authenticated Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/quests" element={<ProtectedRoute><QuestHubPage /></ProtectedRoute>} />
          <Route path="/workouts" element={<ProtectedRoute><WorkoutsPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/achievements" element={<ProtectedRoute><AchievementsPage /></ProtectedRoute>} />
          <Route path="/study" element={<ProtectedRoute><StudyPage /></ProtectedRoute>} />
          <Route path="/mental" element={<ProtectedRoute><MentalPage /></ProtectedRoute>} />
          <Route path="/habits" element={<ProtectedRoute><HabitPage /></ProtectedRoute>} />
          <Route path="/dungeons" element={<ProtectedRoute><DungeonsPage /></ProtectedRoute>} />
          <Route path="/guilds" element={<ProtectedRoute><GuildsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/shadows" element={<ProtectedRoute><ShadowArmyPage /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
          <Route path="/challenges" element={<ProtectedRoute><ChallengePage /></ProtectedRoute>} />
          <Route path="/challenges/create" element={<ProtectedRoute><CreateChallengePage /></ProtectedRoute>} />
          <Route path="/challenges/:id" element={<ProtectedRoute><ChallengeDetailPage /></ProtectedRoute>} />
          <Route path="/skills" element={<ProtectedRoute><SkillTreePage /></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute><InventoryPage /></ProtectedRoute>} />
          <Route path="/boss" element={<ProtectedRoute><BossPage /></ProtectedRoute>} />

          {/* Development-only Component Laboratory */}
          {isDev && <Route path="/preview-components" element={<ComponentPreviewPage />} />}

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
      <ToastContainer
        theme="dark"
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
      />
    </Router>
  );
}

export default App;
