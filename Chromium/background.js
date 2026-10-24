// Image Saver - background script
importScripts("encoders.js");

const PARENT_ID = "is-parent";
const COMMON_FORMATS = [
  { id: "png",  title: "Save as PNG (lossless)" },
  { id: "jpg",  title: "Save as JPG (max quality)" },
  { id: "webp", title: "Save as WebP (max quality)" },
  { id: "pdf",  title: "Save as PDF" },
  { id: "orig", title: "Save original file" }
];
const ADVANCED_FORMATS = [
  { id: "bmp",  title: "BMP (Bitmap, with transparency)" },
  { id: "tiff", title: "TIFF (uncompressed, lossless)" },
  { id: "ico",  title: "ICO (multi-size icon, up to 256px)" },
  { id: "gif",  title: "GIF (256 colors, static)" },
  { id: "tga",  title: "TGA (Targa, 32-bit)" },
  { id: "qoi",  title: "QOI (modern lossless)" },
  { id: "ppm",  title: "PPM (Netpbm, no transparency)" }
];
const ADVANCED_IDS = ADVANCED_FORMATS.map((f) => f.id);
const MIME = {
  bmp: "image/bmp", tiff: "image/tiff", ico: "image/x-icon", gif: "image/gif",
  tga: "image/x-tga", qoi: "image/qoi", ppm: "image/x-portable-pixmap"
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: PARENT_ID, title: "Image Saver", contexts: ["image"] });
    for (const f of COMMON_FORMATS) {
      chrome.contextMenus.create({ id: "is-" + f.id, parentId: PARENT_ID, title: f.title, contexts: ["image"] });
    }
    chrome.contextMenus.create({ id: "is-sep", parentId: PARENT_ID, type: "separator", contexts: ["image"] });
    chrome.contextMenus.create({ id: "is-advanced", parentId: PARENT_ID, title: "Advanced", contexts: ["image"] });
    for (const f of ADVANCED_FORMATS) {
      chrome.contextMenus.create({ id: "is-" + f.id, parentId: "is-advanced", title: f.title, contexts: ["image"] });
    }
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const id = String(info.menuItemId);
  if (!id.startsWith("is-") || ["is-parent", "is-sep", "is-advanced"].includes(id)) return;
  const format = id.slice(3);
  try {
    await handleSave(info.srcUrl, format, tab);
  } catch (err) {
    console.error("Image Saver:", err);
    // Last resort: let the browser download the original file
    chrome.downloads.download({ url: info.srcUrl, saveAs: false });
  }
});

async function handleSave(srcUrl, format, tab) {
  const baseName = getBaseName(srcUrl);

  if (format === "orig") {
    await chrome.downloads.download({ url: srcUrl, saveAs: false });
    return;
  }

  const blob = await fetchImageBlob(srcUrl, tab);

  // SVG can't be rasterized inside a background script, so keep it as-is
  if (blob.type.includes("svg")) {
    await downloadBlob(blob, baseName + ".svg");
    return;
  }

  const bitmap = await createImageBitmap(blob);
  const { width, height } = bitmap;
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Formats without transparency get a white background
  if (format === "jpg" || format === "pdf") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  if (format === "png") {
    await downloadBlob(await canvas.convertToBlob({ type: "image/png" }), baseName + ".png");
  } else if (format === "jpg") {
    await downloadBlob(await canvas.convertToBlob({ type: "image/jpeg", quality: 1 }), baseName + ".jpg");
  } else if (format === "webp") {
    await downloadBlob(await canvas.convertToBlob({ type: "image/webp", quality: 1 }), baseName + ".webp");
  } else if (format === "pdf") {
    const jpeg = await canvas.convertToBlob({ type: "image/jpeg", quality: 1 });
    const jpegBytes = new Uint8Array(await jpeg.arrayBuffer());
    const pdfBytes = buildPdf(jpegBytes, width, height);
    await downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), baseName + ".pdf");
  } else if (ADVANCED_IDS.includes(format)) {
    await saveAdvanced(format, canvas, baseName);
  }
}

// ---------- Advanced formats ----------

