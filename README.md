# Om Prakash Bisoi — Backend Developer Portfolio

Clean Professional portfolio website built with pure HTML, CSS, and JavaScript (zero build dependencies) for fast loading and effortless free hosting.

## Project Structure

```text
portfolio/
├── index.html                        # Main single-page portfolio
├── styles.css                        # Design system, light + dark themes
├── theme.js                          # Light/dark theme (follows system, remembers choice)
├── script.js                         # Filters, modals, command palette, terminal, shared data
├── stats.js                          # Live GitHub + LeetCode stats (6-hour browser cache)
├── playground.js                     # In-browser API playground (/api/v1/...)
├── enhance.js / src/enhance.ts       # WebGL hero grid, cursor, spotlight effects
├── case-studies/
│   ├── carlelo.html                  # Case study: CarLelo marketplace
│   ├── golang-auth.html              # Case study: Go auth system
│   └── django-blog.html              # Case study: Django blog RBAC
├── assets/
│   ├── profile-photo.jpg             # Portrait photo
│   ├── favicon.svg                   # OPB favicon
│   └── Om_Prakash_Bisoi_Resume.pdf   # Resume PDF linked from header & hero
└── README.md                         # Hosting and pre-launch checklist
```

## Live data sources

- GitHub: the public REST API (`api.github.com`), 60 requests/hour per visitor without a token.
- LeetCode: LeetCode has no official public API, so `stats.js` tries community mirrors in order. If all fail, the card shows a link to the profile instead of numbers.
- Results are cached in `localStorage` for 6 hours.

## Pre-Publish Checklist

1. Resume typos fixed (Developer, Maruti Suzuki India Limited, Gurugram, Haryana, Advanced, Education, Canva).
   - Confirm date range on CarLelo vs. MSIL Internship (`May 2026 – Jul 2026`).
2. **Add ITPlacementX GitHub URL** in `index.html` and `script.js` once the repository is public.

## Free Hosting Options

### Option 1: GitHub Pages (Recommended)
1. Create a public GitHub repository named `omprakashbisoi.github.io` (or any repo name like `portfolio`).
2. Upload the contents of `portfolio/` (`index.html`, `styles.css`, `script.js`, `assets/`):
   ```bash
   cd portfolio
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/omprakashbisoi/omprakashbisoi.github.io.git
   git push -u origin main
   ```
3. Go to **Repository → Settings → Pages → Source: Deploy from a branch (`main` / `(root)`)**.
4. Your site will be live at `https://omprakashbisoi.github.io/`.

### Option 2: Vercel or Netlify (Drag & Drop or Git)
- **Netlify Drop:** Drag the `portfolio/` folder into [app.netlify.com/drop](https://app.netlify.com/drop) for an instant URL.
- **Vercel:** Connect the GitHub repo and set Framework Preset to **Other** (no build command needed).
