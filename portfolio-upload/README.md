# Portfolio

**Minimal Space. Subtle Motion.**
원페이지 스크롤형 디자인 포트폴리오 웹사이트입니다. 빌드 과정 없이 HTML · CSS · JavaScript만으로 동작합니다.

## 폴더 구조

```
index.html          페이지 뼈대
css/style.css       디자인 (색상·폰트·여백·모션 시간은 맨 위 :root 변수)
js/content.js       ← 콘텐츠는 이 파일만 수정
js/main.js          인터랙션 (스크롤, 전환, 갤러리, 영상 플레이어)
assets/images/      이미지
assets/video/       MP4 영상
```

## GitHub Pages로 배포하기

1. GitHub에서 새 저장소를 만듭니다. (예: `portfolio`)
2. 이 폴더 안의 파일을 **전부** 저장소 최상단에 업로드합니다.
   (`index.html`이 저장소 첫 화면에 바로 보여야 합니다)
3. 저장소의 **Settings → Pages**에서
   Source: `Deploy from a branch` / Branch: `main`, 폴더: `/ (root)` 를 선택하고 Save.
4. 1~2분 뒤 `https://<아이디>.github.io/<저장소이름>/` 에서 사이트가 열립니다.

> 터미널을 쓰는 경우
> ```bash
> git init
> git add .
> git commit -m "Initial portfolio"
> git branch -M main
> git remote add origin https://github.com/<아이디>/<저장소이름>.git
> git push -u origin main
> ```

## 콘텐츠 교체하기

모든 텍스트·이미지·영상은 `js/content.js` 에서 관리합니다. 레이아웃과 인터랙션 코드는 수정할 필요가 없습니다.

- **메인 타이포그래피**: `site.nameLines` (두 줄)
- **메인 일러스트**: `site.heroImage`
- **작업물 추가/삭제**: 각 카테고리의 `works` 배열에 `{ ... }` 블록을 추가하거나 지우면
  그리드, 작업물 개수, 이전/다음 프로젝트가 자동으로 맞춰집니다.
- **상세 이미지**: `images` 배열. 첫 번째 이미지가 썸네일 겸 대표 이미지이며,
  개수에 따라 `01 / 04` 표시가 자동으로 바뀝니다. 썸네일을 따로 쓰려면 `thumb` 를 추가하세요.
- **영상**: `video` 에 MP4 경로, `poster` 에 대표 이미지 경로.
- **연락처**: `contact`

이미지는 `assets/images/`, 영상은 `assets/video/` 에 넣고 경로만 바꿔 주세요.
파일 이름은 영문·숫자·하이픈만 쓰는 것을 권장합니다 (GitHub Pages는 대소문자를 구분합니다).

## 참고

- 영상 파일은 GitHub 업로드 제한(파일당 100MB, 웹 업로드는 25MB)보다 작아야 합니다.
  큰 영상은 압축하거나 H.264 MP4로 내보내 주세요.
- 로컬에서 미리 보려면 폴더에서 `python3 -m http.server` 를 실행한 뒤 `http://localhost:8000` 을 여세요.
  (`index.html`을 더블클릭해 열어도 대부분 동작하지만, 영상 구간 이동은 서버 환경에서 확인하는 것이 정확합니다.)
