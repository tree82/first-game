//난 초보야Visual Studio Code 1.119 설치했고 Live Server(제작자: Ritwick Dey)를 설치했어 수정사항이나 추가할때 어느부분에 넣어야 하는지 자세히 알려줘야해 밑에는 내 코드야

const screen = document.getElementById("screen");

const mapBox = document.getElementById("map");
const itemBox = document.getElementById("item");
const storyBox = document.getElementById("story");
const choicesBox = document.getElementById("choices");

//시작 메뉴
let state = "startMenu";

let selected = 0;
let startSelected = 0;
let room = 1;
//아직 가지않은 방 ???만들기 위해 시작의 방 이미 방문한거 체크
let visitedRooms = [1];
//회차
let run = 0;

let gameOver = false;

//계단 전용 게임오버
let endingType = ""; 

let hasKey = false;
let sanity = 100;

// 진엔딩 여부
let trueMemoryEnding = false;

//인벤토리
let inventory = [];

// 읽을 수 있는 문서들(수첩)
let documents = [];

// 현재 읽는 페이지
let currentPage = 0;

// 찢어진 종잇조각 기록
let tornNotes = {
  1: null,
  2: null,
  3: null
};

//1번방 벽 선택지 등장
let wallRevealed = false;

// 벽 조사 후 선택지 표시 여부
let wallChoicesVisible = false;

// 벽 퍼즐 선택창 활성화 (탈출)
let wallPuzzleActive = false;

// 벽 퍼즐 현재 선택 (탈출)
let wallPuzzleSelected = 0;

// 벽 조사 안쪽에 선택지 제발 들어가라
let wallInspectTriggered = false;
// 벽 안쪽 선택지 활성화
let wallChoiceActive = false;

// 벽 안쪽 선택지 현재 선택
let wallInnerSelected = 0;

//1번방 서랍 이미 열었는지 저장
let drawerOpened = false;

// 팝업창 열림 여부
let popupActive = false;

//2층 복도 액자 확인후 선택지 발생
let paintingChecked = false;

// 화분 추가 아이템 획득시
let potOpened = 0;

//소화전 숫자암호
let fireboxOpened = false;

// 책 퍼즐 입력 저장
let bookOrder = [];

// 책 퍼즐 성공 여부
let bookPuzzleSolved = false;

// 책장 조사 상태
let bookshelfOpened = false;

// 현재 책 퍼즐 화면인지
let inBookshelfPuzzle = false;

// 서재 금고 열었는지
let safeOpened = false;

// 숨겨진 방 바닥 조사 여부
let hiddenFloorOpened = false;

// 타자기 출력 중 여부(스킵가능)
let typing = false;
let openingText = "";
let typingInterval = null;

//
let currentEvent = null;




//계단방 랜덤 선택지
let stairVoiceEvent = false;
let stairPotionEvent = false;
let voiceChoiceActive = false;

// 재시작 랜덤 대사
const restartLines = [

"이번에는 다를지도 모른다",
"계속 반복되고 있다",
"이번에는 죽지 말자",
"점점 지쳐간다",
"또 반복되고 있다",


];

//아이템 무한 획득 방지=이미 조사한 선택지 저장
let completedChoices = [];
/* =========================
   👻 이벤트
========================= */
const roomEvents = {

  1: {
    description:
`차가운 공기가 흐르는 방이다.
   방 한쪽에는 낡은 서랍 하나가 보인다.`,

    choices: [
      {
        text: "서랍을 살펴본다",
        action: "drawer"
      },
      {
        text: "방을 나간다",
        action: "move",
        target: 2
      },
      {
        text: "방을 조사한다",
        action: "inspectRoom"
      },
      {
        text: "관찰한다",
        action: "wallButton",
        hidden: true,
        condition: () => wallRevealed && wallChoicesVisible      
      },
      {
        text: "무시한다",
        action: "ignoreWall",
        hidden: true,
        condition: () => wallRevealed && wallChoicesVisible      
      }
    ]
  },

  2: {
    description:
`서늘한 복도이다.

   한쪽 벽면에는 액자가 걸려 있다
   반대편에는 철제문과 그 옆에 화분이 보인다

   복도 양 끝으로 문이 있다
   하나는 내가 처음으로 나온 문, 
   다른 하나는 유리문이다`,

    choices: [
      {
        text: "<i>벽이 흔들리는 것 같다 밀어본다</i>",
        //숨겨진 선택지
        hidden: true,
        condition: () => sanity <= 70,
        action: "secretDoor"
      },
      {
        text: "액자를 살펴본다",
        action: "painting"
      },
      //벽속에 바람소리 또는 귀신소리 랜덤
      {
        text: "<span style='color:#8B4513'>벽 속에서 들리는 소리를 듣는다</span>",
        action: "wallSound",

        hidden: true,

        condition: () => paintingChecked
      },
      {
        text: "화분을 살펴본다",
        action: "pot"
      },
      {
        text: "화분을 밑을 살펴본다",
        action: "note"
      },
      {
        text: "처음 나온 방으로 간다",
        action: "move",
        target: 1
      },
      {
        text: "유리문을 연다",
        action: "move",
        target: 3
      },
      {
        text: "철제문을 연다",
        action: "move",
        target: 4
      }
      
    ]
  },

 
  3: {
  description:
`거울이 가득한 방이다. 
  출입문 근처에 스위치가 보인다
  정면에는 벽을 한가득 채운 거울이 있다
  오른쪽 벽에는 크기가 다른 거울들이 걸려 있다
  왼쪽에 걸린 전신거울은 깨져 있다
  깨진 거울 아래에서 무언가가 반짝이고 있다.`,

  choices: [
    
    {
      text: "스위치를 끈다",
      action: "lightOff"
    },
    {
      text: "정면에 있는 전신거울을 관찰한다",
      safe: true
    },
    {
      text: "깨진 거울 아래를 살펴본다",
      item: "별표 열쇠",
      once: true
    },
    
    {
      text: "오른쪽 벽에 있는 다양한 거울을 관찰한다",

      // 손전등 없으면 실패
      action: "clockCheck",

      once: true
    },
    {
      text: "방을 나간다",
      action: "move",
      target: 2
    }
  ]
},

4: {
  description:
`낡은 계단이다.
   계단 중간에는 소화전이 있다.
   낡은 건물과 달리 유난히 소화전만 새것처럼 보인다.`,

  choices: [
    {
      text: "소화전을 조사한다",
      action: "firebox"
    },
    {
      text: "올라간다",
      action: "move",
      target: 5
    },
    {
      text: "내려간다",
      action: "move",
      target: 2
    },
    {
    text: "나를 부르는 소리가 들린다...",
    hidden: true,

    condition: () => stairVoiceEvent,

    action: "voiceEvent"
    },
    {
      text: "바닥에 회복약이 떨어져 있다 줍는다",
      hidden: true,

      condition: () => stairPotionEvent,

      action: "randomPotion"
    }
  ]  
},

5: {
  description:
`먼지 쌓인 서재다.
   낡은 책장들이 벽을 가득 메우고 있다.
   책장 한 칸에는 작은 금고 하나가 놓여 있다.`,
  choices: [
    {
      text: "책장을 살펴본다",
      action: "bookshelf"
    },
    {
      text: "책장 옆에 금고를 확인한다",
      action: "safe"
    },
    {
      text: "방을 나간다",
      action: "move",
      target: 4
    }
  ]
},

6: {
  description:
`벽 뒤에 숨겨진 공간을 발견했다.
  바닥에 무언가 떨어져 있다.`,

  choices: [
    {
      text: "바닥을 조사한다",
      action: "hiddenFloor"
    },

    {
      text: "위를 올려다본다",
      sanity: -10
    },
    {
      text: "방을 나간다",
      action: "move",
      target: 2
    }
  ]
}


};


