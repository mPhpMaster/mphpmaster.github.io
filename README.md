# mphpmaster.github.io

Personal site of Mohammad Al-Safadi, and the UnderZ library documentation.

| Address | What it is |
| --- | --- |
| [/](https://mphpmaster.github.io/) | Homepage in English |
| [/ar/](https://mphpmaster.github.io/ar/) | Homepage in Arabic, right to left |
| [/UnderZ/](https://mphpmaster.github.io/UnderZ/) | UnderZ documentation |

The site is built with Jekyll and hosted on GitHub Pages. The homepage needs no other build step.

## Change the content

| To change | Edit |
| --- | --- |
| English text | `_data/home/en.yml` |
| Arabic text | `_data/home/ar.yml` (same keys as the English file) |
| Projects, their links and images | `_data/home/projects.yml` |
| Page structure | `_layouts/home.html` and `_includes/home/` |
| Colours and layout | `assets/home/home.css` |
| Theme button, menu, pets | `assets/home/home.js` |

Put quotes around any text in the data files that contains a comma or a colon.

**Images.** Save each project image twice as WebP in `assets/home/img/`, 560 and 1120 pixels wide, with a 16:10 shape: `name-560.webp` and `name-1120.webp`. Then set `image: name`. For separate English and Arabic screenshots, name them `name-en-…` and `name-ar-…` and set `image_per_language: true`.

**CV.** The PDFs are in `assets/cv/`. To change them, edit `scripts/cv/cv-en.html` and `cv-ar.html`, open each in Chrome, and print to PDF with the same file name (A4, headers and footers off, background graphics on). The short list on the homepage is `resume` in the two text files.

**Do not add an `index.md`** next to `index.html`. Both build to the same address.

## The numbers from GitHub and Packagist

`scripts/update-stats.mjs` writes `_data/stats.json`. The deploy workflow runs it before every build and once a day. It uses the temporary token GitHub gives the job, so there is no key to store, and visitors' browsers make no requests to GitHub or Packagist. If a request fails, the build uses the numbers saved in the repository.

GitHub pauses scheduled workflows after 60 days without activity in the repository. The site stays up with its last numbers; turn the workflow back on in the Actions tab.

## Run it locally

You need Ruby 3.3 and Bundler. The versions installed locally are not saved in the repository; GitHub builds with its own.

```sh
bundle install
bundle exec jekyll serve
```

Then open <http://localhost:4000>. To refresh the numbers as well:

```sh
GITHUB_TOKEN=$(gh auth token) node scripts/update-stats.mjs
```

## Publish

1. Push to a branch and open a pull request. The **Jekyll site CI** check builds the site.
2. Merge into `master`. The **Deploy Jekyll site to Pages** workflow publishes it.

## Credits

Pixel animals: [Pixel Pets](https://github.com/mPhpMaster/pixel-pets) (MIT). Font: [Readex Pro](https://github.com/ThomasJockin/readexpro) (SIL Open Font License).
