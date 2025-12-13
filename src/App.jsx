import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BMICalc from "./pages/BMICalc";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import WaterTracker from "./pages/WaterTracker";
import DietPlans from "./pages/DietPlans";
import AIDietPage from "./pages/AIDietPage";
import WorkoutModule from "./components/workout/WorkoutModule"
import Progress from "./pages/Progress";
function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bmi"
          element={
            <ProtectedRoute>
              <BMICalc />
            </ProtectedRoute>
          }
        />
        <Route path="/water" element={
          <ProtectedRoute><WaterTracker /></ProtectedRoute>
        } />
        <Route path="/diet" element={
          <ProtectedRoute><DietPlans /></ProtectedRoute>
        } />
        <Route path="/ai-diet" element={
          <ProtectedRoute>
            <AIDietPage />
          </ProtectedRoute>
        } />
        <Route path="/workouts" element={
          <ProtectedRoute>
            <WorkoutModule />
          </ProtectedRoute>
        } />
        <Route path="/progress" element={
          <ProtectedRoute>
            <Progress />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