//맵 데이터

const map = {
  1: {
    name: "시작 방",
    connections: [2]
  },

  2: {
    name: "복도",
    connections: [1, 3, 4]
  },

  3: {
    name: "거울 방",
    connections: [2]
  },

  4: {
    name: "계단",
    connections: [2, 5]
  },

  5: {
    name: "서재",
    connections: [4]
  },

  6: {
    name: "숨겨진 방",
    connections: [2]
  }
};





/* =========================
   🎲 이벤트 생성
========================= */
function newEvent() {

  currentEvent = roomEvents[room];

  selected = 0;
}

// 미니맵 drawMap

//<<<정신력 20이하일때 오류나기

function glitchText(text) {

  const glitchChars = ["#", "@", "!", "%", "&", "?"];

  return text
    .split("")
    .map(char => {

      // 40% 확률로 글자 깨짐
      if (Math.random() < 0.4) {

        return glitchChars[
          Math.floor(Math.random() * glitchChars.length)
        ];
      }

      return char;

    })
    .join("");
}
//정신력 20이하일때 오류나기>>>

function drawMap() {

const r = (n) => {

  const name = map[n].name;

  //정신력 낮으면 글자 깨짐
  let displayName = name;

  // 정신력 낮으면 글리치
  if (sanity <= 20) {
    displayName = glitchText(name);
  }

  //현재 위치 및 숨겨진방은 2번 위치로 출력
  const visibleRoom = (room === 6) ? 2 : room;

  if (visibleRoom === n) {
    return `[▶${displayName}]`;
  }

  // 방문 안 한 방
  if (!visitedRooms.includes(n)) {
    return `[???]`;
  }

  // 방문한 방
  return `[${displayName}]`;
};


  return `
${r(1)}--${r(2)}--${r(3)}
               |
            ${r(4)}--${r(5)}
`;
}

//정신력0이 되면 종료(정신력 체크)
function checkSanity() {

  if (sanity <= 0) {

    gameOver = true;

    render();

    return true;
  }

  return false;
}



//아이템 사용 함수 useItem()

function useItem(itemName) {

  // 아이템 없으면 종료
  if (!inventory.includes(itemName)) {
    return;
  }

 // 📻 라디오
  if (itemName === "라디오") {

    sanity -= 50;

    // 랜덤 메시지 목록
    const radioMessages = [

      "어둠이 내리는 순간에도 한줄기 빛은 필요하다",

      "누군가가 당신을 불러도 뒤돌아보지 마라",

      "미쳐야 보이는 것도 있다",

      "때때로 소리를 확인하는 것도 좋다",

      "벽 너머에는...",

      "그림을 자세히 보라"

    ];

    // 랜덤 선택
    const randomMessage =
      radioMessages[
        Math.floor(Math.random() * radioMessages.length)
      ];

    screen.textContent =
  `📻 라디오를 켰다...

  지직...

  "${randomMessage}"

  🧠 정신력 -50

  Enter → 계속`;

    //정신력 체크
    if (checkSanity()) {
      return;
    }

    state = "item";

  }


  // 💊 회복약
if (itemName === "회복약") {

  sanity += 20;

  // 최대 정신력 제한
  if (sanity > 100) {
    sanity = 100;
  }

  // 사용 후 인벤토리에서 제거
  // 회복약 1개만 제거
  const index = inventory.indexOf("회복약");

  if (index !== -1) {
    inventory.splice(index, 1);
  }

  screen.textContent =
`💊 회복약을 사용했다

🧠 정신력 +20

현재 정신력 : ${sanity}

Enter → 계속`;

  state = "item";
}

}


//1번방 서랍
function openDrawer() {

// 시작방만 가능
if (room !== 1) {
  return;
}

// 이미 열었으면
if (drawerOpened) {

  screen.textContent =
`서랍은 이미 비어 있다...

Enter → 계속`;

  state = "item";

  return;
}

// 열쇠 없으면 종료
if (!inventory.includes("별표 열쇠")) {

  screen.textContent =
`🔒 서랍이 잠겨 있다... 
별 모양의 홈이 있는 서랍이다

Enter → 계속`;

  state = "item";

  return;
}

// 서랍 열기
drawerOpened = true;

// 보상 지급
inventory.push("회복약");

// 서랍 전용 쪽지 내용
const drawerNote =
`달도 안 뜨는 <b>검은</b> 밤이 
지나고 밝은 <b>흰</b>빛이 떠오르면 
<b>붉은</b> 꽃이 핀다.`;

// 중복 방지
if (!documents.includes(drawerNote)) {
  documents.push(drawerNote);
}



screen.textContent =
`🔑 서랍을 열었다!

💊 회복약 획득
📄 종이쪽지 획득

수첩에 보관되었다.

Enter → 계속`;

state = "item";
}

// 액자 팝업창
function showPainting() {
  
  //액자 확인 후 선택지 등장
  paintingChecked = true;
  
  //팝업창 활성화 상태
  popupActive = true;

  screen.textContent =
`╔══════════════════════════╗
║                          ║
║       &&& &&  & &&       ║
║    && 3\\/&\\|& ()|/ @, && ║
║   &\\/(\\/&/&||/& /_/)_&/_&║
║ &()&\\/&|()|/&\\/ '%" 8 () ║
║ &_\\_&&_\\ |& |&&/&__%_/_& ║
║ &&   && & &| &| /& & % ()║
║ ()&_---()&\\&\\|&&-&&--()% ║
║        &4 \\|||//         ║
║            |||           ║
║            |||           ║
║       , -=~ .-^- _       ║
║                          1
╚══════════════════════════╝

나무 그림이 그려져있다
액자를 자세히 살펴보는데 근처에서 어떤 소리가 들리는듯하다

Enter → 닫기`;
}
// 복도 화분 밑 종이관련
// 📄 쪽지 팝업
function showNote(text) {

  popupActive = true;

  screen.textContent =
`╔════════════════════╗
║       📄 쪽지      ║
╠════════════════════╣

${text}

╚════════════════════╝

Enter → 닫기`;
}

// 📚 수첩 보기
function showDocumentPage() {

  popupActive = true;

  // 아무 문서 없으면
  if (documents.length === 0) {

    screen.textContent =
`수첩이 비어 있다.

Enter → 닫기`;

    return;
  }

  screen.innerHTML =
`╔════════════════════╗
║    📚 수   첩     ║
╠════════════════════╣

${documents[currentPage]}

╠════════════════════╣
 ${currentPage + 1} / ${documents.length}

← → 페이지 이동
Enter → 닫기
╚════════════════════╝`;
}


// 찢어진 종잇조각 페이지 갱신
function updateTornNotePage() {

  const tornPage =
`탈출 방법을 찾았다
  그것으_____________                     "탈출 방법이라니!!"
    __/                                  "찢어진 부분을 찾아야 해!!"
___/
${tornNotes[1] || " "}
${tornNotes[2] || " "}
${tornNotes[3] || " "}
`;

  // 이미 있으면 교체
  const existingIndex = documents.findIndex(doc =>
    doc.includes("탈출 방법을 찾았다")
  );

  if (existingIndex !== -1) {

    documents[existingIndex] = tornPage;

  } else {

    documents.push(tornPage);

  }

  // 종잇조각 3개를 모두 모았는지 확인
  if (
    tornNotes[1] &&
    tornNotes[2] &&
    tornNotes[3]
  ) {
    wallRevealed = true;
  }
}


