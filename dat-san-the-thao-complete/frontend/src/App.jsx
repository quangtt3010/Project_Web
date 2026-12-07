import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { AuthProvider } from './context/AuthContext';
import { store } from './store/store';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import CheckoutBookingPage from './pages/CheckoutBookingPage';
import BookingHistoryPage from './pages/BookingHistoryPage';
import AdminCourtsPage from './pages/AdminCourtsPage';
import AdminStatsPage from './pages/AdminStatsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import './styles/app.css';

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <div className="app-shell">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/checkout" element={<CheckoutBookingPage />} />
                <Route path="/history" element={<BookingHistoryPage />} />
                <Route path="/admin/courts" element={<AdminCourtsPage />} />
                <Route path="/admin/stats" element={<AdminStatsPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </main>
            <footer className="footer">
              <div className="container">
                Hệ Thống Quản Lý &amp; Đặt Sân Thể Thao — Bản gộp thống nhất (TV1–TV4)
              </div>
            </footer>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  );
}
