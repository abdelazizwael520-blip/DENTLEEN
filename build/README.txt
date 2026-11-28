Regenerate site-utilities.css after adding utility class names to templates:
npm exec --yes --package=tailwindcss@3.4.17 -- tailwindcss -c build/tailwind.config.cjs -i build/utilities.css -o site-utilities.css --minify
No CSS compiler runs in visitors' browsers.
