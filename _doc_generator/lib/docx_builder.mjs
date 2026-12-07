import fs from 'node:fs';
import path from 'node:path';
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, HeadingLevel, Header, Footer, PageNumber,
  ShadingType, BorderStyle, PageBreak, TableOfContents, ImageRun,
  VerticalAlign, TableLayoutType, LineRuleType
} from 'docx';

export const COLORS = {
  primary: '0F6B52',      // Pharmacy Calm Green
  primaryDark: '094736',
  accent: '2BA89C',       // Light Turquoise Accent
  tint: 'E6F6F2',         // Soft Turquoise Tint
  tintAlt: 'F4FAF8',      // Subtle alternating row
  text: '1F2937',         // Dark Gray
  muted: '4B5563',
  border: 'D1D5DB',
  white: 'FFFFFF',
  warnBg: 'FEF3C7',
  warnBorder: 'D97706',
  dangerBg: 'FEE2E2',
  dangerBorder: 'B91C1C',
  infoBg: 'E0F2FE',
  infoBorder: '0369A1',
};

export const FONT = 'Noto Sans Arabic';

const cellBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
  left: { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
  right: { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
};

const cellMargins = { top: 100, bottom: 100, left: 130, right: 130 };

export function rtlRun(text, opts = {}) {
  return new TextRun({
    text: String(text ?? ''),
    font: FONT,
    size: opts.size ?? 21,
    bold: opts.bold ?? false,
    italics: opts.italics ?? false,
    color: opts.color ?? COLORS.text,
    rightToLeft: opts.rtl !== false,
  });
}

const DOC_PATH_MAP = {
  'DOC-00': '00_MASTER_DOCUMENT_INDEX.md',
  'DOC-01': '01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.md',
  'DOC-02': '01_Project_and_Feasibility_Study/02_Business_Model_Canvas.md',
  'DOC-03': '01_Project_and_Feasibility_Study/03_Market_and_Competitor_Analysis.md',
  'DOC-04': '02_Requirements_Analysis/04_Software_Requirements_Specification.md',
  'DOC-05': '02_Requirements_Analysis/05_Business_Requirements_Document.md',
  'DOC-06': '02_Requirements_Analysis/06_Use_Cases_and_User_Stories.md',
  'DOC-07': '02_Requirements_Analysis/07_Requirements_Traceability_Matrix.md',
  'DOC-08': '03_Design_and_Technical_Architecture/08_System_Architecture_Document.md',
  'DOC-09': '03_Design_and_Technical_Architecture/09_Database_Design.md',
  'DOC-10': '03_Design_and_Technical_Architecture/10_API_Specification.md',
  'DOC-11': '03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.md',
  'DOC-12': '03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.md',
  'DOC-13': '04_Project_Management_and_Execution/13_Project_Implementation_Plan.md',
  'DOC-14': '04_Project_Management_and_Execution/14_Project_Timeline.md',
  'DOC-15': '04_Project_Management_and_Execution/15_Testing_and_QA_Plan.md',
  'DOC-16': '04_Project_Management_and_Execution/16_Risk_Register.md',
  'DOC-17': '04_Project_Management_and_Execution/17_Operations_and_Maintenance_Plan.md',
  'DOC-18': '04_Project_Management_and_Execution/18_Roles_and_Permissions.md',
  'DOC-19': '05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.md',
  'DOC-20': '06_Financial_Model/20_Financial_Model_and_Operating_Costs.md',
  'DOC-21': '08_Executive_and_Decision_Deliverables/21_Executive_Summary.md',
  'DOC-22': '08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.md',
  'DOC-23': '08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.md',
  'DOC-24': '08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.md',
};

function escMdCell(val) {
  return String(val ?? '—')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, '<br>')
    .trim();
}

function withMd(node, mdFn) {
  node.__md = mdFn;
  return node;
}

export function p(text, opts = {}) {
  const node = new Paragraph({
    bidirectional: true,
    alignment: opts.align ?? AlignmentType.RIGHT,
    spacing: { before: opts.before ?? 0, after: opts.after ?? 130, line: opts.line ?? 300 },
    children: [rtlRun(text, opts)],
  });
  return withMd(node, () => {
    const t = String(text ?? '').trim();
    if (t.startsWith('{') && t.endsWith('}')) {
      return `\n\`\`\`json\n${t}\n\`\`\`\n`;
    }
    return `\n${t}\n`;
  });
}

