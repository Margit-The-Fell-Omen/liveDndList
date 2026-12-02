// src/App.tsx

import {BrowserRouter, Navigate, Outlet, Route, Routes} from 'react-router-dom';
import {AuthProvider, useAuth} from './context/AuthContext';
import {ThemeProvider} from './context/ThemeContext';
import {CharacterProvider} from './context/CharacterContext';
import {CharacterHubProvider} from './context/CharacterHubContext';
import {VtmProvider} from './context/VtmContext';
import {Layout} from './components/layout/Layout';
import {MainPage} from './pages/MainPage';
import {AuthPage} from './pages/AuthPage';
import {PublicSharePage} from './pages/PublicSharePage';
import {VtmDbAdminPage} from './pages/VtmDbAdminPage';

function ProtectedRoute({children}: { children: React.ReactNode }) {
  const {isAuthenticated, loading} = useAuth();

  if (loading) {
    return <div>Loading session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace/>;
  }

  return <>{children}</>;
}

function AdminRoute({children}: { children: React.ReactNode }) {
  const {user, loading} = useAuth();

  if (loading) {
    return <div>Loading session...</div>;
  }

  if (!user?.roles?.includes('ROLE_ADMIN')) {
    return <Navigate to="/" replace/>;
  }

  return <>{children}</>;
}

function ProtectedLayout() {
  return (
      <ProtectedRoute>
        <CharacterProvider>
          <VtmProvider>
            <CharacterHubProvider>
              <Layout>
                <Outlet/>
              </Layout>
            </CharacterHubProvider>
          </VtmProvider>
        </CharacterProvider>
      </ProtectedRoute>
  );
}

function AuthenticatedRoutes() {
  return (
      <Routes>
        <Route path="/auth" element={<AuthPage/>}/>
        <Route element={<ProtectedLayout/>}>
          <Route path="/" element={<MainPage/>}/>
          <Route
              path="/vtm/admin"
              element={<AdminRoute><VtmDbAdminPage/></AdminRoute>}
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
  );
}

function AppRoutes() {
  return (
      <Routes>
        {/* Public share view must never mount auth or character providers. */}
        <Route path="/s/:token" element={<PublicSharePage/>}/>
        <Route
            path="*"
            element={
              <AuthProvider>
                <AuthenticatedRoutes/>
              </AuthProvider>
            }
        />
      </Routes>
  );
}

function App() {
  return (
      <BrowserRouter>
        <ThemeProvider>
          <AppRoutes/>
        </ThemeProvider>
      </BrowserRouter>
  );
}

export default App;
