const fs = require('fs');
const path = require('path');

console.log("Starting frontend migration build...");

const readFile = (name) => {
    try {
        return fs.readFileSync(path.join(__dirname, name + '.html'), 'utf8');
    } catch (e) {
        console.error("Error reading", name, e.message);
        return '';
    }
};

let indexHtml = readFile('Index');
const stylesheet = readFile('Stylesheet');
let clientCore = readFile('Client_Core');
const clientViews = readFile('Client_Views');
const clientViews2 = readFile('Client_Views2');
const clientApp = readFile('Client_App');

// Inject the CSS directly since Stylesheet.html already has <style> tags
indexHtml = indexHtml.replace("<?!= include('Stylesheet') ?>", stylesheet);

// Client_Core already has fetch-based API — no injection needed.


const mockBoot = `
    <script>
        // Mocked BOOT params for Node.js migration
        window.__BOOT__ = {
            token: 'dev-token',
            ticket: '',
            view: 'tickets',
            email: 'admin@local.test',
            googleHint: ''
        };
    </script>
`;
// Replace the original script tag containing window.__BOOT__
indexHtml = indexHtml.replace(/<script>\s*\/\* Server-injected[\s\S]*?<\/script>/, mockBoot);

// Remove the include tags and replace with actual content directly! No extra <script> tags.
indexHtml = indexHtml.replace("<?!= include('Client_Core') ?>", clientCore);
indexHtml = indexHtml.replace("<?!= include('Client_Views') ?>", clientViews);
indexHtml = indexHtml.replace("<?!= include('Client_Views2') ?>", clientViews2);
indexHtml = indexHtml.replace("<?!= include('Client_App') ?>", clientApp);

fs.writeFileSync(path.join(__dirname, 'public', 'index.html'), indexHtml);
console.log("Successfully built public/index.html cleanly!");
