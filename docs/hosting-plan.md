# Hosting plan

Phase 1, Pass 2, deliverable C, task 1. Draft for the entrant's review. Written 2026-12-15 (UTC) at commit `91d436f`. Revised the same day after review. Cloudflare Pages versus Workers Static Assets is now UNDECIDED (decision H-7), and every claim carries a label from section 2.

Nothing is deployed and no hosting account exists (`docs/STATUS.md`). This plan changes no compliance-matrix status. Rows D2, U1, U2, T1 and DEC-2 stay NOT STARTED until the deployed checks in section 8 pass and their output is saved.

## 1. What hosting must provide

| ID | Requirement | Source |
| --- | --- | --- |
| R-1 | Four distinct origins: DevOps, Testing, Repo, Tasks. DevOps is the single submitted URL. | D-1, D-2 (`docs/compliance-matrix.md` DEC-1, DEC-2) |
| R-2 | Public over HTTPS, free, no login, no key. | Rules section 4 "Testing"; matrix T1; skill `bundle_and_hosting.md` "Static hosting" ("Use HTTPS in production") |
| R-3 | Up through Monday, January 18, 2027, 5:00 pm PT. | Rules section 1 and section 4 "Testing"; matrix D2 |
| R-4 | `Access-Control-Allow-Origin: *` on the six public agent files: `agent-manifest.json`, `<network>.network.json`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`. | Skill `bundle_and_hosting.md`, "Static hosting" (lines 268-328, `be495ff`) |
| R-5 | That header on those files only. | SEC-17 (our rule, stricter than the skill's "Do not add that header to business endpoints") |
| R-6 | `runtime/sandbox-worker.js` served with `Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`. | Skill, same section; SEC-18 |
| R-7 | No `X-Frame-Options` and no `frame-ancestors` on `bridge/`, because callers load `bridge/action-bridge.html` in a hidden frame. | Skill, same section; SEC-19 |
| R-8 | A page Content-Security-Policy sent as a header, including `frame-ancestors` on pages other than `bridge/`. | SEC-19, SEC-21 |
| R-9 | `.json` served as JSON and `.js` as JavaScript. | Needed for `fetch` parsing and ES modules. Both observed hosts do this (OBSERVED, evidence section 1). |
| R-10 | A missing file returns 404. A JSON URL must never get an HTML page with status 200. | Our rule, from spec section 5 "fail closed" |
| R-11 | The `.well-known/` folder is served. Its files are optional for conformance. | Spec section 3.3, as quoted in `docs/research-report.md` section a |
| R-12 | Production changes only when we choose, so the site is frozen for judging. | Rules section 5 (no changes after the Submission Period); D2 |
| R-13 | Accounts are personal and free. No Sponsor or Partner resource that is not available to all entrants. | Rules section 2 (Partners include AWS) and section 4; `hackathon-compliance.md` "Employee Entrant constraints" |

## 2. Labels used in this file

| Label | Meaning |
| --- | --- |
| **OBSERVED** | A command was run on this machine and its output is saved in `docs/validation/2026-12-15-hosting-headers.txt`. These checks hit hosting providers, third-party sites and this repository's git settings, never our own sites. |
| **SOURCED** | Quoted from the provider's own page, fetched on 2026-12-15. Source IDs (S-n) are in section 11. Provider pages change, so recheck before January 4, 2027. |
| **JUDGMENT** | The author's opinion or weighing of trade-offs. Not a fact. |
| **ASSUMPTION** | Taken as true for planning, without a source or a test. Each one names what would confirm it. |
| **UNVERIFIED** | No source or test confirmed it. The page checked and the date are given, or "no page checked". |
| **NOT TESTED** | Can only be confirmed by deploying our own files and running section 8. |

## 3. Candidates

### 3.1 Cloudflare Pages

| Question | Answer |
| --- | --- |
| Distinct origin per site | Yes. One project per site, each served at `<PROJECT_NAME>.pages.dev`, "or your project name plus a few random characters if your project name is already taken" (SOURCED, S-7). `pages.dev` is on the Public Suffix List, so each project is its own site in the browser sense, not just its own origin (OBSERVED, evidence section 2). |
| Custom headers | Yes. A `_headers` file in the output folder. It can add a header and can remove one with `! Name`: "You may wish to remove a default header or a header which has been added by a more pervasive rule" (SOURCED, S-5). Limits are 100 rules and 2,000 characters per line (SOURCED, S-4, S-5). A listed agentic site on `pages.dev` serves its own page CSP and the skill's exact sandbox-worker CSP (OBSERVED, `shutdown-clerk.pages.dev`). How that site sets them is not visible from outside. |
| Defaults that matter | Pages always adds `Access-Control-Allow-Origin: *` to every asset (SOURCED, S-6). This was seen on the root page `/` and on `runtime/sandbox-worker.js` of a listed site (OBSERVED). That breaks R-5 unless `_headers` removes it. If no `404.html` exists, a missing file falls back to the root `index.html` (SOURCED, S-6). A missing `.json` path returned `200 text/html` (OBSERVED). That breaks R-10 unless a `404.html` is added. HTML URLs redirect to extensionless ones, for example `/about/index.html` to `/about/` (SOURCED, S-6). Whether Pages has a setting to turn that off is UNVERIFIED (none seen on S-6, 2026-12-15). This affects `bridge/action-bridge.html` and is NOT TESTED with the runtime. |
| Free-tier limits | 500 builds a month, 1 build at a time, 20-minute build timeout, 20,000 files per site, 25 MiB per file, 100 projects per account. The number of new projects is limited in an account's first 48 hours (SOURCED, S-4). The limits page lists no bandwidth or request cap for static assets (SOURCED, S-4, read for what it does not list). The Workers migration guide says "Like Pages, requests for static assets on Workers are free" (SOURCED, S-10). An explicit "unlimited bandwidth" statement is UNVERIFIED: `https://pages.cloudflare.com/` redirected to another origin on 2026-12-15 and was not followed. |
| Bot checks | Whether `pages.dev` runs a browser check that blocks some automated clients is UNVERIFIED (no page checked). A request with curl's default User-Agent got 200 from one listed `pages.dev` site (OBSERVED, evidence section 1). |
| Risk to staying live until January 18 | The current production deployment is never deleted by retention (SOURCED, S-4). Cloudflare now tells new static sites to use Workers Static Assets: "For new static sites and CLI deployments, use Workers Static Assets" (SOURCED, S-7). No deprecation notice for Pages was seen on the pages fetched. Cloudflare's terms of service and acceptable use policy were not reviewed (UNVERIFIED, no page checked). Whether sign-up needs a payment card is UNVERIFIED (no page checked). |
| Partner or Employee concern | Cloudflare is not a listed Partner (rules section 2). |

