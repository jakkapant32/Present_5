const slides = [...document.querySelectorAll(".slide")];
const menuLinks = [...document.querySelectorAll("#menuPanel a")];

function renderScores(id) {
  const type = SCORE_TYPES.find((item) => item.id === id);
  document.querySelectorAll("#typeTabs button").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.id) === id);
  });
  const max = Math.max(...type.groups.map((group) => group.pts));
  document.getElementById("scorePanel").innerHTML = `
    <div class="score-head">
      <div>
        <h3>ประเภทที่ ${type.id} ${type.short}</h3>
      </div>
      <span class="source">${type.file} · รวม 100 คะแนน</span>
    </div>
    <div class="bars">
      ${type.groups.map((group, index) => `
        <div class="bar-row">
          <span>${group.name}</span>
          <div class="track"><i style="width:${(group.pts / max) * 100}%;animation-delay:${index * 70}ms"></i></div>
          <b>${group.pts}</b>
        </div>`).join("")}
    </div>
  `;
}

const tabs = document.getElementById("typeTabs");
SCORE_TYPES.forEach((type) => {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.id = type.id;
  button.textContent = `${type.id} ${type.short}`;
  button.addEventListener("click", () => {
    renderScores(type.id);
    playBars(document.getElementById("scorePanel"));
  });
  tabs.appendChild(button);
});
renderScores(1);

const COLLEGES = [
  ["วิทยาลัยเทคนิคขอนแก่น", "12", "ประธาน"],
  ["วิทยาลัยเทคนิคนครขอนแก่น", "10", ""],
  ["วิทยาลัยเทคนิคชุมแพ", "16", ""],
  ["วิทยาลัยเทคนิคน้ำพอง", "7", ""],
  ["วิทยาลัยการอาชีพพล", "8", ""],
  ["วิทยาลัยการอาชีพกระนวน", "10", ""],
  ["วิทยาลัยการอาชีพบ้านไผ่", "9", ""],
  ["วิทยาลัยการอาชีพขอนแก่น", "12", ""],
  ["วิทยาลัยเกษตรและเทคโนโลยีขอนแก่น", "0", ""],
  ["วิทยาลัยการอาชีพหนองสองห้อง", "3", ""],
  ["วิทยาลัยเทคโนโลยีเกษตรอุตสาหกรรมชั้นสูงขอนแก่น", "4", ""],
  ["วิทยาลัยอาชีวศึกษาขอนแก่น", "19", "เจ้าภาพ"]
];
const TYPES = [
  ["เกษตร", 20],
  ["AI", 15],
  ["พลังงาน", 13],
  ["อาหาร", 13],
  ["สุขภาพ", 9],
  ["พาณิชย์", 35],
  ["หุ่นยนต์", 5]
];
const COLORS = ["#12315c", "#1d4e89", "#2a6fbb", "#4c8ed6", "#0f766e", "#14b8a6", "#94a3b8"];

function rankChart(target, rows) {
  const max = Math.max(...rows.map((row) => row[1]), 1);
  const bars = rows.map(([label, value], index) => `
    <div class="rank">
      <span>${label}</span>
      <div class="rank-track"><i style="width:${(value / max) * 100}%;animation-delay:${index * 45}ms"></i></div>
      <b>${value}</b>
    </div>`).join("");
  document.getElementById(target).innerHTML = `<div class="ranks">${bars}</div>`;
}

function columnChart(target, rows) {
  const max = Math.max(...rows.map((row) => row[1]), 1);
  const width = 920;
  const height = 320;
  const slot = width / rows.length;
  const bars = rows.map(([label, value], index) => {
    const barHeight = (value / max) * 220;
    const x = index * slot + slot * 0.22;
    const y = 250 - barHeight;
    return `<g>
      <rect x="${x}" y="${y}" width="${slot * 0.56}" height="${barHeight}" rx="8" fill="${COLORS[index % COLORS.length]}" style="animation-delay:${index * 70}ms"/>
      <text x="${x + slot * 0.28}" y="${y - 8}" text-anchor="middle" class="cv">${value}</text>
      <text x="${x + slot * 0.28}" y="286" text-anchor="middle" class="cl">${label}</text>
    </g>`;
  }).join("");
  document.getElementById(target).innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img">${bars}<line x1="0" y1="250" x2="${width}" y2="250" class="axis"/></svg>`;
}

function donutChart(target, rows) {
  const total = rows.reduce((sum, row) => sum + row[1], 0);
  const radius = 68;
  const length = 2 * Math.PI * radius;
  let cursor = 0;
  const segments = rows.map(([label, value], index) => {
    const piece = (value / total) * length;
    const circle = `<circle cx="90" cy="90" r="${radius}" fill="none" stroke="${COLORS[index]}" stroke-width="24" stroke-dasharray="${piece} ${length - piece}" stroke-dashoffset="${-cursor}" transform="rotate(-90 90 90)"/>`;
    cursor += piece;
    return circle;
  }).join("");
  const legend = rows.map(([label, value], index) => `
    <li><i style="background:${COLORS[index]}"></i><span>${label}</span><b>${value}</b><em>${Math.round((value / total) * 100)}%</em></li>`).join("");
  document.getElementById(target).innerHTML = `
    <div class="donut">
      <svg viewBox="0 0 180 180">${segments}
        <text x="90" y="86" text-anchor="middle" class="dt">${total}</text>
        <text x="90" y="108" text-anchor="middle" class="ds">ผลงาน</text>
      </svg>
      <ul>${legend}</ul>
    </div>`;
}