export function pRich(runs, opts = {}) {
  return new Paragraph({
    bidirectional: true,
    alignment: opts.align ?? AlignmentType.RIGHT,
    spacing: { before: opts.before ?? 0, after: opts.after ?? 130, line: opts.line ?? 300 },
    children: runs,
  });
}

export function h1(text) {
  const node = new Paragraph({
    heading: HeadingLevel.HEADING_1,
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    spacing: { before: 260, after: 140, line: 300 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: COLORS.primary, space: 4 } },
    children: [rtlRun(text, { size: 30, bold: true, color: COLORS.primary })],
  });
  return withMd(node, () => `\n## ${text}\n`);
}

export function h2(text) {
  const node = new Paragraph({
    heading: HeadingLevel.HEADING_2,
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    spacing: { before: 200, after: 100, line: 280 },
    children: [rtlRun(text, { size: 25, bold: true, color: COLORS.primaryDark })],
  });
  return withMd(node, () => `\n### ${text}\n`);
}

export function h3(text) {
  const node = new Paragraph({
    heading: HeadingLevel.HEADING_3,
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    spacing: { before: 150, after: 80, line: 270 },
    children: [rtlRun(text, { size: 22, bold: true, color: COLORS.accent })],
  });
  return withMd(node, () => `\n#### ${text}\n`);
}

export function bullet(text, boldPrefix = '') {
  const children = [rtlRun('•  ', { bold: true, color: COLORS.primary, size: 21 })];
  if (boldPrefix) {
    children.push(rtlRun(boldPrefix + ': ', { bold: true, color: COLORS.text, size: 21 }));
  }
  children.push(rtlRun(text, { size: 21, color: COLORS.text }));
  const node = new Paragraph({
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    indent: { right: 260 },
    spacing: { after: 90, line: 285 },
    children,
  });
  return withMd(node, () => (boldPrefix ? `- **${boldPrefix}:** ${text}` : `- ${text}`));
}

export function callout(type, title, bodyLines) {
  const map = {
    fact: { bg: COLORS.tint, border: COLORS.primary, labelColor: COLORS.primaryDark },
    assumption: { bg: COLORS.infoBg, border: COLORS.infoBorder, labelColor: COLORS.infoBorder },
    recommendation: { bg: COLORS.tintAlt, border: COLORS.accent, labelColor: COLORS.primary },
    warning: { bg: COLORS.warnBg, border: COLORS.warnBorder, labelColor: '92400E' },
    legal: { bg: COLORS.dangerBg, border: COLORS.dangerBorder, labelColor: COLORS.dangerBorder },
  };
  const cfg = map[type] || map.fact;
  const lines = Array.isArray(bodyLines) ? bodyLines : [bodyLines];

  const tableNode = new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: cfg.bg, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 160, right: 180 },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: cfg.border },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: cfg.border },
              left: { style: BorderStyle.SINGLE, size: 4, color: cfg.border },
              right: { style: BorderStyle.SINGLE, size: 24, color: cfg.border },
            },
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: AlignmentType.RIGHT,
                spacing: { after: 70 },
                children: [rtlRun(title, { bold: true, size: 21, color: cfg.labelColor })],
              }),
              ...lines.map((l) =>
                new Paragraph({
                  bidirectional: true,
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 60, line: 270 },
                  children: [rtlRun(l, { size: 20, color: COLORS.text })],
                })
              ),
            ],
          }),
        ],
      }),
    ],
  });

  const alertMap = {
    fact: 'NOTE',
    assumption: 'IMPORTANT',
    recommendation: 'TIP',
    warning: 'WARNING',
    legal: 'CAUTION',
  };
  return withMd(tableNode, () => {
    const tag = alertMap[type] || 'NOTE';
    const mdLines = lines.map((l) => {
      const cleaned = String(l ?? '').trim();
      return cleaned.startsWith('•') ? `> - ${cleaned.replace(/^•\s*/, '')}` : `> ${cleaned}`;
    });
    return `\n> [!${tag}]\n> **${title}**\n>\n${mdLines.join('\n')}\n`;
  });
}

export function spacer(pts = 100) {
  return withMd(new Paragraph({ spacing: { after: pts }, children: [] }), () => '');
}

export function pageBreak() {
  return withMd(new Paragraph({ children: [new PageBreak()] }), () => '\n---\n');
}

