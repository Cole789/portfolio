# Coleman E. Donahue — Portfolio

React + TypeScript + Vite, hosted on GitHub Pages. The supplied `PORTFOLIO_SPEC.md` remains in the local project folder and is excluded from the public repository because it includes content pending review.

## Local development (Windows / VS Code)

Use Node.js 24 LTS and npm. Open this folder in VS Code (`code .`). In the integrated PowerShell terminal:

```powershell
npm.cmd ci
npm.cmd run dev
```

Visit http://127.0.0.1:5173/portfolio/. Stop with Ctrl+C. `npm.cmd` avoids PowerShell script execution-policy restrictions.

VS Code: **Terminal → Run Task → Start development server**. **Ctrl+Shift+B** runs lint and the production build. F5 opens the running site in Edge with the built-in debugger (start the server first).

```powershell
npm.cmd run lint     # Oxlint from the official Vite template
npm.cmd run build    # TypeScript check + production bundle
npm.cmd run check    # Both checks
npm.cmd run preview  # http://127.0.0.1:4173/portfolio/
```

## GitHub and deployment

Repository: https://github.com/Cole789/portfolio

Site: https://cole789.github.io/portfolio/

Push to `main` to run `.github/workflows/pages.yml`: install from the lockfile, lint, build, and deploy `dist/`. Pull requests run checks without deploying. GitHub **Settings → Pages → Source** must be **GitHub Actions**. Vite's base is `/portfolio/`; change it if the repository name or domain changes. No hosting keys or paid services are required.

```powershell
git status
git add .
git commit -m "Describe the change"
git push
```

VS Code Source Control uses the same repository. Git Credential Manager handles sign-in when needed. Commit identity and the VS Code Git editor are configured only for this repository.

## Editing and structure

- `src/content/`: editable public content; start with `profile.ts`.
- `src/components/`: shared interface components.
- `src/sections/`: portfolio sections.
- `src/scene/`: future environment and 3D effects.
- `src/simulations/`: future simulation math.
- `src/styles/`: design tokens and styling.
- `public/assets/`: local images and approved downloads.

Use `${import.meta.env.BASE_URL}assets/filename` for public assets in components so paths work on Pages. Record third-party sources/licenses in `public/assets/ATTRIBUTION.md`.

The introductory page uses public-domain landscape and underwater photography with refractive 3D glass surfaces. Native scrolling reveals the underwater photo across the viewport; the boundary briefly bends the photographic backdrop on desktop. See `DESIGN_DIRECTION.md` for the visual rules and `public/assets/ATTRIBUTION.md` for source/license details. Three.js loads separately at desktop widths; mobile and unavailable WebGL use the simpler CSS glass fallback. Hovering a panel tilts it by at most 1.2 degrees per axis. Reduced-motion preferences disable the tilt, entrance animation, and waterline distortion while preserving the scroll reveal and static glass. The scene renders only when layout, visibility, scroll, or hover input changes. The contact popout uses a native modal dialog for keyboard focus, Escape, and focus restoration.

Next: confirm résumé content and implement the eight sections and navigation, then environment effects, signature interactions, and working simulations. Do not add a résumé download until a public PDF is approved. Leave GPA, unverified claims, and missing URLs unpublished. Keep private documents in the ignored `private/` directory.