### 3.2 GitHub Pages

| Question | Answer |
| --- | --- |
| Distinct origin per site | Only with one owner per site. Project sites live at `<owner>.github.io/<repositoryname>`, so every repository of one owner shares one origin (SOURCED, S-2). "You can only create one user or organization site for each account" (SOURCED, S-1). Four origins therefore need four owners, for example the personal account plus three organizations. Whether GitHub organizations are free to create is UNVERIFIED (no page checked). `github.io` is on the Public Suffix List (OBSERVED). A custom domain is also possible (SOURCED, S-2). ASSUMPTION: a domain costs money (price UNVERIFIED, no page checked). |
| Custom headers | None. The pages fetched (S-1, S-2, S-3) describe no way to set them, which matches the entrant's statement. What GitHub sends by default: `Access-Control-Allow-Origin: *` on HTML (OBSERVED on `pages.github.com` and `octocat.github.io`) and on `agent-manifest.json`, served as `application/json` (OBSERVED on a listed agentic site). `runtime/sandbox-worker.js` on that site has no CSP header (OBSERVED). No `X-Frame-Options` was seen on any response (OBSERVED). A missing file returns 404 (OBSERVED). |
| Free-tier limits | 1 GB per published site, a soft limit of 100 GB of bandwidth a month, a soft limit of 10 builds an hour (not for custom Actions workflows), 10-minute deployment timeout, and rate limits answered with HTTP 429 (SOURCED, S-1). |
| Risk to staying live until January 18 | Limits are soft. GitHub "may not be able to serve your site" if quotas are exceeded (SOURCED, S-1). GitHub Pages is "not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site, or ... (SaaS)" (SOURCED, S-1). JUDGMENT: a demo on simulated data is none of those. |
| `.well-known/` | Publishing with a GitHub Actions workflow avoids the Jekyll build step. External workflows "typically include a `.nojekyll` file" (SOURCED, S-3). Whether a branch-published site without `.nojekyll` serves dot-folders is UNVERIFIED: `https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll` returned no usable content on 2026-12-15. |

**Effect of the missing headers on GitHub Pages**

- R-4 is met by the default `*` (OBSERVED).
- R-5 cannot be met. Every file gets `*`. All our files are public static files, so nothing private is exposed, but SEC-17 would need a recorded deviation.
- R-6 cannot be met. The runtime creates the sandbox worker only when it runs a coded-tool bundle (`sandbox.js` lines 36-38 and 66-67, OBSERVED, evidence section 4). Without the CSP, the worker refuses to run tool code: "Refusing to run untrusted tool code" (`sandbox-worker.js` lines 69-74). ASSUMPTION: DeliveryOS ships no coded-tool bundle. No steering file or spec records that, so it needs a decision (H-8). If the assumption holds, the missing CSP fails closed and costs nothing, though it still departs from the skill's hosting instructions. If a coded tool is ever added, GitHub Pages cannot host it.
- R-7 is met: no framing header was seen (OBSERVED).
- R-8 is only partly met. A `<meta>` CSP is possible, but "This directive [`frame-ancestors`] is not supported in the `<meta>` element" (SOURCED, S-24). Pages other than `bridge/` therefore cannot refuse framing.

### 3.3 Netlify

| Question | Answer |
| --- | --- |
| Distinct origin per site | One project per site. The `<name>.netlify.app` URL form is UNVERIFIED (not on S-11 to S-14). `netlify.app` is on the Public Suffix List (OBSERVED). Up to 500 projects (SOURCED, S-12). |
| Custom headers | Yes, with `_headers` or `netlify.toml` (SOURCED, S-14). The skill gives its `_headers` example for "Netlify and compatible hosts". |
| Free-tier limits | 300 credits a month "with credit hard limit" and no recharge on Free. A production deploy costs 15 credits, bandwidth 20 credits per GB, and web requests 2 credits per 10,000 (SOURCED, S-11, S-12). |
| Risk to staying live until January 18 | High. "Once your credit balance is completely used up, all of your web projects (sites/apps) are paused and visitors to your web projects will find a Site not available page" (SOURCED, S-13). One production deploy of all four sites costs 60 credits, so five full deploys use the whole month. The pricing page says "Private by default until you publish" (SOURCED, S-11). What that means for a new project is UNVERIFIED (S-11, 2026-12-15). |