function playBars(root) {
  (root || document).querySelectorAll(".chart, .bars").forEach((el) => {
    el.classList.remove("grow");
    void el.offsetWidth;
    el.classList.add("grow");
  });
}
rankChart("collegeChart", COLLEGES.map(([name, count]) => [name.replace("วิทยาลัย", "").trim(), Number(count)]).sort((a, b) => b[1] - a[1]));
donutChart("typeChart", TYPES);
columnChart("registerChart", TYPES.map(([name], index) => [`ประเภท ${index + 1}`, TYPES[index][1]]));

let presenting = false;
let index = 0;
const bar = document.getElementById("presentBar");
const label = document.getElementById("presentLabel");

function showPage(id, immediate) {
  const slide = document.getElementById(id);
  if (!slide) return;
  slides.forEach((item) => item.classList.toggle("active", item === slide));
  index = slides.indexOf(slide);
  menuLinks.forEach((link) => {
    const on = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("active", on);
    if (on) menuBtn.textContent = link.textContent;
  });
  const short = slide.id === "cover" ? "หน้าแรก" : (slide.querySelector("h2")?.textContent || "");
  label.textContent = `${index + 1} / ${slides.length} · ${short}`;
  if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
  window.scrollTo(0, 0);
  if (!immediate) document.body.classList.add("moving");
  playBars(slide);
}

function showSlide(next) {
  showPage(slides[(next + slides.length) % slides.length].id);
}

function setPresenting(on) {
  if (on === presenting) return;
  presenting = on;
  document.body.classList.toggle("presenting", on);
  bar.hidden = !on;
  fullBtn.hidden = !on;
  showPage(slides[index].id);
}

const fullBtn = document.getElementById("fullBtn");
function paintFullBtn() {
  const on = !!document.fullscreenElement;
  fullBtn.classList.toggle("on", on);
  fullBtn.title = on ? "ออกจากเต็มจอ" : "เต็มจอ";
  fullBtn.setAttribute("aria-label", fullBtn.title);
  fullBtn.innerHTML = on
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v5H9M20 9v5h-5M4 15v-5h5M20 15v-5h-5"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>';
}
fullBtn.addEventListener("click", () => {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
});
document.addEventListener("fullscreenchange", paintFullBtn);

document.getElementById("presentBtn").addEventListener("click", () => setPresenting(true));
document.getElementById("exitBtn").addEventListener("click", () => setPresenting(false));
document.getElementById("prevBtn").addEventListener("click", () => showSlide(index - 1));
document.getElementById("nextBtn").addEventListener("click", () => showSlide(index + 1));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !viewer.hidden) {
    closeViewer();
    return;
  }
  if (!presenting && (event.key === "ArrowRight" || event.key === "PageDown")) return;
  if (event.key === "f" || event.key === "F") setPresenting(!presenting);
  if (!presenting) return;
  if (event.key === "ArrowRight" || event.key === "PageDown") showSlide(index + 1);
  if (event.key === "ArrowLeft" || event.key === "PageUp") showSlide(index - 1);
  if (event.key === "Escape") {
    if (document.fullscreenElement) return;
    setPresenting(false);
  }
});

const menuBtn = document.getElementById("menuBtn");
const menuPanel = document.getElementById("menuPanel");
function setMenu(open) {
  menuPanel.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
}
document.querySelector(".brand").addEventListener("click", () => showPage("cover"));
menuBtn.addEventListener("click", () => setMenu(menuPanel.hidden));
menuLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("click", (event) => {
  if (!event.target.closest(".menu")) setMenu(false);
});

menuLinks.forEach((link) => link.addEventListener("click", (event) => {
  event.preventDefault();
  showPage(link.getAttribute("href").slice(1));
  setMenu(false);
}));
const savedPage = location.hash.slice(1);
showPage(document.getElementById(savedPage) ? savedPage : "cover", true);

pdfjsLib.GlobalWorkerOptions.workerSrc = "assets/pdfjs/pdf.worker.min.js";

const viewer = document.getElementById("viewer");
const viewerStage = document.getElementById("viewerStage");
const viewerStatus = document.getElementById("viewerStatus");
const viewerPage = document.getElementById("viewerPage");
let pdfDoc = null;
let loadingTask = null;
let scaleMode = 1;
let renderToken = 0;
let viewerJob = 0;

