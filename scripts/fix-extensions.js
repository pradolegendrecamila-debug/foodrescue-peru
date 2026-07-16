const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, '..', 'app');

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

// 1. Replace image references in code
walkDir(appDir, (filePath) => {
  if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    content = content.replace(/\/img\/onb-1\.svg/g, '/img/onb-1.png');
    content = content.replace(/\/img\/onb-2\.svg/g, '/img/onb-2.png');
    content = content.replace(/\/img\/onb-3\.svg/g, '/img/onb-3.png');
    content = content.replace(/\/img\/empty-packs\.svg/g, '/img/empty-packs.png');
    content = content.replace(/\/img\/empty-pedidos\.svg/g, '/img/empty-pedidos.png');
    content = content.replace(/\/img\/empty-foodcoins\.svg/g, '/img/empty-foodcoins.png');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated image extensions in: ${path.relative(path.join(__dirname, '..'), filePath)}`);
    }
  }
});

console.log('Extensions fix completed!');
