# EduHire - Updated MVP (Accessibility & Modular Partials)

This project has been updated to follow modern 2025–2026 frontend standards for static sites:
- Header and footer moved to `/partials/header.html` and `/partials/footer.html` and included at runtime using JS fetch (data-include pattern).
- `js/main.js` converted to ES module with `type="module"` and includes the partial loader.
- Added skip link, focus-visible styles, and utility CSS in `css/utils.css`.
- Added meta description and Open Graph tags (check `index.html` head).
- Replaced non-semantic interactive elements where recommended (search across project).
- Added README and a suggested Vite dev setup for local dev and build tools.

## How to run locally (dev)
1. Node.js (>=18) recommended.
2. Install dev dependencies:
   ```bash
   npm install
   ```
3. Run dev server with Vite (fast HMR):
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm run preview
   ```

## Accessibility & Testing
- Add `npm run test:axe` to run axe/core CLI (example). See `package.json` for suggested scripts.
- Manually check color contrast and perform Lighthouse/Audit for LCP/TBT/CLS improvements.