function closeViewer() {
  viewerJob += 1;
  renderToken += 1;
  if (loadingTask) {
    loadingTask.destroy();
    loadingTask = null;
  }
  viewer.hidden = true;
  document.body.classList.remove("viewer-open");
  pdfDoc = null;
  viewerStage.innerHTML = "";
  viewerStatus.textContent = "";
}

function readAnchor() {
  const stageTop = viewerStage.getBoundingClientRect().top;
  const items = [...viewerStage.children];
  for (let index = 0; index < items.length; index += 1) {
    const rect = items[index].getBoundingClientRect();
    if (rect.bottom > stageTop + 12) {
      return { page: index, ratio: rect.height ? (stageTop - rect.top) / rect.height : 0 };
    }
  }
  return { page: 0, ratio: 0 };
}

function applyAnchor(anchor) {
  const item = viewerStage.children[anchor.page];
  if (!item) return;
  const stageTop = viewerStage.getBoundingClientRect().top;
  const rect = item.getBoundingClientRect();
  viewerStage.scrollTop += rect.top - stageTop + anchor.ratio * rect.height;
}

async function paintPage(number, scale, ratio, slot) {
  const page = await pdfDoc.getPage(number);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width * ratio);
  canvas.height = Math.floor(viewport.height * ratio);
  canvas.style.width = `${viewport.width}px`;
  canvas.style.height = `${viewport.height}px`;
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  slot.replaceChildren(canvas);
  slot.style.height = "";
  await page.render({ canvasContext: context, viewport }).promise;
}

async function renderPdfPage(keepPlace) {
  if (!pdfDoc) return;
  const token = ++renderToken;
  const anchor = keepPlace ? readAnchor() : { page: 0, ratio: 0 };
  const sample = await pdfDoc.getPage(1);
  if (token !== renderToken) return;
  let scale = scaleMode;
  if (scaleMode === "fit") {
    const base = sample.getViewport({ scale: 1 });
    scale = Math.max(0.5, (viewerStage.clientWidth - 48) / base.width);
  }
  const ratio = pdfDoc.numPages > 12 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  const probe = sample.getViewport({ scale });
  const start = Math.min(Math.max(anchor.page, 0), pdfDoc.numPages - 1);
  viewerStage.innerHTML = "";
  const slots = [];
  for (let index = 0; index < pdfDoc.numPages; index += 1) {
    const slot = document.createElement("div");
    slot.className = "page-slot";
    slot.style.width = `${probe.width}px`;
    slot.style.height = `${probe.height}px`;
    viewerStage.appendChild(slot);
    slots.push(slot);
  }
  viewerPage.textContent = `ทั้งหมด ${pdfDoc.numPages} หน้า`;
  viewerStatus.textContent = `กำลังดึงหน้า ${start + 1} จาก ${pdfDoc.numPages}`;
  await paintPage(start + 1, scale, ratio, slots[start]);
  if (token !== renderToken) return;
  applyAnchor({ page: start, ratio: anchor.ratio || 0 });
  for (let number = 1; number <= pdfDoc.numPages; number += 1) {
    if (number === start + 1) continue;
    if (token !== renderToken) return;
    viewerStatus.textContent = `กำลังดึงหน้า ${number} จาก ${pdfDoc.numPages}`;
    await paintPage(number, scale, ratio, slots[number - 1]);
  }
  if (token !== renderToken) return;
  viewerStatus.textContent = "";
  applyAnchor({ page: start, ratio: anchor.ratio || 0 });
}

async function openPdf(url, title) {
  const job = ++viewerJob;
  renderToken += 1;
  if (loadingTask) loadingTask.destroy();
  scaleMode = 1;
  document.querySelectorAll("#scales button").forEach((item) => item.classList.toggle("on", item.dataset.scale === "1"));
  document.getElementById("viewerTitle").textContent = title;
  viewer.hidden = false;
  document.body.classList.add("viewer-open");
  viewerStage.innerHTML = "";
  viewerStatus.textContent = "กำลังเปิดเอกสาร…";
  viewerPage.textContent = "–";
  loadingTask = pdfjsLib.getDocument({ url });
  try {
    pdfDoc = await loadingTask.promise;
    if (job !== viewerJob) return;
    await renderPdfPage();
  } catch (error) {
    if (job !== viewerJob || viewer.hidden) return;
    viewerStatus.textContent = "เปิดเอกสารในตัวดูไม่ได้ กำลังเปิดไฟล์ต้นฉบับแทน";
    window.open(url, "_blank");
  }
}

document.querySelectorAll(".btn.pdf").forEach((button) => {
  button.addEventListener("click", () => openPdf(button.dataset.pdf, button.dataset.title));
});

document.getElementById("scales").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  scaleMode = button.dataset.scale === "fit" ? "fit" : Number(button.dataset.scale);
  document.querySelectorAll("#scales button").forEach((item) => item.classList.toggle("on", item === button));
  renderPdfPage(true);
});

document.getElementById("viewerClose").addEventListener("click", closeViewer);
