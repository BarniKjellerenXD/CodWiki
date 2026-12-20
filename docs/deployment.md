# Releasing CodWiki

Decide which downloads need to change before pushing. The website and Electron use the live site. The Windows preview runs a separate signed copy of the Vue reader and guides.

| Change | What to release |
| --- | --- |
| Site metadata, analytics, web download link or a web icon that already matches Windows | Deploy the site. Confirm that the reader still builds. Leave installers and the live library in place. |
| Guide text, maps, Vue components, tools, search, catalogue or offline assets | Deploy the site and publish a compatible signed library from the Windows signing checkout. The installed reader can fetch the new edition without reinstalling. |
| New Rust command, keyboard or database capability, updater or native window | Ship and test a compatible Windows host first. Then publish any library that needs it. |
| Electron shell or bundled behaviour | Follow the [Electron build and release guide](../desktop-app/README.md). Its GitHub release and version are separate from the Windows preview. |

## Before the website push

1. Start from current `origin/master`. Review the diff against the live site. Keep desktop development code, generated builds, signing keys and local player data out of website changes.
2. Preserve route paths, guide anchors, catalogue IDs, step IDs, storage keys and existing shortcuts. Provide redirects or migrations if a change is unavoidable. A shared component needs a local data path or a clear online-only state when the network is unavailable. Keep reference-only guide images and thumbnails online. Preserve source credits and review any new media before bundling it.
3. Run `npm ci` in a fresh checkout, then `node scripts/generate-catalogue.mjs`, `npm test` and `npm run build`. Review generated changes, including `public/desktop-catalogue.json`. Check the changed view on desktop and mobile, an existing deep link, and previously saved progress. For a local production check, run `node .output/server/index.mjs` and, in another terminal, `npm run check:seo -- http://127.0.0.1:3000`.
4. Read [the Electron workflow](../.github/workflows/desktop.yml) **on the target branch**. Its push filters include `shared/**`, desktop files and catalogue generation. An automatic publish can replace existing release assets. For a website-only push that matches those filters, use `[skip actions]` in the commit message and run the skipped checks locally. For a deliberate Electron release, use a new version and its normal release procedure.

## Website and live checks

Push the reviewed website commit to `master`. The Vercel project `cod-wiki` deploys [codzmwiki.com](https://codzmwiki.com/). Verify that the production deployment is ready and that its commit and alias match. Run `npm run check:seo -- https://codzmwiki.com` from the matching checkout. Verify the affected pages, [desktop catalogue](https://codzmwiki.com/desktop-catalogue.json) and [Electron download](https://github.com/BarniKjellerenXD/CodWiki/releases/latest).

For branding changes, use [the compact CW vector](../public/icons/codwiki.svg) and [the export sizes](branding/site-icon.json). Export the ICO and PNGs from the same vector. Update the icon version in the Nuxt head, manifest URLs and branding record together. Check the tab, homepage, DMZ navigation and phone icons in the deployed build.

## Windows offline library

Use the separate Windows signing checkout for the following steps. The public website checkout does not contain the publisher. A successful website deploy alone leaves existing offline editions unchanged.

1. Fetch `origin/master` and integrate the exact deployed commit into the desktop branch. Preserve the offline storage adapter, local assets, online-only links, desktop controls and native bridge. Resolve conflicts, test and commit the reviewed result. Check `git merge-base --is-ancestor origin/master HEAD` and a clean `git status` before signing.
2. For a **compatibility check only**, run `npm run test:desktop`, then build and test the public edition in PowerShell. These commands do not sign or upload anything.

   ~~~powershell
   $env:CW_PUBLIC_LIBRARY = '1'
   try {
     npm run build:edition
     if ($LASTEXITCODE) { throw 'Offline build failed' }
     npm run test:edition
     if ($LASTEXITCODE) { throw 'Offline checks failed' }
   } finally {
     Remove-Item Env:CW_PUBLIC_LIBRARY
   }
   ~~~

3. For a **library release**, follow `docs/desktop-offline/public-preview.md` in the signing checkout. Run `npm run desktop:release` with publishing access to `codwiki-updates`. It verifies, signs and deploys the reader and reuses the current installer. `desktop:library` is for local development. Never upload the whole checkout, signing directory or staging area to Vercel.
4. Compare the revision, manifest, expiry and installer version on the [primary feed](https://updates.codzmwiki.com/status.json) and [fallback](https://codwiki-updates.vercel.app/status.json). Test fresh setup, updating from the previous edition, reopening offline and keeping saved progress. Confirm reference-only images stayed outside the package. Record the website commit, library revision, native version and Electron tag.

If a shared change needs a new native API, support the existing reader in the new host, test an upgrade and set the minimum host for the new edition. For recovery, revert the site through Git or Vercel. Publish the restored library as a **higher signed revision** to pass rollback protection. Replace a faulty installer with a higher version. Keep the previous working edition available during recovery.
