const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

try {
  if (fs.existsSync('package.json')) {
    fs.unlinkSync('package.json');
  }

  console.log('Running create-next-app...');
  execSync('npx -y create-next-app@latest news-os --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git', { stdio: 'inherit' });

  console.log('Moving files...');
  const sourceDir = path.join(__dirname, 'news-os');
  const files = fs.readdirSync(sourceDir);

  for (const file of files) {
    fs.renameSync(path.join(sourceDir, file), path.join(__dirname, file));
  }

  // Also move dotfiles like .eslintrc.json, .gitignore
  // readdirSync includes dotfiles in Node.js
  
  fs.rmdirSync(sourceDir);
  console.log('Done!');
} catch (error) {
  console.error('Error during setup:', error);
}
