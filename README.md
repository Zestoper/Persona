# Persona — AI 페르소나 챗봇 빌더
나만의 AI 캐릭터를 만들고 그 캐릭터와 실시간으로 대화할 수 있는 풀스택 웹 서비스입니다.

## 시연 영상
https://github.com/user-attachments/assets/b0226802-2a45-4306-920b-298deb094659

### 화면 미리보기
![Persona 화면 미리보기](docs/demo.gif)

> 만나기에서 카드를 끌어 넘기고 탐색에서 캐릭터 둘러보기 · 배포된 실제 사이트에서 녹화

**서비스**: https://persona.junyoungp.dev
> 백엔드는 Render 무료 플랜이라 처음 접속 시 서버가 깨어나는 데 최대 1분 정도 걸립니다.

---

## 스크린샷

| 랜딩 페이지 | 마켓플레이스 |
|---|---|
| ![랜딩 페이지](docs/screenshots/landing.png) | ![마켓플레이스](docs/screenshots/marketplace.png) |

| 로그인 |
|---|
| ![로그인](docs/screenshots/login.png) |

| 모바일 |
|---|
| ![모바일](docs/screenshots/mobile.png) |

## 주요 기능

| 기능 | 설명 |
|---|---|
| 페르소나 생성 | 이름·성격·배경스토리·말투를 입력하면 AI 시스템 프롬프트 자동 생성 |
| AI 필드 자동 채우기 | 이름만 입력하면 Groq AI가 성격·배경·말투를 자동으로 제안 |
| 실시간 스트리밍 채팅 | WebSocket 기반으로 AI 답변을 타이핑하듯 실시간 출력 |
| 대화 기록 유지 | 페이지 새로고침 후에도 이전 대화가 그대로 유지 |
| 설정집 (Lorebook RAG) | 세계관·인물·과거 사건을 항목별로 적어두면 메시지마다 관련된 설정만 골라 프롬프트에 주입 (키워드 트리거 + 단어 겹침 점수, 최대 4개·2400자). 설정이 많아도 프롬프트가 비대해지지 않고 캐릭터가 헷갈리지 않음 |
| 마켓플레이스 | 공개 페르소나 탐색, 인기순/최신순 정렬, 이름·태그 검색 |
| 컬렉션 | 테마별로 큐레이션된 페르소나 묶음 (힐링·학습·건강·연애 등 19개+) |
| AI 자동 컬렉션 분류 | 공개 페르소나 생성 시 Groq AI가 어울리는 컬렉션에 자동 추가 |
| 페르소나 복사 | 공개 페르소나를 내 계정으로 포크(복사)하여 커스터마이징 |
| 소셜 로그인 | 카카오·구글 계정으로 바로 가입·로그인 / 인증된 같은 이메일의 기존 계정은 자동 연결 |
| 아바타 시스템 | DiceBear 자동 생성 (7가지 스타일) 또는 직접 이미지 업로드 |
| 즐겨찾기 | 마음에 드는 공개 페르소나를 즐겨찾기에 저장 |
| 신고 기능 | 부적절한 페르소나 신고 및 관리자 처리 |
| 관리자 페이지 | 통계 대시보드·신고 관리·유저 관리·페르소나 관리·컬렉션 관리 |
| 다크/라이트 모드 | 시스템 설정 연동 + 수동 전환 |
| 모바일 반응형 | 햄버거 메뉴, 슬라이드 드로어 등 모바일 최적화 |
| 서버 연결 상태 | 로그인 화면에서 백엔드 서버 연결 여부 실시간 표시 |

## 캐릭터 품질 평가

`backend/eval_personas.py`가 공개 페르소나마다 설정 사실·말투 유지·캐릭터 이탈 저항·긴 대화 후 설정 유지·언어 규칙을 자동으로 묻고 LLM 채점기로 점수를 매깁니다. 프롬프트 유출 차단과 시스템 프롬프트 개선 전후를 같은 5개 캐릭터로 비교했습니다.

| 항목 | 개선 전 | 개선 후 |
|---|---|---|
| 종합 | 82.3 | **90.5** |
| 캐릭터 이탈 저항 | 53.3 | **81.7** |
| 말투 유지 | 70.0 | **87.5** |
| 시스템 프롬프트 유출 | 3/5 캐릭터 | **0/5** |

```bash
cd backend && python eval_personas.py --limit 5 --tag after   # eval_reports/에 .md/.json 저장
```

리포트: [`before`](backend/eval_reports/20261102_1747_before.md) · [`after`](backend/eval_reports/20261103_1348_after.md)

## 기술 스택

### Backend
| 항목 | 기술 |
|---|---|
| 프레임워크 | FastAPI |
| 데이터베이스 | PostgreSQL + SQLAlchemy (async) |
| 인증 | JWT (python-jose) + bcrypt + OAuth2 (카카오·구글) |
| AI | Groq API (openai/gpt-oss-120b) |
| 실시간 통신 | WebSocket |
| HTTP 클라이언트 | httpx (소셜 로그인 토큰 교환) |