### 3.4 Vercel (Hobby)

| Question | Answer |
| --- | --- |
| Distinct origin per site | One project per site, up to 200 projects (SOURCED, S-15). The exact form of the default production domain is UNVERIFIED. S-17 names "generated URLs like `my-project-1234.vercel.app`". `vercel.app` is on the Public Suffix List (OBSERVED). |
| Custom headers | Yes, in `vercel.json` `headers` (SOURCED, S-18). |
| Free-tier limits | 100 GB Fast Data Transfer and 1,000,000 CDN requests a month (SOURCED, S-15). |
| Risk to staying live until January 18 | High. "Vercel can pause a Hobby team that exceeds its included usage limits ... a paused Hobby team doesn't resume on its own" (SOURCED, S-16). The terms say "You shall only use the Services under a Hobby plan for your personal or non-commercial use" and "We may shut down and terminate projects or deployments using the Hobby plan without notice for any reason or no reason" (SOURCED, S-19, section 4). Whether a prize entry counts as commercial is UNKNOWN. The terms also allow Hobby content to be used for model training (SOURCED, S-19, section 3). Standard Protection leaves production domains public but restricts generated deployment URLs (SOURCED, S-17), so judges must get the production domain. Whether new projects default to Standard Protection is UNVERIFIED (S-17). |

### 3.5 Firebase Hosting (Spark, no-cost plan)

| Question | Answer |
| --- | --- |
| Distinct origin per site | Yes. Up to 36 sites per project, each at `SITE_ID.web.app` (SOURCED, S-22). `web.app` is on the Public Suffix List (OBSERVED). |
| Custom headers | Yes, in `firebase.json` `headers` (SOURCED, S-21). |
| Free-tier limits | 10 GB storage and 360 MB a day of data transfer (SOURCED, S-20). Whether the 360 MB a day is per site or per project, and what happens when it runs out, is UNVERIFIED (S-20, 2026-12-15). |
| Risk to staying live until January 18 | Medium. The skill's runtime folder alone is 2,010,515 bytes uncompressed in 39 files (OBSERVED, evidence section 3). Not all of those files load on every visit. The real page weight is unmeasured, so the number of visits a day that fit in 360 MB is unknown. ASSUMPTION: deploying needs the Firebase CLI, which would be a dev dependency needing an entry in `docs/decisions.md`. S-22 shows the CLI, the console and the REST API only for creating sites. How files are deployed was not checked (UNVERIFIED, no page checked). |

### 3.6 Render static sites

"Static sites are fast and free to deploy." Each site gets "a unique `onrender.com` URL" and supports custom response headers. Static sites "count against your workspace's monthly included amounts of outbound bandwidth and pipeline minutes" (SOURCED, S-23). The included amounts and what happens at the limit are UNVERIFIED (no page checked). `onrender.com` is on the Public Suffix List (OBSERVED). Not evaluated further.

### 3.7 Cloudflare Workers Static Assets

| Question | Answer |
| --- | --- |
| URL form | "All Workers are assigned a `workers.dev` route when they are created or renamed following the syntax `<YOUR_WORKER_NAME>.<YOUR_SUBDOMAIN>.workers.dev`" (SOURCED, S-27). The account subdomain is "configurable in the Cloudflare dashboard" (SOURCED, S-27). |
| Distinct origin per site | Yes. Each Worker has its own host name, so its own origin (SOURCED, S-27). It is not its own site. The suffix on the Public Suffix List is `workers.dev` (OBSERVED, evidence section 2), so four Workers in one account all share the registrable domain `<YOUR_SUBDOMAIN>.workers.dev`. Each is a distinct origin, but they are the same site. JUDGMENT: D-2's stated reason, exercising CORS and the consent card, needs only distinct origins, which Workers gives. Pages goes further, with four separate sites, which is closer to how unrelated sites meet on the web. Whether that difference matters is the entrant's call (H-7). |
| `_headers` file | Supported: "The default response headers served on static asset responses can be overridden, removed, or added to, by creating a plain text file called `_headers`." The same syntax, `!` removal and file-order rules as Pages, with 100 rules and 2,000 characters per line (SOURCED, S-25, S-28). Custom headers are "not applied to responses generated by your Worker code" (SOURCED, S-25). We would deploy assets with no Worker script. |
| Default headers | `Content-Type`, `Cache-Control: public, max-age=0, must-revalidate`, `ETag` and `CF-Cache-Status` (SOURCED, S-25). `Access-Control-Allow-Origin` is not in that list, so R-5 may hold without a removal rule. NOT TESTED. "Cloudflare reserves the right to attach new headers to static asset responses at any time" (SOURCED, S-25). |
| Real 404 | Yes by default: "If no Worker script is present, a `404 Not Found` response is returned" (SOURCED, S-29). `not_found_handling = "404-page"` returns "a `404 Not Found` response with the nearest `404.html`" (SOURCED, S-29). NOT TESTED. |
| `.html` URLs | The default `html_handling` is `auto-trailing-slash`, where `/file.html` gets "307 to /file" (SOURCED, S-30). `html_handling = "none"` serves `/file.html` with 200 (SOURCED, S-30). In that mode the docs' table does not map `/folder/` to `folder/index.html` (SOURCED, S-30). ASSUMPTION from that table: the site root `/` would then not serve `index.html`. NOT TESTED. Either setting has a cost. |
| Bot checks | "All requests to a `workers.dev` hostname are evaluated by Browser Integrity Check ... You cannot turn off this check for a `workers.dev` hostname. ... Automated clients that send some default library `User-Agent` headers (for example, the default Python `urllib` user agent) receive error 1010 before your Worker runs" (SOURCED, S-27). Whether this blocks Node's built-in `fetch`, `check_partner.mjs` or automated judging tools (rules section 6) is NOT TESTED. |
| Free limits | "Requests to static assets are free and unlimited." "There is no additional cost for storing Assets" (SOURCED, S-26). 20,000 files per version, 25 MiB per file, 100 Workers per account on Free (SOURCED, S-28). Versions older than 30 days are deleted "unless they are one of the Worker's 100 most recent versions or are currently deployed" (SOURCED, S-28). The free limits of Workers Builds (build minutes, builds a month) are UNVERIFIED (no page checked). |
| Deploying | Workers Builds connects a Git repository, has a root directory setting "helpful in monorepos", and runs a deploy command that "defaults to `npx wrangler deploy`" (SOURCED, S-31). The Worker's name and static-asset settings come from "your repository's Wrangler configuration file" (SOURCED, S-31). Each site would need one. How to keep that file out of the public assets, and which Wrangler version runs when the repository has no `package.json`, are UNVERIFIED (no page checked). |
| Cloudflare's own guidance | Workers Static Assets is what Cloudflare tells new static sites to use (SOURCED, S-7). For `workers.dev` itself: "It's recommended to run production Workers on a Workers route or custom domain, rather than on your `workers.dev` subdomain. Your `workers.dev` subdomain is treated as a Free website and is intended for personal or hobby projects that aren't business-critical" (SOURCED, S-27). |