export function makeTable(headers, rows, options = {}) {
  const colWidths = options.colWidths;
  const centerCols = new Set(options.centerCols || []);

  const tableRows = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: headers.map((h, i) =>
        new TableCell({
          width: colWidths ? { size: colWidths[i], type: WidthType.PERCENTAGE } : undefined,
          shading: { fill: COLORS.primary, type: ShadingType.CLEAR },
          margins: cellMargins,
          borders: cellBorders,
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({
              bidirectional: true,
              alignment: centerCols.has(i) ? AlignmentType.CENTER : AlignmentType.RIGHT,
              spacing: { after: 0, line: 240 },
              children: [rtlRun(h, { bold: true, size: 19, color: COLORS.white })],
            }),
          ],
        })
      ),
    }),
    ...rows.map((r, rIdx) =>
      new TableRow({
        cantSplit: true,
        children: r.map((cellVal, i) =>
          new TableCell({
            width: colWidths ? { size: colWidths[i], type: WidthType.PERCENTAGE } : undefined,
            shading: { fill: rIdx % 2 === 1 ? COLORS.tintAlt : COLORS.white, type: ShadingType.CLEAR },
            margins: cellMargins,
            borders: cellBorders,
            verticalAlign: VerticalAlign.TOP,
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: centerCols.has(i) ? AlignmentType.CENTER : AlignmentType.RIGHT,
                spacing: { after: 0, line: 250 },
                children: [rtlRun(String(cellVal ?? '—'), { size: 19, color: COLORS.text, bold: i === 0 && options.boldFirstCol })],
              }),
            ],
          })
        ),
      })
    ),
  ];

  const tableNode = new Table({
    visuallyRightToLeft: true,
    layout: TableLayoutType.FIXED,
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
  });

  return withMd(tableNode, () => {
    const headerRow = `| ${headers.map(escMdCell).join(' | ')} |`;
    const sepRow = `| ${headers.map(() => '---').join(' | ')} |`;
    const bodyRows = rows.map((r) => `| ${r.map(escMdCell).join(' | ')} |`);
    return `\n${headerRow}\n${sepRow}\n${bodyRows.join('\n')}\n`;
  });
}

export function embedDiagram(pngRelPath, caption, targetWidthPx = 600) {
  const abs = path.resolve(pngRelPath);
  if (!fs.existsSync(abs)) {
    return [callout('warning', 'مخطط قيد الإدراج', `لم يُعثر على الملف: ${pngRelPath}`)];
  }
  const buf = fs.readFileSync(abs);
  // Read PNG IHDR width/height (bytes 16..24)
  const rawW = buf.readUInt32BE(16);
  const rawH = buf.readUInt32BE(20);
  let w = Math.min(targetWidthPx, 620);
  let h = Math.round((rawH / rawW) * w);
  if (h > 640) {
    w = Math.round((w / h) * 640);
    h = 640;
  }

  const imgP = new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 140, after: 80, line: 240, lineRule: LineRuleType.AUTO },
    children: [
      new ImageRun({
        data: buf,
        transformation: { width: w, height: h },
        type: 'png',
      }),
    ],
  });

  withMd(imgP, ({ mdDir }) => {
    const relPng = path.relative(mdDir, pngRelPath).replace(/\\/g, '/');
    const relSvg = relPng.replace(/\.png$/i, '.svg');
    const relMmd = relPng.replace(/\.png$/i, '.mmd');
    const absMmd = pngRelPath.replace(/\.png$/i, '.mmd');
    let out = `\n![${caption}](${relPng})\n\n*${caption}* — [SVG](${relSvg}) | [Mermaid (.mmd)](${relMmd})\n`;
    if (fs.existsSync(absMmd)) {
      const mmdCode = fs.readFileSync(absMmd, 'utf8').trim();
      out += `\n<details>\n<summary>عرض كود المخطط المصدري (Mermaid)</summary>\n\n\`\`\`mermaid\n${mmdCode}\n\`\`\`\n\n</details>\n`;
    }
    return out;
  });

  const capP = withMd(
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
      children: [rtlRun(caption, { size: 18, italics: true, color: COLORS.muted })],
    }),
    () => ''
  );

  return [imgP, capP];
}

