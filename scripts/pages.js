// GitHub Pages: serve folders that start with an underscore, and send unknown addresses to the app.
const fs = require('fs');
fs.writeFileSync('dist/.nojekyll', '');
fs.copyFileSync('dist/index.html', 'dist/404.html');
