# Shared browser assets

- `homepage-layout-*.css` is shared by the homepage and the personal-website page.
- `interior-pages-layout-*.css` is shared by the experience, about, projects, and workshop pages.
- `shared-style-*.css` contains exact repeated style blocks used across related pages.
- `site-shell-navigation-*.js` is the shared responsive navigation and search control used by the pages that contain it.
- `homepage-external-links-*.js` holds the shared external-link confirmation behavior used on both homepage-style pages.

The short hash in each filename is derived from the file contents. Give changed files a new hash in the name and update the HTML references so browsers do not keep an old cached copy.