export function buildDoc({
  docCode,
  titleAr,
  titleEn,
  subtitle,
  version = '1.0',
  date = '2026-12-07',
  preparedBy = 'الفريق الاستشاري المتكامل (تحليل الأعمال، هندسة الأنظمة، الجدوى، الأمن السيبراني، الأنظمة الصحية)',
  relatedDocs = [],
  sectionsOutline = [],
  bodyChildren = [],
}) {
  const coverChildren = [
    // Top institutional bar
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: COLORS.primary, type: ShadingType.CLEAR },
              margins: { top: 180, bottom: 180, left: 200, right: 200 },
              borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
              children: [
                new Paragraph({
                  bidirectional: true,
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 60 },
                  children: [rtlRun('الصيدلية الذكية  |  Smart Pharmacy Platform', { size: 28, bold: true, color: COLORS.white })],
                }),
                new Paragraph({
                  bidirectional: true,
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 0 },
                  children: [rtlRun('منصة صحية وتجارية رقمية ذكية لإدارة الصيدليات والوصفات والخدمات الدوائية — حزمة التوثيق الاستشاري', { size: 18, color: COLORS.tint })],
                }),
              ],
            }),
          ],
        }),
      ],
    }),

    spacer(420),

    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.RIGHT,
      spacing: { after: 100 },
      children: [rtlRun(`الوثيقة رقم: ${docCode}`, { size: 22, bold: true, color: COLORS.accent })],
    }),

    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.RIGHT,
      spacing: { after: 140, line: 340 },
      children: [rtlRun(titleAr, { size: 42, bold: true, color: COLORS.primaryDark })],
    }),

    new Paragraph({
      bidirectional: false,
      alignment: AlignmentType.RIGHT,
      spacing: { after: 180 },
      children: [rtlRun(titleEn, { size: 26, bold: true, color: COLORS.muted, rtl: false })],
    }),

    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.RIGHT,
      spacing: { after: 450, line: 300 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: COLORS.accent, space: 10 } },
      children: [rtlRun(subtitle, { size: 22, color: COLORS.text })],
    }),

    spacer(260),

    // Metadata Card
    makeTable(
      ['البيان الإداري', 'التفصيل المعتمد'],
      [
        ['اسم المشروع والشعار النصي', 'الصيدلية الذكية | Smart Pharmacy — نحو رعاية دوائية دقيقة، آمنة، ومتصلة'],
        ['رمز الوثيقة والإصدار', `${docCode}  —  الإصدار ${version}`],
        ['تاريخ الإعداد والاعتماد المبدئي', date],
        ['النطاق الجغرافي والتنظيمي المستهدف', 'الجمهورية اليمنية (مع مراعاة التباين المؤسسي والنقدي بين المناطق)'],
        ['جهة الإعداد', preparedBy],
        ['الحالة والتصنيف', 'وثيقة مرجعية للتخطيط، دراسة الجدوى، والتعاقد البرمجي (سري للاستخدام الداخلي والمستثمر)'],
      ],
      { colWidths: [34, 66], boldFirstCol: true }
    ),

    pageBreak(),

    // Page 2: Document Control & TOC
    h1('بطاقة ضبط الوثيقة وجدول المحتويات'),
    makeTable(
      ['العنصر', 'القيمة'],
      [
        ['معرّف الوثيقة', docCode],
        ['العنوان الرسمي', `${titleAr} (${titleEn})`],
        ['الإصدار / الحالة', `v${version} — مسودة استشارية مكتملة للمراجعة والاعتماد`],
        ['الوثائق المرتبطة', relatedDocs.length ? relatedDocs.join(' ، ') : 'مرتبطة بالفهرس الرئيسي 00_MASTER_DOCUMENT_INDEX'],
        ['قاعدة الحوكمة المنهجية', 'تم الفصل الصارم في هذه الوثيقة بين: (1) الحقائق الموثقة بمصادر، (2) الافتراضات التقديرية، (3) التوصيات الاستشارية.'],
      ],
      { colWidths: [28, 72], boldFirstCol: true }
    ),
    spacer(160),
    h2('هيكل المحتويات الرئيسية في هذه الوثيقة'),
    ...sectionsOutline.map((item, idx) => bullet(item, `المحور ${idx + 1}`)),
    spacer(120),
    p('ملاحظة تقنية لمستخدمي Microsoft Word: يمكن تحديث جدول المحتويات الآلي أدناه بالضغط بزر الفأرة الأيمن ثم اختيار "تحديث الحقل" (Update Field).', { size: 18, color: COLORS.muted }),
    new TableOfContents('جدول المحتويات الآلي', {
      hyperlink: true,
      headingStyleRange: '1-3',
    }),
    pageBreak(),
  ];

  const doc = new Document({
    features: { updateFields: true },
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 21, rightToLeft: true, color: COLORS.text },
          paragraph: { bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 130 } },
        },
        heading1: {
          run: { font: FONT, size: 30, bold: true, color: COLORS.primary, rightToLeft: true },
          paragraph: { bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { before: 240, after: 120 } },
        },
        heading2: {
          run: { font: FONT, size: 25, bold: true, color: COLORS.primaryDark, rightToLeft: true },
          paragraph: { bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { before: 180, after: 90 } },
        },
        heading3: {
          run: { font: FONT, size: 22, bold: true, color: COLORS.accent, rightToLeft: true },
          paragraph: { bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { before: 140, after: 70 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1150, bottom: 1150, left: 1000, right: 1000 },
          },
          titlePage: true,
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: AlignmentType.RIGHT,
                border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.border, space: 4 } },
                children: [
                  rtlRun(`الصيدلية الذكية | Smart Pharmacy  —  ${titleAr} (${docCode})`, {
                    size: 17,
                    color: COLORS.primary,
                    bold: true,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: AlignmentType.CENTER,
                border: { top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.border, space: 4 } },
                children: [
                  rtlRun(`حزمة التوثيق الاستشاري | الإصدار ${version} | صفحة `, { size: 17, color: COLORS.muted }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 17, bold: true, color: COLORS.primary }),
                  rtlRun(' من ', { size: 17, color: COLORS.muted }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 17, bold: true, color: COLORS.primary }),
                ],
              }),
            ],
          }),
        },
        children: [...coverChildren, ...bodyChildren],
      },
    ],
  });

  doc.__mdMeta = {
    docCode,
    titleAr,
    titleEn,
    subtitle,
    version,
    date,
    preparedBy,
    relatedDocs,
    sectionsOutline,
    bodyChildren,
  };

  return doc;
}

