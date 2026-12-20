## CodWiki releases

Read [the release checklist](docs/deployment.md) when changing the website, guides, maps, catalogue, saved data or desktop integration. Identify the affected channels before deploying.

- Keep existing routes, anchors, catalogue IDs, progress keys and desktop navigation working. Test new shared features without a network connection in the Windows reader.
- A push to `master` deploys the site. Check [the Electron workflow](.github/workflows/desktop.yml) before pushing, especially for `shared/` changes. Avoid publishing an installer as a side effect of a site update.
- For shared changes, integrate the deployed commit into the Windows signing checkout and verify the public edition. Publish its signed library separately when authorized. Keep reference-only images online and keep signing material out of Git and Vercel.
- Report the website commit, offline revision and installer versions separately. Say which were verified, unchanged or still pending.
