// ============================================================================
// Fun Pack — MCPB Build Script
// Version: 1.0.0
// Author: SoulDriver (Adelaide, Australia)
// Usage: node scripts/build_mcpb.js
//
// Creates a .mcpb bundle (ZIP) with the correct structure:
//   fun-pack.mcpb
//   ├── manifest.json
//   ├── server/
//   │   ├── index.js
//   │   ├── history.js
//   │   ├── dad_joke.js
//   │   ├── hype_man.js
//   │   ├── roast_me.js
//   │   ├── excuse_gen.js
//   │   ├── fortune_cookie.js
//   │   ├── meme_me.js
//   │   └── fun_pack_history.js
//   ├── data/
//   │   └── meme_templates.json
//   ├── package.json
//   └── icon.png        (if exists)
// ============================================================================

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const STAGE = path.join(ROOT, 'dist', 'stage');
const OUTPUT = path.join(ROOT, 'dist', 'fun-pack.mcpb');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function copyDir(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(src, { withFileTypes: true });
    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            // Skip log files and backups
            if (entry.name === 'fun_pack_log.json' || entry.name.endsWith('.bak')) continue;
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

function cleanDir(dir) {
    if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
    }
    fs.mkdirSync(dir, { recursive: true });
}

function fileSize(filepath) {
    const bytes = fs.statSync(filepath).size;
    if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
    if (bytes > 1024) return `${(bytes / 1024).toFixed(0)}KB`;
    return `${bytes}B`;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

console.log('╔══════════════════════════════════════════════╗');
console.log('║  Fun Pack — MCPB Bundle Builder              ║');
console.log('║  by SoulDriver (souldriver.com.au)           ║');
console.log('╚══════════════════════════════════════════════╝');
console.log('');

// Step 1: Verify
console.log('[1/5] Checking project...');
const requiredFiles = [
    'config/manifest.json',
    'server/index.js',
    'server/history.js',
    'server/dad_joke.js',
    'server/hype_man.js',
    'server/roast_me.js',
    'server/excuse_gen.js',
    'server/fortune_cookie.js',
    'server/meme_me.js',
    'server/fun_pack_history.js',
    'data/meme_templates.json'
];

for (const f of requiredFiles) {
    if (!fs.existsSync(path.join(ROOT, f))) {
        console.error(`      ✗ Missing: ${f}`);
        process.exit(1);
    }
    console.log(`      ✓ ${f}`);
}

// Step 2: Clean staging
console.log('[2/5] Preparing staging directory...');
cleanDir(STAGE);
console.log('      ✓ dist/stage cleaned');

// Step 3: Copy files
console.log('[3/5] Staging files...');

fs.copyFileSync(path.join(ROOT, 'config', 'manifest.json'), path.join(STAGE, 'manifest.json'));
console.log('      ✓ manifest.json');

fs.copyFileSync(path.join(ROOT, 'package.json'), path.join(STAGE, 'package.json'));
console.log('      ✓ package.json');

copyDir(path.join(ROOT, 'server'), path.join(STAGE, 'server'));
console.log('      ✓ server/ (7 tool handlers + history + index)');

copyDir(path.join(ROOT, 'data'), path.join(STAGE, 'data'));
console.log('      ✓ data/ (meme_templates.json)');

// icon.png (optional)
const iconPaths = [
    path.join(ROOT, 'assets', 'icon.png'),
    path.join(ROOT, 'icon.png')
];
let iconFound = false;
for (const iconPath of iconPaths) {
    if (fs.existsSync(iconPath)) {
        fs.copyFileSync(iconPath, path.join(STAGE, 'icon.png'));
        console.log('      ✓ icon.png');
        iconFound = true;
        break;
    }
}
if (!iconFound) {
    console.log('      ⚠ icon.png not found (optional)');
}

// Step 4: Create ZIP
console.log('[4/5] Creating .mcpb bundle...');

if (fs.existsSync(OUTPUT)) fs.unlinkSync(OUTPUT);

const isWindows = process.platform === 'win32';

try {
    if (isWindows) {
        const zipPath = OUTPUT.replace(/\.mcpb$/, '.zip');
        if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
        const psCmd = `Compress-Archive -Path '${STAGE}\\*' -DestinationPath '${zipPath}' -Force`;
        execSync(`powershell -Command "${psCmd}"`, { stdio: 'inherit' });
        fs.renameSync(zipPath, OUTPUT);
    } else {
        execSync(`cd "${STAGE}" && zip -r "${OUTPUT}" .`, { stdio: 'inherit' });
    }
    console.log(`      ✓ Bundle created: ${OUTPUT}`);
} catch (e) {
    console.error(`      ✗ ZIP creation failed: ${e.message}`);
    console.log('      Manual: select all in dist/stage → compress → rename to fun-pack.mcpb');
    process.exit(1);
}

// Step 5: Summary
console.log('[5/5] Build complete!');
console.log('');
console.log('╔══════════════════════════════════════════════╗');
console.log('║  BUILD SUMMARY                               ║');
console.log('╠══════════════════════════════════════════════╣');
console.log(`║  Output:  ${path.basename(OUTPUT)}`);
console.log(`║  Size:    ${fileSize(OUTPUT)}`);
console.log('╠══════════════════════════════════════════════╣');
console.log('║  TO INSTALL:                                 ║');
console.log('║  1. Open Claude Desktop                      ║');
console.log('║  2. Settings → Extensions → Install Extension║');
console.log('║  3. Select the .mcpb file                    ║');
console.log('║  4. Enjoy the chaos 🎉                       ║');
console.log('╚══════════════════════════════════════════════╝');

// Cleanup
console.log('');
console.log('Cleaning up staging directory...');
fs.rmSync(STAGE, { recursive: true, force: true });
console.log('Done! 🎉');
