import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Simulation from './pages/Simulation';
import History from './pages/History';
import Education from './pages/Education';
import Quiz from './pages/Quiz';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';

// Private Route Wrapper
const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 text-primary-600 animate-spin border-4 border-solid border-current border-r-transparent rounded-full" />
      </div>
    );
  }
  
  return token ? children : <Navigate to="/login" replace />;
};

// Public Route Guard (Redirects to dashboard if already logged in)
const GuestRoute = ({ children }) => {
  const { token, loading } = useAuth();
  
  if (loading) return null;
  return !token ? children : <Navigate to="/dashboard" replace />;
};

// Main Layout Wrapper
const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64">
        {/* Top Navbar */}
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* Page Content */}
        <main className="flex-grow p-4 md:p-8 max-w-7xl w-full mx-auto pb-16">
          {children}
        </main>

        {/* Footer */}
        <footer className="w-full text-center py-6 border-t border-slate-200/50 dark:border-slate-800/40 text-xs text-slate-400 dark:text-slate-500 font-semibold mt-auto">
          &copy; {new Date().getFullYear()} Tüketici Tercihi ve Bütçe Analiz Platformu. Üniversite Final Projesi. Tüm Hakları Saklıdır.
        </footer>
      </div>
    </div>
  );
};

export const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <MainLayout>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/education" element={<Education />} />
              
              {/* Guest Only Routes */}
              <Route 
                path="/login" 
                element={
                  <GuestRoute>
                    <Login />
                  </GuestRoute>
                } 
              />
              <Route 
                path="/register" 
                element={
                  <GuestRoute>
                    <Register />
                  </GuestRoute>
                } 
              />

              {/* Protected Routes */}
              <Route 
                path="/dashboard" 
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/simulation" 
                element={
                  <PrivateRoute>
                    <Simulation />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/history" 
                element={
                  <PrivateRoute>
                    <History />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/quiz" 
                element={
                  <PrivateRoute>
                    <Quiz />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <PrivateRoute>
                    <AdminPanel />
                  </PrivateRoute>
                } 
              />

              {/* Catch-all Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
