export interface CleanerOptions {
  stripStyles: boolean;
  stripClasses: boolean;
  stripIds: boolean;
  stripWidthHeight: boolean;
  keepSemanticFormatting: boolean;
  useTailwindClasses: boolean;
  stripedRows: boolean;
  compactSpacing: boolean;
  headerStyles: boolean;
  tableBorder: boolean;
  removeEmptyRows: boolean;
}

export interface TableStats {
  rows: number;
  cols: number;
  cells: number;
}

export interface ToastNotification {
  message: string;
  type: "success" | "error" | "info";
}

export type TabType = "preview" | "html" | "markdown";
