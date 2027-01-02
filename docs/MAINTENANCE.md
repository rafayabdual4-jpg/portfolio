# Maintaining the portfolio

[README](../README.md) · [Test record](TESTING.md) · [Pipeline](PIPELINE.md)

## A change from request to release

[Issue #1](https://github.com/rafayabdual4-jpg/portfolio/issues/1) covered the website and [issue #2](https://github.com/rafayabdual4-jpg/portfolio/issues/2) covered automated checks. The `feature/portfolio-website` branch brought them together in [PR #4](https://github.com/rafayabdual4-jpg/portfolio/pull/4).

For [issue #3](https://github.com/rafayabdual4-jpg/portfolio/issues/3), clicking the email address had produced no visible response on one laptop. The `maintenance/portfolio-update` branch added a Gmail alternative and a visible address, revised the skills and project text, and updated the contact test to verify both links. [PR #5](https://github.com/rafayabdual4-jpg/portfolio/pull/5) changed two files and reused the same workflow.

## Repeatable release checklist

- [ ] Open an issue describing the problem, expected result and how to verify it.
- [ ] Check for unsaved work. Start a new branch from current main.
- [ ] Edit the source and adjust any tests affected by the new behaviour.
- [ ] Prepare the site, run all tests and inspect the local preview.
- [ ] Review the diff, stage intended files, commit and push.
- [ ] Open a pull request targeting main. Explain the change, link the issue and report local test results.
- [ ] Inspect **Files changed** and the Actions log. Resolve failures and merge only after the checks pass.
- [ ] Locate the new main run. Verify packaging and deployment succeeded.
- [ ] Open the public site signed out. Verify the changed feature, navigation, demos, image and stylesheet.
- [ ] Record the deployment SHA, date, run URL, observed result and screenshots in the test record.

## Example PowerShell session

Run from the repository root. Start with `git status`. If work is pending, save it on its own branch before switching. Use a fresh branch name for each change.

```powershell
git switch main
git pull --ff-only origin main
git switch -c maintenance/refresh-projects
```

After editing, run the following. Inspect the diff before staging. This example changes only the homepage.

```powershell
npm.cmd run build
npm.cmd test
git diff --check
git diff -- site/index.html
git add site/index.html
git diff --cached --stat
git commit -m "Update the project status and demonstration link"
git push -u origin maintenance/refresh-projects
```

Open the pull request from the link printed by Git. Include the relevant issue number in its description. Keep the existing workflow in place for routine content edits.

## Common changes

| Task | Procedure |
|---|---|
| Edit text or contact details | Update `site/index.html`. Preserve the navigation IDs. If a link label or destination changes, update the corresponding named Playwright assertion and manually try the link. |
| Add a project | Add an article inside `#projects` with purpose, contribution, technologies, status and a repository or demo link. For a local demo, add a matching unique ID in `site/demos.html` and link to it with a relative URL. |
| Add artwork | Put the file in `site/assets/`. Match filename case exactly and use a path such as `assets/example.svg`. Describe informative images in alt text. Leave decorative alternatives empty. |
| Update a package | Check `npm.cmd outdated`. Review the selected release and install it with an exact version. Commit both package files after a clean install and successful tests. |
| Change the runtime | Change the version in the workflow, test on the corresponding local runtime and update the README. Check the installation logs for actual resolved versions. |

For a planned Playwright update, enter the reviewed version when prompted.

```powershell
$version = Read-Host "Exact Playwright version"
npm.cmd install --save-dev --save-exact "@playwright/test@$version"
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run build
npm.cmd test
```

## Diagnose a red run

Open the failed run and expand the first failing step. Reproduce it from the same commit in a clean clone. Later skipped steps can be consequences of that first error.

| Symptom | First check |
|---|---|
| Installation fails | Compare the Node version and lockfile. Resolve dependency mismatches locally and commit the reviewed lockfile. |
| HTML validation fails | Correct the indicated line in the matching source HTML and rebuild. |
| T2 reports a missing reference | Check spelling, case, the project prefix and the target element ID. Verify the asset is tracked with `git ls-files site/assets`. |
| Browser timeout | Confirm Chromium is installed, Python is available and port 8080 is free. Read the failed assertion and inspect local failure screenshots in `test-results/`. |
| Wrong content online | Match the deployment SHA to the intended merge. Verify Pages uses GitHub Actions and the uploaded folder contains `index.html` at its root. Open a private window to check the release. |

## Restore a known working release

1. Find the last successful main deployment with a matching live check in [Testing](TESTING.md). Record the full SHA. Compare it with the first faulty release and identify the specific commit responsible. A green run alone cannot establish that the content was correct.
2. Start from a clean working tree and inspect the history.

```powershell
git switch main
git pull --ff-only origin main
git log --first-parent --oneline -12
$good = Read-Host "Verified working SHA"
$bad = Read-Host "Faulty commit SHA"
git diff --stat $good $bad
git show --no-patch --format="%h %p %s" $bad
git switch -c maintenance/revert-fault
```

3. Revert the faulty change. Choose **one** option. For a regular single-parent commit, run `git revert --no-edit $bad`. For a merge commit, confirm that its first parent is the previous main revision and that the entire merge should be undone. Then run `git revert -m 1 --no-edit $bad`. Reverting the good commit would undo the wrong change.
4. If there are conflicts, resolve them and use `git revert --continue`, or cancel the unfinished revert with `git revert --abort`. Inspect the result, run the build and tests, then push with `git push -u origin maintenance/revert-fault`.
5. Open a recovery pull request, link the incident, review the diff and merge after CI passes. Confirm the new main deployment, repeat the failed scenario on the live site and record the recovery SHA. This preserves the history and any unrelated later work.
