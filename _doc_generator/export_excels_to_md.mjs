import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';

const WORKBOOKS = [
  {
    code: 'DOC-07',
    evalPath: '/tmp/xlsx_eval/07_Requirements_Traceability_Matrix.xlsx',
    mdOut: 'SMART_PHARMACY_PROJECT_DOCUMENTATION/02_Requirements_Analysis/07_Requirements_Traceability_Matrix.md',
    xlsxName: '07_Requirements_Traceability_Matrix.xlsx',
    pdfName: '07_Requirements_Traceability_Matrix.pdf',
    titleAr: 'مصفوفة تتبع المتطلبات (RTM)',
    titleEn: 'Requirements Traceability Matrix',
    subtitle: 'ربط كافة المتطلبات الوظيفية وغير الوظيفية بمصادر الأعمال وحالات الاستخدام والوحدات البرمجية وحالات الاختبار',
  },
  {
    code: 'DOC-14',
    evalPath: '/tmp/xlsx_eval/14_Project_Timeline.xlsx',
    mdOut: 'SMART_PHARMACY_PROJECT_DOCUMENTATION/04_Project_Management_and_Execution/14_Project_Timeline.md',
    xlsxName: '14_Project_Timeline.xlsx',
    pdfName: '14_Project_Timeline.pdf',
    titleAr: 'الجدول الزمني ومخطط جانت التنفيذي (36 أسبوعاً نسبياً)',
    titleEn: 'Project Timeline & Relative Gantt Chart (W01–W36)',
    subtitle: 'جدولة نسبية للمراحل الثمانية (0–7) والمعالم الحاكمة دون أي تواريخ تعاقدية مفروضة مسبقاً',
  },
  {
    code: 'DOC-16',
    evalPath: '/tmp/xlsx_eval/16_Risk_Register.xlsx',
    mdOut: 'SMART_PHARMACY_PROJECT_DOCUMENTATION/04_Project_Management_and_Execution/16_Risk_Register.md',
    xlsxName: '16_Risk_Register.xlsx',
    pdfName: '16_Risk_Register.pdf',
    titleAr: 'سجل المخاطر الشامل (Risk Register)',
    titleEn: 'Comprehensive Project Risk Register',
    subtitle: 'تقييم 15 خطراً طبياً وقانونياً وتقنياً وتشغيلياً ومالياً بالمعادلات مع خطط التخفيف والاستجابة',
  },
  {
    code: 'DOC-18',
    evalPath: '/tmp/xlsx_eval/18_Roles_and_Permissions.xlsx',
    mdOut: 'SMART_PHARMACY_PROJECT_DOCUMENTATION/04_Project_Management_and_Execution/18_Roles_and_Permissions.md',
    xlsxName: '18_Roles_and_Permissions.xlsx',
    pdfName: '18_Roles_and_Permissions.pdf',
    titleAr: 'مصفوفة الأدوار والصلاحيات (RBAC Matrix)',
    titleEn: 'Role-Based Access Control (RBAC) Matrix',
    subtitle: 'توزيع الصلاحيات الحبيبي (V, C, E, D, A, S) لـ 10 أدوار رئيسية عبر 18 وحدة في المنصة',
  },
  {
    code: 'DOC-20',
    evalPath: '/tmp/xlsx_eval/20_Financial_Model_and_Operating_Costs.xlsx',
    mdOut: 'SMART_PHARMACY_PROJECT_DOCUMENTATION/06_Financial_Model/20_Financial_Model_and_Operating_Costs.md',
    xlsxName: '20_Financial_Model_and_Operating_Costs.xlsx',
    pdfName: '20_Financial_Model_and_Operating_Costs.pdf',
    titleAr: 'النموذج المالي والتشغيلي الشامل (15 ورقة عمل)',
    titleEn: 'Financial Model & Operating Costs (15 Worksheets)',
    subtitle: 'نموذج مالي حي بالدولار الأمريكي مع معادلي عدن وصنعاء (تكلفة التطوير متروكة فارغة للتفاوض)',
  },
];

function extractRawVal(cell) {
  const v = cell.value;
  if (v === null || v === undefined) return null;
  if (typeof v === 'object') {
    if ('error' in v) return String(v.error);
    if ('result' in v) {
      if (v.result !== null && typeof v.result === 'object' && 'error' in v.result) {
        return String(v.result.error);
      }
      return v.result ?? 0;
    }
    if ('formula' in v || 'sharedFormula' in v) {
      return 0;
    }
    if ('richText' in v && Array.isArray(v.richText)) {
      return v.richText.map((r) => r.text).join('');
    }
    if ('text' in v) return v.text;
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return '';
  }
  return v;
}

