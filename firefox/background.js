// Image Saver - background script
// encoders.js is loaded before this file (see manifest.json)

const PARENT_ID = "is-parent";
const COMMON_FORMATS = [
  { id: "png",  title: "Save as PNG (lossless)" },
  { id: "jpg",  title: "Save as JPG (max quality)" },
  { id: "webp", title: "Save as WebP (max quality)" },
  { id: "pdf",  title: "Save as PDF" },
  { id: "orig", title: "Save original file" },
  { id: "copy", title: "Copy image" }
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

const MENU_CONTEXTS = ["image", "page", "link"];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: PARENT_ID, title: "Image Saver", contexts: MENU_CONTEXTS });
    for (const f of COMMON_FORMATS) {
      chrome.contextMenus.create({ id: "is-" + f.id, parentId: PARENT_ID, title: f.title, contexts: MENU_CONTEXTS });
    }
    chrome.contextMenus.create({ id: "is-sep", parentId: PARENT_ID, type: "separator", contexts: MENU_CONTEXTS });
    chrome.contextMenus.create({ id: "is-advanced", parentId: PARENT_ID, title: "Advanced", contexts: MENU_CONTEXTS });
    for (const f of ADVANCED_FORMATS) {
      chrome.contextMenus.create({ id: "is-" + f.id, parentId: "is-advanced", title: f.title, contexts: MENU_CONTEXTS });
    }
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const id = String(info.menuItemId);
  if (!id.startsWith("is-") || ["is-parent", "is-sep", "is-advanced"].includes(id)) return;
  const format = id.slice(3);
  try {
    await handleSave(info.srcUrl, format, tab, info.frameId);
  } catch (err) {
    console.error("Image Saver:", err);
    if (info.srcUrl && format !== "copy") {
      // Last resort: let the browser download the original file
      chrome.downloads.download({ url: info.srcUrl, saveAs: false }).catch(() => {});
    }
  }
});

async function saveOriginalUrl(url, baseName, tab, frameId) {
  if (url.startsWith("blob:") || url.startsWith("data:")) {
    const blob = await fetchImageBlob(url, tab, frameId);
    const ext = mimeToExt(blob.type);
    await downloadBlob(blob, baseName + (ext ? "." + ext : ""));
  } else {
    await chrome.downloads.download({ url, saveAs: false });
  }
}

