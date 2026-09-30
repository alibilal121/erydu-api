const fs = require('fs');
const path = require('path');
const files = fs.readdirSync(__dirname).filter((f) => /^unit\d+\.js$/.test(f)).sort();
module.exports = files.map((f) => require(path.join(__dirname, f)));
