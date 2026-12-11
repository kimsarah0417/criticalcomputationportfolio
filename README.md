# Sarah Kim — p5.js Portfolio

HTML / CSS / JavaScript, GitHub Pages용. VOI$E, DecideForU, Knoway 및 정확한 원본으로 확인되지 않은 관련 스터디는 제외했습니다.

## 배포
1. ZIP을 풀고 모든 파일과 `projects` 폴더를 GitHub 저장소 루트에 올립니다 (ZIP 자체가 아님).
2. Settings → Pages → Deploy from a branch → main → /(root) → Save.
3. Pages 주소에서 테스트합니다. 별도 npm 설치 없음.

## 조작
- 데스크톱: 빈 홈 영역을 드래그하여 랜덤 작품의 위치와 크기 지정.
- 모바일: 빈 홈 영역을 한 번 터치하면 사각형 생성. 이름을 터치하면 튀어 오름.
- 작품 최대 3개. 화면에 조작 안내, 추가/초기화 버튼은 없음. 각 작품의 ×는 닫기용.
- 작품 로딩 중에만 규칙적으로 반복된 볼드 물음표가 보임.
- Work에서 작품을 직접 열 수도 있음. Voice Portrait는 카메라 접근이 필요하므로 직접 활성화. Pixelated는 엔딩에서 사용자가 선택할 때만 카메라 요청.

## 포함된 원본 기반 p5.js 파일
- Face Generator: 이전 공유 NO FACE ATTACHED 텍스트 소스 (최종 Editor 수정본과 동일한지는 미확인).
- PIXELATED: 이전 공유 Vectory In Your Room 패키지 (카메라 기능은 지원 브라우저 필요).
- Voice Portrait: 이전 공유 Arduino click-only 패키지 (기존 Origin Projects와 일치하는지는 미확인).

정확한 원본을 확보하지 못한 기존 갤러리 항목: Locating Space, Experimental Clock, Exquisite Corpse, Optical Illusion, Data Portrait, Origin Projects. 해당 프로젝트 원본 ZIP을 확보하면 `projects/프로젝트명/`에 압축을 풀고 `projects.js`에 상대 경로를 추가합니다. 관련 실험 코드가 있어도 최종 작품 대신 사용하지 않았습니다.

## 구현 원리
- `index.html`: 기본 HTML 구조
- `style.css`: 디자인, 모바일 레이아웃, O 커서, 물음표
- `main.js`: 메뉴와 이름의 중력/반발
- `home.js`: pointerdown/move/up 좌표, Math.min/abs, 랜덤 배열. 모바일은 터치 위치에 정해진 크기의 사각형 생성.
- `projects.js`: 작품 이름, 상대 경로, 캔버스 크기
- `work.js`: 각 작품의 자체 HTML을 같은 저장소 내 iframe으로 실행. 외부 p5 Editor embed URL은 사용하지 않음. Face Generator와 Pixelated는 준비 완료 신호를 보내고, Voice Portrait는 문서 load 기준.

외부 CDN의 p5.js/ml5 라이브러리는 인터넷 연결이 필요합니다. 외부 라이브러리 사용은 Editor embed와 다릅니다. 전체 스케치의 실제 라이브 실행은 네트워크 제한으로 검증하지 못했습니다. 웹캠, 마이크, Arduino Web Serial은 브라우저 지원과 권한에 따라 달라집니다. GitHub에 올리기 전 About 연락처 및 작품 에셋의 공개 권한을 확인하세요.

로컬 테스트: VS Code Live Server 또는 `python3 -m http.server 8000` 후 `http://localhost:8000`. CSV와 이미지가 있는 스케치는 file:// 대신 HTTP로 실행하세요.
