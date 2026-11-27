# Resume Builder

A simple web app that turns a form into a clean, printable A4 resume. Fill in your details on the left, see the resume update live on the right, and download it as a PDF.

**Live demo:** https://rishi24th.github.io/resume-builder/

## Features

- Live preview while you type
- Sections: personal details, photo, summary, education, experience/internships, projects, skills, languages, certifications, achievements
- Add or remove as many education, experience and project entries as you need
- Three templates: Classic, Modern (sidebar) and Minimal (serif)
- Pick any accent colour
- Auto-saves in your browser (localStorage), so nothing is lost on refresh
- One-click PDF download (uses the browser's "Save as PDF")
- "Fill sample" button to see an example resume
- Works on mobile and desktop
- No server and no sign-up: your data never leaves your browser

## Tech stack

- HTML5
- CSS3 (Grid, Flexbox, print media queries for an A4 page)
- Vanilla JavaScript (DOM manipulation, `<template>` elements, localStorage, Canvas for photo resizing)
- Hosted on GitHub Pages

## How to run locally

No install needed. Download or clone the repo and open `index.html` in any browser.

```bash
git clone https://github.com/rishi24th/resume-builder.git
cd resume-builder
open index.html
```

## How to download the PDF

1. Click **Download PDF**.
2. In the print window, set the destination to **Save as PDF**.
3. Turn on **Background graphics** so the colours show, and set margins to **None**.
4. Click **Save**.

## Project structure

```
resume-builder/
├── index.html   # layout: form + preview
├── style.css    # app styles, 3 resume templates, print rules
├── script.js    # state, form handling, live rendering, save/load
└── README.md
```

## Future scope

- More templates
- Export as DOCX
- AI suggestions for summary and bullet points
- User accounts to save several resumes
