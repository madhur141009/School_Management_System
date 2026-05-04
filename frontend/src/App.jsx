import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

// Layout
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherManagement from './pages/TeacherManagement';
import TimetableEditor from './pages/TimetableEditor';
import AIReview from './pages/AIReview';
import AttendanceKiosk from './pages/AttendanceKiosk';
import StudentManagement from './pages/StudentManagement';
import ClassManagement from './pages/ClassManagement';
import AttendanceReports from './pages/AttendanceReports';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
        
        {/* Main Application Routes inside Layout */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          {/* Default Route */}
          <Route index element={user?.role === 'admin' ? <AdminDashboard /> : <TeacherDashboard />} />
          
          {/* Admin Routes */}
          <Route path="teachers" element={
            <ProtectedRoute requiredRole="admin">
              <TeacherManagement />
            </ProtectedRoute>
          } />
          <Route path="timetable" element={
            <ProtectedRoute requiredRole="admin">
              <TimetableEditor />
            </ProtectedRoute>
          } />
          <Route path="ai-substitutions" element={
            <ProtectedRoute requiredRole="admin">
              <AIReview />
            </ProtectedRoute>
          } />
          <Route path="kiosk" element={
            <ProtectedRoute requiredRole="admin">
              <AttendanceKiosk />
            </ProtectedRoute>
          } />
          <Route path="students" element={<StudentManagement />} />
          <Route path="classes" element={
            <ProtectedRoute requiredRole="admin">
              <ClassManagement />
            </ProtectedRoute>
          } />
          <Route path="attendance-reports" element={
            <ProtectedRoute requiredRole="admin">
              <AttendanceReports />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
