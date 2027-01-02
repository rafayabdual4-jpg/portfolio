# Abdul Rafay · Personal portfolio

[Live portfolio](https://rafayabdual4-jpg.github.io/portfolio/) · [Repository](https://github.com/rafayabdual4-jpg/portfolio) · [Workflow runs](https://github.com/rafayabdual4-jpg/portfolio/actions)

This CSC323 project presents my skills, two restaurant reservation projects and the portfolio itself. Visitors can try a seating decision and a booking status change on the [demo page](https://rafayabdual4-jpg.github.io/portfolio/demos.html). The examples use sample data. They do not connect to either application or save a reservation.

## Start on Windows

Use PowerShell with Git, Node.js, npm and Python on PATH. The local setup used Node.js 26.15.1 and npm 11.21.3. The workflow selects Node.js 26 and Python 3.13 on Ubuntu. Python serves the preview during browser tests. The Playwright installer on Windows downloaded Chromium 161.0.8219.4 (build 1260).

From a parent directory where a new folder called `portfolio` can be created, run the following commands.

```powershell
git --version
node --version
npm.cmd --version
python --version
git clone https://github.com/rafayabdual4-jpg/portfolio.git
Set-Location portfolio
npm.cmd ci
npm.cmd ls html-validate @playwright/test --depth=0
npx.cmd playwright install chromium
npm.cmd run build
npm.cmd test
```

The lockfile fixes npm dependency versions. The listing command prints the installed validator and Playwright versions for the checked-out revision. The test command runs HTML validation, internal link checks and five browser tests in order. A failure stops the sequence. Playwright starts its own server on port 8080, so keep that port free.

## Preview the prepared site

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local homepage](http://127.0.0.1:8000/portfolio/). The server root is one directory above the prepared site so that local navigation uses the same project path as GitHub Pages. Stop the server with Ctrl+C. After editing a source file, run the build again and refresh the browser.

## Find the right file

| Path | Responsibility |
|---|---|
| `site/index.html` | Introduction, About, Skills, Projects and Contact |
| `site/demos.html` | Interactive examples with radio controls |
| `site/style.css`, `site/assets/orbit.svg` | Responsive layout, focus styles and decorative artwork |
| `scripts/prepare.js` | Checks for the homepage and copies source into a fresh `dist/portfolio/` |
| `.htmlvalidate.json`, `scripts/check-links.js` | HTML rules and link checks |
| `playwright.config.js`, `tests/portfolio.spec.js` | Local server, browser configuration and assertions |
| `package.json`, `package-lock.json` | Commands, direct dependencies and reproducible installation |
| `.github/workflows/portfolio.yml` | Checks pull requests and publishes successful main builds |

Edit files under `site/`. The build replaces `dist/portfolio/`. Keep generated folders, installed packages, secrets and private student details out of Git.

## Developer guides

- [Pipeline](docs/PIPELINE.md) explains how a commit reaches GitHub Pages.
- [Testing](docs/TESTING.md) records the test plan, failure and recovery.
- [Maintenance](docs/MAINTENANCE.md) covers changes, release checks and recovery.
