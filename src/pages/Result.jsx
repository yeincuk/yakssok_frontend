/**
 * pages/Result.jsx
 * 화면 5 — 촬영 결과 (match / check / fail)
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader, TabBar, StatusBadge } from '../components'
import { useApp } from '../context/AppContext'
import { createRecord } from '../api'

const STATUS_CONFIG = {
  match: {
    badgeType: 'match',
    title: '촬영 결과를 확인했습니다',
    sub: '보호자에게 자동으로 전송되었습니다',
    cardBg: 'var(--green-bg)', cardBorder: 'var(--green-border)',
    desc: '등록된 아침 약과 촬영 사진을 비교했습니다. 모양·색상이 일치할 가능성이 높습니다.',
    btnLabel: '✅ 복용 후 기록하기', btnClass: 'btn-primary green',
    showSend: true,
  },
  check: {
    badgeType: 'check',
    title: '확인이 필요합니다',
    sub: '보호자 확인 전까지 복용하지 마세요',
    cardBg: 'var(--yellow-bg)', cardBorder: 'var(--yellow-border)',
    desc: '일부 약이 처방 정보와 다를 수 있습니다. 보호자에게 전송되었습니다.',
    btnLabel: '↩ 다시 촬영', btnClass: 'btn-primary yellow',
    showSend: true,
  },
  fail: {
    badgeType: 'fail',
    title: '인식할 수 없습니다',
    sub: '다시 촬영하거나 보호자·약사에게 확인하세요',
    cardBg: 'var(--red-bg)', cardBorder: 'var(--red-border)',
    desc: '약 정보를 확실히 확인하지 못했습니다. 앱은 불확실한 약 정보를 추측해서 안내하지 않습니다.',
    btnLabel: '📷 다시 촬영', btnClass: 'btn-primary yellow',
    showSend: false,
  },
}

export default function Result() {
  const navigate = useNavigate()
  const { medicationRecord } = useApp()
  const [recording, setRecording] = useState(false)

  const scan = medicationRecord || { status: 'match', time: '08:05' }
  const cfg = STATUS_CONFIG[scan.status] || STATUS_CONFIG.fail

  const handlePrimary = async () => {
    if (scan.status === 'match') {
      setRecording(true)
      try {
        await createRecord({
          schedule_id: scan.schedule_id || 'unknown',
          taken_at: new Date().toISOString(),
          photo_url: null,
          match_result: scan.status,
          guardian_notified: true,
        })
      } catch (err) {
        console.error('기록 저장 실패:', err)
      }
      setRecording(false)
      navigate('/')
    } else {
      navigate('/alarm')
    }
  }

  return (
    <div className="app-shell page-enter">
      <AppHeader title="💊 약쏙" sub="촬영 결과" />

      <main className="screen-body">
        <div><StatusBadge type={cfg.badgeType} /></div>

        {scan.aiAnswer && (
          <div className="card" style={{
            background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
            border: '2px solid #7c3aed',
            padding: 16,
          }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#7c3aed', marginBottom: 8 }}>
              🤖 AI 약 식별 결과
            </div>
            <div style={{ fontSize: 14, color: '#1e1b4b', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {scan.aiAnswer}
            </div>
            {scan.ocrText && (
              <div style={{ marginTop: 10, fontSize: 12, color: '#6b7280' }}>
                📝 인식된 텍스트: {scan.ocrText}
              </div>
            )}
          </div>
        )}

        <h1 className="screen-title">
          {cfg.title}
          <span className="sub">{cfg.sub}</span>
        </h1>

        <div className="card" style={{ padding: 14 }}>
          <div className="card-header">촬영된 약 사진</div>
          <div className="pill-photo-mock">
            {scan.imageUri ? (
              <img
                src={scan.imageUri}
                alt="촬영된 약"
                style={{ width: '100%', borderRadius: 12, maxHeight: 200, objectFit: 'cover' }}
              />
            ) : scan.status === 'fail' ? (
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
            <span className="pill-photo-stamp">{scan.time} 촬영</span>
          </div>
        </div>

        <div className="card" style={{ background: cfg.cardBg, border: `2px solid ${cfg.cardBorder}` }}>
          <div style={{
            fontSize: 'var(--text-sm)', fontWeight: 800,
            color: scan.status === 'match' ? 'var(--green)' : scan.status === 'check' ? 'var(--yellow)' : 'var(--red)',
            marginBottom: 6,
          }}>
            앱 1차 판단
          </div>
          <div style={{ fontSize: 'var(--text-base)', color: 'var(--gray-700)', lineHeight: 1.6 }}>
            {cfg.desc}
          </div>
          {scan.status === 'fail' && (
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: 10,
              background: 'white', borderRadius: 12, padding: '12px 14px', marginTop: 12,
              border: '1.5px solid var(--red-border)',
            }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>🔒</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--red)', lineHeight: 1.5 }}>
                앱은 불확실한 약 정보를 추측해서 안내하지 않습니다.
              </span>
            </div>
          )}
        </div>

        {cfg.showSend && (
          <div className="status-bar-strip green">
            <span className="strip-icon">📨</span>
            <span className="strip-text">보호자에게 자동 전송 완료</span>
          </div>
        )}

        <button className={cfg.btnClass} onClick={handlePrimary} disabled={recording}>
          {recording ? '저장 중...' : cfg.btnLabel}
        </button>

        {scan.status === 'fail' && (
          <button className="btn-secondary" style={{ color: 'var(--red)', borderColor: 'var(--red-border)' }} onClick={() => navigate('/')}>
            🛡 보호자 확인 요청
          </button>
        )}

        {scan.status !== 'fail' && (
          <button className="btn-secondary" onClick={() => navigate('/alarm')}>
            ↩ 다시 촬영
          </button>
        )}

        {scan.status === 'check' && (
          <div className="warn-card">
            <span className="warn-icon">⚠️</span>
            <div className="warn-text">보호자 확인 전에는 복용하지 마세요.</div>
          </div>
        )}
      </main>

      <TabBar role="user" />
    </div>
  )
}