import ExcelJS from 'exceljs';

export const XL_COLORS = {
  primary: 'FF0F6B52',
  primaryDark: 'FF094736',
  accent: 'FF2BA89C',
  tint: 'FFE6F6F2',
  tintAlt: 'FFF4FAF8',
  inputBg: 'FFE0F2FE',
  inputText: 'FF0369A1',
  warnBg: 'FFFEF3C7',
  warnText: 'FF92400E',
  dangerBg: 'FFFEE2E2',
  dangerText: 'FFB91C1C',
  grayBg: 'FFF3F4F6',
  border: 'FFD1D5DB',
  text: 'FF1F2937',
  white: 'FFFFFFFF',
};

export function createWorkbook() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Smart Pharmacy Consulting Team';
  wb.created = new Date('2026-12-07T00:00:00Z');
  wb.calcProperties.fullCalcOnLoad = true;
  return wb;
}

export function addRtlSheet(wb, name, tabColor = XL_COLORS.primary) {
  const ws = wb.addWorksheet(name, {
    views: [{ rightToLeft: true, state: 'frozen', ySplit: 3 }],
    properties: { tabColor: { argb: tabColor } },
    pageSetup: {
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      paperSize: 9, // A4
    },
  });
  return ws;
}

export function addSheetBanner(ws, title, subtitle, colCount) {
  ws.mergeCells(1, 1, 1, colCount);
  const r1 = ws.getRow(1);
  r1.height = 30;
  const c1 = ws.getCell(1, 1);
  c1.value = `الصيدلية الذكية | Smart Pharmacy — ${title}`;
  c1.font = { name: 'Noto Sans Arabic', size: 14, bold: true, color: { argb: XL_COLORS.white } };
  c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: XL_COLORS.primary } };
  c1.alignment = { horizontal: 'right', vertical: 'middle', indent: 1 };

  ws.mergeCells(2, 1, 2, colCount);
  const r2 = ws.getRow(2);
  r2.height = 22;
  const c2 = ws.getCell(2, 1);
  c2.value = subtitle;
  c2.font = { name: 'Noto Sans Arabic', size: 10, italic: true, color: { argb: XL_COLORS.primaryDark } };
  c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: XL_COLORS.tint } };
  c2.alignment = { horizontal: 'right', vertical: 'middle', indent: 1 };
}

export function styleHeaderRow(row, colCount) {
  row.height = 26;
  for (let i = 1; i <= colCount; i++) {
    const cell = row.getCell(i);
    cell.font = { name: 'Noto Sans Arabic', size: 10, bold: true, color: { argb: XL_COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: XL_COLORS.primaryDark } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: XL_COLORS.border } },
      bottom: { style: 'medium', color: { argb: XL_COLORS.accent } },
      left: { style: 'thin', color: { argb: XL_COLORS.border } },
      right: { style: 'thin', color: { argb: XL_COLORS.border } },
    };
  }
}

export function styleDataRow(row, colCount, isAlt = false, options = {}) {
  row.height = options.height ?? 22;
  for (let i = 1; i <= colCount; i++) {
    const cell = row.getCell(i);
    const isInput = options.inputCols?.includes(i);
    const isCenter = options.centerCols?.includes(i);
    cell.font = {
      name: 'Noto Sans Arabic',
      size: 10,
      bold: options.bold || (options.boldCols?.includes(i) ?? false),
      color: { argb: isInput ? XL_COLORS.inputText : XL_COLORS.text },
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: isInput ? XL_COLORS.inputBg : (options.fill || (isAlt ? XL_COLORS.tintAlt : XL_COLORS.white)) },
    };
    cell.alignment = {
      horizontal: isCenter ? 'center' : 'right',
      vertical: 'middle',
      wrapText: true,
    };
    cell.border = {
      top: { style: 'thin', color: { argb: XL_COLORS.border } },
      bottom: { style: 'thin', color: { argb: XL_COLORS.border } },
      left: { style: 'thin', color: { argb: XL_COLORS.border } },
      right: { style: 'thin', color: { argb: XL_COLORS.border } },
    };
  }
}

export function setWidths(ws, widths) {
  widths.forEach((w, idx) => {
    ws.getColumn(idx + 1).width = w;
  });
}
