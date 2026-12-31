# Halalit deslop-ui experiment

Applies [deslop-ui](https://github.com/gwevans/skills/blob/main/skills/deslop-ui/SKILL.md) on the public Halalit reader site (`halalit/www/`). Halalit’s cozy tone stays; this pass removes redundant copy, decorative chrome, and UI patterns the skill flags.

## Revert (pick one)

**Fast — whole experiment (recommended)**

```bash
git checkout main
git revert --no-edit <deslop-merge-commit-hash>
git push origin main
bash top/scripts/deploy-kids-sites.sh --site=halalit
```

**Reset to before the experiment**

```bash
git checkout main
git reset --hard pre-deslop-ui
git push --force-with-lease origin main   # only if you have not shipped other work on main since
bash top/scripts/deploy-kids-sites.sh --site=halalit
```

**Toggle off without git** (keeps files, turns styles off)

1. Remove the UI compare bar (`#halalitUiCompare`) and `halalit-ui-compare.*` assets.
2. Remove `halalit-deslop.css` link and dual `.ui-classic-only` / `.ui-deslop-only` markup; keep one design.
3. Deploy Halalit.

Until you pick one design, use the **Classic / Deslop** control (top right). Choice is saved in `localStorage` as `halalitUiMode`.

Tag **`pre-deslop-ui`** points at commit `78b2ee9` (last main before this pass).

## What changed

- `halalit/www/halalit-deslop.css` — scoped overrides (`html[data-deslop-ui]`)
- `halalit/www/index.html` — copy, nav, one primary hero CTA, library lead in `<details>`
- `halalit/www/halalit-home-featured.js` — cover placeholder without emoji
- `halalit/www/halalit-overhaul.css` — placeholder styling (neutral block, not emoji)