// 소화전
function openfirebox() {

  // 이미 열었으면
  if (fireboxOpened) {

    screen.textContent =
`소화전은 이미 열려 있다.

Enter → 계속`;

    state = "item";

    return;
  }

  const code = prompt("4자리 숫자 암호 입력");

  // 취소 누르면 종료
  if (code === null) {
    return;
  }

  // 정답
  if (code === "3841") {

    fireboxOpened = true;

    inventory.push("회복약");
    inventory.push("손전등");

    screen.textContent =
`철컥...

소화전이 열렸다.

💊 회복약 획득
🔦 손전등 획득

Enter → 계속`;

    state = "item";
  }

  // 오답
  else {

    screen.textContent =
`삐빅...

암호가 틀렸다.

Enter → 계속`;

    state = "item";
  }
}
// 책 퍼즐 확인
function checkBookPuzzle() {

  // 이미 해결했으면 종료
  if (bookPuzzleSolved) {
    return null;
  }

  // 아직 3개 안 골랐으면 계속 진행
  if (bookOrder.length < 3) {
    return "continue";
  }

  const answer = ["black", "white", "red"];

  let correct = true;

  for (let i = 0; i < 3; i++) {

    if (bookOrder[i] !== answer[i]) {
      correct = false;
    }

  }

  // 정답
  if (correct) {

    bookPuzzleSolved = true;

    inventory.push("찢어진 종잇조각1");

    tornNotes[1] = "처음 깨어난";
    updateTornNotePage();

    bookOrder = [];

    return "success";
  }

  // 실패
  sanity -= 10;

  bookOrder = [];

  return "fail";
}


// 서재 금고
function openSafe() {

  // 이미 열었으면
  if (safeOpened) {

    screen.textContent =
`금고는 이미 열려 있다.

Enter → 계속`;

    state = "item";

    return;
  }

  const code = prompt("3자리 숫자 암호 입력");

  // 취소
  if (code === null) {
    return;
  }

  // 금고 정답
  if (code === "777") {

    safeOpened = true;

    inventory.push("찢어진 종잇조각3");

    tornNotes[3] = "찾아서 두드려라\n 똑-똑- 또똑- 똑";
    updateTornNotePage();

    screen.textContent =
`철컥...

금고가 열렸다.

🧩 찢어진 종잇조각3 획득

낡은 시계는 아직 움직이고 있다...
찢어진 종잇조각 만으로는 전체 내용을 확인할 수 없다

Enter → 계속`;

    state = "item";
  }

  // 오답
  else {

    screen.textContent =
`삐빅...

암호가 틀렸다.

Enter → 계속`;

    state = "item";
  }
}
//
// 계단 목소리 선택 화면
function renderVoiceChoice() {

  let output = "";

  output += `┌──────────────────────┐\n`;
  output += ` 어디선가 목소리가 들린다\n`;
  output += `└──────────────────────┘\n\n`;

  const choices = [
    "대답한다",
    "무시한다"
  ];

  choices.forEach((choice, i) => {

    if (selected === i) {
      output += `▶ ${choice}\n`;
    } else {
      output += `  ${choice}\n`;
    }

  });

  output += `\n↑ ↓ 이동 / Enter 선택`;

  screen.textContent = output;
}

//시작 메뉴
/* =========================
   🎮 시작 메뉴
========================= */
function renderStartMenu() {

  let output = "";

  output += `╔═══════════════════════════╗\n`;
  output += `   게임을 시작하시겠습니까?\n`;
  output += `╚═══════════════════════════╝\n\n`;




  const choices = [
    "시작한다",
    "종료한다"
  ];

  choices.forEach((choice, i) => {

    if (startSelected === i) {
      output += `▶ ${choice}\n`;
    } else {
      output += `  ${choice}\n`;
    }

  });

  output += `\n↑ ↓ 이동 / Enter 선택\n\n\n\n\n`;

  output += ` * 키보드/모바일버튼 지원\n`;

  screen.textContent = output;
}


// 벽 퍼즐 화면 //탈출 선택지 renderWallPuzzle 삭제하기
function renderWallPuzzle() {

  let output = "";

  output += `┌────────────────────────────────────────┐\n`;
  output += ` 선 안쪽을 눌러보니,\n`;
  output += ` 똑 똑.. \n`;
  output += ` 규칙적인 소리가 들린다\n`;
  output += `└────────────────────────────────────────┘\n\n`;

  const choices = [
    "똑.똑.똑",
    "똑. 도독- 똑-똑-",
    "똑-똑- 또똑- 똑"
  ];

  choices.forEach((choice, i) => {

    if (wallPuzzleSelected === i) {
      output += `▶ ${choice}\n`;
    } else {
      output += `  ${choice}\n`;
    }

  });

  output += `\n↑ ↓ 이동 / Enter 선택`;

  screen.textContent = output;
}

// 벽 안쪽 선택지 화면
function renderWallChoices() {

  let output = "";

  output += `┌──────────────────────┐\n`;
  output += ` 벽 안쪽에서 소리가 난다\n`;
  output += `└──────────────────────┘\n\n`;

  const choices = [
    "쿵",
    "똑똑",
    "뽕"
  ];

  choices.forEach((choice, i) => {

    if (wallInnerSelected === i) {
      output += `▶ ${choice}\n`;
    } else {
      output += `  ${choice}\n`;
    }

  });

  output += `\n↑ ↓ 이동 / Enter 선택`;

  screen.textContent = output;
}

//
function renderWallInspect() {

  let output = "";

  output += `방 벽면을 자세히 살펴보았다...\n\n`;

  output += `벽 틈 사이에\n`;
  output += `가느다란 선이 이어져 있다.\n\n`;

  output += `문처럼 보인다.\n\n`;

  const choices = [
    "자세히 관찰한다",
    "무시한다"
  ];

  choices.forEach((choice, i) => {

    if (wallInnerSelected === i) {
      output += `▶ ${choice}\n`;
    } else {
      output += `  ${choice}\n`;
    }

  });

  output += `\n↑ ↓ 이동 / Enter 선택`;

  screen.textContent = output;
}

// 책 선택 화면
function renderBookshelf() {

  let output = "";

  output += `┌──────────────────────┐\n`;
  output += ` 책장에 책들이 꽂혀 있다\n`;
  output += `└──────────────────────┘\n\n`;

  // 현재 선택 순서 표시
  output += `선택 순서 : `;

  if (bookOrder.length === 0) {

    output += `없음\n\n`;

  } else {

    output += bookOrder.join(" → ") + "\n\n";

  }

  const books = [
    "검은 책을 꺼낸다",
    "붉은 책을 꺼낸다",
    "흰 책을 꺼낸다",
    "뒤로 간다"
  ];

  books.forEach((book, i) => {

    if (selected === i) {
      output += `▶ ${book}\n`;
    } else {
      output += `  ${book}\n`;
    }

  });

  output += `\n↑ ↓ 이동 / Enter 선택`;

  screen.textContent = output;
}


