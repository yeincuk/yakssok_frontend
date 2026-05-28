import { useState } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { handleLogin, handleRegister } = useApp();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", name: "", role: "user" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = isRegister
        ? await handleRegister(form.email, form.password, form.name, form.role)
        : await handleLogin(form.email, form.password);

      if (res.token) {
        if (res.role === "guardian") navigate("/guardian");
        else navigate("/");
      } else {
        setError(res.detail || "오류가 발생했습니다");
      }
    } catch (e) {
      setError("서버 연결 오류");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#1a0533",
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      <div style={{
        background: "#2d1052", borderRadius: 24, padding: 32,
        width: 340, display: "flex", flexDirection: "column", gap: 16
      }}>
        <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 700, textAlign: "center" }}>
          💊 약쏙
        </h1>
        <p style={{ color: "#c4b5d4", textAlign: "center", fontSize: 14 }}>
          복약 안전 서비스
        </p>

        {isRegister && (
          <input
            placeholder="이름"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            style={inputStyle}
          />
        )}

        <input
          placeholder="이메일"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          style={inputStyle}
        />

        <input
          placeholder="비밀번호"
          type="password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          style={inputStyle}
        />

        {isRegister && (
          <select
            value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}
            style={inputStyle}
          >
            <option value="user">사용자 (저시력자)</option>
            <option value="guardian">보호자</option>
          </select>
        )}

        {error && (
          <p style={{ color: "#ff6b6b", fontSize: 13, textAlign: "center" }}>{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            background: "#7c3aed", color: "#fff", border: "none",
            borderRadius: 12, padding: "16px", fontSize: 18,
            fontWeight: 700, cursor: "pointer"
          }}
        >
          {loading ? "처리 중..." : isRegister ? "회원가입" : "로그인"}
        </button>

        <button
          onClick={() => setIsRegister(!isRegister)}
          style={{
            background: "transparent", color: "#c4b5d4",
            border: "none", cursor: "pointer", fontSize: 14
          }}
        >
          {isRegister ? "이미 계정이 있어요 → 로그인" : "계정이 없어요 → 회원가입"}
        </button>
      </div>
    </div>
  );
}

const inputStyle = {
  background: "#1a0533", color: "#fff", border: "1px solid #7c3aed",
  borderRadius: 10, padding: "14px", fontSize: 16, outline: "none",
  width: "100%", boxSizing: "border-box"
};