// ===== Firebase 설정: screen과 똑같은 내용으로 교체하세요 =====
const firebaseConfig = {
  apiKey: "AIzaSyCLPeE3xiUkEqOz486zzJSWFQA6FgDHQ90",
  authDomain: "fish-34f07.firebaseapp.com",
  databaseURL: "https://fish-34f07-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "fish-34f07",
  storageBucket: "fish-34f07.firebasestorage.app",
  messagingSenderId: "316709909743",
  appId: "1:316709909743:web:3e87a7a74f4e8b9bdd571a"
};

let db = null;
let fbError = "";
try {
  firebase.initializeApp(firebaseConfig);
  db = firebase.database();
} catch (e) {
  fbError = e.message;
}

// 전송 결과를 화면 맨 아래에 보여줍니다
let sendStatus = "아직 안 보냄";

// ===== 버튼 =====
let buttonX = 180;
let buttonY = 260;
let buttonH = 14; // 버튼이 눌리는 깊이
let buttonRadius = 70;
let buttonDownAt = -1000;

// ===== 슬라이더 =====
let sliderStartX = 50;
let sliderEndX = 310;
let sliderY = 470;
let handleRadius = 26;
let handleX = 50;
let dragging = false;
let lastSent = -1;

function setup() {
  createCanvas(360, 640);
}

function draw() {
  background(180, 225, 245);

  noStroke();
  fill(40, 100, 140);
  textAlign(CENTER, CENTER);
  textSize(22);
  text("물고기 컨트롤러", width / 2, 50);

  // 버튼 (누르면 아래로 눌림)
  let down = millis() - buttonDownAt < 150;
  let top = down ? 0 : buttonH;
  fill(200, 100, 40);
  ellipse(buttonX, buttonY, buttonRadius * 2);
  fill(255, 145, 65);
  ellipse(buttonX, buttonY - top, buttonRadius * 2);
  fill(255);
  textSize(20);
  text("한 단계!", buttonX, buttonY - top);

  // 슬라이더 안내
  let stage = constrain(floor(map(handleX, sliderStartX, sliderEndX, 0, 100) / 20), 0, 4);
  fill(40, 100, 140);
  textSize(16);
  text("드래그해서 물고기 움직이기", width / 2, sliderY - 80);
  textSize(28);
  text("단계 " + stage, width / 2, sliderY - 45);

  // 슬라이더 막대
  stroke(255);
  strokeWeight(10);
  line(sliderStartX, sliderY, sliderEndX, sliderY);

  // 5단계 눈금
  strokeWeight(3);
  for (let i = 0; i <= 5; i++) {
    let tx = map(i, 0, 5, sliderStartX, sliderEndX);
    line(tx, sliderY + 22, tx, sliderY + 34);
  }

  // 손잡이
  noStroke();
  fill(255, 175, 75);
  ellipse(handleX, sliderY, handleRadius * 2);

  // 전송 상태 (확인용)
  fill(40, 100, 140);
  textSize(13);
  if (fbError !== "") {
    fill(200, 0, 0);
    text("⚠ " + fbError, width / 2, 590);
  } else if (firebaseConfig.databaseURL.includes("여기에")) {
    fill(200, 0, 0);
    text("⚠ firebaseConfig를 아직 안 바꿈", width / 2, 590);
  } else {
    text("전송: " + sendStatus, width / 2, 590);
  }
}

function mousePressed() {
  // 버튼을 눌렀을 때 → 한 단계 올리기 신호 보내기
  if (dist(mouseX, mouseY, buttonX, buttonY - buttonH) < buttonRadius) {
    buttonDownAt = millis();
    sendGrow();
  }

  // 슬라이더를 눌렀을 때 (손가락으로 잡기 쉽게 범위를 넉넉하게)
  if (
    mouseX > sliderStartX - handleRadius &&
    mouseX < sliderEndX + handleRadius &&
    mouseY > sliderY - handleRadius * 2 &&
    mouseY < sliderY + handleRadius * 2
  ) {
    dragging = true;
    moveHandle();
  }
  return false;
}

function mouseDragged() {
  if (dragging) {
    moveHandle(); // 손가락이 막대 위아래로 벗어나도 계속 따라감
  }
  return false;
}

function mouseReleased() {
  dragging = false;
  return false;
}

function moveHandle() {
  handleX = constrain(mouseX, sliderStartX, sliderEndX);
  sendSlider();
}

// ===== Firebase로 보내기 =====
function sendGrow() {
  if (db === null) return;
  db.ref("fish/clicks")
    .set(firebase.database.ServerValue.increment(1))
    .then(() => {
      sendStatus = "버튼 성공 ✅";
    })
    .catch((e) => {
      sendStatus = "실패 ❌ " + e.message;
    });
}

function sendSlider() {
  if (db === null) return;
  let value = round(map(handleX, sliderStartX, sliderEndX, 0, 100));
  if (value !== lastSent) {
    lastSent = value;
    db.ref("fish/slider")
      .set(value)
      .then(() => {
        sendStatus = "슬라이더 " + value + " 성공 ✅";
      })
      .catch((e) => {
        sendStatus = "실패 ❌ " + e.message;
      });
  }
}
