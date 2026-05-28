import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import Login from "./pages/Login";
import Scan from "./pages/Scan";
import OcrResult from "./pages/OcrResult";
import { Registered, Alarm } from "./pages/Schedule";
import Result from "./pages/Result";
import GuardianHome, { GuardianDetail } from "./pages/Guardian";

function PrivateRoute({ children, role }) {
  const { token, user } = useApp();
  if (!token) return <Navigate to="/login" />;
  if (role && user?.role !== role) return <Navigate to="/login" />;
  return children;
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <PrivateRoute><Scan /></PrivateRoute>
          } />
          <Route path="/ocr" element={
            <PrivateRoute><OcrResult /></PrivateRoute>
          } />
          <Route path="/schedule" element={
            <PrivateRoute><Registered /></PrivateRoute>
          } />
          <Route path="/alarm" element={
            <PrivateRoute><Alarm /></PrivateRoute>
          } />
          <Route path="/result" element={
            <PrivateRoute><Result /></PrivateRoute>
          } />
          <Route path="/guardian" element={
            <PrivateRoute role="guardian"><GuardianHome /></PrivateRoute>
          } />
          <Route path="/guardian/detail" element={
            <PrivateRoute role="guardian"><GuardianDetail /></PrivateRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;