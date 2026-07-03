import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Session from './pages/Sessions';
import Memory from './pages/Memory';


// A wrapper component to protect routes that require login
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);

  // If there's no token, redirect them to the login page
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Otherwise, render the requested page (like the Dashboard)
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Route (Your main application) */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              {/* Replace <Dashboard /> with whatever your main chat/transcriber component is named */}
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path='/sessions' element={
          <ProtectedRoute>
            <Session />
          </ProtectedRoute>
        } />
        <Route path='/memory' element={
          <ProtectedRoute>
            <Memory />
          </ProtectedRoute>
        } />

      </Routes>
    </Router>
  );
}

export default App;