### 3.8 Not evaluated

- **AWS Amplify or S3 with CloudFront.** Not researched. AWS is a listed Partner (rules section 2). Avoiding it removes any question under the Employee Entrant rules.
- **GitLab Pages, Codeberg Pages, Azure Static Web Apps and Surge.** Not researched for lack of time. Nothing here should be read as a judgment on them.

### 3.9 What other entrants use

The official list `docs/agentic_websites.md` (`be495ff`) contains 97 `github.io` URLs, 64 `pages.dev`, 34 `vercel.app`, 12 `workers.dev`, 8 `netlify.app` and 2 `web.app` (OBSERVED, evidence section 3). These are URLs, not sites. They show common practice, not conformance.

### 3.10 Summary

| Host | 4 distinct origins | Headers (R-4 to R-8) | Cap that can take every site down | Main risk |
| --- | --- | --- | --- | --- |
| Cloudflare Pages | Yes, and 4 distinct sites, one account | All on paper, if `_headers` removal works (NOT TESTED) | None found (S-4, S-10) | Default CORS on all files, SPA fallback, `.html` redirects |
| Cloudflare Workers Static Assets | Yes, but one site per account (S-27) | All on paper, CORS not a default (S-25). NOT TESTED | None found for asset requests (S-26) | Browser Integrity Check (S-27), same-site origins, `.html` handling trade-off |
| GitHub Pages | Needs 4 owners | R-4, R-7 only | Soft limits, 429 (S-1) | No header control at all |
| Netlify | Yes, one account | All (S-14) | Yes: 300-credit hard limit pauses all sites (S-13) | Deploys use up credits |
| Vercel Hobby | Yes, one account | All (S-18) | Yes: team pause, no auto-resume (S-16) | Non-commercial terms, termination without notice (S-19) |
| Firebase Spark | Yes, one project | All (S-21) | 360 MB a day (S-20), behavior at the limit UNVERIFIED | Daily transfer cap |
| Render | Yes | Custom headers (S-23) | UNVERIFIED | Limits unknown |

## 4. Recommendation

The primary host is Cloudflare. **Whether to use Cloudflare Pages or Workers Static Assets is UNDECIDED.** SPIKE-1 (section 8.1) settles it, and decision H-7 chooses before Phase 2 ends. GitHub Pages is the fallback, and it can only be used before the submission is final (section 6).

### Primary: Cloudflare, product UNDECIDED (H-7)

Why Cloudflare, whichever product:

1. Both products read a `_headers` file with the same syntax, the same `!` removal and the same limits (SOURCED, S-5, S-25). On paper either can meet R-4 to R-8. NOT TESTED.
2. Static asset requests are free on both. Workers: "free and unlimited" (SOURCED, S-26). Pages: "Like Pages, requests for static assets on Workers are free" (SOURCED, S-10). The Pages limits page lists no bandwidth cap for static assets (SOURCED, S-4, read for what it does not list). The Workers limits page was read only in part (S-28).
3. The live deployment is kept regardless of age on both (SOURCED, S-4 for Pages, S-28 for Workers).
4. Cloudflare is not a listed Partner (rules section 2).
5. A listed agentic site on `pages.dev` sends the skill's sandbox-worker CSP header (OBSERVED). How it sets the header is not visible from outside.

Where the two products differ:

| Point | Cloudflare Pages | Workers Static Assets |
| --- | --- | --- |
| Distinct sites, not just origins | Yes, `pages.dev` is a public suffix (OBSERVED) | No, not in one account: all four share `<subdomain>.workers.dev` (S-27 with OBSERVED) |
| Default CORS | `*` on every asset (S-6, OBSERVED). Needs a removal rule. NOT TESTED | Not a documented default (S-25). NOT TESTED |
| Missing file | `index.html` with 200 unless `404.html` exists (S-6, OBSERVED) | 404 when there is no Worker script (S-29). NOT TESTED |
| `.html` URLs | Redirected; no off switch found (S-6, UNVERIFIED) | 307 by default; `none` turns it off but may stop `/` serving `index.html` (S-30, ASSUMPTION) |
| Bot checks | UNVERIFIED. One curl request got 200 (OBSERVED) | Browser Integrity Check that cannot be turned off; some library User-Agents get error 1010 (S-27). NOT TESTED for our clients |
| Cloudflare's guidance | New static sites are told to use Workers (S-7) | `workers.dev` is "intended for personal or hobby projects that aren't business-critical" (S-27) |
| Extra files per site | `_headers`, `404.html` | `_headers`, a Wrangler configuration file (S-31) |