async function saveAdvanced(format, canvas, baseName) {
  let bytes;
  if (format === "ico") {
    bytes = await buildIco(canvas);
  } else {
    const imageData = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    if (format === "bmp") bytes = encodeBMP(imageData);
    else if (format === "tiff") bytes = encodeTIFF(imageData);
    else if (format === "tga") bytes = encodeTGA(imageData);
    else if (format === "qoi") bytes = encodeQOI(imageData);
    else if (format === "ppm") bytes = encodePPM(imageData);
    else if (format === "gif") bytes = encodeGIF(imageData);
  }
  const ext = format === "tiff" ? "tif" : format;
  await downloadBlob(new Blob([bytes], { type: MIME[format] }), baseName + "." + ext);
}

// Builds an .ico containing 16, 32, 48, 64, 128 and 256 px versions
async function buildIco(source) {
  const list = [];
  for (const s of [16, 32, 48, 64, 128, 256]) {
    const c = new OffscreenCanvas(s, s);
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = "high";
    const scale = Math.min(s / source.width, s / source.height);
    const dw = Math.max(1, Math.round(source.width * scale));
    const dh = Math.max(1, Math.round(source.height * scale));
    x.drawImage(source, (s - dw) / 2, (s - dh) / 2, dw, dh);
    const png = await c.convertToBlob({ type: "image/png" });
    list.push({ size: s, png: new Uint8Array(await png.arrayBuffer()) });
  }
  return encodeICO(list);
}

// ---------- Fetching ----------

async function fetchImageBlob(url, tab) {
  try {
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.blob();
  } catch (e) {
    // Fallback (e.g. blob: URLs or hotlink protection): fetch from inside the page
    if (!tab || !tab.id) throw e;
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      args: [url],
      func: async (u) => {
        const r = await fetch(u);
        const b = await r.blob();
        return await new Promise((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result);
          fr.onerror = reject;
          fr.readAsDataURL(b);
        });
      }
    });
    const r = await fetch(result.result);
    return await r.blob();
  }
}

// ---------- Downloading ----------

async function downloadBlob(blob, filename) {
  // Service workers have no URL.createObjectURL, so use a data URL
  const buf = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < buf.length; i += chunk) {
    binary += String.fromCharCode.apply(null, buf.subarray(i, i + chunk));
  }
  const dataUrl = "data:" + (blob.type || "application/octet-stream") + ";base64," + btoa(binary);
  await chrome.downloads.download({ url: dataUrl, filename, saveAs: false });
}

function getBaseName(url) {
  try {
    if (url.startsWith("data:") || url.startsWith("blob:")) return "image";
    const path = new URL(url).pathname;
    let name = decodeURIComponent(path.split("/").pop() || "image");
    name = name.replace(/\.[a-z0-9]{2,5}$/i, "");
    name = name.replace(/[^\w\u0600-\u06FF\- ]+/g, "_").slice(0, 80);
    return name || "image";
  } catch {
    return "image";
  }
}

// ---------- Minimal PDF writer (embeds a JPEG at full resolution) ----------

function buildPdf(jpegBytes, w, h) {
  const enc = new TextEncoder();
  const pw = +(w * 0.75).toFixed(2); // px -> pt at 96 dpi
  const ph = +(h * 0.75).toFixed(2);
  const chunks = [];
  const offsets = [];
  let pos = 0;

  const push = (data) => {
    const bytes = typeof data === "string" ? enc.encode(data) : data;
    chunks.push(bytes);
    pos += bytes.length;
  };
  const beginObj = (n) => { offsets[n] = pos; push(n + " 0 obj\n"); };

  push("%PDF-1.4\n");

  beginObj(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  beginObj(2);
  push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  beginObj(3);
  push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);

  beginObj(4);
  push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
  push(jpegBytes);
  push("\nendstream\nendobj\n");

  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  beginObj(5);
  push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);

  const xrefPos = pos;
  let xref = "xref\n0 6\n0000000000 65535 f \n";
  for (let i = 1; i <= 5; i++) xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  push(xref);
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  const out = new Uint8Array(pos);
  let p = 0;
  for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}
