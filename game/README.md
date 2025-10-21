# Flappy Blocks (Korean)

간단한 브라우저 미니게임입니다. 스페이스/클릭/터치로 점프하여 파이프 사이를 통과하세요.

## 실행 방법

1. 로컬에서 간단히 실행하려면 파이썬 내장 서버 등을 사용하세요.
   
   ```bash
   # Python 3.x
   cd game
   python -m http.server 8080
   # 또는
   # npx serve
   ```
2. 브라우저에서 `http://localhost:8080` 접속 후 `game/index.html`을 엽니다.

## 조작
- 스페이스: 점프
- 마우스 클릭/터치: 점프
- R: 재시작

## 기록
- 브라우저 `localStorage`에 최고 점수를 저장합니다.
