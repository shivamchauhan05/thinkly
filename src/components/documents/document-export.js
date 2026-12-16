import { defaultLogo } from "./DocumentPaper";
import { paperStyles } from "./paper-styles";

export function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

export async function exportDocument(paper, number, print) {
  const copy = paper.cloneNode(true);
  const logo = copy.querySelector(`img[src="${defaultLogo}"]`);
  if (logo) {
    const response = await fetch(defaultLogo);
    if (!response.ok) throw new Error("Could not load the document logo");
    logo.src = await readImage(await response.blob());
  }

  const scale = Math.min(0.999, 1122 / paper.offsetHeight);
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${number}</title>
<style>${paperStyles}
  body { background: #e8edf2; margin: 0; }
  .portal-paper { margin-inline: auto; }
  @page { size: A4 portrait; margin: 0; }
  @media print {
    body { background: #fff; }
    .portal-paper { box-shadow: none; zoom: ${scale}; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  }
</style></head><body>${copy.outerHTML}</body></html>`;

  if (print) {
    const frame = document.createElement("iframe");
    frame.title = "Document print preview";
    frame.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
    frame.srcdoc = html;
    frame.onload = () => {
      const target = frame.contentWindow;
      target.addEventListener("afterprint", () => frame.remove(), { once: true });
      target.focus();
      target.print();
    };
    document.body.append(frame);
    return;
  }

  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${number}.html`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
