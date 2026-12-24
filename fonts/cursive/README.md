# The notebook's cursive letters (NBCURSIVE)

The ✍️ Cursive path pages (notebooks.js `NBCURSIVE`) print their letters with a font held inside notebooks.js
(`CU_FONT_B64`, family name `HoweCursive`). The letters are **our own**: every one is drawn here as a pen stroke, and no
other font is inside it, so there is no outside licence to carry.

- `letters.py` holds the drawings. Each letter is the path the pen takes, in a box where the base line is 0, the middle
  line is 100, tall letters reach 190 and tails drop to -90.
- `build.py` turns each pen path into an outline, gives every small letter three forms (first in a word, after a letter
  that ends on the base line, after a letter that ends high) and writes the joining rule (`calt`) that picks the form.

The rules the drawings follow come from the free teacher's guide samples of the family's handwriting program
(Handwriting Without Tears: Cursive Kickoff, Cursive Success, Can-Do Cursive). Nothing is traced or copied from its pages.

1. Upright and plain, on two lines (the middle line for size, the base line for placement).
2. c a d g o q start like a print c, just under the middle line. Every other small letter starts on the base line.
3. A letter that ends on the base line ends by travelling away along the line. o w b v end high.
4. The first letter is the boss of the join: the second letter starts where the first one ends.
5. h, k and t go up and come back down the same line (no loop). l, e, f and b have loops.
6. Capitals A C E J K L M N Q R U Y Z join the next letter. B D F G H I O P S T V W X do not.

To rebuild: `pip install fonttools brotli shapely`, then in this folder `python3 build.py own.ttf` and put
`base64 -w0 own.woff2` in `CU_FONT_B64`. The line heights in the font (1500 up, 500 down) match the page's writing lines.
