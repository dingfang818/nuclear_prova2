let table;
let groupedData = {};
let years = [];

const RADIUS = 500;
const Z_SCALE = 0.5;
const Y_STEP = 250;

const COUNTRY_CIRCLE_RADIUS_MIN = 4;   // 最小圆球半径
const COUNTRY_CIRCLE_RADIUS_MAX = 12;  // 最大圆球半径

const DASH_RADIUS = 2;
const DASH_COUNT = 120;

let angleOffset = 0.2;
let dashOffset = 0;
let scrollY = 0;
let targetScrollY = 0;

const LAYER_COLORS = [
  [180, 16, 18],
  [231, 214, 109],
  [254, 46, 43],
  [197, 156, 232],
  [189, 221, 88],
  [124, 119, 26],
];

let rotX = 0, rotY = 0;
let prevMouseX, prevMouseY;
let yearDivs = [];
let maxDataCount = 0;  // 用于动态半径映射

function preload() {
  table = loadTable("dataset.csv", "csv", "header");
}

function setup() {
  document.body.style.margin = '0';
  document.body.style.padding = '0';
  document.body.style.overflow = 'hidden';
  
  createCanvas(windowWidth, windowHeight, WEBGL);
  angleMode(DEGREES);
  
  processData();

  // 创建年份 DOM 元素
  for (let i = 0; i < years.length; i++) {
    const div = createDiv(years[i]);
    div.style("position", "absolute");
    div.style("font-size", "32px");
    div.style("font-family", "Arial");
    div.style("pointer-events", "none");
    div.style("margin", "0");
    div.style("padding", "0");
    yearDivs.push(div);
  }
}

function processData() {
  let yearSet = new Set();
  maxDataCount = 0;
  for (let r = 0; r < table.getRowCount(); r++) {
    const y = table.getString(r, "year");
    if (!groupedData[y]) groupedData[y] = [];
    groupedData[y].push(table.getRow(r)); // 每行数据一个圆球
    yearSet.add(y);
  }
  years = Array.from(yearSet).map(Number).sort((a,b) => a-b);

  // 找出最大数据量，用于半径映射
  for (let i = 0; i < years.length; i++) {
    const count = groupedData[years[i]].length;
    if (count > maxDataCount) maxDataCount = count;
  }
}

function draw() {
  background(0);

  // 平滑滚动
  const scrollSpeed = 0.1;
  scrollY = lerp(scrollY, targetScrollY, scrollSpeed);

  const halfHeight = height / 2;
  const contentHeight = years.length * Y_STEP;
  targetScrollY = constrain(targetScrollY, 0, max(0, contentHeight - halfHeight - Y_STEP/2));

  // ---------------- 3D 圆环 ----------------
  push();
  rotateX(rotX);
  rotateY(rotY);

  for (let i = 0; i < years.length; i++) {
    const year = years[i];
    const rows = groupedData[year];
    const num = rows.length;
    const col = LAYER_COLORS[i % LAYER_COLORS.length];

    const y3D = i * Y_STEP - scrollY;

    push();
    translate(0, y3D, 0);

    // 背景虚线圆环
    noStroke();
    fill(col[0], col[1], col[2], 150);
    for (let j = 0; j < DASH_COUNT; j++) {
      const ang = j * 360 / DASH_COUNT + dashOffset;
      const x = RADIUS * cos(ang);
      const z = RADIUS * sin(ang) * Z_SCALE;
      push();
      translate(x, 0, z);
      sphere(DASH_RADIUS);
      pop();
    }

    // 小球（动态半径）
    fill(col[0], col[1], col[2]);
    const step = 360 / num;
    for (let idx = 0; idx < num; idx++) {
      const ang = idx * step + angleOffset;
      const x = RADIUS * cos(ang);
      const z = RADIUS * sin(ang) * Z_SCALE;

      // 动态半径：数据量多 -> 半径小，数据量少 -> 半径大
      const radius = map(num, 1, maxDataCount, COUNTRY_CIRCLE_RADIUS_MAX, COUNTRY_CIRCLE_RADIUS_MIN);

      push();
      translate(x, 0, z);
      sphere(radius);
      pop();
    }

    pop();
  }
  pop();

  angleOffset += 0.2;
  dashOffset += 0.1;

  // ---------------- 右侧年份 DOM ----------------
  const textOffset = 60;
  for (let i = 0; i < yearDivs.length; i++) {
    const yScreen = halfHeight + i * Y_STEP - scrollY;
    if (yScreen > -50 && yScreen < height + 50) {
      const col = LAYER_COLORS[i % LAYER_COLORS.length];
      yearDivs[i].style("color", `rgb(${col[0]},${col[1]},${col[2]})`);
      const divWidth = yearDivs[i].elt.offsetWidth;
      yearDivs[i].position(min(width - divWidth - textOffset, width - 10), yScreen);
      yearDivs[i].show();
    } else {
      yearDivs[i].hide();
    }
  }
}

function mouseWheel(e) {
  targetScrollY += e.delta * 0.3;
  return false;
}

function mousePressed() {
  prevMouseX = mouseX;
  prevMouseY = mouseY;
}

function mouseDragged() {
  const dx = mouseX - prevMouseX;
  const dy = mouseY - prevMouseY;
  rotY += dx * 0.5;
  rotX += dy * 0.5;
  prevMouseX = mouseX;
  prevMouseY = mouseY;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