// 벽뚫기 방지
function moveRoom(target) {

  const connections = map[room].connections;

  // 연결 안 되어 있으면 이동 불가
  if (!connections.includes(target)) {
    return;
  }

  //복도 철제문
    // 🚪 2번 복도 → 4번 철제문 (열쇠 필요)
    if (room === 2 && target === 4) {

      if (!inventory.includes("낡은 열쇠")) {

        screen.textContent =
  `🔒 철제문이 잠겨 있다...

  열쇠가 필요하다.

  Enter → 계속`;

        state = "item";
        return;
      }

      // (선택) 열쇠 1회 사용하고 사라지게 하기
      //const keyIndex = inventory.indexOf("낡은 열쇠");
      //if (keyIndex !== -1) {
      //  inventory.splice(keyIndex, 1);
      //}
    }

  room = target;

  // 4번방 들어갈 때 랜덤 이벤트 생성 //계단 랜덤 선택지 확률 여기서 고침
  if (target === 4) {

    // 밑에 두줄만 있으면 부르는 선택지와 회복약 선택지가 같이 뜰 수있음

    //stairVoiceEvent = Math.random() < 0.2;
    //stairPotionEvent = Math.random() < 0.1;

    //선택지 하나씩만 뜨게 하는거

    // 초기화
    stairVoiceEvent = false;
    stairPotionEvent = false;

    const roll = Math.random();

    // 20%
    if (roll < 0.2) {

      stairVoiceEvent = true;

    }

    // 다음 10%
    else if (roll < 0.1) {

      stairPotionEvent = true;

    }

  }


  
  
  // 처음 방문한 방이면 기록
  if (!visitedRooms.includes(target)) {
  visitedRooms.push(target);
  }
  
  newEvent();

  render();
}


/* =========================
   🎬 오프닝
========================= */
function showOpening() {
  // 오프닝에서는 ui 분할 숨김
  document.getElementById("top").style.display = "none";

  state = "opening";

  openingText =
`
"내가 왜 여기에서 있는 걸까..."
"난 계속 실패를 반복하고 있는 거 같다"
"조금씩... 기억이 나고 있다"

"가지고 있는 라디오는 내 것이 아니다. 
하지만 이곳에 대한 힌트를 주는 거 같다"
"그리고 사용할 때마다 심한 두통이 온다. 사용에 주의하자"

"함께 가지고 있는 약을 먹으면 두통이 사라진다. 
...정식 약품인지 의구심이 든다"

"수첩도 내 것이 아니다. 하지만 내용은 나의 글씨체다. 
이게 다 무슨 일인지 모르겠다"
"수첩을 자주 확인하는 게 좋겠다"

"새로운 마음으로 다시 시작하자"
"이번에는 반드시"
"나는 여기서 탈출한다"

`;

  let index = 0;

  screen.textContent = "";

  typing = true;

  typingInterval = setInterval(() => {

    screen.textContent += openingText[index];

    index++;

    // 끝까지 출력
    if (index >= openingText.length) {

      clearInterval(typingInterval);

      typing = false;

      screen.textContent += `\nEnter → 시작`;
    }

  }, 40);

}

/* =========================
   🔁 게임 초기화 (핵심) restartGame()
========================= */
function restartGame() {

  // 맵/아이템 UI 보이기
  document.getElementById("top").style.display = "flex";
 
  run++;

  let randomLine = "";

  // 회차별 고정 대사
  if (run >= 20) {

    randomLine = "나는 또다시 죽었던 건가?";

  }

  else if (run >= 10) {

    randomLine = "이곳은 반복되고 있다";

  }

  else if (run >= 5) {

    randomLine = "정신력이 낮아지면 안 보이던 것이 보일 수 있다";

  }

  // 기본 랜덤 대사
  else {

    randomLine =
      restartLines[
        Math.floor(Math.random() * restartLines.length)
      ];
  }

  // 2회차 이상이면 재시작 문구 출력
  if (run > 1) {

    screen.textContent =
`내가 기억하기 시작하고부터 벌써 ${run}번째 다시 시작이다...

"${randomLine}"

Enter → 계속`;

    state = "restartMessage";

    return;
  }


  //첫 시작 세팅
  state = "room";
  selected = 0;
  room = 1;
  //맵에서 처음 방문한방??? 하는거 재시작시 초기화
  visitedRooms = [1];
  gameOver = false;
  hasKey = false;
  sanity = 100;
  
  //시작 아이템
  inventory = ["라디오","회복약","수첩"];

 // 수첩 기본 페이지
  documents = [

  `1페이지

  ...에서 숫자를 발견                 "얼룩 때문에 잘 보이지 않는다"
  숫자는 ....`,

  `2페이지

  난 이런 걸 
  쓴 기억이 없다                   ".... 내 글씨체가 맞아...."
  하지만 나의 글씨체다    
  뭔가 있다`,

  `4페이지        _______
    계다 ____/
  __/                           "종이가 뭉텅이로 찢겨있다"  
   
    `,

  `8페이지

  <s>"스위치를 내리지 마라"</s>
  아니다 내려야한다
  방법을 찾아야한다`,


  `12페이지 
  살려줘살려줘살려줘                     "섬뜩한 느낌이 든다"
  죽고싶지않아죽고시ㅍ`

  ];

  currentPage = 0;

  // 찢어진 종잇조각 수첩에 기록
  tornNotes = {
    1: null,
    2: null,
    3: null
  };

  updateTornNotePage();

  // 서랍 초기화
  drawerOpened = false;

  // 벽조사 선택지 이벤트 초기화
  wallRevealed = false;
  wallChoicesVisible = false;
  wallInspectTriggered = false;
  wallChoiceActive = false;
  wallPuzzleActive = false;
  wallInnerSelected = 0;
  wallPuzzleSelected = 0;

  // 액자 이벤트 초기화
  paintingChecked = false;

  // 소화전 초기화
  fireboxOpened = false;

  // 서재 퍼즐 초기화
  bookOrder = [];
  bookPuzzleSolved = false;
  bookshelfOpened = false;
  safeOpened = false;


  //6번방 아이템 습득 초기화
  hiddenFloorOpened = false;


  //무한획득 방지
  completedChoices = [];


  newEvent();
  render();
}