function formatCellValue(cell, sheetName, colHeader = '') {
  const raw = extractRawVal(cell);
  if (raw === null || raw === undefined || raw === '') return '';
  if (typeof raw === 'boolean') return raw ? 'نعم' : 'لا';
  if (typeof raw === 'number') {
    if (sheetName.includes('Timeline') && /^W\d{2}$/.test(colHeader)) {
      return raw === 1 ? '█' : '';
    }
    const fmt = String(cell.numFmt || '');
    if (fmt.includes('%')) {
      return `${(raw * 100).toFixed(1)}%`;
    }
    if (fmt.includes('$')) {
      const decimals = fmt.includes('.000') ? 3 : fmt.includes('.00') ? 2 : 0;
      return `$${raw.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
    }
    if (fmt.includes('"x"') || fmt.endsWith('x')) {
      return `${raw.toFixed(1)}x`;
    }
    if (fmt.includes('#,##0.00')) {
      return raw.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    if (fmt.includes('#,##0')) {
      return Math.round(raw).toLocaleString('en-US');
    }
    if (Number.isInteger(raw)) return raw.toLocaleString('en-US');
    return Number(raw.toFixed(2)).toLocaleString('en-US');
  }
  return String(raw)
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, '<br>')
    .trim();
}

function isRowMergedBanner(ws, rowNum, maxCol) {
  const vals = [];
  for (let c = 1; c <= maxCol; c++) {
    const t = extractRawVal(ws.getRow(rowNum).getCell(c));
    if (t !== null && t !== undefined && String(t).trim() !== '') {
      vals.push(String(t).trim());
    }
  }
  if (vals.length === 0) return { empty: true };
  const unique = [...new Set(vals)];
  if (unique.length === 1 && (vals.length === 1 || vals.length >= Math.min(maxCol, 3))) {
    // Check if merged across multiple columns
    const cell = ws.getRow(rowNum).getCell(1);
    if (cell.isMerged) {
      return { banner: true, text: unique[0] };
    }
  }
  return { empty: false, banner: false };
}

function sheetToMarkdown(ws) {
  const maxCol = ws.actualColumnCount || ws.columnCount || 1;
  const maxRow = ws.actualRowCount || ws.rowCount || 1;

  const blocks = [];
  let currentTable = null;
  let colHeaders = [];

  const flushTable = () => {
    if (!currentTable || currentTable.rows.length === 0) {
      currentTable = null;
      return;
    }
    const headers = currentTable.headers;
    const sep = headers.map(() => '---');
    const lines = [
      `| ${headers.join(' | ')} |`,
      `| ${sep.join(' | ')} |`,
      ...currentTable.rows.map((r) => `| ${r.join(' | ')} |`),
    ];
    blocks.push(lines.join('\n'));
    currentTable = null;
    colHeaders = [];
  };

  for (let r = 1; r <= maxRow; r++) {
    const info = isRowMergedBanner(ws, r, maxCol);
    if (info.empty) {
      flushTable();
      continue;
    }
    if (info.banner) {
      flushTable();
      if (r === 1) {
        blocks.push(`### ${info.text}`);
      } else {
        blocks.push(`> ${info.text}`);
      }
      continue;
    }

    const row = ws.getRow(r);
    const rawCells = [];
    for (let c = 1; c <= maxCol; c++) {
      rawCells.push(formatCellValue(row.getCell(c), ws.name, colHeaders[c - 1] || ''));
    }

    // Trim trailing empty columns if any
    if (!currentTable) {
      // Treat first non-banner row as table header
      let lastNonEmpty = rawCells.length;
      while (lastNonEmpty > 1 && rawCells[lastNonEmpty - 1] === '') lastNonEmpty--;
      const trimmedHeaders = rawCells.slice(0, lastNonEmpty).map((h, i) => h || `عمود ${i + 1}`);
      colHeaders = trimmedHeaders;
      currentTable = { headers: trimmedHeaders, rows: [] };
    } else {
      const sliced = [];
      for (let c = 0; c < currentTable.headers.length; c++) {
        sliced.push(formatCellValue(row.getCell(c + 1), ws.name, currentTable.headers[c]));
      }
      if (sliced.every((x) => x === '')) {
        flushTable();
        continue;
      }
      currentTable.rows.push(sliced.map((x) => (x === '' ? '—' : x)));
    }
  }
  flushTable();

  return blocks.join('\n\n');
}

async function run() {
  for (const item of WORKBOOKS) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(item.evalPath);

    const mdDir = path.dirname(item.mdOut);
    const relToReadme = path.relative(mdDir, 'SMART_PHARMACY_PROJECT_DOCUMENTATION/README.md').replace(/\\/g, '/');
    const relToIndex = path.relative(mdDir, 'SMART_PHARMACY_PROJECT_DOCUMENTATION/00_MASTER_DOCUMENT_INDEX.md').replace(/\\/g, '/');

    const lines = [
      `[🏠 الدليل الرئيسي للمستودع (README)](${relToReadme}) | [📑 الفهرس الشامل](${relToIndex}) | [📊 ملف Excel الأصلي بالمعادلات](./${item.xlsxName}) | [📄 نسخة PDF](./${item.pdfName})`,
      '',
      `# ${item.titleAr}`,
      `**${item.titleEn}**`,
      '',
      `> ${item.subtitle}`,
      '',
      '| البيان | التفاصيل |',
      '| --- | --- |',
      `| **رمز الوثيقة** | \`${item.code}\` |`,
      '| **الإصدار والتاريخ** | `v1.0` — 2026-12-07 |',
      `| **عدد أوراق العمل** | ${wb.worksheets.length} |`,
      `| **المصدر القابل للتعديل** | [${item.xlsxName}](./${item.xlsxName}) |`,
      '',
      '> [!NOTE]',
      '> **ملاحظة حول القيم المعروضة في هذه النسخة (Markdown):**',
      '>',
      '> جميع الأرقام في الجداول أدناه محسوبة ومستخرجة من ملف Excel الأصلي بعد إعادة تقييم كافة المعادلات عبر LibreOffice Calc. لإجراء تحليلات حساسية أو تعديل المدخلات، استخدم ملف `.xlsx` المرفق.',
      '',
      '## فهرس أوراق العمل',
      '',
      ...wb.worksheets.map((ws, i) => `${i + 1}. **${ws.name}**`),
      '',
      '---',
    ];

    for (const ws of wb.worksheets) {
      lines.push(`\n## ورقة العمل: ${ws.name}\n`);
      lines.push(sheetToMarkdown(ws));
      lines.push('\n---');
    }

    fs.mkdirSync(mdDir, { recursive: true });
    fs.writeFileSync(item.mdOut, lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n', 'utf8');
    console.log('Generated MD:', item.mdOut);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
