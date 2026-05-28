const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// 토큰 저장/불러오기
export const saveToken = (token) => localStorage.setItem("token", token);
export const getToken = () => localStorage.getItem("token");
export const clearToken = () => localStorage.removeItem("token");

// 공통 헤더
const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
  "ngrok-skip-browser-warning": "true",
});

// 회원가입
export const register = async (email, password, name, role) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
    body: JSON.stringify({ email, password, name, role }),
  });
  return res.json();
};

// 로그인
export const login = async (email, password) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
};

// 복약 일정 등록
export const createSchedule = async (medications, start_date) => {
  const res = await fetch(`${BASE_URL}/medication/schedule`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ medications, start_date }),
  });
  return res.json();
};

// 복약 기록 저장
export const createRecord = async (data) => {
  const res = await fetch(`${BASE_URL}/medication/record`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
};

// 약 일치 판단
export const analyzePhoto = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${BASE_URL}/matching/analyze`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}`, "ngrok-skip-browser-warning": "true" },
    body: formData,
  });
  return res.json();
};

// 보호자 상태 조회
export const getGuardianStatus = async () => {
  const res = await fetch(`${BASE_URL}/guardian/status`, {
    headers: authHeaders(),
  });
  return res.json();
};

// 보호자 복약 기록 조회
export const getGuardianRecords = async () => {
  const res = await fetch(`${BASE_URL}/guardian/records`, {
    headers: authHeaders(),
  });
  return res.json();
};

// 보호자 조치
export const guardianAction = async (record_id, action) => {
  const res = await fetch(`${BASE_URL}/guardian/action`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ record_id, action }),
  });
  return res.json();
};

// 처방전 OCR
export const scanPrescription = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${BASE_URL}/ocr/scan`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}`, "ngrok-skip-browser-warning": "true" },
    body: formData,
  });
  return res.json();
};