/* =========================
   💀 select() 선택 처리 , 특수 이벤트 추가
========================= */
function select() {
  const visibleChoices =
  roomEvents[room].choices.filter(c => {

    if (!c.hidden) {
      return true;
    }

    if (c.condition && c.condition()) {
      return true;
    }

    return false;
  });

  const choice = visibleChoices[selected];
  

  //아이템 무한획득 방지
  const choiceId = room + "_" + selected;

  if (
    choice.once &&
    completedChoices.includes(choiceId)
  ) {

    screen.textContent =
  ` 이미 조사했다.

  Enter → 계속`;

    state = "item";

    return;
  }
  //1번방 벽 조사
  if (choice.action === "wallButton") {

    wallChoiceActive = true;

    state = "wallChoice";

    wallInnerSelected = 0;

    renderWallChoices();

    return;
  }  
  if (choice.action === "ignoreWall") {
// 이거 아닌듯 지울까?
    screen.textContent =
  `벽은 처음 봤을 때와 다르지 않아 보였다.

  하지만 왠지 모르게....
  설명할 수 없는 찝찝함이 남는다.

  Enter → 계속`;

    state = "item";
    return;
  }

  // 1번방 벽 조사
  if (choice.action === "inspectRoom") {

  if (room !== 1) return;

  //

  if (wallRevealed) {

      state = "wallChoice";

      wallInnerSelected = 0;

      renderWallInspect();

      return;
  }


  screen.textContent =
`방을 둘러보았다...

낡은 서랍 하나 외에는

특별한 것은 보이지 않는다.`;

  state = "item";
  return;
}
  // 액자 팝업
if (choice.action === "painting") {

  showPainting();

  return;
}

// 서랍 열기
if (choice.action === "drawer") {

  openDrawer();

  return;
}
// 소화전
if (choice.action === "firebox") {

  openfirebox();

  return;
}

// 서재 금고
if (choice.action === "safe") {

  openSafe();

  return;
}

//화분 위 2회차 획득
console.log("pot clicked");
if (choice.action === "pot") {

  potOpened++;

  // 1번째
  if (potOpened === 1) {

    inventory.push("회복약");

    screen.textContent =
`화분 속에서 회복약을 발견했다.

💊 회복약 획득

Enter → 계속`;

    state = "item";
    return;
  }

  // 2번째 (원하는 상황)
  if (potOpened === 2) {

    inventory.push("회복약");

    screen.textContent =
`어? 또 있네?

이번에도 회복약을 발견했다.

💊 회복약 획득

Enter → 계속`;

    state = "item";
    return;
  }

  // 3번째 이상 (원하면 막거나 계속 주기)
  screen.textContent =
`화분을 다시 살펴봤다.

아무것도 없다.

Enter → 닫기`;

  state = "item";
  return;
}


//2 복도 화분밑 종이
if (choice.action === "note") {

  const noteText =
  `거울방에 무언가 있다.
  그냥
  스위치를 내리면
  무언가 나온다...`;

  // 이미 얻었는지 체크
  const noteAlreadyGot =
    documents.includes(noteText);

  if (noteAlreadyGot) {

    popupActive = true;

    screen.textContent =
`
아무것도 없다.

이미 가져간 것 같다.


Enter → 닫기`;

    return;
  }

  // 문서 저장 (처음 1회만)
  documents.push(noteText);

  // 수첩은 이미 시작 아이템이라
  // 여기서는 추가만 해주면 됨
  if (!inventory.includes("수첩")) {
    inventory.push("수첩");
  }

  popupActive = true;

  screen.textContent =
`╔════════════════════╗
║       📄 쪽지      ║
╠════════════════════╣

거울방에 무언가 있다.                 화분 밑에서 종이를 얻었다.

스위치를 내리고                      수첩 사이에 끼워 넣었다.
어둠이 찾아오면
무언가 나온다...
방을 밝힐 무언가를 
찾아야 한다

╚════════════════════╝

Enter → 닫기`;
  
  return;
}

//방 이동
if (choice.action === "move") {

  moveRoom(choice.target);

  return;
}

// 벽 소리 램덤
if (choice.action === "wallSound") {

  const roll = Math.random();

  if (roll < 0.5) {
    state = "result";
    screen.textContent =
`🌬️ 바람 소리가 들린다...

아무 일도 일어나지 않았다.

Enter → 계속`;
  } 
  else {
    sanity -= 10;

    if (checkSanity()) return;

    state = "result";
    screen.textContent =
`👁️ 꺄하하하하ㅏ
웃음소리가 들린다...
머리가 아파온다

🧠 정신력 -10

Enter → 계속`;
  }

  return; // 👈 render() 제거
}
//손전등 있어야 시계 획득
// 시계 획득 조건
if (choice.action === "clockCheck") {

  // 손전등 없으면
  if (!inventory.includes("손전등")) {

    screen.textContent =
` 많은 거울들이 나에게 위화감을 준다
 거울에는 내 모습만 비칠 뿐이다
 무언가 반짝이는 것 같기도 하다 
 착각인가?

Enter → 계속`;

    state = "item";

    return;
  }

  // 손전등 있으면 성공
  sanity -= 10;

  inventory.push("시계");

  // 중복 획득 방지
  if (choice.once) {
    completedChoices.push(choiceId);
  }

  screen.textContent =
`🔦 손전등으로 거울 중 하나를 비춰보았다...

빛이 반사되는 순간 머리가 깨질 듯이 아파온다...

뒤쪽에서 '툭' 하는 소리가 들린다
천천히 돌아보자, 바닥에 낡은 시계가 떨어져 있다.

🧠 정신력 -10
⏰ 시계 획득

Enter → 계속`;

  state = "result";

  return;
}

//3번방 스위치

if (choice.action === "lightOff") {

  // 손전등 있으면 생존
  if (inventory.includes("손전등")) {

    screen.textContent =
`🔦 스위치를 내렸다. 
방이 어둠에 잠기고 
가지고 있던 손전등을 켰다...

어둠 속에서 무언가가 움직였지만
가까이 오지 못했다.

살아남았다.

침착하게 거울을 비추었다.
거울 속에서 그림자가 일렁이며 숫자가 떠오른다.

777

잘 기억해두자

Enter → 계속`;

    state = "result";

    return;
  }

  // 손전등 없으면 사망
  gameOver = true;

  screen.innerHTML =
`불을 끄는 순간...

거울 속에서 검은 형체가 튀어나왔다.

아아아아아아악ㅏㅏㅏㅏㅏ

붙잡힌다.
어둠 속으로 끌려간다.
 
<span style="opacity:0.8">보았다</span>

<span style="opacity:0.7">그것은</span>
<span style="opacity:0.6">문으로 들어오는 빛을 피해 움직이고 있었다</span>

<span style="opacity:0.5">빛이 필요하다</span>

Enter → 다시 시작`;

  return;
}


// 책장 조사
// 책장 조사
if (choice.action === "bookshelf") {

  // 이미 퍼즐 해결했으면
  if (bookPuzzleSolved) {

    screen.textContent =
`책을 다 꺼냈다...

더 이상 특별한 것은 보이지 않는다.

Enter → 계속`;

    state = "item";

    return;
  }

  // 아직 해결 안 했으면 퍼즐 진행
  inBookshelfPuzzle = true;

  state = "bookshelf";

  selected = 0;

  renderBookshelf();

  return;
}


// 숨겨진 방 바닥 조사
if (choice.action === "hiddenFloor") {

  // 이미 조사함
  if (hiddenFloorOpened) {

    screen.textContent =
`이미 조사했다.

Enter → 계속`;

    state = "item";

    return;
  }

  hiddenFloorOpened = true;

  inventory.push("낡은 열쇠");
  inventory.push("찢어진 종잇조각2");

  tornNotes[2] = "방에 숨겨진 문이 있다\n그곳을…";
  updateTornNotePage();

  screen.textContent =
`바닥에서 무언가 발견했다.

🗝️ 낡은 열쇠 획득
🧩 찢어진 종잇조각2 획득

찢어진 종잇조각 만으로는 전체 내용을 확인 할 수 없다

Enter → 계속`;

  state = "item";

  return;
}
// 계단 목소리 이벤트 시작
if (choice.action === "voiceEvent") {

  voiceChoiceActive = true;

  state = "voiceChoice";

  selected = 0;

  renderVoiceChoice();

  return;
}

// 계단 이벤트 - 회복약
if (choice.action === "randomPotion") {

  stairPotionEvent = false;

  inventory.push("회복약");

  screen.textContent =
`바닥에 떨어진 회복약을 주웠다.

💊 회복약 획득

Enter → 계속`;

  state = "item";

  return;
}


//비밀문
if (choice.action === "secretDoor") {

  room = 6;

  // 방문 기록
  if (!visitedRooms.includes(6)) {
    visitedRooms.push(6);
  }

  newEvent();

  render();

  return;
}

//


  if (choice.death) {
    gameOver = true;
    render();
    return;
  }

  if (choice.sanity) {
    sanity += choice.sanity;
  }

  //아이템 습득 및 무한획득 방지
 if (choice.item) {

  inventory.push(choice.item);

  // 한번만 가능한 선택 기록
  if (choice.once) {
    completedChoices.push(choiceId);
  }

}



  if (sanity <= 0) {
    gameOver = true;
    render();
    return;
  }

  state = "result";

  //획득 메시지
  let resultText = `✔ "${choice.text}" 선택\n\n`;

  if (choice.extra) {
  resultText += `${choice.extra}\n`;
  }

  if (choice.sanity) {
    resultText += `🧠 정신력 ${choice.sanity}\n`;
  }

  if (choice.item) {
    resultText += `⭐ ${choice.item} 획득\n`;
  }

  if (!choice.sanity && !choice.item) {
    resultText += `아무 일도 일어나지 않았다\n`;
  }

  resultText += `\nEnter → 계속`;

  screen.textContent = resultText;

}


