const fs = require('fs');
const file = './src/pages/Cart.jsx';
const content = fs.readFileSync(file, 'utf8');

const missingBlackBtn = content.includes('bg-[#C62828]');
console.log('Any legacy red remaining? ', missingBlackBtn);
