# Om Prakash Bisoi — Backend Developer Portfolio

Clean Professional portfolio website built with pure HTML, CSS, and JavaScript (zero build dependencies) for fast loading and effortless free hosting.

## Project Structure

```text
portfolio/
├── index.html                        # Main single-page recruiter-ready portfolio
├── styles.css                        # Clean Professional design system (#FFFFFF / #F8FAFC / #2563EB)
├── script.js                         # Filters, Experience flow tab, Architecture modal, Email composer
├── assets/
│   ├── profile-photo.jpg             # Extracted portrait photo
│   └── Om_Prakash_Bisoi_Resume.pdf   # Resume PDF linked from header & hero
└── README.md                         # Hosting and pre-launch checklist
```

## Pre-Publish Checklist

1. **Fix minor typos in `assets/Om_Prakash_Bisoi_Resume.pdf`** before sharing widely:
   - *Backend Devloper* → **Backend Developer**
   - *Maruti Suzuki Indian Limited* → **Maruti Suzuki India Limited**
   - *Gurugram,Hariyana* → **Gurugram, Haryana**
   - *Python(Advance), C++(Advance)* → **Python (Advanced), C++ (Advanced)**
   - *EDUCATIONS* → **Education**, *Canvas* → **Canva**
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
