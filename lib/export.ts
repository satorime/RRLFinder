import { Citation } from "@/types";

export async function copyToClipboard(text: string): Promise<void> {
  if (typeof navigator === "undefined") return;

  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
  } else {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }
}

export function exportAsMarkdown(
  text: string,
  citations: Citation[],
  query: string
): void {
  const apaCitations = citations
    .map((c, i) => `${i + 1}. ${c.apa}`)
    .join("\n");

  const markdown = `# Review of Related Literature
**Topic:** ${query}
**Generated:** ${new Date().toLocaleDateString()}

---

## Literature Review

${text}

---

## References (APA Format)

${apaCitations}
`;

  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `RRL-${query.replace(/[^a-z0-9]/gi, "-").slice(0, 40)}-${Date.now()}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportAsDocx(
  text: string,
  citations: Citation[],
  query: string
): Promise<void> {
  const { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } =
    await import("docx");
  const { saveAs } = await import("file-saver");

  const paragraphs = text
    .split(/\n\n+/)
    .filter((p) => p.trim().length > 0)
    .map(
      (p) =>
        new Paragraph({
          children: [
            new TextRun({
              text: p.trim(),
              size: 24,
              font: "Times New Roman",
            }),
          ],
          spacing: { after: 200, line: 276 },
          alignment: AlignmentType.JUSTIFIED,
        })
    );

  const citationParagraphs = citations.map(
    (c, i) =>
      new Paragraph({
        children: [
          new TextRun({
            text: `${i + 1}. ${c.apa}`,
            size: 22,
            font: "Times New Roman",
          }),
        ],
        spacing: { after: 100 },
        indent: { left: 720, hanging: 360 },
      })
  );

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: "Review of Related Literature",
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Topic: ${query}`,
                bold: true,
                size: 24,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Generated: ${new Date().toLocaleDateString()}`,
                size: 22,
                color: "666666",
              }),
            ],
            spacing: { after: 400 },
          }),
          ...paragraphs,
          new Paragraph({
            text: "",
            spacing: { after: 400 },
          }),
          new Paragraph({
            text: "References",
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 200 },
          }),
          ...citationParagraphs,
        ],
      },
    ],
  });

  const buffer = await Packer.toBlob(doc);
  saveAs(
    buffer,
    `RRL-${query.replace(/[^a-z0-9]/gi, "-").slice(0, 40)}-${Date.now()}.docx`
  );
}
