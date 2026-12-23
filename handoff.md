# Handoff — 소리 작업 (#126 · #39 · #160)

2026-12-21, Mac 에서 하던 것을 Windows 에서 이어서 하기 위한 메모.
**main 에 합치기 전에 이 파일은 지운다** (저장소 공개 · 작업 메모일 뿐).

## 지금 상태

브랜치 두 개, 둘 다 GitHub 에 올라가 있고 **main 에는 아직 안 합침**.

```
main
 └─ feat/126-audible-sound     #126 소리가 들리게 + #39 블록 낱말 AI 음성
     └─ feat/160-notes-audio   #160 블로그 예문 AI 음성 (위 브랜치 위에 쌓음) + 이 파일
```

| 커밋 | 내용 |
| --- | --- |
| #126 | 자음만 누르면 「기역」 대신 「그」 · 말하는 중 표시(블록이 커지고 버튼 「Playing」) · 2초 안에 소리 안 나면 「No sound?」 안내 · 🐢 Slow |
| #126 | `speak()` 가 소리 파일(mp3) 먼저, 없거나 실패하면 브라우저 TTS. 앱은 `setAudioSource()` 로 목록을 건다 |
| #39 | 블록 앱 **진짜 낱말 156개만** AI 음성 (자음 이름 19 · 받침 단어 133 · 비/피 · 자다/차다) |
| #160 | 블로그 글의 🔊 문장 158개 AI 음성 |

테스트 610개 · typecheck · check:classes · build 통과 (Mac 기준).

2026-12-23 Windows: 준비 끝 (ffmpeg 9.1 · `.env.local` · `audio:notes` 158/158 · `audio:hangul` 156/156 · `audio:review` 됨).
블로그 🔊 에도 말하는 중 표시를 붙였다 (눌린 채 + 굵은 테, 화면 읽기엔 「Playing」). 테스트 611개.

## 정해진 것 (다시 묻지 않기)

- 목소리 **`ko-KR-Chirp3-HD-Kore`** (Google Cloud TTS). 유진이 8개 비교 후 고름.
- **가나다표(뜻 없는 한 글자 399개)는 AI 음성 안 씀.** 깨 → [꺠], 꺠 → [껴] 처럼 다른 글자로 읽는다. 소리 길이 검사로는 못 잡음. → 유진 녹음 전까지 브라우저 TTS.
- AI 음성은 **진짜 낱말 · 문장만**.
- 자음만 눌렀을 때 소리는 「그」(ㅡ 를 붙인 소리).
- 자음 + ㅢ 는 표준 발음 [ㅣ] (희 → [히]). 「의」만 [의].
- 🔊 반복(×3) 큐는 안 만든다 — 다시 누르면 처음부터.
- 블로그 위젯(띠 찾기 · 오늘 날짜)은 그때그때 바뀌어 브라우저 TTS 그대로.

## 남은 일 (순서대로)

1. **AI 음성 듣기** — `npm run audio:review` → `tools/audio/.review/` 의 mp3 를 듣는다. `순서.txt` 에 번호.
   이상한 건 다시 만들기: `npm run audio:notes -- --only "세 시예요."` (블록 낱말은 `audio:hangul -- --only 닭`).
   다시 해도 이상하면 그 글을 목록에서 빼고 브라우저 TTS 로 둔다.
2. **실제 iPhone 확인** (#126 완료 기준) — 첫 🔊 가 들리는지, 무음 스위치를 켜도 mp3 는 들리는지.
3. **합치기** — `feat/126-audible-sound` 먼저 main 에 (커밋에 `Closes #126`), 그다음 `feat/160-notes-audio` (이 파일 지우고).
   main 에 올라가면 CI 가 검사 → 배포.
4. 나중 (이슈에 적혀 있음):
   - #39 한글 녹음 553개 — 녹음 대본 스크립트(`audio:hangul:script`)는 아직 없다. 녹음 파일이 생기면 state 의 `src: "rec"` 가 AI 를 이긴다 (덮어쓰지 않음).
   - #39 카드 단어 · 예문 AI 음성 — 같은 스크립트에 `SETS` 하나 더하면 된다.

## 주의

- **새 블로그 글을 쓰면 `npm run audio:notes` 를 꼭 돌린다.** 안 돌리면 `shared/notes/audio.test.ts` 가 「소리 없는 문장」으로 실패해서 배포가 막힌다 (의도한 것). 키가 있는 컴퓨터에서만 돌릴 수 있다.
- API 키는 **`.env.local` 에만**. 채팅 · 이슈 · 커밋에 붙이지 않는다. 새면 Google Cloud 콘솔 → Credentials 에서 지우고 새로 만든다.
- 줄끝 LF (`.gitattributes`). mp3 는 binary.

## Windows 준비

```powershell
git fetch
git switch feat/160-notes-audio     # 이어서 할 브랜치. #126 만 볼 땐 feat/126-audible-sound
npm install
winget install Gyan.FFmpeg          # 소리 만들기 · 들어 보기 묶음에 필요. 설치 뒤 터미널 새로 열기
ffmpeg -version                     # 확인
```

저장소 맨 위에 `.env.local` 을 만들고 한 줄 (키는 Mac 의 같은 파일에서 직접 옮기거나, 콘솔에서 새로 만든다):

```
GOOGLE_TTS_API_KEY=AIza...
```

확인: `npm run audio:notes` → 「바뀐 것 없음 · manifest 158 / 158」 이면 준비 끝.

## 파일 지도

| 파일 | 하는 일 |
| --- | --- |
| `shared/ui/speech.ts` | `speak(text, { slow })` · `setAudioSource` · `onSpeech` · `nowSpeaking` · `canSay` |
| `shared/ui/parts.tsx` | `ListenBtn`(🔊/🐢, 말하는 중 「Playing」) · `useSpeaking()` |
| `shared/ui/SoundHint.tsx` | 「No sound?」 안내 (2초) · iOS 무음 안내 (TTS 일 때만, `yj:soundhint`) |
| `apps/hangul-blocks/audio-list.ts` | 녹음 대본 553개(`hangulAudioList`) · AI 음성 156개(`hangulAiList`) · `sayOf`(ㅢ) |
| `apps/hangul-blocks/audio.ts` · `audio-manifest.json` | 블록 앱 소리 목록 연결 (manifest 는 생성물) |
| `shared/notes/audio-list.ts` | 블로그 🔊 문장 뽑기 (`listenTexts`) |
| `apps/notes/audio.ts` · `audio-manifest.json` | 블로그 소리 목록 연결 (생성물) |
| `tools/audio/build_audio.ts` | `npm run audio:hangul` · `audio:notes` — 만들기 |
| `tools/audio/review.ts` | `npm run audio:review` — 들어 보기 묶음 |
| `tools/*/audio-state.json` | 무엇을 어떤 목소리로 읽었는지 (바뀐 것만 다시 만들려고) |
| `public/hangul-blocks/audio/` · `public/notes/audio/` | mp3 (커밋됨) |

## 알게 된 것 (Chirp 3 HD)

- 한 글자만 주면 **가끔 빈 소리**를 준다 — 같은 글자도 부를 때마다 다름. 스크립트가 소리 길이를 재서 다시 부르고(6번), 그래도 안 되면 「X, X」로 두 번 읽혀 뒤의 것만 쓴다.
- 문장은 158개 모두 한 번에 됐다.
- 분당 요청 한도(429)가 있어 스크립트가 20초 쉬고 다시 부른다 (동시 4개).
