BLOOM — CLEAN REBUILD

This folder contains a complete static Bloom app:
- index.html
- src/app.js
- src/styles.css
- manifest.webmanifest
- service-worker.js
- icons/bloom.svg

IMPORTANT
The new index.html does not contain a loading screen. It loads the app directly.

DEPLOY
1. Extract this ZIP.
2. In your GitHub repository, replace the existing index.html, manifest.webmanifest, service-worker.js, and icons/bloom.svg with these versions.
3. Replace the existing src/app.js and src/styles.css with the versions in this folder.
4. Keep the folder names and paths exactly as shown.
5. Commit the changes to the main branch and let Netlify deploy.
6. Open the live site in Safari and refresh it.

Bloom stores entries in browser local storage on the device. This rebuild does not include cloud sync or accounts. The Reset Bloom control permanently clears the locally stored Bloom data after confirmation.
