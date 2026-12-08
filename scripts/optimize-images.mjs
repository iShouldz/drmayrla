import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const UPLOADS_DIR = 'public/uploads';
const CMS_DIR = '.v0-cms';
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png']);

function walkDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? walkDir(fullPath) : fullPath;
  });
}

async function run() {
  const files = walkDir(UPLOADS_DIR);
  const replacements = [];

  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) continue;

    const webpPath = filePath.replace(/\.[^.]+$/, '.webp');

    await sharp(filePath)
      .rotate() // Preserva orientação EXIF de fotos de celular
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(webpPath);

    fs.unlinkSync(filePath);

    const oldUrl = '/' + path.relative('public', filePath).replace(/\\/g, '/');
    const newUrl = '/' + path.relative('public', webpPath).replace(/\\/g, '/');
    replacements.push({ oldUrl, newUrl });
  }

  if (replacements.length === 0) return;

  // Atualiza as referências dentro dos arquivos Markdown do CMS
  const mdFiles = walkDir(CMS_DIR).filter((f) => f.endsWith('.md'));
  for (const mdFile of mdFiles) {
    let content = fs.readFileSync(mdFile, 'utf8');
    let updated = false;

    for (const { oldUrl, newUrl } of replacements) {
      if (content.includes(oldUrl)) {
        content = content.replaceAll(oldUrl, newUrl);
        updated = true;
      }
    }

    if (updated) {
      fs.writeFileSync(mdFile, content, 'utf8');
    }
  }
}

run();