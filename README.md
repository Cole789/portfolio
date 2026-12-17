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
npm.cmd run test     # Simulation and depth checks
npm.cmd run check    # Lint + tests + production build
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
- `src/scene/`: continuous environment, camera, and 3D objects.
- `src/simulations/`: PID and Boids math.
- `src/styles/`: design tokens and styling.
- `public/assets/`: local images and approved downloads.

Use `${import.meta.env.BASE_URL}assets/filename` for public assets in components so paths work on Pages. Record third-party sources/licenses in `public/assets/ATTRIBUTION.md`.

The portfolio has eight stages in spec order. `src/scene/depth.ts` maps native scroll positions to one continuous camera descent through the water surface visible in Home. The seabed stays hidden until Engineering Playground.

`src/scene/createWorld.ts` creates a perspective collage of licensed treeless rolling-hill photography, photographed sky, reef imagery, and transparent colorful clownfish / blue tang PNG cutouts. The fish PNGs are existing pre-rendered illustrations, not photographs or runtime fish models. Land cards feather into blue below the waterline. Water uses four Gerstner waves with gravity-based dispersion, analytic surface normals, and fine normal ripples, rather than a full fluid solver. Submersion triggers a short billboard bubble burst.

`src/scene/VoyageScene.tsx` composites the world behind refractive glass panels and project capsules. HTML provides text, navigation, and controls; glass tilts up to 3 degrees with pointer input. Scene motion starts enabled and Pause scene stops it. Rendering pauses when hidden, with 30 fps desktop and 24 fps mobile caps. Mobile uses simpler water, fewer image sprites, CSS glass, and no transmission passes. Native dialogs provide modal focus and Escape behavior.

The floor-stage PID control runs a fixed-step unit-mass simulation with bounded force, drag, and integral clamping. Fish schooling uses separation, alignment, and cohesion in `src/simulations/boids.ts`. `npm.cmd run test` checks descent continuity, seabed visibility, controller response, and school stability. Full capsule-opening choreography, interactive skill-node selection, inverse kinematics, and dedicated Boids controls remain later interaction work.

Next: expand project documentation with approved media and complete the remaining signature interactions and playground tools. Do not add a résumé download until a public PDF is approved. Leave GPA, unverified claims, and missing URLs unpublished. Keep private documents in the ignored `private/` directory.
