/* =====================================================================
   CONTENT — 이 파일만 수정하면 사이트 내용이 바뀝니다.
   레이아웃·인터랙션 코드(main.js, style.css)는 건드릴 필요가 없습니다.

   · 이미지 교체:  assets/images 폴더에 파일을 넣고 경로만 바꿔 주세요.
   · 작업물 추가/삭제:  works 배열에 { ... } 블록을 추가하거나 지우면
     그리드, 개수 표시, 이전/다음 프로젝트가 자동으로 맞춰집니다.
   · 상세 이미지:  images 배열의 개수에 따라 "01 / 04" 표시가 자동 변경됩니다.
     첫 번째 이미지가 썸네일 겸 대표 이미지입니다. (thumb 를 따로 지정 가능)
   · 영상:  video 에 MP4 경로, poster 에 대표 이미지 경로를 넣어 주세요.
   ===================================================================== */

window.PORTFOLIO = {
  site: {
    logo: "JO SEONGHUI",
    kicker: "COMPREHENSIVE PORTFOLIO",
        nameLines: ["SEONGHUI", "JO"],   // 메인 대형 타이포그래피 두 줄 (영문 이름으로 교체 가능)
    discipline: "COMPREHENSIVE PORTFOLIO",
    year: "2026 ©",
    heroImage: "assets/images/hero.jpg",   // 오른쪽 대표 일러스트
    heroAlt: "대표 일러스트 (임시 이미지)",

    /* true  → 작업물 이미지를 검은 화면 + 흰 X 자리표시로 보여 줍니다. (메인 비주얼은 검은 이미지, 원본 파일은 그대로 남아 있음)
       false → 원래 이미지로 되돌립니다. */
    placeholder: true
  },

  /* ABOUT — 상단 메뉴 'ABOUT' 섹션.
     statement 는 임시 문구입니다. 실제 소개글로 교체해 주세요.
     disciplines / tools 를 비워 두면(null) 아래 작업물 데이터에서 자동으로 채워집니다.
     rows 에 [항목명, 내용] 을 추가하면 표에 줄이 늘어납니다. 예) ["BASED IN", "Seoul"] */
     about: {
    title: "ABOUT",
        statement: "2D전반 캐릭터, 일러스트, 영상 등을 작업하고 있습니다.\nWork on 2D overall projects, including characters, illustrations, and video.\n2Dキャラクター、イラスト、動画制作全般を承っております。\n2D全方位的角色、插画、视频等制作工作。",
    disciplines: null,
    tools: ["Clip Studio EX", "Photoshop", "Illustrator", "After Effects", "Premiere Pro"],
    rows: []
  },

  contact: {
    title: "CONTACT",
    intro: "새로운 프로젝트와 협업 제안을 기다립니다.\nFor commissions and collaborations, feel free to reach out.",
    links: [
      { label: "EMAIL", text: "coeiwox@gmail.com", href: "mailto:coeiwox@gmail.com" },
      { label: "INSTAGRAM", text: "@_xxeunq", href: "https://www.instagram.com/_xxeunq/" },
      { label: "X(Twitter)", text: "X.com", href: "https://www.X.com/" }
    ],
    footer: "© 2026 PORTFOLIO. ALL RIGHTS RESERVED."
  },

  /* 카테고리 필터 순서 = 이 배열 순서 (ALL 다음에 이어짐) */
  categories: [
    {
      id: "illustration",
      title: "ILLUSTRATION",
      works: [
        {
          title: "Summer Horizon", year: "2026",
          images: ["assets/images/illustration-01-01.jpg", "assets/images/illustration-01-02.jpg", "assets/images/illustration-01-03.jpg", "assets/images/illustration-01-04.jpg"],
          overview: "여름의 끝자락, 해가 지평선에 닿는 순간의 온도를 평면적인 색면과 단순한 도형으로 기록한 개인 연작입니다. 빛의 변화를 따라 같은 풍경을 네 가지 시간대로 나누어 그렸습니다.",
          details: [["Client", "Personal Work"], ["Role", "Illustration"], ["Tools", "Procreate, Photoshop"]]
        },
        {
          title: "Quiet Garden", year: "2026",
          images: ["assets/images/illustration-02-01.jpg", "assets/images/illustration-02-02.jpg", "assets/images/illustration-02-03.jpg", "assets/images/illustration-02-04.jpg", "assets/images/illustration-02-05.jpg"],
          overview: "도시 속 작은 정원에서 마주한 고요함을 주제로 한 일러스트 시리즈입니다. 제한된 팔레트 안에서 형태의 반복과 리듬을 탐구했습니다.",
          details: [["Client", "Garden Magazine"], ["Role", "Illustration"], ["Tools", "Illustrator"]]
        },
        {
          title: "Dusk Walk", year: "2025",
          images: ["assets/images/illustration-03-01.jpg", "assets/images/illustration-03-02.jpg", "assets/images/illustration-03-03.jpg"],
          overview: "해 질 녘 산책길의 색 변화를 그러데이션과 실루엣으로 표현했습니다.",
          details: [["Client", "Personal Work"], ["Role", "Illustration"], ["Tools", "Procreate"]]
        },
        {
          title: "Coastline", year: "2025",
          images: ["assets/images/illustration-04-01.jpg", "assets/images/illustration-04-02.jpg", "assets/images/illustration-04-03.jpg", "assets/images/illustration-04-04.jpg"],
          overview: "해안선을 따라 이어지는 지형을 겹겹의 색층으로 단순화한 포스터 연작입니다.",
          details: [["Client", "Coastal Festival"], ["Role", "Illustration, Poster"], ["Tools", "Photoshop"]]
        },
        {
          title: "Morning Field", year: "2025",
          images: ["assets/images/illustration-05-01.jpg", "assets/images/illustration-05-02.jpg", "assets/images/illustration-05-03.jpg", "assets/images/illustration-05-04.jpg", "assets/images/illustration-05-05.jpg"],
          overview: "이른 아침 들판의 공기를 부드러운 파스텔 톤으로 담았습니다.",
          details: [["Client", "Book Cover"], ["Role", "Illustration"], ["Tools", "Procreate"]]
        },
        {
          title: "Night Signal", year: "2024",
          images: ["assets/images/illustration-06-01.jpg", "assets/images/illustration-06-02.jpg", "assets/images/illustration-06-03.jpg"],
          overview: "밤의 도시에서 보이는 신호와 불빛을 기하학적 형태로 재구성했습니다.",
          details: [["Client", "Personal Work"], ["Role", "Illustration"], ["Tools", "Illustrator"]]
        }
      ]
    },
    {
      id: "video",
      title: "VIDEO",
      works: [
        {
          title: "Color Study No.1", year: "2026",
          poster: "assets/images/video-01-poster.jpg",
          video: "assets/video/video-01.mp4",
          overview: "색의 흐름만으로 감정의 변화를 전달하는 짧은 모션 그래픽 실험입니다. 실제 영상 파일로 교체하면 재생 시간과 진행 바가 자동으로 연동됩니다.",
          details: [["Client", "Personal Work"], ["Role", "Motion Graphics"], ["Tools", "After Effects"], ["Duration", "0:14"]]
        },
        {
          title: "Brand Film — Tide", year: "2025",
          poster: "assets/images/video-02-poster.jpg",
          video: "assets/video/video-02.mp4",
          overview: "해양 브랜드의 리뉴얼을 위한 브랜드 필름입니다.",
          details: [["Client", "Tide Studio"], ["Role", "Direction, Motion"], ["Tools", "Premiere Pro, After Effects"]]
        },
        {
          title: "Title Sequence", year: "2024",
          poster: "assets/images/video-03-poster.jpg",
          video: "assets/video/video-03.mp4",
          overview: "단편 영화의 오프닝 타이틀 시퀀스입니다.",
          details: [["Client", "Short Film"], ["Role", "Title Design"], ["Tools", "After Effects"]]
        }
      ]
    },
    {
      id: "editorial",
      title: "EDITORIAL",
      works: [
        {
          title: "Slow Reading", year: "2026",
          images: ["assets/images/editorial-01-01.jpg", "assets/images/editorial-01-02.jpg", "assets/images/editorial-01-03.jpg", "assets/images/editorial-01-04.jpg"],
          overview: "느린 독서를 주제로 한 독립 매거진의 편집 디자인입니다. 넓은 여백과 엄격한 그리드로 읽는 리듬을 설계했습니다.",
          details: [["Client", "Slow Press"], ["Role", "Editorial Design"], ["Tools", "InDesign"], ["Format", "170 × 240 mm, 128p"]]
        },
        {
          title: "Archive Book", year: "2025",
          images: ["assets/images/editorial-02-01.jpg", "assets/images/editorial-02-02.jpg", "assets/images/editorial-02-03.jpg", "assets/images/editorial-02-04.jpg", "assets/images/editorial-02-05.jpg"],
          overview: "10년간의 작업을 정리한 아카이브 북입니다.",
          details: [["Client", "Studio Archive"], ["Role", "Book Design"], ["Tools", "InDesign"]]
        },
        {
          title: "Exhibition Booklet", year: "2025",
          images: ["assets/images/editorial-03-01.jpg", "assets/images/editorial-03-02.jpg", "assets/images/editorial-03-03.jpg"],
          overview: "기획 전시의 리플릿과 도록입니다.",
          details: [["Client", "Gallery Seoul"], ["Role", "Editorial Design"], ["Tools", "InDesign"]]
        },
        {
          title: "Type Journal", year: "2024",
          images: ["assets/images/editorial-04-01.jpg", "assets/images/editorial-04-02.jpg", "assets/images/editorial-04-03.jpg", "assets/images/editorial-04-04.jpg"],
          overview: "타이포그래피 연구를 담은 저널입니다.",
          details: [["Client", "Personal Work"], ["Role", "Editorial Design"], ["Tools", "InDesign"]]
        },
        {
          title: "Annual Report", year: "2024",
          images: ["assets/images/editorial-05-01.jpg", "assets/images/editorial-05-02.jpg", "assets/images/editorial-05-03.jpg", "assets/images/editorial-05-04.jpg", "assets/images/editorial-05-05.jpg"],
          overview: "비영리 단체의 연간 보고서입니다.",
          details: [["Client", "Green Fund"], ["Role", "Editorial Design"], ["Tools", "InDesign"]]
        },
        {
          title: "Poetry Zine", year: "2023",
          images: ["assets/images/editorial-06-01.jpg", "assets/images/editorial-06-02.jpg", "assets/images/editorial-06-03.jpg"],
          overview: "짧은 시와 이미지를 엮은 진(zine)입니다.",
          details: [["Client", "Personal Work"], ["Role", "Editorial Design"], ["Tools", "InDesign, Risograph"]]
        }
      ]
    },
    {
      id: "package",
      title: "PACKAGE",
      works: [
        {
          title: "Tea Ritual", year: "2026",
          images: ["assets/images/package-01-01.jpg", "assets/images/package-01-02.jpg", "assets/images/package-01-03.jpg", "assets/images/package-01-04.jpg"],
          overview: "차 브랜드의 패키지 디자인입니다. 차의 종류별로 고유한 색을 부여하고, 라벨은 최소한의 정보만 담았습니다.",
          details: [["Client", "Ritual Tea"], ["Role", "Package Design"], ["Tools", "Illustrator"]]
        },
        {
          title: "Soap Series", year: "2025",
          images: ["assets/images/package-02-01.jpg", "assets/images/package-02-02.jpg", "assets/images/package-02-03.jpg", "assets/images/package-02-04.jpg", "assets/images/package-02-05.jpg"],
          overview: "핸드메이드 비누 브랜드의 패키지 시리즈입니다.",
          details: [["Client", "Soft Hands"], ["Role", "Package Design"], ["Tools", "Illustrator"]]
        },
        {
          title: "Coffee Box", year: "2024",
          images: ["assets/images/package-03-01.jpg", "assets/images/package-03-02.jpg", "assets/images/package-03-03.jpg"],
          overview: "스페셜티 커피 원두 박스 디자인입니다.",
          details: [["Client", "Bean Lab"], ["Role", "Package Design"], ["Tools", "Illustrator"]]
        }
      ]
    }
  ]
};
