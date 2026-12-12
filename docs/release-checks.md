# Push and release checks

Use the same three stages without making every commit a release.

| Stage | Run |
| --- | --- |
| Feature push | Run `npm run check:push` for a quick catalogue, SEO and DMZ navigation smoke check, plus the tests specific to your change. This is not a substitute for a release check. |
| Web release | On the exact proposed revision, run `npm ci`, `npm test` and `npm run build`. Run `npm run check:seo -- <preview-origin>` against the preview and smoke-test the affected page. Record the verified revision; only then promote or merge through the existing Vercel process. This patch does not change Vercel settings. |
| Windows release | Bump the desktop package and lockfile version and update release notes. In Actions, select **CodWiki Desktop (Windows)** on `master`, then run it with **Publish a new Windows release** checked. Without that checkbox, the same tests and build run, but only CI artifacts are produced. Tag and assets will not be overwritten. Ordinary pushes no longer package or publish Windows builds. |

Record the candidate commit and the previous known-good deployment before release. After shipping, verify the serving revision separately from checking that a page loads. If the release fails, keep or roll back to the known-good deployment, not an unverified rebuild. Do not promote the output of a stale candidate when a newer change has not been reviewed.