/* =========================
   🎨 렌더 , ui(화면)수정 시
========================= */
function render() {
  //세로 출력 방식
  let output = "";
  //맵이랑 아이템 화면분리
  let mapOutput = "";
  let itemOutput = "";

  if (gameOver) {
    screen.textContent =
`╔════════════════╗
║   GAME OVER    ║
╚════════════════╝

정신력: ${sanity}

Enter → 다시 시작`;
    return;
  }



  /////지도 박스

  
  mapOutput += `╔═════════════════════════╗\n`;
  mapOutput += ` ROOM ${room.toString().padEnd(8)} ${run}회차  \n`;
  mapOutput += drawMap() + "\n";
  mapOutput += `정신력 : ${sanity}\n\n`;


  //맵 이동
  mapOutput += `* 이동 가능(숫자키): `;

  map[room].connections.forEach((nextRoom, i) => {

    mapOutput += `[${nextRoom}] ${map[nextRoom].name}`;

    if (i !== map[room].connections.length - 1) {
      mapOutput += "  ";
    }

  });

  mapOutput += `\n`;

  mapOutput += `╚═════════════════════════╝\n\n`;
 
  // 인벤토리 개수 계산
  const itemCounts = {};

  inventory.forEach(item => {

    if (itemCounts[item]) {
      itemCounts[item]++;
    } else {
      itemCounts[item] = 1;
    }

  });

  // 출력용 문자열 생성
  const inventoryText = Object.entries(itemCounts)
    .map(([item, count]) => `${item} x${count}`)
    .join(", ");

  // 인벤토리 출력
  itemOutput += `┌────────── 아 이 템 ────────────────┐\n`;
  //itemOutput += "   "+inventoryText + "\n";
  //위에 코드는 아이템 한줄나오 나오는거 밑에 코드는 줄내림
  Object.entries(itemCounts).forEach(([item, count]) => {
  itemOutput += `  ${item} x${count}\n`;
});
  itemOutput += `└───────────────────────────────┘\n\n`;
  
  //아이템 사용법 표시(단축기) 아이템이 있을 때만 표시
  if (inventory.includes("라디오")) {
    itemOutput += `H : 라디오 사용\n`;
  }

  if (inventory.includes("회복약")) {
    itemOutput += `J : 회복약 사용\n`;
  }

  if (inventory.includes("수첩")) {
  itemOutput += `N : 수첩 확인\n`;
  }

  
  //1번방 서랍
  if (room === 1 && !drawerOpened) {

  if (inventory.includes("별표 열쇠")) {
    output += `K : 서랍 열기\n`;
  } 

  output += `\n`;
  }

  const currentRoom = roomEvents[room];

  output += `┌──────────────────────┐\n`;

  output += `   ${currentRoom.description}\n`;

  output += `└──────────────────────┘\n\n`;

  //조건 검사 후 보여줄것 출력
  const visibleChoices = currentRoom.choices.filter(c => {

    // hidden 없으면 그냥 표시
    if (!c.hidden) {
      return true;
    }

    // 조건 만족하면 표시
    if (c.condition && c.condition()) {
      return true;
    }

    return false;
  });

  visibleChoices.forEach((c, i) => {

    if (i === selected) {
      output += `▶ ${c.text}\n`;
    } else {
      output += `  ${c.text}\n`;
    }

  });

  






//이동

  output += `\n↑ ↓ 이동 / Enter 선택`;

  mapBox.textContent = mapOutput;
  itemBox.textContent = itemOutput;
  screen.innerHTML = output;
}






/* =========================
   🔁 다음 방
========================= */
function nextRoom() {

  state = "room";

  newEvent();

  render();
}

  

