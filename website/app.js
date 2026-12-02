const slides = [...document.querySelectorAll(".slide")];
const chapters = [...document.querySelectorAll(".chapters a")];

function renderScores(id) {
  const type = SCORE_TYPES.find((item) => item.id === id);
  document.querySelectorAll("#typeTabs button").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.id) === id);
  });
  const max = Math.max(...type.groups.map((group) => group.pts));
  document.getElementById("scorePanel").innerHTML = `
    <div class="score-head">
      <div>
        <h3>ประเภทที่ ${type.id} ${type.full}</h3>
        <p>${type.def}</p>
      </div>
      <span class="source">${type.file} · รวม 100 คะแนน</span>
    </div>
    <div class="bars">
      ${type.groups.map((group) => `
        <div class="bar-row">
          <span>${group.name}</span>
          <div class="track"><i style="width:${(group.pts / max) * 100}%"></i></div>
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
  button.addEventListener("click", () => renderScores(type.id));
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
document.getElementById("collegeGrid").innerHTML = COLLEGES.map(([name, count, role]) => `
  <article><b>${count}</b><span>${name}</span>${role ? `<em>${role}</em>` : ""}</article>`).join("");

let presenting = false;
let index = 0;
const bar = document.getElementById("presentBar");
const label = document.getElementById("presentLabel");

function showSlide(next) {
  index = (next + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("show", i === index));
  const title = slides[index].querySelector("h1, h2");
  label.textContent = `${index + 1} / ${slides.length} · ${title ? title.textContent.replace(/\s+/g, " ") : ""}`;
  slides[index].scrollIntoView({ block: "start" });
}

function setPresenting(on) {
  presenting = on;
  document.body.classList.toggle("presenting", on);
  bar.hidden = !on;
  if (on) {
    const current = slides.findIndex((slide) => slide.getBoundingClientRect().top >= -40);
    showSlide(current < 0 ? 0 : current);
  } else {
    slides.forEach((slide) => slide.classList.remove("show"));
  }
}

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
  if (event.key === "Escape") setPresenting(false);
});

const observer = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  chapters.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`));
}, { rootMargin: "-20% 0px -60% 0px", threshold: [0.2, 0.5] });
slides.forEach((slide) => observer.observe(slide));

pdfjsLib.GlobalWorkerOptions.workerSrc = "assets/pdfjs/pdf.worker.min.js";

const viewer = document.getElementById("viewer");
const viewerStage = document.getElementById("viewerStage");
const viewerStatus = document.getElementById("viewerStatus");
const viewerPage = document.getElementById("viewerPage");
let pdfDoc = null;
let pageNum = 1;
let scaleMode = 1;
let renderToken = 0;

function closeViewer() {
  viewer.hidden = true;
  document.body.classList.remove("viewer-open");
  pdfDoc = null;
  renderToken += 1;
  viewerStage.innerHTML = "";
}

async function renderPdfPage() {
  if (!pdfDoc) return;
  const token = ++renderToken;
  viewerStatus.textContent = "กำลังจัดหน้า…";
  const page = await pdfDoc.getPage(pageNum);
  if (token !== renderToken) return;
  let scale = scaleMode;
  if (scaleMode === "fit") {
    const base = page.getViewport({ scale: 1 });
    scale = Math.max(0.45, (viewerStage.clientWidth - 64) / base.width);
  }
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(viewport.width * ratio);
  canvas.height = Math.floor(viewport.height * ratio);
  canvas.style.width = `${viewport.width}px`;
  canvas.style.height = `${viewport.height}px`;
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  await page.render({ canvasContext: context, viewport }).promise;
  if (token !== renderToken) return;
  viewerStage.innerHTML = "";
  viewerStage.appendChild(canvas);
  viewerPage.textContent = `หน้า ${pageNum} / ${pdfDoc.numPages}`;
  viewerStatus.textContent = "";
}

async function openPdf(url, title) {
  document.getElementById("viewerTitle").textContent = title;
  viewer.hidden = false;
  document.body.classList.add("viewer-open");
  viewerStage.innerHTML = "";
  viewerStatus.textContent = "กำลังเปิดเอกสาร…";
  viewerPage.textContent = "–";
  pageNum = 1;
  try {
    pdfDoc = await pdfjsLib.getDocument({ url }).promise;
    await renderPdfPage();
  } catch (error) {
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
  renderPdfPage();
});

document.getElementById("pagePrev").addEventListener("click", () => {
  if (!pdfDoc || pageNum <= 1) return;
  pageNum -= 1;
  renderPdfPage();
});
document.getElementById("pageNext").addEventListener("click", () => {
  if (!pdfDoc || pageNum >= pdfDoc.numPages) return;
  pageNum += 1;
  renderPdfPage();
});
document.getElementById("viewerClose").addEventListener("click", closeViewer);
