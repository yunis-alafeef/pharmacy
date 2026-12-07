import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const mermaidJs = fs.readFileSync(path.resolve('node_modules/mermaid/dist/mermaid.min.js'), 'utf8');

export function renderMermaidDiagram(name, mmdCode, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const mmdPath = path.join(outDir, `${name}.mmd`);
  const svgPath = path.join(outDir, `${name}.svg`);
  const pngPath = path.join(outDir, `${name}.png`);

  fs.writeFileSync(mmdPath, mmdCode.trim() + '\n', 'utf8');

  const html = `<!DOCTYPE html>
<html lang="ar" dir="ltr">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; background: #ffffff;
    font-family: 'Noto Sans Arabic', 'DejaVu Sans', sans-serif;
  }
  #wrap {
    display: inline-block;
    padding: 20px;
    background: #ffffff;
  }
  svg {
    font-family: 'Noto Sans Arabic', 'DejaVu Sans', sans-serif !important;
    max-width: none !important;
  }
</style>
</head>
<body>
<div id="wrap"><div id="container"></div></div>
<script>${mermaidJs}</script>
<script>
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    securityLevel: 'loose',
    flowchart: { htmlLabels: true, curve: 'basis', padding: 14, nodeSpacing: 40, rankSpacing: 50 },
    sequence: { mirrorActors: false, messageMargin: 38, boxMargin: 12, noteMargin: 12, useMaxWidth: false },
    er: { layoutDirection: 'TB', entityPadding: 14, fontSize: 13, useMaxWidth: false },
    themeVariables: {
      fontFamily: 'Noto Sans Arabic, DejaVu Sans, sans-serif',
      fontSize: '14px',
      primaryColor: '#E6F6F2',
      primaryTextColor: '#1F2937',
      primaryBorderColor: '#0F6B52',
      lineColor: '#0F6B52',
      secondaryColor: '#F3F4F6',
      tertiaryColor: '#FFFFFF',
      noteBkgColor: '#FEF3C7',
      noteBorderColor: '#D97706',
      actorBkg: '#E6F6F2',
      actorBorder: '#0F6B52',
      actorTextColor: '#094736',
      signalColor: '#0F6B52',
      signalTextColor: '#1F2937',
    }
  });
  (async () => {
    try {
      const { svg } = await mermaid.render('mmd_svg', ${JSON.stringify(mmdCode)});
      document.getElementById('container').innerHTML = svg;
    } catch (e) {
      document.body.setAttribute('data-err', String(e));
    }
  })();
</script>
</body>
</html>`;

  const tmpHtml = `/tmp/sp_mmd_${name}.html`;
  fs.writeFileSync(tmpHtml, html, 'utf8');

  const dumped = execFileSync('chromium', [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--virtual-time-budget=2500',
    '--dump-dom',
    `file://${tmpHtml}`,
  ], { encoding: 'utf8', maxBuffer: 30 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

  const errMatch = dumped.match(/data-err="([^"]*)"/);
  if (errMatch) {
    throw new Error(`Mermaid syntax error in ${name}: ${errMatch[1]}`);
  }

  const svgMatch = dumped.match(/<svg[\s\S]*?<\/svg>/);
  if (!svgMatch) {
    throw new Error(`No SVG generated for ${name}`);
  }
  const svgContent = svgMatch[0];
  fs.writeFileSync(svgPath, svgContent, 'utf8');

  // Parse viewBox="minX minY vbW vbH" to get exact intrinsic aspect ratio
  let vbW = 1200;
  let vbH = 800;
  const vbMatch = svgContent.match(/viewBox="([^"]+)"/);
  if (vbMatch) {
    const parts = vbMatch[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      vbW = parts[2];
      vbH = parts[3];
    }
  }

  // Render PNG inside an exact-fit wrapper so there is zero empty margin and text stays readable
  const targetW = Math.max(1000, Math.min(2000, Math.ceil(vbW * 1.15)));
  const targetH = Math.ceil((vbH / vbW) * targetW) + 40;
  const pngHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"/>
<style>
  html, body { margin: 0; padding: 0; background: #fff; width: ${targetW}px; height: ${targetH}px; overflow: hidden; }
  body { display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; }
  svg { width: ${targetW - 40}px !important; height: auto !important; max-width: none !important; font-family: 'Noto Sans Arabic', 'DejaVu Sans', sans-serif !important; }
</style></head>
<body>${svgContent}</body></html>`;

  const tmpPngHtml = `/tmp/sp_png_${name}.html`;
  fs.writeFileSync(tmpPngHtml, pngHtml, 'utf8');

  execFileSync('chromium', [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--virtual-time-budget=1500',
    `--window-size=${targetW},${targetH}`,
    '--force-device-scale-factor=2',
    `--screenshot=${pngPath}`,
    `file://${tmpPngHtml}`,
  ], { stdio: 'ignore' });

  fs.unlinkSync(tmpHtml);
  fs.unlinkSync(tmpPngHtml);
  return { mmdPath, svgPath, pngPath, width: targetW, height: targetH };
}