function renderMarkdownDocument(meta, mdOutPath) {
  const mdDir = path.dirname(mdOutPath);
  const rootDocsDir = 'SMART_PHARMACY_PROJECT_DOCUMENTATION';
  const relToReadme = path.relative(mdDir, path.join(rootDocsDir, 'README.md')).replace(/\\/g, '/');
  const relToIndex = path.relative(mdDir, path.join(rootDocsDir, '00_MASTER_DOCUMENT_INDEX.md')).replace(/\\/g, '/');
  const baseName = path.basename(mdOutPath, '.md');

  const formattedRelated = (meta.relatedDocs || []).map((item) => {
    const m = String(item).match(/DOC-\d{2}/);
    if (m && DOC_PATH_MAP[m[0]]) {
      const target = path.relative(mdDir, path.join(rootDocsDir, DOC_PATH_MAP[m[0]])).replace(/\\/g, '/');
      return `[${item}](${target})`;
    }
    return item;
  });

  const headerLines = [
    `[🏠 الدليل الرئيسي للمستودع (README)](${relToReadme}) | [📑 الفهرس الشامل](${relToIndex}) | [📄 نسخة PDF](./${baseName}.pdf) | [📝 نسخة DOCX](./${baseName}.docx)`,
    '',
    `# ${meta.titleAr}`,
    `**${meta.titleEn}**`,
    '',
    `> ${meta.subtitle}`,
    '',
    '| البيان | التفاصيل |',
    '| --- | --- |',
    `| **رمز الوثيقة** | \`${meta.docCode}\` |`,
    `| **الإصدار والتاريخ** | \`v${meta.version}\` — ${meta.date} |`,
    '| **النطاق المستهدف** | الجمهورية اليمنية |',
    `| **جهة الإعداد** | ${escMdCell(meta.preparedBy)} |`,
    `| **الوثائق المرتبطة** | ${formattedRelated.length ? formattedRelated.join(' • ') : '—'} |`,
    '',
    '## هيكل المحاور الرئيسية',
    '',
    ...(meta.sectionsOutline || []).map((s, idx) => `${idx + 1}. ${s}`),
    '',
    '---',
  ];

  const bodyLines = (meta.bodyChildren || [])
    .map((node) => (node && typeof node.__md === 'function' ? node.__md({ mdDir }) : ''))
    .filter((s) => s !== '');

  return [...headerLines, ...bodyLines].join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

export async function saveDocx(doc, outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  if (process.env.MD_ONLY !== '1') {
    const buf = await Packer.toBuffer(doc);
    fs.writeFileSync(outPath, buf);
  }
  if ((process.env.EMIT_MD === '1' || process.env.MD_ONLY === '1') && doc.__mdMeta) {
    const mdOutPath = outPath.replace(/\.docx$/i, '.md');
    const mdContent = renderMarkdownDocument(doc.__mdMeta, mdOutPath);
    fs.writeFileSync(mdOutPath, mdContent, 'utf8');
  }
}
