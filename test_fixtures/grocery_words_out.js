/*
 * test_fixtures/grocery_words_out.js — 🛒 GRWORDS (pack is an amount, more foods in their aisle, 2026-12-27) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "  produce:\"apple|banana|orange|lemon|lime|grape|strawberry|strawberries|blueberry|blueberries|raspberry|raspberries|blackberry|blackberries|berries|cherry|cherries|peach|peaches|pear|plum|mango|mangoes|pineapple|watermelon|cantaloupe|melon|kiwi|avocado|tomato|tomatoes|potato|potatoes|sweet potato|sweet potatoes|onion|garlic|ginger|carrot|celery|cucumber|lettuce|romaine|spinach|kale|arugula|cabbage|broccoli|cauliflower|zucchini|squash|pepper|bell pepper|jalapeno|mushroom|asparagus|green bean|corn|coleslaw mix|cilantro|parsley|basil|mint|rosemary|thyme|scallion|green onion|leek|beet|radish|radishes|brussels sprouts|salad|spring mix|greens|microgreens|pomegranate|grapefruit|clementine|cranberries|fresh herbs|produce|fruit|veggies|vegetables\",\n  bakery:\"bread|bagel|bun|roll|tortilla|corn tortilla|pita|naan|english muffin|muffin|croissant|taco shell|tostada|sourdough|hamburger bun|hot dog bun|wrap|cake|pie|donut|biscuit\",\n  meat:\"chicken|chicken breast|chicken thigh|beef|ground beef|steak|roast|pork|pork chop|bacon|sausage|ham|turkey|ground turkey|lamb|salmon|shrimp|fish|cod|tilapia|meatball|rib|brisket|hot dog|bratwurst|chorizo|kielbasa|scallops|meat\",\n",
  "  produce:\"apple|banana|orange|lemon|lime|grape|strawberry|strawberries|blueberry|blueberries|raspberry|raspberries|blackberry|blackberries|berries|cherry|cherries|peach|peaches|pear|plum|mango|mangoes|pineapple|watermelon|cantaloupe|melon|kiwi|avocado|tomato|tomatoes|potato|potatoes|sweet potato|sweet potatoes|onion|garlic|ginger|carrot|celery|cucumber|lettuce|romaine|spinach|kale|arugula|cabbage|broccoli|cauliflower|zucchini|squash|pepper|bell pepper|jalapeno|mushroom|asparagus|green bean|corn|cilantro|parsley|basil|mint|rosemary|thyme|scallion|green onion|leek|beet|radish|radishes|brussels sprouts|salad|spring mix|greens|microgreens|pomegranate|grapefruit|clementine|cranberries|fresh herbs|produce|fruit|veggies|vegetables\",\n  bakery:\"bread|bagel|bun|roll|tortilla|corn tortilla|pita|naan|english muffin|muffin|croissant|sourdough|hamburger bun|hot dog bun|wrap|cake|pie|donut|biscuit\",\n  meat:\"chicken|chicken breast|chicken thigh|beef|ground beef|steak|roast|pork|pork chop|bacon|sausage|ham|turkey|ground turkey|lamb|salmon|shrimp|fish|cod|tilapia|meatball|rib|brisket|hot dog|bratwurst|chorizo|scallops|meat\",\n"
 ],
 [
  "  dairy:\"milk|almond milk|oat milk|coconut milk|cashew milk|egg|butter|cheese|yogurt|sour cream|cream cheese|cream|heavy cream|half and half|creamer|cottage cheese|kefir|string cheese|cheddar|mozzarella|parmesan|monterey jack|colby|provolone|dairy\",\n",
  "  dairy:\"milk|almond milk|oat milk|coconut milk|cashew milk|egg|butter|cheese|yogurt|sour cream|cream cheese|cream|heavy cream|half and half|creamer|cottage cheese|kefir|string cheese|dairy\",\n"
 ],
 [
  "  baking:\"flour|almond flour|coconut flour|gf flour|sugar|brown sugar|coconut sugar|powdered sugar|baking soda|baking powder|yeast|vanilla|chocolate chips|cocoa|salt|black pepper|cinnamon|spice|seasoning|cumin|paprika|oregano|chili powder|garlic powder|onion powder|cornstarch|arrowroot|pancake mix|sprinkles|gelatin|collagen|nutmeg|turmeric\",\n",
  "  baking:\"flour|almond flour|coconut flour|gf flour|sugar|brown sugar|coconut sugar|powdered sugar|baking soda|baking powder|yeast|vanilla|chocolate chips|cocoa|salt|black pepper|cinnamon|spice|seasoning|cumin|paprika|oregano|chili powder|garlic powder|onion powder|cornstarch|arrowroot|sprinkles|gelatin|collagen|nutmeg|turmeric\",\n"
 ],
 [
  "const GR_ING_UNITS=\"cups?|c\\\\.|tablespoons?|tbsps?|tbs|tbsp\\\\.|T|teaspoons?|tsps?|tsp\\\\.|t|pounds?|lbs?|lb\\\\.|ounces?|oz\\\\.?|grams?|g|kilograms?|kg|ml|milliliters?|liters?|l|quarts?|qts?|pints?|pts?|gallons?|gal|cans?|jars?|packages?|pkgs?|pkg\\\\.|packets?|(?:family |value |big )?packs?|bags?|box(?:es)?|bottles?|cartons?|containers?|cloves?|bunch(?:es)?|heads?|stalks?|sprigs?|slices?|sticks?|pinch(?:es)?|dash(?:es)?|handfuls?|pieces?|fillets?|breasts?|thighs?|links?|loaf|loaves|dozen|whole\";\n",
  "const GR_ING_UNITS=\"cups?|c\\\\.|tablespoons?|tbsps?|tbs|tbsp\\\\.|T|teaspoons?|tsps?|tsp\\\\.|t|pounds?|lbs?|lb\\\\.|ounces?|oz\\\\.?|grams?|g|kilograms?|kg|ml|milliliters?|liters?|l|quarts?|qts?|pints?|pts?|gallons?|gal|cans?|jars?|packages?|pkgs?|pkg\\\\.|packets?|bags?|box(?:es)?|bottles?|cartons?|containers?|cloves?|bunch(?:es)?|heads?|stalks?|sprigs?|slices?|sticks?|pinch(?:es)?|dash(?:es)?|handfuls?|pieces?|fillets?|breasts?|thighs?|links?|loaf|loaves|dozen|whole\";\n"
 ],
 [
  "// GRWORDS (meals walk 2026-12-27, her yes the same day: \"go ahead and start those builds\"): \"1 pack tortillas\" was read as a food called\n//   \"Pack tortillas\", so it never matched the tortillas already on the list or in the pantry. pack / family pack / value pack are amounts now.\n",
  ""
 ],
 [
  "  const pkg=/^(cans?|jars?|bags?|box(es)?|packages?|pkgs?|pkg|packets?|(family |value |big )?packs?|cartons?|containers?|bottles?)$/i.test(unit);\n",
  "  const pkg=/^(cans?|jars?|bags?|box(es)?|packages?|pkgs?|pkg|packets?|cartons?|containers?|bottles?)$/i.test(unit);\n"
 ],
 [
  "  const M=[[/^(lb|lbs|pound)/,\"lb\"],[/^(oz|ounce)/,\"oz\"],[/^gal/,\"gallon\"],[/^((family|value|big) )?(pk|pack)/,\"pack\"],[/^bag/,\"bag\"],[/^box/,\"box\"],[/^can/,\"can\"],[/^jar/,\"jar\"],[/^bottle/,\"bottle\"],[/^(dozen|doz)/,\"dozen\"],[/^(ct|count|each|ea)$/,\"each\"],[/^bunch/,\"bunch\"],[/^loa/,\"loaf\"],[/^carton/,\"carton\"],[/^tube/,\"tube\"],[/^tub/,\"tub\"],[/^head/,\"head\"]];\n",
  "  const M=[[/^(lb|lbs|pound)/,\"lb\"],[/^(oz|ounce)/,\"oz\"],[/^gal/,\"gallon\"],[/^(pk|pack)/,\"pack\"],[/^bag/,\"bag\"],[/^box/,\"box\"],[/^can/,\"can\"],[/^jar/,\"jar\"],[/^bottle/,\"bottle\"],[/^(dozen|doz)/,\"dozen\"],[/^(ct|count|each|ea)$/,\"each\"],[/^bunch/,\"bunch\"],[/^loa/,\"loaf\"],[/^carton/,\"carton\"],[/^tube/,\"tube\"],[/^tub/,\"tub\"],[/^head/,\"head\"]];\n"
 ],
 [
  "const GR_PS_PKG=/^(cans?|jars?|bags?|box(es)?|packages?|pkgs?|pkg|packets?|(family |value |big )?packs?|cartons?|containers?|bottles?|loaf|loaves|heads?|bunch(es)?)$/i;\n",
  "const GR_PS_PKG=/^(cans?|jars?|bags?|box(es)?|packages?|pkgs?|pkg|packets?|cartons?|containers?|bottles?|loaf|loaves|heads?|bunch(es)?)$/i;\n"
 ],
 [
  "  h+='<div style=\"font-size:11px;color:var(--muted);margin-top:6px\">▶ Run puts a rotation on the calendar from its start to its cut-off — week 1 begins on the start\\'s weekday, the weeks repeat, and the cut-off is the last day it fills. A start that is still ahead queues it: those days show pale as \\'coming\\' until then, and the '+SHOP_LIST_NAME+' already sees them. If it meets days you already planned, it asks what to do with them.</div>';\n",
  "  h+='<div style=\"font-size:11px;color:var(--muted);margin-top:6px\">▶ Run puts a rotation on the calendar from its start to its cut-off — week 1 begins on the start\\'s weekday, the weeks repeat, and the cut-off is the last day it fills. A start that is still ahead queues it: those days show pale as \\'coming\\' until then, and the '+SHOP_LIST_NAME+' already sees them. Days you changed by hand are kept unless you tick overwrite.</div>';\n"
 ]
];
function out(s) {
  if (s.indexOf("// GRWORDS (") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("grocery_words_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2026-12-27" };