async function handleSave(srcUrl, format, tab, frameId) {
  let effectiveUrl = srcUrl;
  let blob;

  if (effectiveUrl) {
    if (format === "orig") {
      await saveOriginalUrl(effectiveUrl, getBaseName(effectiveUrl), tab, frameId);
      return;
    }
    blob = await fetchImageBlob(effectiveUrl, tab, frameId);
  } else {
    const extracted = await extractPageImage(tab, frameId);
    if (!extracted) return;
    if (extracted.kind === "svg") {
      blob = new Blob([extracted.text], { type: "image/svg+xml" });
      if (format === "orig") {
        await downloadBlob(blob, "image.svg");
        return;
      }
      effectiveUrl = "image.svg";
    } else {
      effectiveUrl = extracted.url;
      if (format === "orig") {
        await saveOriginalUrl(effectiveUrl, getBaseName(effectiveUrl), tab, frameId);
        return;
      }
      blob = await fetchImageBlob(effectiveUrl, tab, frameId);
    }
  }

  const baseName = getBaseName(effectiveUrl);

  if (format === "copy") {
    await copyImageToClipboard(blob, effectiveUrl, tab, frameId);
    return;
  }

  if (blob.type.includes("svg") || /\.svg(?:$|\?)/i.test(effectiveUrl)) {
    try {
      blob = await rasterizeSvgBlob(blob, tab, frameId);
    } catch (e) {
      // Fallback if SVG cannot be rasterized (e.g. restricted tab or strict CSP)
      await downloadBlob(blob, baseName + ".svg");
      return;
    }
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

async function fetchImageBlob(url, tab, frameId) {
  try {
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.blob();
  } catch (e) {
    // Fallback (e.g. blob: URLs or hotlink protection): fetch from inside the page
    if (!tab || !tab.id) throw e;
    const target = frameId != null ? { tabId: tab.id, frameIds: [frameId] } : { tabId: tab.id };
    const [result] = await chrome.scripting.executeScript({
      target,
      args: [url],
      func: async (u) => {
        const r = await fetch(u);
        if (!r.ok) throw new Error("HTTP " + r.status);
        const b = await r.blob();
        return await new Promise((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result);
          fr.onerror = reject;
          fr.readAsDataURL(b);
        });
      }
    });
    if (!result || !result.result) throw e;
    const r = await fetch(result.result);
    return await r.blob();
  }
}

async function extractPageImage(tab, frameId) {
  if (!tab || !tab.id) return null;
  const target = frameId != null ? { tabId: tab.id, frameIds: [frameId] } : { tabId: tab.id };
  const [result] = await chrome.scripting.executeScript({
    target,
    func: () => {
      const el = globalThis.__imageSaverTarget;
      if (!el || el.nodeType !== 1) return null;

      const svg = el.closest && el.closest("svg");
      if (svg) {
        const clone = svg.cloneNode(true);
        if (!clone.getAttribute("xmlns")) clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        const style = getComputedStyle(svg);
        clone.style.color = style.color;
        const rect = svg.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (!clone.getAttribute("width")) clone.setAttribute("width", String(rect.width));
          if (!clone.getAttribute("height")) clone.setAttribute("height", String(rect.height));
        }
        return { kind: "svg", text: new XMLSerializer().serializeToString(clone) };
      }

      let cur = el;
      for (let i = 0; i < 10 && cur && cur.nodeType === 1; i++) {
        if (cur.tagName === "IMG" && (cur.currentSrc || cur.src)) {
          return { kind: "url", url: cur.currentSrc || cur.src };
        }
        const bg = getComputedStyle(cur).backgroundImage;
        if (bg && bg !== "none") {
          const m = bg.match(/url\(\s*(['"]?)(.*?)\1\s*\)/i);
          if (m && m[2]) return { kind: "url", url: m[2] };
        }
        cur = cur.parentElement;
      }
      return null;
    }
  });
  return result ? result.result : null;
}

async function rasterizeSvgBlob(svgBlob, tab, frameId) {
  if (!tab || !tab.id) throw new Error("No tab for SVG rasterization");
  const svgText = await svgBlob.text();
  const target = frameId != null ? { tabId: tab.id, frameIds: [frameId] } : { tabId: tab.id };
  const [result] = await chrome.scripting.executeScript({
    target,
    args: [svgText],
    func: async (text) => {
      const doc = new DOMParser().parseFromString(text, "image/svg+xml");
      const svg = doc.documentElement;
      if (!svg || svg.nodeName.toLowerCase() !== "svg") throw new Error("Invalid SVG");

      const parseLen = (val) => {
        if (!val || /%/.test(val)) return 0;
        const n = parseFloat(val);
        return Number.isFinite(n) && n > 0 ? n : 0;
      };
      let w = parseLen(svg.getAttribute("width"));
      let h = parseLen(svg.getAttribute("height"));
      if (w > 0 && h > 0 && !svg.hasAttribute("viewBox")) {
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      }
      if (!w || !h) {
        const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
        if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
          if (!w && !h) { w = vb[2]; h = vb[3]; }
          else if (!w) { w = h * (vb[2] / vb[3]); }
          else { h = w * (vb[3] / vb[2]); }
        }
      }
      const MIN_SVG_DIM = 512;
      if (w > 0 && h > 0) {
        const maxDim = Math.max(w, h);
        if (maxDim < MIN_SVG_DIM) {
          const scale = MIN_SVG_DIM / maxDim;
          w *= scale;
          h *= scale;
        }
      }
      w = Math.max(1, Math.round(w || MIN_SVG_DIM));
      h = Math.max(1, Math.round(h || MIN_SVG_DIM));
      svg.setAttribute("width", String(w));
      svg.setAttribute("height", String(h));

      const serialized = new XMLSerializer().serializeToString(svg);
      const url = URL.createObjectURL(new Blob([serialized], { type: "image/svg+xml;charset=utf-8" }));
      try {
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error("SVG image load failed"));
          img.src = url;
        });
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        return canvas.toDataURL("image/png");
      } finally {
        URL.revokeObjectURL(url);
      }
    }
  });
  if (!result || !result.result) throw new Error("SVG rasterization failed");
  const r = await fetch(result.result);
  return await r.blob();
}

