/**
 * pages/Guardian.jsx — 화면 6 + 7
 */
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { AppHeader, TabBar, StatusBadge } from '../components'
import { useApp } from '../context/AppContext'
import { getGuardianRecords, guardianAction as apiGuardianAction, getGuardianStatus } from '../api'

// Mock 데이터 (API 연결 전 fallback)
const mockLogs = [
  { id: 1, status: 'match', guardianStatus: 'pending', time: '08:05', sessionLabel: '아침' },
  { id: 2, status: 'check', guardianStatus: 'pending', time: '12:10', sessionLabel: '점심' },
  { id: 3, status: 'fail',  guardianStatus: 'pending', time: '19:02', sessionLabel: '저녁' },
]
const mockUser = { name: '홍길동' }

export function GuardianHome() {
  const navigate = useNavigate()
  const { user } = useApp()
  const [logs, setLogs] = useState(mockLogs)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [records, guardianStatus] = await Promise.all([
          getGuardianRecords(),
          getGuardianStatus()
        ])
        if (Array.isArray(records) && records.length > 0) {
          setLogs(records.map(r => ({
            id: r.record_id,
            status: r.match_result,
            guardianStatus: r.guardian_confirmed ? 'approved' : 'pending',
            time: new Date(r.taken_at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
            sessionLabel: '복약',
            record_id: r.record_id
          })))
        }
        setStatus(guardianStatus)
      } catch (e) {
        console.log('API 연결 전 Mock 데이터 사용')
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const pendingLogs = logs.filter(l => l.guardianStatus === 'pending')
  const approvedLogs = logs.filter(l => l.guardianStatus === 'approved')
  const failLogs = logs.filter(l => l.status === 'fail')
  const needsCheckCount = logs.filter(l => l.status === 'check' && l.guardianStatus === 'pending').length

  return (
    <div className="app-shell page-enter">
      <AppHeader title="🛡 약쏙 보호자" sub="복약 확인 앱" variant="blue" />

      <main className="screen-body">
        <h1 className="screen-title">
          오늘 복약 확인 현황
          <span className="sub">{new Date().toLocaleDateString('ko-KR')}</span>
        </h1>

        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-num cn-orange">{pendingLogs.length}</div>
            <div className="summary-lbl">확인 대기</div>
          </div>
          <div className="summary-card">
            <div className="summary-num cn-green">{approvedLogs.length}</div>
            <div className="summary-lbl">확인 완료</div>
          </div>
          <div className="summary-card">
            <div className="summary-num" style={{ color: 'var(--orange)' }}>{needsCheckCount}</div>
            <div className="summary-lbl">확인 필요</div>
          </div>
          <div className={`summary-card ${failLogs.length > 0 ? 'urgent' : ''}`}>
            <div className="summary-num cn-red">{failLogs.length}</div>
            <div className="summary-lbl" style={{ color: failLogs.length > 0 ? 'var(--red)' : 'var(--gray-400)' }}>인식 실패</div>
          </div>
        </div>

        <div className="section-label">최근 알림</div>

        {loading ? (
          <div style={{ color: 'var(--gray-400)', textAlign: 'center', padding: 24 }}>
            불러오는 중...
          </div>
        ) : logs.map(log => (
          <div
            key={log.id}
            className={`notif-card ${log.status === 'fail' ? 'red' : log.guardianStatus === 'pending' ? 'orange' : 'green'}`}
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(`/guardian/detail?id=${log.id}`)}
          >
            <div className="notif-top">
              <span className="notif-name">👤 {status?.user_name || mockUser.name}님</span>
              <span className="notif-time">{log.time}</span>
            </div>
            <div className="notif-desc">{log.sessionLabel} 약을 촬영했습니다</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <StatusBadge type={log.status} />
              {log.guardianStatus === 'pending' && <StatusBadge type="pending" />}
            </div>
          </div>
        ))}

        <button className="btn-primary blue" onClick={() => navigate('/guardian/detail')}>
          🔍 상세 확인하기
        </button>
      </main>

      <TabBar role="guardian" />
    </div>
  )
}

/* ──────────────────────────────────────────────────────── */

