import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AnimalsList from './pages/AnimalsList';
import AddAnimal from './pages/AddAnimal';
import EditAnimal from './pages/EditAnimal';
import AnimalDetail from './pages/AnimalDetail';
import MapView from './pages/MapView';
import Zones from './pages/Zones';
import Alerts from './pages/Alerts';

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/animals"
            element={
              <ProtectedRoute>
                <Layout>
                  <AnimalsList />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/animals/add"
            element={
              <ProtectedRoute>
                <Layout>
                  <AddAnimal />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/animals/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <AnimalDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/animals/:id/edit"
            element={
              <ProtectedRoute>
                <Layout>
                  <EditAnimal />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/map"
            element={
              <ProtectedRoute>
                <Layout>
                  <MapView />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/zones"
            element={
              <ProtectedRoute>
                <Layout>
                  <Zones />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/alerts"
            element={
              <ProtectedRoute>
                <Layout>
                  <Alerts />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