// ---------- Clipboard ----------

async function copyImageToClipboard(blob, effectiveUrl, tab, frameId) {
  if (!tab || !tab.id) throw new Error("No tab for clipboard write");
  const isSvg = blob.type.includes("svg") || /\.svg(?:$|\?)/i.test(effectiveUrl);
  const origType = isSvg ? "image/svg+xml" : (blob.type || "image/png");
  const origDataUrl = await blobToDataUrl(blob);

  let pngDataUrl = origType === "image/png" ? origDataUrl : null;
  if (!pngDataUrl) {
    const rasterBlob = isSvg ? await rasterizeSvgBlob(blob, tab, frameId) : blob;
    if (rasterBlob.type === "image/png") {
      pngDataUrl = await blobToDataUrl(rasterBlob);
    } else {
      const bitmap = await createImageBitmap(rasterBlob);
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      canvas.getContext("2d").drawImage(bitmap, 0, 0);
      bitmap.close();
      pngDataUrl = await blobToDataUrl(await canvas.convertToBlob({ type: "image/png" }));
    }
  }

  const target = frameId != null ? { tabId: tab.id, frameIds: [frameId] } : { tabId: tab.id };
  await chrome.scripting.executeScript({
    target,
    args: [origDataUrl, origType, pngDataUrl],
    func: async (origUrl, mime, pngUrl) => {
      const toBlob = async (u) => await (await fetch(u)).blob();
      const canNative = typeof ClipboardItem.supports === "function"
        ? ClipboardItem.supports(mime)
        : mime === "image/png";
      if (canNative) {
        try {
          const b = await toBlob(origUrl);
          await navigator.clipboard.write([new ClipboardItem({ [mime]: b })]);
          return;
        } catch {
          // Fall back to PNG if the browser rejects the original MIME type
        }
      }
      const pngBlob = await toBlob(pngUrl);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
    }
  });
}

// ---------- Downloading ----------

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(fr.error || new Error("Failed to read blob"));
    fr.readAsDataURL(blob);
  });
}

async function downloadBlob(blob, filename) {
  // Firefox event pages can use blob URLs directly
  const url = URL.createObjectURL(blob);
  try {
    await browser.downloads.download({ url, filename, saveAs: false });
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}

function mimeToExt(mime) {
  const sub = (mime || "").split(";")[0].split("/")[1] || "";
  if (sub === "jpeg") return "jpg";
  if (sub === "svg+xml") return "svg";
  if (sub === "x-icon" || sub === "vnd.microsoft.icon") return "ico";
  return sub.replace(/[^a-z0-9]/gi, "").slice(0, 8);
}

function getBaseName(url) {
  try {
    if (url.startsWith("data:") || url.startsWith("blob:")) return "image";
    const path = new URL(url).pathname;
    let name = decodeURIComponent(path.split("/").pop() || "image");
    name = name.replace(/\.[a-z0-9]{2,5}$/i, "");
    name = name.replace(/[^\w\u0600-\u06FF\- ]+/g, "_").slice(0, 80).trim();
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
