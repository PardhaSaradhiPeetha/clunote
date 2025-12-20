import html2pdf from "html2pdf.js";
import { Document, Packer, Paragraph } from "docx";
import { saveAs } from "file-saver";

// Convert editor content -> DOCX blob
export async function convertToDocx(htmlContent, title = "Untitled") {
  const temp = document.createElement("div");
  temp.innerHTML = htmlContent;

  const text = temp.innerText.split("\n");

  const doc = new Document({
    sections: [{ children: text.map((t) => new Paragraph(t || "")) }],
  });

  return await Packer.toBlob(doc);
}

export async function convertToPDF(htmlNode, title = "Untitled") {
  const container = document.createElement("div");
  container.style.cssText =
    "background:#fff;padding:12px;box-sizing:border-box;";
  container.appendChild(htmlNode.cloneNode(true));
  document.body.appendChild(container);

  const blob = await html2pdf()
    .from(container)
    .set({
      margin: 10,
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4" },
    })
    .outputPdf("blob");

  document.body.removeChild(container);

  return new Blob([blob], { type: "application/pdf" });
}

export async function downloadDocx(htmlContent, title) {
  const blob = await convertToDocx(htmlContent, title);
  saveAs(blob, `${title}.docx`);
}

export async function downloadPDF(htmlNode, title) {
  const blob = await convertToPDF(htmlNode, title);
  saveAs(blob, `${title}.pdf`);
}
