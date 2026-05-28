/**
 * pages/Schedule.jsx — 화면 3 복약 일정 등록 완료 + 화면 4 복약 알람
 */
import { useNavigate } from 'react-router-dom'
import { useState, useCallback, useRef, useEffect } from 'react'
import { AppHeader, TabBar, StatusBadge } from '../components'
import { useApp } from '../context/AppContext'
import { createRecord, analyzePhoto } from '../api'

// ─────────────────────────────────────────────
// 화면 3 — 복약 일정 등록 완료
// ─────────────────────────────────────────────
export function Registered() {
  const navigate = useNavigate()
  const [schedule, setSchedule] = useState(null)

  useEffect(() => {
    // OCR 결과에서 일정 데이터 불러오기
    const raw = sessionStorage.getItem('ocrResult')
    if (raw) {
      try { setSchedule(JSON.parse(raw)) } catch {}
    }
  }, [])

  const medications = schedule?.medications || []
  const summary = schedule?.summary || { daily_count: 2, total_medications: 3, duration_days: 7 }

  // 시간대별 그룹핑
  const morningMeds = medications.filter(m => m.times?.includes('08:00'))
  const eveningMeds = medications.filter(m => m.times?.includes('19:00') && !m.times?.includes('08:00'))
  const allEvening = medications.filter(m => m.times?.includes('19:00'))

  return (
    <div className="app-shell page-enter">
      <AppHeader title="💊 약쏙" sub="등록 완료" />

      <main className="screen-body">
        <div><StatusBadge type="done" /></div>

        <h1 className="screen-title">
          복약 일정이 등록됐습니다
          <span className="sub">복약 시간에 맞춰 알림을 드립니다</span>
        </h1>

        {/* 요약 카드 */}
        <div className="card" style={{ background: 'var(--primary-pale)', border: '2px solid #C4B5FD' }}>
          <div className="card-header" style={{ color: 'var(--primary-dark)' }}>등록된 복약 정보</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {[
              { num: summary.daily_count || 2, label: '하루 횟수' },
              { num: summary.total_medications || 3, label: '등록 약' },
              { num: summary.duration_days || 7, label: '복용 일수' },
            ].map(({ num, label }) => (
              <div key={label} className="card" style={{ textAlign: 'center', padding: '14px 8px' }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>{num}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gray-400)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 일정 목록 */}
        {medications.length > 0 ? (
          <>
            {morningMeds.length > 0 && (
              <div className="schedule-card">
                <div className="schedule-icon">🌅</div>
                <div className="schedule-info">
                  <div className="schedule-time">아침 식후 08:00</div>
                  <div className="schedule-sub">{morningMeds.map(m => m.name).join(' · ')}</div>
                </div>
                <span className="schedule-count">{morningMeds.length}개</span>
              </div>
            )}
            {allEvening.length > 0 && (
              <div className="schedule-card">
                <div className="schedule-icon" style={{ background: 'var(--yellow-bg)' }}>🌙</div>
                <div className="schedule-info">
                  <div className="schedule-time">저녁 식후 19:00</div>
                  <div className="schedule-sub">{allEvening.map(m => m.name).join(' · ')}</div>
                </div>
                <span className="schedule-count">{allEvening.length}개</span>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="schedule-card">
              <div className="schedule-icon">🌅</div>
              <div className="schedule-info">
                <div className="schedule-time">아침 식후 08:00</div>
                <div className="schedule-sub">처방약 A · 처방약 B</div>
              </div>
              <span className="schedule-count">2개</span>
            </div>
            <div className="schedule-card">
              <div className="schedule-icon" style={{ background: 'var(--yellow-bg)' }}>🌙</div>
              <div className="schedule-info">
                <div className="schedule-time">저녁 식후 19:00</div>
                <div className="schedule-sub">처방약 C</div>
              </div>
              <span className="schedule-count">1개</span>
            </div>
          </>
        )}

        <div className="status-bar-strip green">
          <span className="strip-icon">📨</span>
          <span className="strip-text">보호자 알림 전송이 완료됐습니다</span>
        </div>

        <button className="btn-primary green" onClick={() => navigate('/')}>
          ✅ 확인
        </button>
        <button className="btn-secondary" onClick={() => navigate(-1)}>
          ↩ 다시 설정
        </button>
      </main>

      <TabBar role="user" />
    </div>
  )
}

// ─────────────────────────────────────────────
// 화면 4 — 복약 알람 + 약 촬영
// ─────────────────────────────────────────────
export function Alarm() {
  const navigate = useNavigate()
  const { updateMedicationRecord } = useApp()
  const inputRef = useRef(null)
  const [flashing, setFlashing] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState(null)

  const handleTap = useCallback(() => {
    if (scanning) return
    inputRef.current?.click()
  }, [scanning])

  const handleCapture = useCallback(async (e) => {
    if (!e.target.files?.length) return
    const file = e.target.files[0]
    setFlashing(true)
    setScanning(true)
    setError(null)
    setTimeout(() => setFlashing(false), 120)

    const imageUri = URL.createObjectURL(file)
    const now = new Date()
    const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })

    try {
      const res = await analyzePhoto(file)
      let finalStatus = 'fail'
      if (res.match_status === 'high') finalStatus = 'match'
      else if (res.match_status === 'low') finalStatus = 'check'
      
      updateMedicationRecord({
        status: finalStatus,
        imageUri,
        time: timeStr,
        aiAnswer: res.message || null,
        ocrText: null,
      })
      navigate('/result')
    } catch (err) {
      console.error(err)
      setError('서버 연결에 실패했습니다. 다시 시도해주세요.')
      setScanning(false)
    }
  }, [scanning, navigate, updateMedicationRecord])

  return (
    <div className="app-shell page-enter">
      <AppHeader title="⏰ 아침 약 복용 시간" sub="08:00 · 식후 복용" variant="yellow" />

      <div style={{
        background: '#FFF8E1', padding: '13px 20px',
        display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '2px solid #F59E0B', flexShrink: 0,
      }}>
        <span style={{ fontSize: 18 }}>💊</span>
        <span style={{ fontSize: 16, fontWeight: 800, color: '#78350F' }}>오늘 아침</span>
        <span style={{ fontSize: 15, color: '#92400E', fontWeight: 600 }}>처방약 A · 처방약 B</span>
        <span style={{
          marginLeft: 'auto', background: '#D97706', color: 'white',
          fontSize: 13, fontWeight: 800, padding: '4px 12px', borderRadius: 20,
        }}>2개</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleCapture}
      />

      <div
        onClick={handleTap}
        role="button"
        aria-label="약 사진을 찍으면 바로 확인됩니다"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && handleTap()}
        style={{
          flex: 1,
          position: 'relative',
          background: 'linear-gradient(160deg, #0D0B18 0%, #1C1020 50%, #0A150A 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', overflow: 'hidden',
        }}
      >
        {/* 스캔 프레임 */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-52%)', width: 290, height: 210 }}>
          {[
            { top:0,    left:0,   borderTop:'4px solid #F59E0B', borderLeft:'4px solid #F59E0B', borderRadius:'8px 0 0 0' },
            { top:0,    right:0,  borderTop:'4px solid #F59E0B', borderRight:'4px solid #F59E0B', borderRadius:'0 8px 0 0' },
            { bottom:0, left:0,   borderBottom:'4px solid #F59E0B', borderLeft:'4px solid #F59E0B', borderRadius:'0 0 0 8px' },
            { bottom:0, right:0,  borderBottom:'4px solid #F59E0B', borderRight:'4px solid #F59E0B', borderRadius:'0 0 8px 0' },
          ].map((s, i) => <div key={i} style={{ position:'absolute', width:46, height:46, ...s }} />)}

          {/* 스캔 라인 */}
          <div style={{
            position: 'absolute', left: 4, right: 4, height: 2,
            background: 'linear-gradient(to right, transparent, rgba(245,158,11,0.9), #FCD34D, rgba(245,158,11,0.9), transparent)',
            boxShadow: '0 0 12px 3px rgba(245,158,11,0.5)', borderRadius: 2,
            animation: 'scanMove 2.4s ease-in-out infinite',
          }} />
          <style>{`@keyframes scanMove { 0%{top:4px;opacity:0} 10%{opacity:1} 90%{opacity:1} 100%{top:calc(100% - 6px);opacity:0} }`}</style>
          <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontSize:60, opacity:0.15 }}>💊</div>
        </div>

        {/* 안내 텍스트 */}
        <div style={{ position:'absolute', top:20, left:0, right:0, textAlign:'center', zIndex:5 }}>
          <span style={{
            fontSize:15, fontWeight:700, color:'rgba(255,255,255,0.8)',
            background:'rgba(0,0,0,0.4)', padding:'8px 20px', borderRadius:100, backdropFilter:'blur(4px)'
          }}>
            이 화면을 탭하면 바로 촬영됩니다
          </span>
        </div>

        {/* 스캔 중 */}
        {scanning && !flashing && (
          <div style={{
            position:'absolute', inset:0, zIndex:20,
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
            background:'rgba(0,0,0,0.55)', backdropFilter:'blur(4px)'
          }}>
            <div style={{ fontSize:36, marginBottom:16, animation:'spin 1s linear infinite' }}>⚙️</div>
            <div style={{ fontSize:18, fontWeight:800, color:'white' }}>약 확인 중...</div>
            <div style={{ fontSize:13, color:'rgba(255,255,255,0.6)', marginTop:6 }}>처방약과 비교하고 있습니다</div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {error && !scanning && (
          <div style={{
            position: 'absolute', bottom: 100, left: 24, right: 24, zIndex: 20,
            background: 'rgba(220,38,38,0.9)', borderRadius: 12, padding: '12px 16px',
            color: 'white', fontSize: 14, fontWeight: 700, textAlign: 'center',
          }}>
            {error}
          </div>
        )}

        {/* 탭 유도 버튼 */}
        {!scanning && !error && (
          <div style={{ position:'absolute', bottom:22, left:0, right:0, display:'flex', justifyContent:'center', zIndex:10 }}>
            <div style={{
              display:'flex', alignItems:'center', gap:10,
              background:'rgba(0,0,0,0.45)', border:'1.5px solid rgba(245,158,11,0.55)',
              borderRadius:100, padding:'10px 22px', backdropFilter:'blur(6px)'
            }}>
              <div style={{
                width:24, height:24, borderRadius:'50%',
                border:'3px solid rgba(245,158,11,0.95)',
                animation:'tapPulse 2s ease-in-out infinite'
              }} />
              <span style={{ fontSize:15, fontWeight:700, color:'rgba(255,255,255,0.95)' }}>
                화면 터치하면 촬영됩니다
              </span>
              <style>{`@keyframes tapPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.45;transform:scale(1.18)} }`}</style>
            </div>
          </div>
        )}

        {flashing && <div style={{ position:'absolute', inset:0, background:'white', zIndex:50 }} />}
      </div>

      <div style={{ padding: '14px 20px 80px', background: 'white', flexShrink: 0 }}>
        <button className="btn-secondary" onClick={() => navigate('/')}>
          ⏭ 15분 후 알림
        </button>
      </div>
    </div>
  )
}