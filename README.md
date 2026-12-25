# Sungyo Lee — Engineering Portfolio

Static portfolio for [sungyolee.com](https://sungyolee.com/), hosted on Cloudflare Pages from the `1sk9ine/portfolio` repository. No build command or package installation is needed.

## Publish an update

1. Extract the ZIP.
2. In GitHub, open the `1sk9ine/portfolio` repository on the `main` branch.
3. Upload the extracted files directly to the repository root (not into a subfolder), replacing the existing files, and commit the changes.
4. Check the Cloudflare Pages deployment associated with this repository. Once the deployment succeeds, visit sungyolee.com and check the résumé buttons.

There is no need to change the custom domain, DNS, or project settings.

## Maintain the portfolio

- `index.html`: biography, project details, experience, education, skills and contact links.
- `styles.css`: the light Illini-inspired navy and orange design and existing responsive layout. Uses Helvetica Neue where installed, falling back to Helvetica or Arial.
- `RESUME_1224.pdf`: the original public résumé from the existing repository. All résumé buttons point to this filename. Replace it with a new public résumé under the same filename when needed.
- `증명사진_이선교.webp`: existing profile photograph.
- Education logo: the official Illinois Block I image from the university’s brand CDN.

Project implementation notes use native expandable HTML controls. The public résumé and website describe measured results with their scope (simulation, host test, GPU baseline, or experiment); no project repository links are claimed until a public repository is ready.

When changing the stylesheet, update the version query on its link in `index.html` (currently the first 12 characters of the CSS file’s SHA-256 hash) to avoid old cached styles being applied to a newer page.
