/** Shared PDF and print helpers for exam and mid-test result tables. */

export const sanitizeResultFilenamePart = (val: string) =>
  val.replace(/[\\/:*?"<>|]/g, "-").trim();

export const buildResultBaseFilename = (
  resolvedClassName: string,
  resolvedSubjectTitle: string,
  dateNumber: string
) =>
  [resolvedClassName, resolvedSubjectTitle, dateNumber]
    .map((part) => (part ? sanitizeResultFilenamePart(String(part)) : ""))
    .filter(Boolean)
    .join(" - ");

export const buildPerformancePdfOptions = (pdfFilename: string) => ({
  filename: pdfFilename,
  page: {
    margin: 10,
    format: "a4",
    orientation: "landscape" as const,
  },
  resolution: 1,
  canvas: {
    mimeType: "image/jpeg" as const,
    qualityRatio: 0.5,
  },
  overrides: {
    canvas: {
      useCORS: true,
      onclone: (clonedDoc: Document) => {
        const allElements = clonedDoc.querySelectorAll("*");
        allElements.forEach((el: Element) => {
          const htmlEl = el as HTMLElement;
          const computedStyle = window.getComputedStyle(htmlEl);
          const properties = [
            "color",
            "backgroundColor",
            "borderColor",
            "fill",
            "stroke",
          ];
          properties.forEach((prop) => {
            const value = computedStyle.getPropertyValue(prop);
            if (value && value.includes("oklch")) {
              if (prop === "color") {
                htmlEl.style.color = "#000000";
              } else if (prop === "backgroundColor") {
                htmlEl.style.backgroundColor = "#ffffff";
              } else if (prop === "borderColor") {
                htmlEl.style.borderColor = "#e5e7eb";
              }
            }
          });
        });
      },
    },
  },
});

export const printPerformanceContainer = (
  targetEl: HTMLElement | null,
  baseFilename?: string,
  widthPx = 1880
) => {
  const printContents = targetEl?.innerHTML;
  if (!printContents) return;

  const printDiv = document.createElement("div");
  printDiv.id = "temp-print-area";
  printDiv.className = "bg-white";
  printDiv.style.width = `${widthPx}px`;
  printDiv.innerHTML = printContents;

  const style = document.createElement("style");
  style.id = "temp-print-style";
  style.innerHTML = `
    @media print {
      @page { size: landscape !important; margin: 5mm !important; }
      html, body {
        width: auto !important;
        height: auto !important;
        margin: 0 !important;
        padding: 0 !important;
        visibility: visible !important;
      }
      body > *:not(#temp-print-area):not(#temp-print-style) {
        display: none !important;
      }
      #temp-print-area, #temp-print-area * {
        visibility: visible !important;
      }
      #temp-print-area {
        display: block !important;
        position: absolute;
        left: 0;
        top: 0;
        width: ${widthPx}px !important;
        zoom: 0.56;
        margin: 10mm;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        background: white !important;
      }
    }
  `;

  document.body.appendChild(style);
  document.body.appendChild(printDiv);

  const previousTitle = document.title;
  if (baseFilename) {
    document.title = baseFilename;
  }

  setTimeout(() => {
    try {
      window.print();
    } finally {
      document.title = previousTitle;
      if (document.body.contains(printDiv)) {
        document.body.removeChild(printDiv);
      }
      if (document.body.contains(style)) {
        document.body.removeChild(style);
      }
    }
  }, 100);
};
