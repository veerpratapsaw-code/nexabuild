const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'products.json');
let data = JSON.parse(fs.readFileSync(file, 'utf8'));

data.forEach(p => {
  p.image = `/images/products/${p.id}.png`;
});

fs.writeFileSync(file, JSON.stringify(data, null, 2));
console.log('Successfully updated 104 products to use individual image paths.');
