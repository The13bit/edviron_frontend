import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { useEffect, useState, createContext, useContext } from 'react';
import TransactionsPage from './pages/TransactionsPage.jsx';
import SchoolTransactionsPage from './pages/SchoolTransactionsPage.jsx';
import StatusCheckPage from './pages/StatusCheckPage.jsx';
import RealtimePage from './pages/RealtimePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import './index.css';

// Theme Context
const ThemeContext = createContext();
const useTheme = () => useContext(ThemeContext);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

// Layout
function Layout({ children }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth() || {};
  const navLinkClasses = ({ isActive }) => `px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-indigo-600 text-white' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700'}`;
  return (
    <div className="min-h-screen flex flex-col theme-transition">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur sticky top-0 z-40">
        <div className="container-responsive flex items-center justify-between py-3">
          {user && (
            <nav className="flex items-center gap-2 flex-wrap">
              <NavLink to="/" className={navLinkClasses} end>Transactions</NavLink>
              <NavLink to="/schools" className={navLinkClasses}>By School</NavLink>
              <NavLink to="/status" className={navLinkClasses}>Status Check</NavLink>
              <NavLink to="/realtime" className={navLinkClasses}>Realtime</NavLink>
            </nav>
          )}
          <div className="flex items-center gap-3">
            <button className="btn btn-outline text-xs" onClick={toggleTheme}>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</button>
            {user ? (
              <button className="btn btn-secondary text-xs" onClick={logout}>Logout</button>
            ) : null}
          </div>
        </div>
      </header>
      <main className="flex-1 container-responsive py-6 space-y-6">
        {children}
      </main>
      <footer className="border-t border-gray-200 dark:border-gray-800 py-4 text-center text-xs text-gray-500 dark:text-gray-400">Edviron Assessment Dashboard</footer>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-sm">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/" element={<ProtectedRoute><TransactionsPage /></ProtectedRoute>} />
              <Route path="/schools" element={<ProtectedRoute><SchoolTransactionsPage /></ProtectedRoute>} />
              <Route path="/status" element={<ProtectedRoute><StatusCheckPage /></ProtectedRoute>} />
              <Route path="/realtime" element={<ProtectedRoute><RealtimePage /></ProtectedRoute>} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
