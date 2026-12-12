// Optional single-file distribution; the checked-in index.html and source files remain canonical.
const fs = require('node:fs');
let html = fs.readFileSync('index.html','utf8');
html = html.replace('<link rel="stylesheet" href="css/styles.css">', `<style>\n${fs.readFileSync('css/styles.css','utf8')}\n</style>`);
html = html.replace(/<script src="([^"]+)"(?: defer)?><\/script>/g, (_, path) => `<script>\n${fs.readFileSync(path,'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`);
fs.mkdirSync('dist', {recursive:true});
fs.writeFileSync('dist/tripsplit.html',html);
console.log('Wrote dist/tripsplit.html');
