# The notebook's cursive letters (NBCURSIVE)

The ✍️ Cursive path pages (notebooks.js `NBCURSIVE`) print their letters with a font held inside notebooks.js
(`CU_FONT_B64`, family name `HoweCursive`). It is our own upright build of **Playwrite US Trad**
(Copyright 2023 The Playwrite Project Authors, https://github.com/TypeTogether/Playwrite), which is licensed under the
SIL Open Font License 1.1 — see `OFL.txt` here. The built font stays under that same licence. No reserved font name.

What `build_upright.py` does to the original:

1. fixes the weight at 300 (the original is a variable font),
2. keeps only plain English letters, digits and punctuation, with the joining rules (`calt`),
3. leans every letter back 14° so the writing stands straight up (the plain upright style the family's
   Handwriting Without Tears books use; nothing from those books is copied),
4. sets one set of line heights (1500 up, 500 down) so the page's writing lines sit the same in every browser,
5. renames it "Howe Upright Cursive".

To rebuild: `pip install fonttools brotli`, download `PlaywriteUSTrad[wght].ttf` from
https://github.com/google/fonts/tree/main/ofl/playwriteustrad, then
`python3 build_upright.py "PlaywriteUSTrad[wght].ttf" cur.woff2 14 300` and put `base64 -w0 cur.woff2` in `CU_FONT_B64`.
