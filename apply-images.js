const fs = require('fs');
const path = require('path');

const brainDir = 'C:\\Users\\sanjay\\.gemini\\antigravity\\brain\\53171bc6-415d-4df6-aeff-ad01c8c14ce8';
const destDir = path.join(__dirname, 'public', 'images', 'products');
const productsFile = path.join(__dirname, 'data', 'products.json');

// 1. Delete numeric pngs from destDir
const existingDestFiles = fs.readdirSync(destDir);
let deletedCount = 0;
for (const file of existingDestFiles) {
    if (/^\d+\.png$/.test(file)) {
        fs.unlinkSync(path.join(destDir, file));
        deletedCount++;
    }
}
console.log(`Deleted ${deletedCount} duplicate/numeric images.`);

// 2. Find unique images from brainDir
const brainFiles = fs.readdirSync(brainDir).filter(f => f.startsWith('prod_') && f.endsWith('.png'));
const uniqueImages = new Map();

for (const file of brainFiles) {
    const fullPath = path.join(brainDir, file);
    const stat = fs.statSync(fullPath);
    const match = file.match(/^prod_(\d+)(_\d+)?\.png$/);
    if (match) {
        const id = match[1];
        if (!uniqueImages.has(id) || uniqueImages.get(id).mtime < stat.mtimeMs) {
            uniqueImages.set(id, { path: fullPath, mtime: stat.mtimeMs });
        }
    }
}

// 3. Copy unique images to destDir
let copiedCount = 0;
for (const [id, info] of uniqueImages.entries()) {
    fs.copyFileSync(info.path, path.join(destDir, `${id}.png`));
    copiedCount++;
}
console.log(`Copied ${copiedCount} unique generated images.`);

// 4. Update products.json
let products = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
let updatedCount = 0;
for (const p of products) {
    if (uniqueImages.has(p.id.toString())) {
        p.image = `/images/products/${p.id}.png`;
        updatedCount++;
    } else {
        p.image = `/images/products/${p.category}.png`;
    }
}
fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
console.log(`Updated products.json: ${updatedCount} products point to unique images, rest use category images.`);
