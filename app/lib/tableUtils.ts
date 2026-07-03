import type { CleanerOptions, TableStats } from "../types";

export interface TableParsingResult {
  targetHtml: string;
  source: string;
  rawHtml: string;
}

export function extractTableFromClipboard(
  htmlContent: string,
  plainTextContent: string,
): TableParsingResult | null {
  if (htmlContent && htmlContent.includes("<table")) {
    return {
      targetHtml: htmlContent,
      source: "Google Docs / Word / Rich Web Table",
      rawHtml: htmlContent,
    };
  }

  if (
    plainTextContent &&
    (plainTextContent.includes("\t") || plainTextContent.includes("\n"))
  ) {
    return {
      targetHtml: convertTsvToHtml(plainTextContent),
      source: "Spreadsheet / Tab-separated Text",
      rawHtml: plainTextContent,
    };
  }

  if (plainTextContent) {
    return {
      targetHtml: `<table><tr><td>${plainTextContent
        .replace(/\n/g, "</td></tr><tr><td>")
        .replace(/\t/g, "</td><td>")}</td></tr></table>`,
      source: "Plain Text Paragraphs",
      rawHtml: plainTextContent,
    };
  }

  return null;
}

export function convertTsvToHtml(text: string): string {
  const lines = text.trim().split("\n");
  let html = '<div class="table-container"><table class="converted-table">\n';
  lines.forEach((line, lineIndex) => {
    const cells = line.split("\t");
    html += "  <tr>\n";
    cells.forEach((cell) => {
      const cellTag = lineIndex === 0 ? "th" : "td";
      html += `    <${cellTag}>${cell.trim() || "&nbsp;"}</${cellTag}>\n`;
    });
    html += "  </tr>\n";
  });
  html += "</table></div>";
  return html;
}

export function transformTableHtml(
  rawHtmlStr: string,
  options: CleanerOptions,
): {
  cleanedHtml: string;
  markdown: string;
  stats: TableStats;
} {
  if (!rawHtmlStr) {
    return {
      cleanedHtml: "",
      markdown: "",
      stats: { rows: 0, cols: 0, cells: 0 },
    };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtmlStr, "text/html");
  const tableElement = doc.querySelector("table");

  if (!tableElement) {
    return {
      cleanedHtml: "",
      markdown: "",
      stats: { rows: 0, cols: 0, cells: 0 },
    };
  }

  const cleanedTable = document.createElement("table");
  if (options.useTailwindClasses) {
    let tblClass = "min-w-full text-sm text-left border-collapse";
    if (options.tableBorder) {
      tblClass += " border border-gray-200 rounded-lg overflow-hidden";
    }
    cleanedTable.setAttribute("class", tblClass);
  }

  const rows = Array.from(tableElement.querySelectorAll("tr"));
  let rowCount = 0;
  let maxCols = 0;
  let totalCells = 0;

  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  rows.forEach((row, rowIndex) => {
    if (options.removeEmptyRows && row.textContent?.trim() === "") return;

    const cleanRow = document.createElement("tr");
    rowCount++;

    if (
      options.useTailwindClasses &&
      options.stripedRows &&
      rowIndex % 2 === 1
    ) {
      cleanRow.setAttribute("class", "bg-gray-50/50");
    }

    const cells = Array.from(row.querySelectorAll("td, th"));
    maxCols = Math.max(maxCols, cells.length);

    cells.forEach((cell) => {
      totalCells++;
      const isHeader = cell.tagName.toLowerCase() === "th" || rowIndex === 0;
      const cleanCell = document.createElement(isHeader ? "th" : "td");

      if (cell.getAttribute("colspan")) {
        cleanCell.setAttribute("colspan", cell.getAttribute("colspan") || "");
      }
      if (cell.getAttribute("rowspan")) {
        cleanCell.setAttribute("rowspan", cell.getAttribute("rowspan") || "");
      }

      if (options.useTailwindClasses) {
        let cellClasses = options.compactSpacing ? "px-3 py-1.5" : "px-4 py-3";
        cellClasses += " border-b border-gray-200 font-normal text-neutral-700";

        if (isHeader) {
          cellClasses += options.headerStyles
            ? " bg-gray-100 text-gray-900 font-semibold border-r border-gray-200 last:border-r-0"
            : " font-semibold text-gray-900";
        }

        cleanCell.setAttribute("class", cellClasses.trim());
      }

      if (options.keepSemanticFormatting) {
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = cell.innerHTML;
        sanitizeChildren(tempDiv, options);
        cleanCell.innerHTML = tempDiv.innerHTML.trim() || "&nbsp;";
      } else {
        cleanCell.textContent = cell.textContent?.trim() || " ";
      }

      cleanRow.appendChild(cleanCell);
    });

    if (rowIndex === 0 && rows.length > 1) {
      thead.appendChild(cleanRow);
    } else {
      tbody.appendChild(cleanRow);
    }
  });

  if (thead.children.length > 0) cleanedTable.appendChild(thead);
  cleanedTable.appendChild(tbody);

  const formattedHtml = formatHTMLCode(cleanedTable.outerHTML);
  return {
    cleanedHtml: `<div class="table-container">\n${formattedHtml}\n</div>`,
    markdown: convertToMarkdown(rows, options.keepSemanticFormatting),
    stats: { rows: rowCount, cols: maxCols, cells: totalCells },
  };
}

function sanitizeChildren(
  parentElement: HTMLElement,
  options: CleanerOptions,
): void {
  const children = Array.from(parentElement.childNodes);
  children.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const elementNode = node as HTMLElement;
      const tagName = elementNode.tagName.toLowerCase();
      const allowedInline = [
        "strong",
        "b",
        "em",
        "i",
        "u",
        "a",
        "span",
        "code",
        "br",
      ];

      if (!allowedInline.includes(tagName)) {
        const docFrag = document.createDocumentFragment();
        while (elementNode.firstChild) {
          docFrag.appendChild(elementNode.firstChild);
        }
        elementNode.parentNode?.replaceChild(docFrag, elementNode);
      } else {
        if (options.stripStyles) elementNode.removeAttribute("style");
        if (options.stripClasses) elementNode.removeAttribute("class");
        if (options.stripIds) elementNode.removeAttribute("id");
        sanitizeChildren(elementNode, options);
      }
    }
  });
}

function formatHTMLCode(htmlStr: string): string {
  let formatted = "";
  let indent = "";
  const tab = "  ";
  htmlStr.split(/>\s*</).forEach((element) => {
    if (element.match(/^\//)) indent = indent.substring(tab.length);
    formatted += indent + "<" + element + ">\n";
    if (!element.endsWith("/") && !element.startsWith("/")) {
      indent += tab;
    }
  });
  return formatted.substring(1, formatted.length - 3);
}

function convertToMarkdown(
  rows: HTMLTableRowElement[],
  keepFormatting: boolean,
): string {
  let md = "";
  rows.forEach((row, rowIndex) => {
    const cells = Array.from(row.querySelectorAll("td, th"));
    if (cells.length === 0) return;
    const cellTexts = cells.map((cell) => {
      let text = keepFormatting ? cell.innerHTML : cell.textContent || "";
      text = text
        .replace(/<[^>]*>/g, "")
        .trim()
        .replace(/\|/g, "\\|");
      return text || " ";
    });
    md += `| ${cellTexts.join(" | ")} |\n`;
    if (rowIndex === 0) {
      md += `| ${cells.map(() => "---").join(" | ")} |\n`;
    }
  });
  return md;
}
