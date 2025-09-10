const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('Building project...');

try {
  // Clean dist directory
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true });
  }

  // Run TypeScript compiler
  execSync('npx tsc', { stdio: 'inherit' });

  // Make the main file executable
  const mainFile = path.join('dist', 'index.js');
  if (fs.existsSync(mainFile)) {
    fs.chmodSync(mainFile, '755');
  }

  console.log('Build completed successfully!');
} catch (error) {
  console.error('Build failed:', error.message);
  process.exit(1);
}
