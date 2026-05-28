/**
 * pages/Scan.jsx
 */
import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { TabBar } from '../components'
import { scanPrescription } from '../api'

export default function Scan() {
  const navigate = useNavigate()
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
    try {
      const result = await scanPrescription(file)
      if (result.ocr_status === 'success') {
        sessionStorage.setItem('ocrResult', JSON.stringify(result))
        navigate('/ocr')
      } else if (result.ocr_status === 'no_prescription_found') {
        setError('처방전을 인식할 수 없습니다. 다시 촬영해주세요.')
        setScanning(false)
      } else {
        setError('OCR 처리에 실패했습니다. 다시 시도해주세요.')
        setScanning(false)
      }
    } catch (err) {
      setError('서버 연결에 실패했습니다. 다시 시도해주세요.')
      setScanning(false)
    }
  }, [navigate])

  return (
    <div className="app-shell page-enter">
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
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && handleTap()}
        style={{
          flex: 1, position: 'relative',
          background: 'linear-gradient(160deg, #0D0B18 0%, #1A1430 40%, #0F1A2E 100%)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', userSelect: 'none', overflow: 'hidden',
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 900, color: 'white', marginBottom: 16 }}>
          💊 약쏙
        </div>
        <div style={{
          fontSize: 18, fontWeight: 700, color: 'white', textAlign: 'center',
          background: 'rgba(0,0,0,0.38)', padding: '10px 18px', borderRadius: 14,
        }}>
          처방전이나 약을 카메라에 비춰 주세요
          <div style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>탭하면 카메라가 열립니다</div>
        </div>

        {scanning && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 20,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.55)',
          }}>
            <div style={{ fontSize: 36, marginBottom: 16 }}>⚙️</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'white' }}>OCR 분석 중...</div>
          </div>
        )}

        {error && !scanning && (
          <div style={{
            position: 'absolute', bottom: 160, left: 24, right: 24, zIndex: 20,
            background: 'rgba(220,38,38,0.9)', borderRadius: 12, padding: '12px 16px',
            color: 'white', fontSize: 14, fontWeight: 700, textAlign: 'center',
          }}>
            {error}
          </div>
        )}

        {flashing && <div style={{ position:'absolute', inset:0, background:'white', zIndex:50 }} />}
      </div>
      <TabBar role="user" />
    </div>
  )
}
