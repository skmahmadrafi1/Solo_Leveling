import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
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
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
    return (
        <Router>
            <div className="app-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Navbar />
                <main style={{ flex: 1, paddingTop: '70px' }}>
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Protected Routes */}
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/achievements"
                            element={
                                <ProtectedRoute>
                                    <AchievementsPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/study"
                            element={
                                <ProtectedRoute>
                                    <StudyPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/mental"
                            element={
                                <ProtectedRoute>
                                    <MentalPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/habits"
                            element={
                                <ProtectedRoute>
                                    <HabitPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute>
                                    <ProfilePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/shadows"
                            element={
                                <ProtectedRoute>
                                    <ShadowArmyPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/leaderboard"
                            element={
                                <ProtectedRoute>
                                    <LeaderboardPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/challenges"
                            element={
                                <ProtectedRoute>
                                    <ChallengePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/challenges/create"
                            element={
                                <ProtectedRoute>
                                    <CreateChallengePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/challenges/:id"
                            element={
                                <ProtectedRoute>
                                    <ChallengeDetailPage />
                                </ProtectedRoute>
                            }
                        />

                        {/* Fallback */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
                <Footer />
                <ToastContainer
                    theme="dark"
                    position="bottom-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop
                    closeOnClick
                    pauseOnHover
                />
            </div>
        </Router>
    );
}

export default App;