/* =========================
   ⌨️ 키보드
========================= */
document.addEventListener("keydown", (e) => {

  // 시작 메뉴
  if (state === "startMenu") {

    const max = 1;

    // 위
    if (e.key === "ArrowUp") {

      startSelected =
        Math.max(0, startSelected - 1);

      renderStartMenu();
    }

    // 아래
    if (e.key === "ArrowDown") {

      startSelected =
        Math.min(max, startSelected + 1);

      renderStartMenu();
    }

    // 선택
    if (e.key === "Enter") {

      // 시작한다
      if (startSelected === 0) {

        showOpening();
      }

      // 종료한다
      else {

        screen.textContent =
  `게임을 종료했습니다.
  
  (재시작 : F5)`;

      }

    }

    return;
  }

  // 오프닝 상태
  if (state === "opening") {

  // 타이핑 중 → 즉시 전체 출력
  if (typing && e.key === "Enter") {

    clearInterval(typingInterval);

    typing = false;

    screen.textContent =
openingText + `\nEnter → 시작`;

    return;
  }

  // 타이핑 끝난 뒤 → 게임 시작
  if (!typing && e.key === "Enter") {

    restartGame();
  }

  return;
}

  // 팝업창 열려있을 때
  if (popupActive) {

  // 페이지 넘기기
  if (e.key === "ArrowRight") {

  // 마지막 페이지면 처음으로
  if (currentPage === documents.length - 1) {

    currentPage = 0;

  } 
  
  // 아니면 다음 페이지
  else {

    currentPage++;

  }

  showDocumentPage();

  return;
}

  //수첩 
  if (e.key === "ArrowLeft") {

  // 첫 페이지면 마지막 페이지로
  if (currentPage === 0) {

    currentPage = documents.length - 1;

  } 
  
  // 아니면 이전 페이지
  else {

    currentPage--;

  }

  showDocumentPage();

  return;
}

  // 닫기
  if (e.key === "Enter") {

    popupActive = false;

    render();
  }

  return;
  }
  //

  // 게임오버 상태
if (
  gameOver &&
  state !== "restartMessage" &&
  state !== "badEnding"
) {

  if (e.key === "Enter") {

    restartGame();
  }

  return;
}
 
  
  //
  if (state === "room") {

    if (e.key === "ArrowUp") {

      selected = Math.max(0, selected - 1);

      render();
    }
    if (e.key === "ArrowDown") {

      const visibleChoices =
        roomEvents[room].choices.filter(c => {

          if (!c.hidden) {
            return true;
          }

          if (c.condition && c.condition()) {
            return true;
          }

          return false;
        });

      selected = Math.min(
        visibleChoices.length - 1,
        selected + 1
      );

      render();
    }
    if (e.key === "Enter") {
      select();
    }

    //맵이동 숫자키
    if (e.key >= "1" && e.key <= "9") {

     moveRoom(Number(e.key));
    }

    //아이템 사용
    if (e.key.toLowerCase() === "h") {

    useItem("라디오");

    }

    if (e.key.toLowerCase() === "j") {

    useItem("회복약");

    }

    // N키 → 수첩 확인
    if (e.key.toLowerCase() === "n") {

      if (!inventory.includes("수첩")) {

        screen.textContent =
    `아직 얻은 문서가 없다.

    Enter → 계속`;

        state = "item";

        return;
      }

      currentPage = 0;

      showDocumentPage();
    }


    //열쇠사용 1번방 서랍
    if (e.key.toLowerCase() === "k") {

      openDrawer();

    }



  }

  // 책장 선택 상태
  else if (state === "bookshelf") {

    const max = 3;

    if (e.key === "ArrowUp") {

      selected = Math.max(0, selected - 1);

      renderBookshelf();
    }

    if (e.key === "ArrowDown") {

      selected = Math.min(max, selected + 1);

      renderBookshelf();
    }

    if (e.key === "Enter") {

      // 검은책
      if (selected === 0) {

        bookOrder.push("black");

        const result = checkBookPuzzle();

        // 아직 진행 중
        if (result === "continue") {

          renderBookshelf();
        }

        // 성공 =이거 아닌듯?
        else if (result === "success") {

          screen.textContent =
      `     철컥...

      책장 뒤 숨겨진 공간에서
      낡은 종잇조각이 떨어졌다.

      🧩 찢어진 종잇조각1 획득

      찢어진 종잇조각 만으로는 전체 내용을 확인 할 수 없다

      Enter → 계속`;

          state = "item";
        }

        // 실패
        else if (result === "fail") {

          screen.textContent =
      `      책을 꺼내는 순서가 틀린 것 같다...

      어딘가에서 들리지 않아야 할 소리가 들린다.

      머리가 아프다

      🧠 정신력 -10

      Enter → 계속`;

          state = "item";
        }
      }
      // 붉은책
      else if (selected === 1) {

        bookOrder.push("red");

        const result = checkBookPuzzle();

        if (result === "continue") {

          renderBookshelf();
        }

        else if (result === "success") {
        
          // 성공 대사 이거 맞음 나머지는 지우면 안되나....    

          screen.textContent =
      `      철컥...

      책장 뒤 숨겨진 공간에서
      낡은 종잇조각이 떨어졌다.

      🧩 찢어진 종잇조각1 획득

      찢어진 종잇조각 만으로는 전체 내용을 확인 할 수 없다

      Enter → 계속`;

          state = "item";
        }

        else if (result === "fail") {

          screen.textContent =
      `      책을 꺼내는 순서가 틀린 것 같다...

      어딘가에서 들리지 않아야 할 소리가 들린다.

      머리가 아프다

      🧠 정신력 -10

      Enter → 계속`;

          state = "item";
        }
      }
      // 흰책
      else if (selected === 2) {

        bookOrder.push("white");

        const result = checkBookPuzzle();

        if (result === "continue") {

          renderBookshelf();
        }
      // 성공대사 이거 아님    
        else if (result === "success") {
          screen.textContent =
      `철컥...

      책장 뒤 숨겨진 공간에서
      낡은 종잇조각이 떨어졌다.

      🧩 찢어진 종잇조각1 획득

      찢어진 종잇조각 만으로는 전체 내용을 확인 할 수 없다

      Enter → 계속`;

          state = "item";
        }

        else if (result === "fail") {

          screen.textContent =
      `      책을 꺼내는 순서가 틀린 것 같다...

      어딘가에서 들리지 않아야 할 소리가 들린다.

      머리가 아프다

      🧠 정신력 -10

      Enter → 계속`;

          state = "item";
        }
      }
      // 뒤로가기
      else if (selected === 3) {

        inBookshelfPuzzle = false;

        state = "room";

        render();
      }
    }
  }
  //
  // 계단 목소리 선택 상태
  else if (state === "voiceChoice") {

    const max = 1;

    if (e.key === "ArrowUp") {

      selected = Math.max(0, selected - 1);

      renderVoiceChoice();
    }

    if (e.key === "ArrowDown") {

      selected = Math.min(max, selected + 1);

      renderVoiceChoice();
    }

    if (e.key === "Enter") {

      // 대답한다
     // 대답한다
    if (selected === 0) {

      stairVoiceEvent = false;

      endingType = "stair_voice_gameover"; // ⭐ 전용 게임오버 지정

      screen.textContent =
    `    누군가의 목소리에 대답했다...

    "누구야!!!! 누가 있어요??"

    하지만 텅 빈 계단에는
    내 목소리만 울릴 뿐이었다.

    순간 머리가 깨질 듯 아파온다...

    🧠 정신력 -50

    Enter → 계속`;

      state = "specialGameOver"; // ⭐ 일반 gameOver 아님

      return;
    }

      // 무시한다
      else if (selected === 1) {

        stairVoiceEvent = false;

        screen.textContent =
  `  목소리를 무시했다...

  아무것도 없는데,

  등 뒤에서
  계속 시선이 느껴진다.

  Enter → 계속`;

        state = "item";
      }

    }

  }

  //제발 방조사 선택지 안에 선택지
  // 벽 안쪽 선택지 상태
  // 벽 조사 선택지 상태
  else if (state === "wallChoice") {

    const max = 1;

    // 위 이동
    if (e.key === "ArrowUp") {

      wallInnerSelected =
        Math.max(0, wallInnerSelected - 1);

      renderWallInspect();
    }

    // 아래 이동
    if (e.key === "ArrowDown") {

      wallInnerSelected =
        Math.min(max, wallInnerSelected + 1);

      renderWallInspect();
    }

    // 선택
    if (e.key === "Enter") {

      // 벽 선 누르기
      if (wallInnerSelected === 0) {
        //  
        screen.textContent =
        `벽을 눌렀다...

        철컥.

        벽 안쪽에서 규칙적인 소리가 들린다...

        Enter → 계속`;

        state = "wallPuzzle";

        wallPuzzleSelected = 0;

        renderWallPuzzle();
      
      }

      // 무시하기 
      else if (wallInnerSelected === 1) {

        screen.textContent =
  `  벽은 처음 봤을 때와 다르지 않아 보였다.

  하지만 왠지 모르게....
  설명할 수 없는 찝찝함이 남는다.

  Enter → 계속`;

        state = "item";
      }
    }
  }

  // 벽 퍼즐 상태 (탈출)
  else if (state === "wallPuzzle") {

    const max = 2;

    if (e.key === "ArrowUp") {

      wallPuzzleSelected =
        Math.max(0, wallPuzzleSelected - 1);

      renderWallPuzzle();
    }

    if (e.key === "ArrowDown") {

      wallPuzzleSelected =
        Math.min(max, wallPuzzleSelected + 1);

      renderWallPuzzle();
    }

    if (e.key === "Enter") {

      // 출구 정답
      if (wallPuzzleSelected === 2) {

        // 시계를 가지고 있는가?
        if (inventory.includes("시계")) {

          trueMemoryEnding = true;

        } else {

          trueMemoryEnding = false;

        }

        screen.textContent =
      `      벽 안쪽에서 잠금이 풀리는 소리가 들렸다...

      철컥...

      숨겨진 출구가 열린다.

      나는, 마침내 탈출했다.

      Enter → 계속`;

        state = "trueEnding";

        return;
      }

      //탈출 오답
      else {

        //
       

        screen.textContent =
        `        순간 벽 너머에서 무언가가 튀어나왔다.

        어둠 속에서 차가운 손이 목을 붙잡는다.

        너는 벽 안으로 끌려갔다.

        악몽에서 벗어나지 못했다

        [엔딩1 영원한 악몽]

        Enter → 계속`;

        state = "badEnding";

      //  
      }
    }
  }

  // 재시작 메시지 상태  restartMessage
  else if (state === "restartMessage") {

    if (e.key === "Enter") {

      state = "room";
      selected = 0;
      room = 1;

      visitedRooms = [1];

      gameOver = false;
      hasKey = false;
      sanity = 100;

      inventory = ["라디오","회복약","수첩"];

      documents = [

      `1페이지

      ...에서 숫자를 발견                 "얼룩 때문에 잘 보이지 않는다"
      숫자는 ....`,

      `2페이지

      난 이런 걸 
      쓴 기억이 없다                   ".... 내 글씨체가 맞아...."
      하지만 나의 글씨체다    
      뭔가 있다`,

      `4페이지        _______
        계다 ____/
      __/                           "종이가 뭉텅이로 찢겨있다"  
      
        `,

      `8페이지

      <s>"스위치를 내리지 마라"</s>
      아니다 내려야한다
      방법을 찾아야한다`,


      `12페이지 
      살려줘살려줘살려줘                     "섬뜩한 느낌이 든다"
      죽고싶지않아죽고시ㅍ`

      ];

      currentPage = 0;

      //찢어진 종잇조각 수첩이 기록
      tornNotes = {
        1: null,
        2: null,
        3: null
      };

      updateTornNotePage();

      //

      completedChoices = [];


      //벽 조사 선택지 이벤트 초기화
      wallRevealed = false;
      wallChoicesVisible = false;
      wallInspectTriggered = false;
      wallChoiceActive = false;
      wallPuzzleActive = false;
      wallInnerSelected = 0;
      wallPuzzleSelected = 0;
      

      //notes = [];
      drawerOpened = false;
      paintingChecked = false;
      fireboxOpened = false;
      bookOrder = [];
      bookPuzzleSolved = false;
      bookshelfOpened = false;
      safeOpened = false;
      hiddenFloorOpened = false;

      newEvent();
      render();
    }
  }


  //

  else if (state === "result") {
    if (e.key === "Enter") {
      nextRoom();
    }
  }

//
// BAD END 이후
else if (state === "badEnding") {

  if (e.key === "Enter") {

    screen.textContent =
`══════════════════════

  만든 사람 : 나
  고생한 사람 : 나
  ChatGPT 때문에 화병 난 사람 : 나
  도움 : ChatGPT
  바보 : ChatGPT

  버그 나면 ChatGPT 탓
  오타 나면 ChatGPT 탓
  내 탓 아님

  첫 게임 완성의 기쁨을 
  집에 있는 
  상추에게 바칩니다


플레이 해주셔서 감사합니다

══════════════════════

Enter → 시작 메뉴`;

    state = "badCredits";
  }
}

// BAD END 크레딧 후 시작 메뉴
else if (state === "badCredits") {

  if (e.key === "Enter") {

    state = "startMenu";

    startSelected = 0;

    renderStartMenu();
  }
}

//게단전용게임오버
else if (state === "specialGameOver") {

  if (e.key === "Enter") {

    if (endingType === "stair_voice_gameover") {

      screen.textContent =
  `╔════════════════╗
║   GAME OVER    ║
╚════════════════╝

  한계에 다다른 정신은 
  시야가 뒤틀리고
  계단이 끝없이 이어진다.
 

  Enter → 계속`;

      state = "endingScene";
      gameOver = true;
    }

  }

  return;
}

// TRUE END 이후
else if (state === "trueEnding") {

  if (e.key === "Enter") {

    // 🔥 엔딩3 조건 : 시계를 가지고 탈출
    if (trueMemoryEnding) {

      screen.textContent =

`주머니 속 시계 소리가 귓가에 울리기 시작한다

째깍...
째깍...

꺼내 본 시계의 시계 초침이 갑자기 빠르게 흔들린다.

눈부신 빛이 쏟아지고
나는 눈을 감았다 

자명종 소리가 들린다

나는 침대 위에서 눈을 떴다.

...
"여기는.... 내 집??"

"어떻게 된 일이지??"

여기가.. 지금이...

현실이 맞는지 혼란스럽다.

나는 모든 것을 기억한다.

그래, 시작은

괴담 동아리에서 가게 된 폐가였다.

나는 ...

그곳에서 벗어난 것이 맞는가...

[엔딩3 나는 모든 것을 기억한다]

Enter → 계속`;

    }

    // 일반 엔딩2
    else {

      screen.textContent =
`밝은 빛이 쏟아지고
눈을 감았다 뜨니
나는 침대 위다.

악몽을 꾼 거 같다
하지만 내용은 잘 기억이 나지 않는다

출근하기 싫은 내면의 마음이
그저 악몽으로 나타난 걸까?

[엔딩2 악몽에서 벗어나다]

Enter → 계속`;

    }

    state = "endingScene";
  }
}
// 엔딩 후 크레딧
else if (state === "endingScene") {

  if (e.key === "Enter") {

    screen.textContent =
`══════════════════════

  만든 사람 : 나
  고생한 사람 : 나
  ChatGPT 때문에 화병 난 사람 : 나
  도움 : ChatGPT
  바보 : ChatGPT
  
  버그 나면 ChatGPT 탓
  오타 나면 ChatGPT 탓
  내 탓 아님

  첫 게임 완성의 기쁨을 
  집에 있는 
  상추에게 바칩니다

플레이 해주셔서 감사합니다

══════════════════════

Enter → 시작 메뉴로 가기`;

    state = "credits";
  }
}

//

// 크레딧 종료 후 시작 메뉴
else if (state === "credits") {

  if (e.key === "Enter") {

    document.getElementById("top").style.display = "none";

    state = "startMenu";

    startSelected = 0;

    renderStartMenu();
  }
}

//아이템 사용
else if (state === "item") {

  //1번당 벽조사 엔딩
  if (e.key === "Enter") {

    // 벽 조사 후 선택지 활성화
    if (wallInspectTriggered) {

      wallInspectTriggered = false;

      wallChoicesVisible = true;

      state = "room";

      render();

      return;
    }

    state = "room";

    // 실제로 책 퍼즐 화면에서 온 경우만 복귀
    if (inBookshelfPuzzle && !bookPuzzleSolved) {

      state = "bookshelf";

      renderBookshelf();

    } 
    
    else {

      inBookshelfPuzzle = false;

      state = "room";

      render();

    }

  }

}


//}

  
});

