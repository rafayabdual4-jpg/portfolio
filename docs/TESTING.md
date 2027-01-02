# Test plan and release evidence

[README](../README.md) · [Pipeline](PIPELINE.md) · [Actions history](https://github.com/rafayabdual4-jpg/portfolio/actions)

The portfolio is published under `/portfolio/`. Each automated check runs against the prepared copy. A green build alone cannot show whether a visitor can navigate with a keyboard or read the site on a phone.

## Reproduce the automated checks

Complete the [Windows setup](../README.md#start-on-windows) first. Run these commands in the repository root.

```powershell
git rev-parse HEAD
git status --short
npm.cmd run build
npm.cmd run test:html
npm.cmd run test:links
npm.cmd run test:browser
```

For a single pass after the build, use `npm.cmd test`. If Git lists modified files, label the result as a working copy. A commit ID alone cannot identify uncommitted changes.

| ID | Input and method | Pass criterion |
|---|---|---|
| T1 | Run html-validate with the recommended rules on `dist/portfolio/**/*.html`. | Every HTML page passes with zero errors. Record and explain any warnings. |
| T2 | Parse each prepared HTML file in Chromium using `DOMParser`. Inspect href and src values, resolve them from each page URL and map the project path to disk. | Files exist, internal paths stay within the project and HTML fragments identify existing elements. A missing reference must cause a nonzero exit. |
| T3 | Playwright starts Python on port 8080 with `dist` as its root. Chromium opens `http://127.0.0.1:8080/portfolio/`. | HTTP success, correct title and name, four visible sections, at least three visible projects, navigation that changes the fragment and reaches its target, and correct contact destinations. |
| T8 | Compare the defective pull request run with the corrected run and the subsequent main deployment. | The missing file makes T2 fail. Restoring the source path makes the same check pass. The corrected image is visible on the published release. |

T2 resolves relative paths against the published page, including its `/portfolio/` prefix. For instance, `assets/orbit.svg` maps to `dist/portfolio/assets/orbit.svg`. A root-relative `/assets/orbit.svg` would leave the project. External links, mail handlers and resources referenced only inside CSS require separate inspection.

## Manual checks

Use the deployed release URL from the successful main run. Capture the date, deployment commit, browser version and a screenshot for each result. Keep the viewport width visible for T4.

| ID | Procedure | Pass criterion |
|---|---|---|
| T4 · Layout | Set the responsive viewport to 375 × 812, then 1280 × 800. Scroll through the homepage and both examples. Activate navigation and contact controls. | No overlapping text or horizontal page scrolling. Content and controls remain readable and usable at both widths. |
| T5 · Accessibility | Use Tab and Shift+Tab from the top of each page. Use Enter on links and arrow keys on the demo radio groups. Inspect headings and image alternatives. | Focus is visible, links work from the keyboard, heading levels follow the content and informative images have meaningful alt text. The decorative orbit may have empty alt text. |
| T6 · Compatibility | Record exact versions from the About screens of two browsers, for example Chrome and Firefox. Repeat navigation and open both demos in each. | Both browsers load the site, reach all four sections and open the correct demonstration. |
| T7 · Acceptance | Open the [live site](https://rafayabdual4-jpg.github.io/portfolio/) signed out. Check the graphic, styling, navigation, project destinations and public repository. Inspect the new skills text and both contact options. | The maintenance changes are visible. Links reach their destinations. Verify the intended email recipient without sending a message. Investigate any broken link. |

## Results recorded on 1–2 January 2027

| ID | Date and revision | Observed outcome | Assessment |
|---|---|---|---|
| T1 | 2 Jan · PR #5 working copy, then run #4 | Both HTML pages passed locally with no warnings reported. The earlier lowercase doctype errors were corrected in the source. | Pass |
| T2 | 2 Jan · PR #5 working copy, then run #4 | 15 internal references passed, including the orbit image and the two demo fragments. | Pass |
| T3 | 2 Jan · PR #5 working copy, then run #4 | All five local browser tests passed in 5.9 seconds. Both contact link destinations were checked. The PR workflow passed in 31 seconds. | Pass |
| T4 | 2 Jan · maintenance release | A physical phone check was reported. Neither required viewport width was recorded. | Partial |
| T5 | No dated result | Keyboard focus, heading sequence and alt text need a recorded inspection. | Unverified |
| T6 | No dated result | No two named browser versions and matching navigation results have been recorded. | Unverified |
| T7 | 2 Jan · maintenance release, run #5 | The live checklist was confirmed after the update. A previous click on the email link produced no visible action. The maintenance update added a visible address and Gmail option. | Reported pass, deployment SHA and screenshot outstanding |
| T8 | 1 Jan · 075871b → 7490430 → 47154ee | T2 rejected the missing file. The corrected PR and main runs succeeded. The later live check was reported on 2 Jan. | CI recovery confirmed, separate first-release image evidence outstanding |

## Evidence index

The run numbers below are workflow sequence numbers. Where a direct run URL is unavailable, the link opens the relevant branch history. Select the numbered run and record its full URL and commit before submission.

| Run | Evidence and version | Result |
|---|---|---|
| [#1 · feature history](https://github.com/rafayabdual4-jpg/portfolio/actions?query=branch%3Afeature%2Fportfolio-website) | [PR #4](https://github.com/rafayabdual4-jpg/portfolio/pull/4) · [075871b](https://github.com/rafayabdual4-jpg/portfolio/commit/075871b) | Failed in 49 s |
| [#2 · feature history](https://github.com/rafayabdual4-jpg/portfolio/actions?query=branch%3Afeature%2Fportfolio-website) | [Corrected source](https://github.com/rafayabdual4-jpg/portfolio/commit/7490430) · 7490430 | Passed in 39 s |
| [#3 · main history](https://github.com/rafayabdual4-jpg/portfolio/actions?query=branch%3Amain) | [Initial merge](https://github.com/rafayabdual4-jpg/portfolio/commit/47154ee) · 47154ee | Passed in 45 s |
| [#4 · maintenance check](https://github.com/rafayabdual4-jpg/portfolio/actions/runs/53271298728) | [PR #5 commits](https://github.com/rafayabdual4-jpg/portfolio/pull/5/commits) · exact branch SHA to record | Passed in 31 s |
| [#5 · main history](https://github.com/rafayabdual4-jpg/portfolio/actions?query=branch%3Amain) | [PR #5](https://github.com/rafayabdual4-jpg/portfolio/pull/5) · merge SHA to record | Completion reported, retain deployment summary |

### Failure and recovery

I changed the image reference in `site/index.html` from `assets/orbit.svg` to `assets/missing-image.svg` on the feature branch. T2 checked 15 references and found one missing file.

```text
FAIL: index.html -> assets/missing-image.svg: Missing file
1 broken references found.
Error: Process completed with exit code 1.
```

The failed check stopped the job. Pull requests are also excluded from deployment by the event condition. I restored the correct path without changing the validator. Run #2 passed on the updated pull request. After merge, run #3 tested the integrated revision and passed on main. A failed main check would prevent both packaging and the dependent deployment.

### What these results cannot establish

The portfolio uses HTML and CSS for the demo interactions. There is no custom client-side JavaScript logic to exercise with unit tests. The browser test checks contact URLs but cannot tell whether a visitor has configured a mail app. The original email issue is why checking the destination and trying the interaction both matter.

### Record a new result

Copy the full SHA from the deployment run for public checks. For an older release, use its run summary instead of the current branch tip. Store public-safe screenshots under `docs/evidence/` with the test ID and short SHA in each filename. Exclude private tabs and account information.

| ID | Date | Full SHA | Input, browser and version | Expected | Actual | Pass or fail | Run URL or screenshot |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
