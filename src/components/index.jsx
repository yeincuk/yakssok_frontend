/**
 * components/index.jsx
 * 공용 UI 컴포넌트
 */
import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

/* ──────────────────────────────────────────
   AppHeader
────────────────────────────────────────── */
export function AppHeader({ title, sub, variant = 'default', onBack }) {
  const headerClass = {
    default:  'app-header',
    yellow:   'app-header yellow-header',
    blue:     'app-header blue-header',
    red:      'app-header red-header',
  }[variant]

  return (
    <header className={headerClass}>
      <div className="brand">
        <span className="brand-name">{title}</span>
        {sub && <span className="brand-sub">{sub}</span>}
      </div>
      {onBack && (
        <button
          onClick={onBack}
          style={{ background: 'rgba(255,255,255,0.2)', border: 'none',
                   borderRadius: '50%', width: 36, height: 36,
                   color: 'white', fontSize: 18, cursor: 'pointer',
                   display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          aria-label="뒤로 가기"
        >
          ←
        </button>
      )}
    </header>
  )
}

/* ──────────────────────────────────────────
   TabBar
   role: 'user' | 'guardian'
────────────────────────────────────────── */
export function TabBar({ role = 'user' }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { pendingLogs } = useApp()

  const userTabs = [
    { label: '홈',    icon: '🏠', path: '/' },
    { label: '복약',  icon: '💊', path: '/alarm' },
    { label: '결과',  icon: '📋', path: '/result' },
    { label: '설정',  icon: '⚙️',  path: '/settings' },
  ]

  const guardianTabs = [
    { label: '현황',  icon: '🛡', path: '/guardian' },
    { label: '확인',  icon: '🔍', path: '/guardian/detail' },
  ]

  const tabs = role === 'guardian' ? guardianTabs : userTabs

  return (
    <nav className="tab-bar" role="navigation" aria-label="하단 탭바">
      {tabs.map(tab => {
        const isActive = tab.path === '/'
          ? pathname === '/'
          : pathname.startsWith(tab.path)

        return (
          <button
            key={tab.path}
            className={`tab-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(tab.path)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
            {/* 보호자 탭에서 대기 건수 표시 */}
            {tab.path === '/guardian' && pendingLogs?.length > 0 && (
              <span style={{
                position: 'absolute', top: 2, right: -4,
                background: 'var(--red)', color: 'white',
                borderRadius: '50%', width: 16, height: 16,
                fontSize: 10, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {pendingLogs.length}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}

/* ──────────────────────────────────────────
   StatusBadge
────────────────────────────────────────── */
const BADGE_CONFIG = {
  ocr:     { color: 'purple', icon: '✅', label: 'OCR 완료' },
  data:    { color: 'green',  icon: '🏛',  label: '공공데이터 확인 완료' },
  done:    { color: 'green',  icon: '🎉',  label: '등록 완료' },
  match:   { color: 'green',  icon: '🟢',  label: '일치 가능성 높음' },
  check:   { color: 'yellow', icon: '⚠️',  label: '확인 필요' },
  fail:    { color: 'red',    icon: '🚫',  label: '인식 실패' },
  pending: { color: 'orange', icon: '⏳',  label: '확인 대기' },
  sync:    { color: 'green',  icon: '🔗',  label: '보호자 앱과 동기화 완료' },
}

export function StatusBadge({ type, label: overrideLabel }) {
  const cfg = BADGE_CONFIG[type] || { color: 'purple', icon: '•', label: type }
  return (
    <span className={`badge ${cfg.color}`} role="status">
      {cfg.icon} {overrideLabel || cfg.label}
    </span>
  )
}

/* ──────────────────────────────────────────
   MedRow
────────────────────────────────────────── */
export function MedRow({ name, dose }) {
  return (
    <div className="med-row">
      <div className="med-dot" aria-hidden="true" />
      <span className="med-name">{name}</span>
      {dose && <span className="med-dose">{dose}</span>}
    </div>
  )
}

/* ──────────────────────────────────────────
   ScheduleCard
────────────────────────────────────────── */
export function ScheduleCard({ icon, time, label, sub, count }) {
  return (
    <div className="schedule-card">
      <div className="schedule-icon" aria-hidden="true">{icon}</div>
      <div className="schedule-info">
        <div className="schedule-time">{time}</div>
        <div className="schedule-sub">{sub}</div>
      </div>
      <span className="schedule-count">약 {count}개</span>
    </div>
  )
}

/* ──────────────────────────────────────────
   개발용 DevReset 버튼
────────────────────────────────────────── */
export function DevReset() {
  const { resetAll } = useApp()
  if (import.meta.env.PROD) return null
  return (
    <button
      onClick={resetAll}
      style={{
        position: 'fixed', bottom: 80, right: 16,
        background: '#333', color: '#fff',
        border: 'none', borderRadius: 8,
        padding: '6px 12px', fontSize: 11, fontWeight: 700,
        cursor: 'pointer', zIndex: 9999, opacity: 0.7,
      }}
    >
      🔄 초기화
    </button>
  )
}