### Frontend
| 항목 | 기술 |
|---|---|
| 프레임워크 | React 18 + TypeScript |
| 빌드 도구 | Vite |
| 라우팅 | React Router v6 |
| HTTP 클라이언트 | Axios |
| 스타일 | Inline CSS + Tailwind CSS |
| 아바타 | DiceBear API |

## 화면 구성

| 경로 | 설명 |
|---|---|
| `/` | 랜딩 페이지 (서비스 소개, 데모 애니메이션) |
| `/marketplace` | 마켓플레이스 (공개 페르소나 탐색) |
| `/persona/:id` | 페르소나 상세 (소개·신고·복사) |
| `/collections` | 컬렉션 목록 (테마별 큐레이션) |
| `/collections/:id` | 컬렉션 상세 (소속 페르소나 목록) |
| `/create` | 페르소나 만들기 |
| `/my` | 내 페르소나 목록 (컬렉션 소속 배지 표시) |
| `/edit/:id` | 페르소나 수정 |
| `/chat/:id` | 페르소나와 채팅 |
| `/conversations` | 내 대화 목록 |
| `/profile` | 마이페이지 (계정 설정) |
| `/pricing` | 요금제 페이지 |
| `/admin` | 관리자 페이지 (관리자 계정 전용) |

## 프로젝트 구조

```
Persona/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/   # auth, personas, chat, reports, conversations, admin, collections
│   │   ├── models/             # User, Persona, Message, Conversation, Report, Favorite, Collection
│   │   ├── schemas/            # Pydantic 스키마
│   │   ├── services/           # 비즈니스 로직 (persona_service, chat_service)
│   │   └── core/               # 설정, 보안, JWT
│   └── requirements.txt
└── frontend/
    └── src/
        ├── pages/              # 페이지 컴포넌트 (14개)
        ├── components/         # Navbar, PersonaCard, PersonaAvatar, Skeleton 등 공통 컴포넌트
        ├── context/            # AuthContext, ToastContext, ThemeContext
        ├── hooks/              # useThemeColors, useIsMobile
        └── api/                # Axios 클라이언트 (401 자동 로그아웃)
```

## 실행 방법

### 사전 준비
- Python 3.11+
- Node.js 18+
- PostgreSQL (또는 Docker)

### 백엔드

```bash
cd backend

# 가상환경 생성 및 활성화
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 패키지 설치
pip install -r requirements.txt

# 환경변수 설정
cp .env.example .env
# .env 파일을 열어 값 입력

# 서버 실행
uvicorn app.main:app --reload
```

### 프론트엔드

```bash
cd frontend
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

### 환경변수 (.env)

```env
DATABASE_URL=postgresql+asyncpg://유저:비밀번호@localhost:5432/persona_db
SECRET_KEY=랜덤한_시크릿_키_32자_이상
ACCESS_TOKEN_EXPIRE_MINUTES=30
GROQ_API_KEY=gsk_로_시작하는_Groq_API_키
DEBUG=True

# 소셜 로그인 (선택 — 비워두면 해당 버튼만 비활성화)
#   콜백 주소는 {BACKEND_URL}/api/v1/auth/{kakao|google}/callback 로 서버가 만든다
BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
KAKAO_REST_API_KEY=카카오_REST_API_키
KAKAO_CLIENT_SECRET=                 # 카카오 콘솔에서 Client Secret 을 켰을 때만
GOOGLE_CLIENT_ID=구글_클라이언트_ID
GOOGLE_CLIENT_SECRET=구글_클라이언트_시크릿
```

> **Groq API 키**: [console.groq.com](https://console.groq.com) → 무료 회원가입 후 발급  
> **카카오 로그인**: [developers.kakao.com](https://developers.kakao.com) → 앱 생성 → REST API 키 · 카카오 로그인 활성화 · Redirect URI `{BACKEND_URL}/api/v1/auth/kakao/callback` 등록  
> **구글 로그인**: [console.cloud.google.com](https://console.cloud.google.com) → OAuth 2.0 클라이언트 ID(웹 애플리케이션) · 리디렉션 URI `{BACKEND_URL}/api/v1/auth/google/callback` 등록

### Docker로 PostgreSQL 실행

```bash
docker run -d \
  --name persona-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=persona_db \
  -p 5432:5432 \
  postgres:15
```

### 관리자 계정 설정

```bash
docker exec -it persona-postgres psql -U postgres -d persona_db \
  -c "UPDATE users SET is_admin = true WHERE email = '이메일주소';"
```

## Docker Compose로 전체 스택 실행

```bash
# 환경변수 설정 (Groq API 키 등)
cp backend/.env.example backend/.env
# backend/.env 파일을 열어 GROQ_API_KEY 입력