/* =========================
   🖱️ 마우스
========================= */
//screen.addEventListener("click", (e) => {
//
//  if (gameOver) return;
//  if (state !== "room") return;

//  const rect = screen.getBoundingClientRect();

//  const style = window.getComputedStyle(screen);
//  const lineHeight = parseInt(style.lineHeight);

//  const y = e.clientY - rect.top;

//  const clickedLine = Math.floor(y / lineHeight);

  // 선택지가 시작되는 줄 번호
//  const firstChoiceLine = 18;

//  const index = clickedLine - firstChoiceLine;

//  if (index >= 0 && index < roomEvents[room].choices.length) {

//    selected = index;

//    render();

//    select();
//  }

//});

/* =========================
   🚀 시작
========================= */
// 시작 메뉴 먼저 보여주기
renderStartMenu();

/* =========================
   📱 모바일 터치 버튼
========================= */

// ↑ 버튼
document.getElementById("btn-up")
.addEventListener("click", () => {

  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "ArrowUp"
    })
  );

});

// ↓ 버튼
document.getElementById("btn-down")
.addEventListener("click", () => {

  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "ArrowDown"
    })
  );

});

// Enter 버튼
document.getElementById("btn-enter")
.addEventListener("click", () => {

  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter"
    })
  );

});

// 라디오 버튼 (H)
document.getElementById("btn-radio")
.addEventListener("click", () => {

  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "h"
    })
  );

});

// 회복약 버튼 (J)
document.getElementById("btn-heal")
.addEventListener("click", () => {

  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "j"
    })
  );

});

// 수첩 버튼 (N)
document.getElementById("btn-note")
.addEventListener("click", () => {

  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "n"
    })
  );

});