JUDGMENT: Pages goes further than D-2 needs, because the four sites are separate sites, but it needs two workarounds and has an untested `.html` redirect. Workers has cleaner defaults, but same-site origins and a browser check that could block automated clients. Neither is confirmed until SPIKE-1 runs.

**Where each known cost is handled:**

| Cost | Where it is handled |
| --- | --- |
| Pages default CORS | `_headers` block 1 (section 5.3), checked by SPIKE-1 and HT-3 |
| Pages SPA fallback | `404.html` (section 5.3), checked by SPIKE-1 and HT-6 |
| `.html` redirects on either product | Section 5.4, SPIKE-1, HT-5 |
| Workers Browser Integrity Check | SPIKE-1 |
| Workers same-site origins | H-7 |
| Cloudflare steering new projects to Workers | H-7 |
| A project name that may be taken | Section 5.1 |
| Pages 48-hour limit on new projects | Section 7, first row |

### Fallback: GitHub Pages, four owners, before the submission is final only

1. It has no hard usage cap. Limits are soft and enforced with HTTP 429 (SOURCED, S-1). Netlify and Vercel can pause every site at once (SOURCED, S-13, S-16).
2. It already sends what a caller needs: `*` on JSON, no framing block, and a real 404 (OBSERVED).
3. The entrant's repository is on GitHub (OBSERVED, `git remote -v`, evidence section 5). By URL count, `github.io` is the most common host in the official list (OBSERVED, evidence section 3; URLs, not sites).

**Costs:**

- It breaks R-5 and R-8 and departs from R-6 (section 3.2).
- Using it needs a recorded deviation from SEC-17, SEC-19 and SEC-21 in `docs/decisions.md`.
- Four origins need three extra organizations. Whether those are free is UNVERIFIED.
- It cannot replace the DevOps URL once the submission is final (section 6).

### Rejected

| Option | Reason |
| --- | --- |
| Netlify | Full header control, but the 300-credit hard limit pauses all four sites at once, and production deploys cost credits (SOURCED, S-13, S-12). JUDGMENT: that is a single point of failure during judging, and it would only be the better fallback if header parity mattered more than staying up. |
| Vercel Hobby | The non-commercial clause, termination without notice, and a team pause that does not lift on its own (SOURCED, S-19, S-16). |
| Firebase Spark | Daily transfer cap with unknown behavior at the limit (SOURCED, S-20; behavior UNVERIFIED). ASSUMPTION: deploying needs an extra CLI (section 3.5). |
| Render | Free-tier limits could not be confirmed. |
| Same origin, four paths | Rejected by D-2: it exercises neither CORS nor the consent card. |
| Custom domain | ASSUMPTION: a domain costs money, so it is outside "free" (price UNVERIFIED, no page checked). See section 6 and decision H-4. |

## 5. Primary plan details

Sections 5.1 to 5.4 are written for Cloudflare Pages. Section 5.5 lists what changes if H-7 chooses Workers Static Assets.

### 5.1 Origins

Proposed project names and origins:

- `https://deliveryos-devops.pages.dev`
- `https://deliveryos-testing.pages.dev`
- `https://deliveryos-repo.pages.dev`
- `https://deliveryos-tasks.pages.dev`

On 2026-12-15 at 14:20 UTC none of the four host names resolved (curl exit 6, OBSERVED). That suggests the names are unused, but it reserves nothing. The real origins are known only after the projects exist. If a name is taken, Cloudflare adds random characters (S-7).

The origins are written into the following files, so they must be fixed before Phase 5:

- DevOps `agent-manifest.json` `allowed_peers`;
- the DevOps network's partner tool URLs and `link_labels`;
- each peer's `bridge/bridge-actions.js` caller list (SEC-20);
- each page CSP's `connect-src` and `frame-src` (SEC-21).

Changing host later means rebuilding all of those files and rerunning every check.

### 5.2 Deploying

| Method | For | Against |
| --- | --- | --- |
| **Git integration (recommended for Pages)** | The deployed content is a git commit. Root directory per project "for cases like monorepos" (S-9). No build command is needed (S-9). Automatic production deploys can be turned off, or the production branch set to a branch other than `main` (S-8). | Cloudflare gets read access to the GitHub repository. Each project's build counts against 500 a month (S-4). |
| Direct Upload (dashboard or Wrangler) | No repository access. Production changes only on a manual upload. | "You cannot switch to Git integration later" (S-7). Wrangler is an npm dev dependency and needs a `docs/decisions.md` entry. JUDGMENT: dashboard uploads are manual, and nothing ties an upload to a git commit unless we record one. |

Recommended setup for Pages:

- Four Git-integrated projects, each with root directory `sites/deliveryos-<role>` and no build command.
- Production branch `release`, so ordinary work on `main` never changes the public sites.
- Preview deployments set to None (S-8).
- Each release is a push to `release`, which needs the entrant's approval like any push.
- Record the deployed commit for each site in the evidence file of that release.

### 5.3 Per-site files for Cloudflare

