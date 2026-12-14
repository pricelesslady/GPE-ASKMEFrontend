
import { Routes, Route, Navigate } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import DashboardHome from "./pages/DashboardHome";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Testimony from "./pages/Testimony";
import ChristmasQuiz from "./pages/ChristmasQuiz";
import Suggestions from "./pages/Suggestions";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Admin pages
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminTestimonies from "./pages/admin/AdminTestimonies";
import AdminQuizResponses from "./pages/admin/AdminQuizResponses";
import AdminQuizzes from "./pages/admin/AdminQuizzes";
import AdminSuggestions from "./pages/admin/AdminSuggestions";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Member routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="testimony" element={<Testimony />} />
          <Route path="quiz" element={<ChristmasQuiz />} />
          <Route path="suggestions" element={<Suggestions />} />
        </Route>
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedRoute adminOnly />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="testimonies" element={<AdminTestimonies />} />
          <Route path="quizzes" element={<AdminQuizzes />} />
          <Route path="responses" element={<AdminQuizResponses />} />
          <Route path="suggestions" element={<AdminSuggestions />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
};

export default App;
