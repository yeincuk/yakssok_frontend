# 약쏙 — React 프론트엔드

저시력자를 위한 복약 안전 서비스 UI 구현체입니다.

## 실행

```bash
cd yakssok
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

## 사용자↔보호자 Mock 연동 테스트

1. **탭 1** → `/` (사용자 화면): 처방전 촬영 → OCR → 등록
2. **탭 2** → `/alarm`: 약 촬영하면 랜덤으로 결과 결정 (70% 일치 / 20% 확인 필요 / 10% 인식 실패)
3. **탭 2** → `/guardian`: 보호자 화면에서 알림 확인 및 조치
4. localStorage에 상태 저장 → **두 탭을 나란히 열면** 사용자·보호자 동시 확인 가능

## 폴더 구조

```
src/
├── context/
│   └── AppContext.jsx       상태 관리 (Context + localStorage)
├── pages/
│   ├── Scan.jsx             화면 1: 처방전·약 통합 촬영
│   ├── OcrResult.jsx        화면 2: OCR 결과 요약
│   ├── Schedule.jsx         화면 3: 등록 완료 / 화면 4: 복약 알림·약 촬영
│   ├── Result.jsx           화면 5: 촬영 결과 (match / check / fail)
│   └── Guardian.jsx         화면 6: 보호자 홈 / 화면 7: 보호자 상세 확인
├── components/
│   └── index.jsx            AppHeader, TabBar, StatusBadge, MedRow 등 공용 컴포넌트
├── styles/
│   └── tokens.css           저시력자용 디자인 토큰 + 공용 CSS
├── App.jsx                  라우팅
└── main.jsx                 진입점
```

## 주요 상태 (AppContext)

| 상태 | 설명 |
|------|------|
| `user.isRegistered` | 처방전 등록 완료 여부 |
| `logs[]` | 오늘의 복약 로그 (status + guardianStatus) |
| `currentScan` | 현재 촬영 결과 (화면 5에서 표시) |

### log.status
- `match` — 일치 가능성 높음
- `check` — 확인 필요
- `fail`  — 인식 실패 (fallback)

### log.guardianStatus
- `pending`    — 보호자 확인 대기
- `approved`   — 확인 완료
- `rescan`     — 재촬영 요청
- `pharmacist` — 약사 확인 요청
- `called`     — 전화 연락
