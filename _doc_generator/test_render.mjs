import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, HeadingLevel, Header, Footer, PageNumber,
  ShadingType, BorderStyle, PageBreak, TableOfContents
} from 'docx';

// 1. Test Mermaid render via local server + Chromium
const mermaidCode = `flowchart LR
  U["المريض / المستخدم<br/>Patient"] -->|صورة الوصفة| OCR["محرك القراءة الذكي<br/>AI OCR & NLP"]
  OCR -->|نتائج أولية غير مؤكدة| PH["مراجعة الصيدلي<br/>Pharmacist Review"]
  PH -->|اعتماد الصرف| INV["مخزون ومواقع الصيدلية<br/>Inventory & Shelf Map"]
`;

const mermaidJs = fs.readFileSync(path.resolve('node_modules/mermaid/dist/mermaid.min.js'), 'utf8');

const htmlForSvg = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"/>
<style>
  body { margin: 0; padding: 20px; background: #fff; font-family: 'Noto Sans Arabic', 'DejaVu Sans', sans-serif; }
  svg { font-family: 'Noto Sans Arabic', 'DejaVu Sans', sans-serif !important; }
</style>
</head>
<body>
<div id="container"></div>
<script>${mermaidJs}</script>
<script>
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    flowchart: { htmlLabels: true, curve: 'basis' },
    themeVariables: {
      fontFamily: 'Noto Sans Arabic, DejaVu Sans, sans-serif',
      primaryColor: '#E6F6F2',
      primaryTextColor: '#1F2937',
      primaryBorderColor: '#0F6B52',
      lineColor: '#0F6B52',
      secondaryColor: '#F3F4F6',
      tertiaryColor: '#FFFFFF'
    }
  });
  (async () => {
    const { svg } = await mermaid.render('mmd_svg', ${JSON.stringify(mermaidCode)});
    document.getElementById('container').innerHTML = svg;
    window.__RENDER_DONE__ = true;
  })();
</script>
</body>
</html>`;

fs.mkdirSync('/tmp/sp_test', { recursive: true });
fs.writeFileSync('/tmp/sp_test/test.html', htmlForSvg);

const htmlPath = '/tmp/sp_test/test.html';
fs.writeFileSync(htmlPath, htmlForSvg);

const dumped = execFileSync('chromium', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--virtual-time-budget=2000',
  '--dump-dom',
  `file://${htmlPath}`
], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

const svgMatch = dumped.match(/<svg[\s\S]*?<\/svg>/);
if (!svgMatch) {
  throw new Error('Failed to extract SVG from Chromium dump');
}
fs.writeFileSync('/tmp/sp_test/test.svg', svgMatch[0]);

// Render PNG via screenshot
execFileSync('chromium', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--virtual-time-budget=2000',
  '--window-size=1200,500',
  '--force-device-scale-factor=2',
  '--screenshot=/tmp/sp_test/test.png',
  `file://${htmlPath}`
], { stdio: 'ignore' });

console.log('SVG bytes:', svgMatch[0].length, 'PNG bytes:', fs.statSync('/tmp/sp_test/test.png').size);

// 2. Test RTL DOCX -> PDF via LibreOffice
const doc = new Document({
  features: { updateFields: true },
  styles: {
    default: {
      document: {
        run: { font: 'Noto Sans Arabic', size: 22, rightToLeft: true, color: '1F2937' },
        paragraph: { bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 140, line: 300 } }
      }
    }
  },
  sections: [{
    properties: {
      page: { margin: { top: 1200, bottom: 1200, left: 1100, right: 1100 } },
      titlePage: true,
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: 'الصيدلية الذكية | Smart Pharmacy — وثيقة اختبارية', size: 18, color: '0F6B52', rightToLeft: true })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: 'صفحة ', size: 18, color: '4B5563', rightToLeft: true }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '0F6B52' }),
            new TextRun({ text: ' من ', size: 18, color: '4B5563', rightToLeft: true }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: '0F6B52' }),
          ]
        })]
      })
    },
    children: [
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.CENTER,
        spacing: { before: 2000, after: 300 },
        children: [new TextRun({ text: 'الصيدلية الذكية | Smart Pharmacy', bold: true, size: 44, color: '0F6B52', rightToLeft: true })]
      }),
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        bidirectional: true,
        children: [new TextRun({ text: '1. اختبار التنسيق العربي والجداول', bold: true, size: 30, color: '0F6B52', rightToLeft: true })]
      }),
      new Table({
        visuallyRightToLeft: true,
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            tableHeader: true,
            children: ['المعرّف', 'الوصف', 'الأولوية'].map(t => new TableCell({
              shading: { fill: '0F6B52', type: ShadingType.CLEAR },
              children: [new Paragraph({ bidirectional: true, children: [new TextRun({ text: t, bold: true, color: 'FFFFFF', rightToLeft: true })] })]
            }))
          }),
          new TableRow({
            children: ['FR-001', 'قراءة الوصفة الطبية باستخدام OCR مع مراجعة صيدلانية إلزامية', 'Must Have'].map(t => new TableCell({
              shading: { fill: 'E6F6F2', type: ShadingType.CLEAR },
              children: [new Paragraph({ bidirectional: true, children: [new TextRun({ text: t, rightToLeft: true })] })]
            }))
          })
        ]
      })
    ]
  }]
});

const buf = await Packer.toBuffer(doc);
fs.writeFileSync('/tmp/sp_test/test.docx', buf);
execFileSync('libreoffice', ['--headless', '--convert-to', 'pdf', '--outdir', '/tmp/sp_test', '/tmp/sp_test/test.docx']);
console.log('PDF bytes:', fs.statSync('/tmp/sp_test/test.pdf').size);
