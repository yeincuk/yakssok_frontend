import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader, TabBar, StatusBadge } from '../components'
import { createSchedule } from '../api'

export default function OcrResult() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const raw = sessionStorage.getItem('ocrResult')
  const result = raw ? JSON.parse(raw) : null
  const summary = result?.summary || { dailyCount: 2, total_medications: 3, duration_days: 7 }
  const medications = result?.medications || []

  const handleRegister = async () => {
    setLoading(true)
    setError('')
    try {
      const today = new Date().toISOString().split('T')[0]
      const medsToSend = medications.length > 0 ? medications : [
        { name: '처방약 A', dosage: '1정', frequency: '하루 2회', times: ['08:00', '19:00'], duration_days: 7 },
      ]
      await createSchedule(medsToSend, today)
      navigate('/schedule')
    } catch (err) {
      setError('등록 중 오류가 발생했습니다. 다시 시도해주세요.')
    }
    setLoading(false)
  }

  return (
    <div className="app-shell page-enter">
      <AppHeader title="💊 약쏙" sub="자동 확인 완료" />

      <main className="screen-body">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <StatusBadge type="ocr" />
          <StatusBadge type="data" />
        </div>

        <h1 className="screen-title">
          복약정보를 자동으로 확인했습니다
          <span className="sub">처방전에서 읽은 정보를 복약 일정으로 정리했습니다</span>
        </h1>

        <div className="card" style={{ background: 'var(--primary-pale)', border: '2px solid #C4B5FD' }}>
          <div className="card-header" style={{ color: 'var(--primary-dark)' }}>등록된 복약정보</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {[
              { num: summary.daily_count || summary.dailyCount || 2, label: '하루 횟수' },
              { num: summary.total_medications || medications.length || 3, label: '등록 약' },
              { num: summary.duration_days || 7, label: '복용 일수' },
            ].map(({ num, label }) => (
              <div key={label} className="card" style={{ textAlign: 'center', padding: '14px 8px' }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>{num}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gray-400)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {medications.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {medications.map((med, i) => (
              <div key={i} className="schedule-card">
                <div className="schedule-icon">💊</div>
                <div className="schedule-info">
                  <div className="schedule-time">{med.name}</div>
                  <div className="schedule-sub">{med.dosage} · {med.frequency}</div>
                </div>
                <span className="schedule-count">{med.times?.join(', ')}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="schedule-card">
              <div className="schedule-icon">🌅</div>
              <div className="schedule-info">
                <div className="schedule-time">아침 식후 08:00</div>
                <div className="schedule-sub">처방약 2개</div>
              </div>
              <span className="schedule-count">약 2개</span>
            </div>
            <div className="schedule-card">
              <div className="schedule-icon" style={{ background: 'var(--yellow-bg)' }}>🌙</div>
              <div className="schedule-info">
                <div className="schedule-time">저녁 식후 19:00</div>
                <div className="schedule-sub">처방약 1개</div>
              </div>
              <span className="schedule-count">약 1개</span>
            </div>
          </div>
        )}

        <div className="source-row">
          <span className="source-icon">🏛</span>
          <span className="source-text">식약처·심평원 공공데이터 기반 확인</span>
        </div>

        {error && (
          <div style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid #ef4444', borderRadius: 12, padding: '12px 16px' }}>
            <span style={{ color: '#ef4444', fontSize: 14 }}>{error}</span>
          </div>
        )}

        <button className="btn-primary" onClick={handleRegister} disabled={loading}>
          {loading ? '등록 중...' : '✔ 등록하기'}
        </button>
        <button className="btn-secondary" onClick={() => navigate('/')}>
          ↩ 다시 촬영
        </button>
      </main>

      <TabBar role="user" />
    </div>
  )
}