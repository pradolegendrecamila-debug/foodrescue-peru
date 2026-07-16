const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walkDir(dirPath, callback);
    } else {
      callback(dirPath);
    }
  });
}

const appDir = path.join(__dirname, '..', 'app');
const componentsDir = path.join(__dirname, '..', 'components');

const replaceRules = [
  { regex: /from\s+['"][\.\/]+lib\/db['"]/g, replacement: "from '@/lib/db'" },
  { regex: /from\s+['"][\.\/]+lib\/business-rules['"]/g, replacement: "from '@/lib/business-rules'" },
  { regex: /from\s+['"][\.\/]+lib\/analytics['"]/g, replacement: "from '@/lib/analytics'" },
  { regex: /from\s+['"][\.\/]+lib\/store['"]/g, replacement: "from '@/lib/store'" },
  { regex: /from\s+['"][\.\/]+components\/packs\/TicketCard['"]/g, replacement: "from '@/components/packs/TicketCard'" },
  { regex: /from\s+['"][\.\/]+components\/ui\/SelloDescuento['"]/g, replacement: "from '@/components/ui/SelloDescuento'" },
  { regex: /from\s+['"][\.\/]+components\/mapa\/CustomMap['"]/g, replacement: "from '@/components/mapa/CustomMap'" },
];

function processFile(filePath) {
  if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    replaceRules.forEach(rule => {
      content = content.replace(rule.regex, rule.replacement);
    });

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated imports in: ${path.relative(path.join(__dirname, '..'), filePath)}`);
    }
  }
}

walkDir(appDir, processFile);
walkDir(componentsDir, processFile);

console.log('Imports fix script completed!');