export function GuardianDetail() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const logId = Number(searchParams.get('id'))
  const log = mockLogs.find(l => l.id === logId) || mockLogs[0]

  if (!log) {
    return (
      <div className="app-shell">
        <AppHeader title="🛡 촬영 약 확인" variant="blue" onBack={() => navigate('/guardian')} />
        <main className="screen-body" style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 16, color: 'var(--gray-400)' }}>확인할 항목이 없습니다.</div>
        </main>
      </div>
    )
  }

  const isFail = log.status === 'fail'

  const doAction = async (action) => {
    try {
      await apiGuardianAction(log.record_id || log.id, action)
    } catch (e) {
      console.log('조치 저장 실패')
    }
    navigate('/guardian')
  }

  return (
    <div className="app-shell page-enter">
      <AppHeader
        title={isFail ? '🚫 인식 실패' : '🛡 촬영 약 확인'}
        sub={isFail ? '즉시 확인이 필요합니다' : '최종 확인이 필요합니다'}
        variant={isFail ? 'red' : 'blue'}
        onBack={() => navigate('/guardian')}
      />

      <main className="screen-body">
        <div><StatusBadge type={log.status} /></div>

        <h1 className="screen-title">
          {mockUser.name}님의 {log.sessionLabel} 약
          <span className="sub">촬영 사진을 확인하고 조치해 주세요</span>
        </h1>

        <div className="card" style={{ padding: 14 }}>
          <div className="card-header">사용자 촬영 사진</div>
          <div className="pill-photo-mock">
            {isFail ? (
              <>
                <div className="pill-chip"><div className="pill-shape ps-q">?</div><span className="pill-label">미확인</span></div>
                <div className="pill-chip"><div className="pill-shape ps-q">?</div><span className="pill-label">미확인</span></div>
              </>
            ) : (
              <>
                <div className="pill-chip"><div className="pill-shape ps-a">처방약 A</div><span className="pill-label">처방약 A</span></div>
                <div className="pill-chip"><div className="pill-shape ps-b">처방약 B</div><span className="pill-label">처방약 B</span></div>
              </>
            )}
            <span className="pill-photo-stamp">{log.time} 촬영</span>
          </div>
        </div>

        <div className="card">
          <div className="card-header">등록된 처방약 — {log.sessionLabel} 식후 · 약 2개</div>
          <div className="med-row"><div className="med-dot"/><span className="med-name">처방약 A</span><span className="med-dose">1정</span></div>
          <div className="med-row"><div className="med-dot"/><span className="med-name">처방약 B</span><span className="med-dose">1정</span></div>
        </div>

        <div className="card" style={isFail ? { background: 'var(--red-bg)', border: '2px solid var(--red-border)' } : {}}>
          <div className="info-row">
            <span className="info-key">앱 판단 결과</span>
            <StatusBadge type={log.status} />
          </div>
          <div className="info-row">
            <span className="info-key">촬영 시간</span>
            <span className="info-val">{log.time}</span>
          </div>
        </div>

        <div className="action-grid">
          {isFail ? (
            <>
              <button className="action-btn yellow" style={{ gridColumn: '1/3' }} onClick={() => doAction('retake')}>
                <span className="ab-icon">📸</span>재촬영 요청
              </button>
              <button className="action-btn orange" onClick={() => doAction('pharmacist')}>
                <span className="ab-icon">⚕️</span>약사 확인 필요
              </button>
              <button className="action-btn blue" onClick={() => doAction('call')}>
                <span className="ab-icon">📞</span>사용자에게 전화
              </button>
            </>
          ) : (
            <>
              <button className="action-btn green" style={{ gridColumn: '1/3' }} onClick={() => doAction('confirmed')}>
                <span className="ab-icon">✅</span>확인 완료
              </button>
              <button className="action-btn yellow" onClick={() => doAction('retake')}>
                <span className="ab-icon">📸</span>재촬영 요청
              </button>
              <button className="action-btn orange" onClick={() => doAction('pharmacist')}>
                <span className="ab-icon">⚕️</span>약사 확인 필요
              </button>
              <button className="action-btn blue" style={{ gridColumn: '1/3' }} onClick={() => doAction('call')}>
                <span className="ab-icon">📞</span>사용자에게 전화
              </button>
            </>
          )}
        </div>

        <button className="btn-secondary" onClick={() => navigate('/guardian')}>
          ← 목록으로
        </button>
      </main>

      <TabBar role="guardian" />
    </div>
  )
}

export default GuardianHome