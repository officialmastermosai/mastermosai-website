# Approved brand derivatives

Generated with the locally installed FFmpeg using `node scripts/prepare-brand-assets.mjs`. This is an optional authoring utility, not a site build or runtime dependency. Original artwork is never redrawn, recoloured, or filtered.

- Approved master: `reference/MastermosAI_brand/source/logo_final_royal_blue_1440.png` (1440×1440), identified by the supplied brand README. `29057.png` is absent; the script accepts it if supplied at the brand folder root.
- Logo/icon/favicons: `app/play/play_store_icon_512.png` (512×512).
- Mascot: `source/mascot_head_transparent.png` (527×587), resized proportionally to 400px wide.
- Social image: `app/play/feature_graphic_1024x500.png`, centred at its original size on an unaltered #002777 1200×630 canvas.

WebP files use lossless compression; PNGs use maximum PNG compression. The ICO contains PNG frames at 16, 32 and 48px. No source originals are overwritten. Source brand files are owner-supplied and retained locally under `reference/`.

Social image paths are relative for GitHub Pages project compatibility. Once the final public URL is known, social crawlers may require fully qualified `og:image` and `twitter:image` URLs; configure those at launch.
