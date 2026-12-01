# Custom Domain Cutover Guide — `kiberlabs.com`

This repository currently serves the live site at `https://kiberlabs.github.io/`. Do **not** create an active `CNAME` file in the repository root or replace `https://kiberlabs.github.io` URLs until `kiberlabs.com` DNS records propagate.

## 1. Registrar DNS Records (`kiberlabs.com`)

Configure the following records at your DNS registrar:

- **Apex `@` (`kiberlabs.com`) `A` records** (all 4 GitHub Pages IPs):
  - `185.199.108.153`
  - `185.199.109.153`
  - `185.199.110.153`
  - `185.199.111.153`
- **Apex `@` (`kiberlabs.com`) `AAAA` records** (optional IPv6):
  - `2606:50c0:8000::153`
  - `2606:50c0:8001::153`
  - `2606:50c0:8002::153`
  - `2606:50c0:8003::153`
- **`www` subdomain `CNAME` record**:
  - Host: `www`
  - Target: `kiberlabs.github.io.`

## 2. Pre-Cutover DNS Verification

Confirm propagation before activating `CNAME` in Git:

```bash
dig +short A kiberlabs.com
dig +short AAAA kiberlabs.com
dig +short CNAME www.kiberlabs.com
```

Expected: `A` returns the four `185.199.108–111.153` addresses, and `CNAME` returns `kiberlabs.github.io.`.

## 3. One-Commit Cutover Checklist

1. **Activate `CNAME` at repository root**:
   ```bash
   cp CNAME.template CNAME
   ```
   (`CNAME.template` contains `kiberlabs.com`.)

2. **Update `https://kiberlabs.github.io` → `https://kiberlabs.com`** at these exact lines:
   - `index.html`: L8 (`canonical`), L10 (`og:url`), L13 (`og:image`), L17 (`twitter:image`), L31 (`@id`), L34 (`url`), L35 (`logo`), L50 (`contactPoint.url`)
   - `benchmarks.html`: L8 (`canonical`), L10 (`og:url`), L13 (`og:image`), L17 (`twitter:image`)
   - `trust.html`: L8 (`canonical`), L10 (`og:url`), L13 (`og:image`), L17 (`twitter:image`)
   - `sow.html`: L8 (`canonical`), L10 (`og:url`), L13 (`og:image`), L17 (`twitter:image`)
   - `robots.txt`: L4 (`Sitemap`)
   - `sitemap.xml`: L4, L9, L14, L19 (`<loc>`)
   - `app.js`: L568 (clipboard brief portfolio URL)
   - `sow.js`: L95, L178 (`md_footer` Trust Center URL)
   - `tests/test_site.py`: L253–256 (`expected_urls`), L275 (`ld["url"]`), L281 (`robots.txt` sitemap assertion)

3. **Run local QA gates & push**:
   ```bash
   pytest -v
   node tests/test_engines.mjs
   ```
   Commit and push to `main`, then verify `Site QA` and `pages build and deployment` workflows pass in GitHub Actions.

4. **GitHub Pages HTTPS Enforcement**:
   - Open GitHub Repository **Settings → Pages**.
   - Confirm Custom domain shows `kiberlabs.com` with green DNS check.
   - Once GitHub issues the Let's Encrypt TLS certificate, enable **Enforce HTTPS**.

5. **Post-Cutover Verification**:
   - Verify `https://kiberlabs.github.io/` returns HTTP `301` → `https://kiberlabs.com/`.
   - Open `https://kiberlabs.com/` and confirm all 5 `#sandbox` tabs, `#estimator`, `sow.html`, and GoatCounter (`https://kiberlabs.goatcounter.com/count`) report normally.
