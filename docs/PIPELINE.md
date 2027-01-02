# How the portfolio reaches GitHub Pages

[README](../README.md) · [Workflow source](../.github/workflows/portfolio.yml) · [Actions history](https://github.com/rafayabdual4-jpg/portfolio/actions)

**Continuous integration (CI)** checks each proposed change against the same rules. A pull request gives me a result to inspect before I merge. A push to `main` repeats the checks on the integrated version.

**Continuous deployment (CD)** publishes the tested files from a successful push to `main`. I verify the public result after GitHub finishes publishing.

## Execution diagram

```mermaid
flowchart TD
    PR["Pull request targeting main"] --> A["Checkout and install tools"]
    M["Push to main"] --> A
    A --> B["Prepare dist/portfolio"]
    B --> C["T1 HTML, T2 links, T3 browser"]
    C --> D{"All checks passed?"}
    D -->|No| E["Fail job and stop"]
    D -->|Yes| F{"Push to main?"}
    F -->|No| G["Return checks to pull request"]
    F -->|Yes| H["Upload tested Pages artifact"]
    H -->|Success| I["Deploy via github-pages"]
    H -->|Failure| E
    I -->|Success| J["Manually verify live release"]
```

## From commit to artifact

In **Settings → Pages → Build and deployment**, the publishing source is **GitHub Actions**. The workflow is called **Portfolio CI/CD Pipeline**. It triggers on pull requests targeting `main` and pushes to `main`. Pushing a feature branch with no open pull request does not trigger this workflow.

| Stage | Job and operation |
|---|---|
| Checkout | `build-and-test` runs on `ubuntu-latest`. `actions/checkout@v6` obtains the revision for the event. |
| Install | `actions/setup-node@v6` selects Node 26 and caches npm downloads. `actions/setup-python@v6` selects Python 3.13. `npm ci` installs locked packages. `npx playwright install --with-deps chromium` adds Chromium and Linux prerequisites. |
| Prepare | `npm run build` runs `scripts/prepare.js`. It checks `site/index.html`, recreates `dist/portfolio/` and copies the source into it. |
| Check | `npm run test:html`, `npm run test:links` and `npm run test:browser` run as separate steps. Each reads the prepared site. A nonzero exit stops later normal steps. |
| Package | The last step in the same job uses `actions/upload-pages-artifact@v4` on a successful main push. It uploads the contents of `dist/portfolio/` as `github-pages`. The homepage is at the artifact root. There is no second build. |
| Publish | The `deploy` job uses `actions/deploy-pages@v4` to publish the artifact through the `github-pages` environment. Its URL comes from `steps.deployment.outputs.page_url`. |
| Verify | Follow [T7](TESTING.md#manual-checks) on the public URL and record the deployment SHA, date and result. |

## Why a failed change cannot deploy

Both packaging and deployment require the event to be a push and the ref to equal `refs/heads/main`. A successful pull request ends after the tests. The deployment job also declares `needs: build-and-test`. If a main test fails, packaging is skipped. If the upload fails, the job fails. In either case the dependency prevents deployment. These rules control publishing. A repository rule requiring passing checks before merge is a separate setting.

The default token has only `contents: read`. Only deployment adds `pages: write` to publish and `id-token: write` to request an identity token for the deployment. No credentials belong in the site or workflow file.

Concurrency uses `portfolio-${{ github.ref }}` with `cancel-in-progress: false`. Main runs share one group. An active release continues while a newer one waits. A newer pending run can replace an older pending run. Separate pull requests have separate refs.

## Inspect a run

Open **Actions → Portfolio CI/CD Pipeline**, match the event and commit, then expand **Build and Automated Testing**. Open the first red step for the command and exit status. On main, also inspect **Deploy to GitHub Pages** and its output URL. A skipped deploy is expected on a pull request. Copy the run URL and SHA into the [test record](TESTING.md).
