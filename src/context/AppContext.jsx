import { createContext, useContext, useState, useEffect } from "react";
import { saveToken, getToken, clearToken, login, register } from "../api";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getToken());
  const [medicationRecord, setMedicationRecord] = useState(null);
  const [guardianAction, setGuardianAction] = useState(null);

  // 로그인
  const handleLogin = async (email, password) => {
    const res = await login(email, password);
    if (res.token) {
      saveToken(res.token);
      setToken(res.token);
      setUser({ uid: res.uid, name: res.name, role: res.role });
    }
    return res;
  };

  // 회원가입
  const handleRegister = async (email, password, name, role) => {
    const res = await register(email, password, name, role);
    if (res.token) {
      saveToken(res.token);
      setToken(res.token);
      setUser({ uid: res.uid, name: res.name, role: res.role });
    }
    return res;
  };

  // 로그아웃
  const handleLogout = () => {
    clearToken();
    setToken(null);
    setUser(null);
  };

  // 복약 기록 업데이트 (보호자 동기화용)
  const updateMedicationRecord = (record) => setMedicationRecord(record);
  const updateGuardianAction = (action) => setGuardianAction(action);

  return (
    <AppContext.Provider value={{
      user, token,
      handleLogin, handleRegister, handleLogout,
      medicationRecord, updateMedicationRecord,
      guardianAction, updateGuardianAction,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);