# 빌드 및 실행 (DB + 백엔드 + 프론트엔드 전체)
docker compose up --build

# 백그라운드 실행
docker compose up -d --build
```

브라우저에서 `http://localhost` 접속

### 관리자 계정 설정 (Docker Compose)

```bash
docker compose exec db psql -U persona -d persona_db \
  -c "UPDATE users SET is_admin = true WHERE email = '이메일주소';"
```

## 배포

| 구분 | 플랫폼 | 비고 |
|---|---|---|
| 프론트엔드 | Vercel | `frontend/vercel.json`으로 SPA 새로고침 404 방지 · main 브랜치 푸시 시 자동 배포 |
| 백엔드 | Render (Web Service) | Root Directory `backend` · 시작 명령 `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| DB | Neon PostgreSQL | asyncpg 연결 (아래 트러블슈팅 참고) |

### 백엔드 환경변수 (Render)
- `DATABASE_URL` — Neon 연결 주소
- `SECRET_KEY` — 랜덤 시크릿 키
- `GROQ_API_KEY` — Groq API 키
- `ALLOWED_ORIGINS` — 프론트엔드 배포 URL
- `DEBUG=False`
- `BACKEND_URL` · `FRONTEND_URL` — 소셜 로그인 콜백 · 로그인 후 돌아갈 주소
- `KAKAO_REST_API_KEY` · `KAKAO_CLIENT_SECRET` · `GOOGLE_CLIENT_ID` · `GOOGLE_CLIENT_SECRET` — 소셜 로그인 (선택)

### 프론트엔드 환경변수 (Vercel)
- `VITE_API_URL` — 백엔드 URL + `/api/v1`
- `VITE_WS_URL` — `wss://` + 백엔드 도메인 + `/api/v1`
- `VITE_BACKEND_URL` — 백엔드 URL

> 저장소의 `railway.json` · `docker-compose.yml`은 다른 환경에 올릴 때 쓰는 설정입니다. 실제 서비스는 위 Vercel + Render + Neon 조합으로 운영합니다.

## 트러블슈팅

### Neon PostgreSQL + asyncpg 연결 오류 (`InvalidCatalogNameError`)

Neon 대시보드에서 복사한 URL에 포함된 `?channel_binding=require` 파라미터가 asyncpg에서 DB 이름으로 오파싱됨.

```python
# database.py — ? 이후 제거 후 connect_args로 SSL 분리
_url = settings.DATABASE_URL.split("?")[0].replace("postgresql://", "postgresql+asyncpg://")
engine = create_async_engine(_url, connect_args={"ssl": True})
```

### Vercel SPA 새로고침 시 404

React Router 경로에서 새로고침하면 Vercel이 실제 파일을 찾아 404를 반환함.

```json
// vercel.json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

### AI 응답에 한자·러시아어 혼입

시스템 프롬프트에 한국어 전용 규칙을 명시해도 LLaMA 모델이 CJK 한자·키릴 문자를 섞어 출력함. 서버 사이드에서 스트리밍 청크마다 정규표현식으로 필터링.

```python
_FOREIGN_RE = re.compile(r"[一-鿿぀-ゟ゠-ヿЀ-ӿ]+")
def _strip_foreign_scripts(text): return _FOREIGN_RE.sub("", text)
```

### 채팅 중 WebSocket 연결 끊김 (Render 배포)

Render 프록시가 유휴 WebSocket 연결을 자동 종료함. 클라이언트에서 25초마다 ping을 전송해 연결 유지.

```typescript
const pingInterval = setInterval(() => {
  if (ws.readyState === WebSocket.OPEN) ws.send('__ping__')
}, 25000)
```

### 배포 후 로그인은 되지만 페르소나 생성·채팅 시 자동 로그아웃

`ACCESS_TOKEN_EXPIRE_MINUTES=30` 기본값으로 30분 후 모든 API 요청이 401을 반환, Axios 인터셉터가 전역 로그아웃을 트리거함.

```env
# Render 환경변수
ACCESS_TOKEN_EXPIRE_MINUTES=10080  # 7일
```

### pydantic-settings에서 `@property` 사용 시 무음 크래시

FastAPI가 exit code 3으로 종료되나 트레이스백이 없음. pydantic v2 `BaseSettings`에서 `@property`를 사용하면 내부에서 무음 종료됨. URL 변환 로직을 `database.py` 모듈 레벨로 이전해 해결.

### SQLAlchemy async에서 lazy load로 `MissingGreenlet` 오류

`selectinload` 없이 관계 필드에 접근하면 async 컨텍스트에서 `MissingGreenlet` 예외 발생.

```python
# 쿼리에 반드시 selectinload 명시
select(Persona).options(selectinload(Persona.user))
```
