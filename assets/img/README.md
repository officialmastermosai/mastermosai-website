# Approved brand derivatives

Generated with the locally installed FFmpeg using `node scripts/prepare-brand-assets.mjs`. This is an optional authoring utility, not a site build or runtime dependency. Original artwork is never redrawn, recoloured, or filtered.

- Approved master: `reference/MastermosAI_brand/source/logo_final_royal_blue_1440.png` (1440×1440), identified by the supplied brand README. `29057.png` is absent; the script accepts it if supplied at the brand folder root.
- Logo/icon/favicons: `app/play/play_store_icon_512.png` (512×512).
- Mascot: `source/mascot_head_transparent.png` (527×587), resized proportionally to 400px wide.
- Social image: `app/play/feature_graphic_1024x500.png`, centred at its original size on an unaltered #002777 1200×630 canvas.

Most WebP files use lossless compression; PNGs use maximum PNG compression. For the 0.9.5 site's 200 KB image budget, `logo-full.webp` uses WebP quality 82 at its existing 720×720 dimensions, and `og.png` uses an indexed 128-colour palette without dithering at 1200×630. Their compositions and source artwork are unchanged; compression reduces colour precision. The ICO contains PNG frames at 16, 32 and 48px. No source originals are overwritten. Source brand files are owner-supplied and retained locally under `reference/`.

The brand preparation utility produces the original lossless derivatives. To reproduce the two budget exceptions afterwards, encode the full logo with FFmpeg `-c:v libwebp -quality 82 -compression_level 6`, and encode the social image using `split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none`. Write each result to a temporary file, inspect it, then replace its public derivative. `npm run check` verifies the resulting file sizes.

Social image paths are relative for GitHub Pages project compatibility. Once the final public URL is known, social crawlers may require fully qualified `og:image` and `twitter:image` URLs; configure those at launch.
