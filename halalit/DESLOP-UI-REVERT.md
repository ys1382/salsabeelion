# Halalit reader layout cleanup (deslop-ui)

The live reader uses **updated copy/layout** in `index.html` plus **`halalit-deslop.css`** (structure, centering). **Warm colors** stay in `index.html` inline styles.

## Revert the whole pass

```bash
git checkout pre-deslop-ui -- halalit/www/index.html halalit/www/halalit-overhaul.css
git rm -f halalit/www/halalit-deslop.css 2>/dev/null || rm halalit/www/halalit-deslop.css
# restore any other files from tag pre-deslop-ui as needed
bash top/scripts/deploy-kids-sites.sh --site=halalit
```

Tag **`pre-deslop-ui`** = commit `78b2ee9` (before the deslop experiment).

## Revert only layout CSS

Remove `<link href="./halalit-deslop.css" />` from `index.html` and deploy.