Draft `_headers` for the Testing site. It is NOT TESTED. The network name `deliveryos_testing` is a proposal (`coding-conventions.md` section 3), and `nsdeploy` is the runtime's protocol name (`docs/research-report.md` section c).

```text
# 1. Remove Cloudflare's default CORS header from every path (R-5, SEC-17).
#    Rules apply in file order, so this block comes first (S-5).
/*
  ! Access-Control-Allow-Origin

# 2. CORS on the six public agent files only (R-4).
/agent-manifest.json
  Access-Control-Allow-Origin: *
/deliveryos_testing.network.json
  Access-Control-Allow-Origin: *
/links.json
  Access-Control-Allow-Origin: *
/agent-mcp.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy-agent.json
  Access-Control-Allow-Origin: *

# 3. Coded-tool sandbox (R-6, SEC-18).
/runtime/sandbox-worker.js
  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

- **Page CSP (R-8).** A fourth block adds the page CSP to `/` only, never to `/*`. Two CSP values on one path would be joined with a comma (S-5) and reach `sandbox-worker.js` or `bridge/`. Its directives are designed with the page in Phase 2 (SEC-21), so this draft leaves it out.
- **`bridge/`.** No rule adds a framing header (R-7).
- **`404.html` at the site root.** This turns off the SPA fallback (S-6, R-10).
- **DevOps.** Its `_headers` is the same with its own network file name, plus the peer and router origins in its page CSP.

### 5.4 Open technical points to test early

- Whether `! Access-Control-Allow-Origin` removes the default as S-5 says. If it does not, every file gets `*`, the same as on GitHub Pages: it still works, but needs the SEC-17 deviation.
- Whether the runtime and `check_partner.mjs` accept the redirect from `bridge/action-bridge.html` to its extensionless URL (S-6, S-30).
- Whether `.well-known/` is uploaded and served.
- Whether a request with a non-browser User-Agent gets the same 200. Judging may use automated analysis (rules section 6).

### 5.5 If H-7 chooses Workers Static Assets

- **Origins.** `https://deliveryos-<role>.<subdomain>.workers.dev` (S-27). The subdomain is UNKNOWN until the account exists.
- **Deploying.** One Worker per site through Workers Builds, with a root directory per site and a production branch of `release` (S-31). Each site needs a Wrangler configuration file that sets the assets folder, `html_handling` and `not_found_handling` (S-30, S-29). The values follow SPIKE-1.
- **`_headers`.** The same blocks as section 5.3. Block 1 may be unnecessary, because CORS is not a documented default (S-25). It is kept in case Cloudflare adds the header (S-25). Whether removing a header that is absent is harmless is UNVERIFIED.
- **`404.html`.** Not needed for a real 404 (S-29). Optional with `not_found_handling = "404-page"`.

## 6. What a fallback can and cannot do

- **The fallback is a choice of host made before the submission is final.** If the Cloudflare product fails our checks, or the account has a problem, we rebuild every origin-bearing file for GitHub Pages origins and enter that DevOps URL instead. This must finish before the submission is final (January 11, 8:00 am PT at the latest; target January 4).
- **No fallback can rescue the submitted URL.** After January 11, 8:00 am PT the Submission cannot change except as rules line 135 permits. That line allows Sponsor-approved edits for infringing, personal or inappropriate material, and a host outage is none of these. If the DevOps host fails during judging, the submitted URL stays down until that host recovers. That outage would breach rules line 72 ("The Project must be publicly accessible, run consistently in a current web browser") and line 106 ("available free of charge and without any restriction ... until the Judging Period ends"). A peer outage leaves DevOps working, with a partial result (D-1). Rule line numbers refer to `docs/hackathon-rules.md`.
- **A custom domain (H-4) is not a fallback host and the plan does not depend on it.** ASSUMPTION, NOT TESTED: if the submitted URL were on a domain we control, DNS could point it at another host. Whether doing that during judging counts as changing the Submission is UNKNOWN: rules section 5 does not address it. Using this option needs a written clarification request to the organizers before the deadline (rules line 264: "If at any time prior to the deadline, an Entrant or prospective Entrant believes that any term in the Official Rules is or may be ambiguous, they must submit a written request for clarification."). The question is drafted as Q7 in `docs/organizer-qa.md`. ASSUMPTION: a domain costs money (price UNVERIFIED, no page checked) and would have to stay registered past January 18, 2027.

## 7. Staying up through January 18, 2027, 5:00 pm PT

| When | Action |
| --- | --- |
| As soon as this plan is approved | The entrant creates a personal Cloudflare account with two-factor sign-in, and runs SPIKE-1 (section 8.1). After H-7, the entrant creates the four Pages projects or Workers and records the actual origins in `docs/decisions.md`. If Pages is chosen, create the projects early because of the 48-hour limit (S-4). |
| Phase 2 (proposal, decision H-5) | Deploy the Testing site alone on the chosen product and run section 8.2 against it. Master prompt section 16 puts public deployment in Phase 7, so this needs the entrant's approval. |
| By Monday, January 4, 2027 | All four sites deployed from `release`. Every section 8.2 check passes, with output saved. Every rule-backed row in the matrix carries evidence. |
| January 4 to 11 | Freeze. Fixes only, each one rechecked. A host change is still possible in this window (section 6), but only before the submission is final. |
| January 11, 10:00 am PT to January 18, 5:00 pm PT | No production deploy unless a site is down. ASSUMPTION: a fix may be redeployed to the same host during judging. The rules do not address redeploying during judging (drafted as Q7 in `docs/organizer-qa.md`). The submitted URL cannot move to a fallback host (section 6). Each day, run the curl header checks and `check_partner.mjs` for each peer, from the DevOps origin and with no origin, and save the output as `docs/validation/<date>-uptime.txt`. A scheduled GitHub Actions job could run these checks. It is a proposal for the hooks and tools list, not created, and its free minutes are UNVERIFIED. |
| Throughout | Cost $0. No paid add-on, no auto recharge, and no payment card unless sign-up demands one (UNVERIFIED). |

## 8. Checks (all NOT TESTED)

Save each run as `docs/validation/<date>-<check>.txt` with the URL, command, exit code, commit, Node version and UTC time (`testing-standards.md` section 1).

### 8.1 SPIKE-1: Pages versus Workers Static Assets

Purpose: give H-7 evidence. Runs once, before Phase 2 ends, after the entrant creates the Cloudflare account.

1. Build one tiny static folder with no project content. It holds `index.html`, `404.html`, `agent-manifest.json` containing `{}`, `.well-known/nsdeploy.json` containing `{}`, `bridge/action-bridge.html`, an empty `runtime/sandbox-worker.js`, and the `_headers` from section 5.3.
2. Deploy the same folder as one Pages project and as one Worker with static assets. Deploy the Worker twice if needed, with `html_handling` at its default and at `none`.
3. On each deployment, run `curl -sS -I` on `/`, `/index.html`, `/agent-manifest.json`, `/.well-known/nsdeploy.json`, `/runtime/sandbox-worker.js` and `/bridge/action-bridge.html`. Record the status, `Access-Control-Allow-Origin`, `Content-Security-Policy`, `X-Frame-Options` and any redirect target.
4. On each deployment, request a missing `.json` path and record the status and content type.
5. Request `/agent-manifest.json` three ways: with curl's default User-Agent, with Node's built-in `fetch`, and with Python's default `urllib`. Record the status each time, to measure the Browser Integrity Check (S-27).
6. Save all output as `docs/validation/<date>-spike-1.txt`. Deleting the spike deployments afterwards is the entrant's choice.

Pass means the evidence fills every row of the comparison table in section 4. H-7 then picks the product.

### 8.2 Checks on the deployed sites

Run against each deployed HTTPS origin.

| ID | Check | Pass means |
| --- | --- | --- |
| HT-1 | `curl -sS -I https://<origin>/` and a signed-out private browser window | 200, no login or interstitial page |
| HT-2 | `curl -sS -I` on each of the six agent files | 200, `Access-Control-Allow-Origin: *`, JSON content type |
| HT-3 | `curl -sS -I` on `/`, a `.css` file and a `.js` file in `js/` | No `Access-Control-Allow-Origin` (SEC-17). Expected to fail on GitHub Pages. |
| HT-4 | `curl -sS -I https://<origin>/runtime/sandbox-worker.js` | The exact CSP from R-6, and no other CSP |
| HT-5 | `curl -sS -I -L` on `/bridge/action-bridge.html`; then DevOps loads it in a browser | No `X-Frame-Options`, no `frame-ancestors`; the frame loads |
| HT-6 | `curl -sS -o NUL -w "%{http_code}"` on a missing `.json` path | 404 |
| HT-7 | `curl -sS -I` on `/.well-known/nsdeploy.json` | 200, JSON |
| HT-8 | `node <skill>/scripts/check_partner.mjs <peer network URL> --origin <DevOps origin>`, and again with no `--origin`, for each peer | exit 0 |
| HT-9 | HT-1 and HT-2 with curl's default User-Agent and with Node's built-in `fetch` | Same results as a browser |
| HT-10 | `curl -sS -I https://<origin>/` | Page CSP present, including `frame-ancestors` (SEC-19, SEC-21). Expected to fail on GitHub Pages. |

## 9. Decisions for the entrant

| ID | Decision | Recommendation |
| --- | --- | --- |
| H-1 | Primary and fallback hosts | Cloudflare primary, product per H-7. GitHub Pages as the fallback, only before the submission is final. |
| H-2 | How Cloudflare deploys | Git integration for Pages, or Workers Builds for Workers, from a `release` branch with previews off |
| H-3 | Project names | `deliveryos-devops`, `deliveryos-testing`, `deliveryos-repo`, `deliveryos-tasks` (section 5.1). Create them to fix the origins. |
| H-4 | Buy a custom domain (paid) | Your call. ASSUMPTION, NOT TESTED: it could let the submitted URL point at another host. Whether that is allowed during judging is UNKNOWN (section 6, Q7 drafted). |
| H-5 | Early test deploy of the Testing site in Phase 2 | Yes. It settles the unknowns in section 5.4 cheaply. |
| H-6 | If the fallback is ever used, accept the SEC-17, SEC-19 and SEC-21 deviations | Record them in `docs/decisions.md` at that point |
| H-7 | Cloudflare Pages or Workers Static Assets | UNDECIDED. Choose before Phase 2 ends, from the SPIKE-1 output (section 8.1). |
| H-8 | Does DeliveryOS ship a coded-tool bundle? | The plan assumes no (section 3.2). Confirm, or GitHub Pages stops being a usable fallback. |

## 10. UNKNOWN and UNVERIFIED items

- Which Cloudflare product to use (H-7, settled by SPIKE-1).
- Whether `_headers` removal of the default CORS header works on Pages (NOT TESTED).
- Whether the runtime accepts the `.html` redirect for `bridge/` on either Cloudflare product (NOT TESTED).
- Whether Pages can turn off its `.html` redirects (none seen on S-6).
- Whether `html_handling = "none"` on Workers stops `/` from serving `index.html` (ASSUMPTION from S-30, NOT TESTED).
- Whether Workers' Browser Integrity Check blocks Node's built-in `fetch`, `check_partner.mjs` or judges' automated tools (NOT TESTED).
- Whether `pages.dev` runs a similar browser check (no page checked).
- Workers Builds free limits, how to keep the Wrangler configuration file out of the public assets, and which Wrangler version runs without a `package.json` (no page checked).
- Whether removing an absent header with `!` is harmless (no page checked).
- Whether Cloudflare's free plan is free without a payment card, and what its terms say (no page checked).
- Whether GitHub organizations are free to create (no page checked).
- Whether GitHub Pages serves dot-folders when branch-published without `.nojekyll` (S-3 is partial).
- Whether DeliveryOS ships a coded-tool bundle (ASSUMPTION: no; decision H-8).
- The default domain forms on Netlify and Vercel.
- What Netlify's "Private by default until you publish" means for new projects.
- Whether Vercel Hobby use counts as commercial for a prize entry.
- Firebase Spark's behavior at 360 MB a day, whether the limit is per site, and how files are deployed.
- Render's free-tier amounts.
- Our page weight per visit. It is unmeasured until a site exists.
- The price of a custom domain, and whether moving the submitted URL to another host during judging is allowed (Q7, drafted, not posted).
- Whether redeploying a fix to the same host during judging is allowed (Q7, drafted, not posted).

## 11. Sources

All fetched on 2026-12-15. A date in brackets is the page's own last-modified date, where the page showed one.

| ID | URL | Used for |
| --- | --- | --- |
| S-1 | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits | GitHub Pages limits, one site per account, permitted use |
| S-2 | https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages | User and project site URLs |
| S-3 | https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site | Actions publishing, `.nojekyll` |
| S-4 | https://developers.cloudflare.com/pages/platform/limits/ [2026-11-28] | Pages limits, deployment retention, 48-hour rule |
| S-5 | https://developers.cloudflare.com/pages/configuration/headers/ [2026-11-30] | Pages `_headers` syntax, order, removal, joining |
| S-6 | https://developers.cloudflare.com/pages/configuration/serving-pages/ [2026-11-30] | Pages default headers, SPA fallback, `.html` redirects |
| S-7 | https://developers.cloudflare.com/pages/get-started/direct-upload/ | Pages project URL and name collisions, Direct Upload, Workers recommendation |
| S-8 | https://developers.cloudflare.com/pages/configuration/branch-build-controls/ [2026-11-28] | Production branch, automatic deploys, previews |
| S-9 | https://developers.cloudflare.com/pages/configuration/build-configuration/ | Root directory for monorepos, no build command |
| S-10 | https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/ | Static asset requests are free |
| S-11 | https://www.netlify.com/pricing/ | Free plan credits and costs |
| S-12 | https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ | Hard limit, credit costs, project count |
| S-13 | https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/ | Projects paused when credits run out |
| S-14 | https://docs.netlify.com/manage/routing/headers/ | Netlify custom headers |
| S-15 | https://vercel.com/docs/plans/hobby [2026-11-12] | Hobby usage and project count |
| S-16 | https://vercel.com/docs/limits/fair-use-guidelines [2026-11-12] | Hobby pause, no auto-resume |
| S-17 | https://vercel.com/docs/deployment-protection [2026-09-15] | Which URLs Standard Protection restricts |
| S-18 | https://vercel.com/docs/project-configuration/vercel-json [2026-08-14] | `headers` in `vercel.json` |
| S-19 | https://vercel.com/legal/terms [2026-10-19] | Hobby non-commercial use, termination, model training |
| S-20 | https://firebase.google.com/pricing | Spark hosting limits |
| S-21 | https://firebase.google.com/docs/hosting/full-config | Firebase headers |
| S-22 | https://firebase.google.com/docs/hosting/multisites | Sites per project, `SITE_ID.web.app` |
| S-23 | https://render.com/docs/static-sites | Render static sites |
| S-24 | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors | `frame-ancestors` not supported in `<meta>` |
| S-25 | https://developers.cloudflare.com/workers/static-assets/headers/ [2026-11-12] | Workers default headers, `_headers` support, removal, limits |
| S-26 | https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ [2026-11-12] | Asset requests free and unlimited, storage free |
| S-27 | https://developers.cloudflare.com/workers/configuration/routing/workers-dev/ | `workers.dev` URL form, production guidance, Browser Integrity Check |
| S-28 | https://developers.cloudflare.com/workers/platform/limits/ | Static asset limits, Workers per account, version retention |
| S-29 | https://developers.cloudflare.com/workers/static-assets/ [2026-11-30] | Routing, 404 behavior, `not_found_handling` |
| S-30 | https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/ [2026-11-30] | `html_handling` modes and redirects |
| S-31 | https://developers.cloudflare.com/workers/ci-cd/builds/configuration/ | Workers Builds: Git, root directory, deploy command, Wrangler configuration file |

Official material, read from `reference/agentic-web` at `be495ff`:

- `skills/agentify-website/references/bundle_and_hosting.md`, "Static hosting" (lines 268-328);
- `skills/agentify-website/runtime/sandbox.js` (lines 36-38, 66-67) and `sandbox-worker.js` (lines 69-74);
- `docs/agentic_websites.md`.

Command output behind every OBSERVED claim: `docs/validation/2026-12-15-hosting-headers.txt`.
