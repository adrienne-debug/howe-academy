// 🥧 PARTYDISH — "Do you need to take anything?" for a get-together on the calendar: a dish picked, the job to make it put on a
// to-do list, and what's missing put on the Shopping List, in one tap. Her ask 2026-12-26: "when there's parties, there needs to be
// like a question like, do you need to take anything? … gave suggestions and then you could click it and it would remind you to make
// it as well and put the groceries if needed or if it's in your pantry".
//
// This file is LAZY: index.html's PARTYDISH block loads it (ptdLoad) only when Mom or Dad opens the pop-up. That block holds the
// question on 🔴 Now, the "don't forget it" line, the calendar form's row and the sync; the ideas and the pop-up live here.
//
// DATA (every write targeted; ?dryrun=1 writes nothing):
//   calendar/events/<id>/take   {a:"yes"|"no"|"later"|"ask", on?:<ask again that day>, ts, packed?:true,
//                                dish?:{k:"b:<built-in>"|"m:<kitchen/meals id>"|"t", n, e?, who:"mom"|"dad", day:<make it that day>,
//                                       for:<the event's day when it was set>, st?:1 (bought, nothing to make),
//                                       gr?:{<ingredient>:<Shopping List row id>}, hv?:{<ingredient>:true} ("I have it")}}
//   momday|dadday/<day>/todos/ptd_<event id>   {text, done, ts, src:"dish", ev:<event id>}   ONE to-do; the lists hide it until its day
//   kitchen/grocery/items/<id>   only through the Kitchen's own grCreate, with ref:{dish:<event id>}
//   kitchen/settings/avoid/<food>   true — foods this family wants left out of the ideas
// WHAT THE FAMILY HAS is the Kitchen's own answer (grHaveIt: the 🥫 pantry and ✅ staples). A thing already on the list is left alone.
// Taking a dish off removes only what this made: its to-do if it isn't done, and its own rows that aren't in the cart yet.
(function(){
"use strict";
const AV=[["gluten","Gluten"],["dairy","Dairy"],["eggs","Eggs"],["nuts","Nuts"],["meat","Meat"]];
const FL=[["all","All"],["sweet","Sweet"],["savory","Savory"],["cold","No oven"],["slow","Slow cooker"],["store","Buy it"]];
// k · e · n · kind · min (hands-on) · how: cold | oven | slow · ahead (days before the party to make it) · has (see AV) · sea · ing · steps
// ing: "amount in the recipe|name on the list|other names it may have in the pantry|how many to buy|unit"
const D=[
 {k:"fudge",e:"🍫",n:"Easy fudge",t:"sweet",min:10,how:"cold",ahead:1,has:"dairy",ing:["3 cups|Chocolate chips|Semi-sweet chocolate chips,Semisweet chocolate chips","1 can (14 oz)|Sweetened condensed milk","2 tablespoons|Butter|Salted butter,Unsalted butter","1 teaspoon|Vanilla|Vanilla extract"],steps:["Line an 8-inch pan with foil or parchment.","Melt the chips, condensed milk and butter over low heat, stirring, until smooth.","Take it off the heat and stir in the vanilla.","Spread it in the pan. Chill 2 hours, then cut into squares."]},
 {k:"muddy",e:"🥣",n:"Muddy buddies",t:"sweet",min:15,how:"cold",ahead:1,has:"dairy,nuts",ing:["9 cups|Rice Chex|Rice cereal squares","1 cup|Chocolate chips|Semi-sweet chocolate chips,Semisweet chocolate chips","1/2 cup|Peanut butter|Creamy peanut butter","1/4 cup|Butter|Salted butter,Unsalted butter","1 1/2 cups|Powdered sugar|Confectioners sugar"],steps:["Melt the chips, peanut butter and butter together.","Pour it over the cereal in a big bowl and fold until coated.","Shake it with the powdered sugar in a big bag.","Spread it out to cool. Take it in the bag or a tin."]},
 {k:"pretzels",e:"🥨",n:"Chocolate dipped pretzels",t:"sweet",min:20,how:"cold",ahead:2,has:"gluten,dairy",ing:["1 bag|Pretzel rods|Pretzels","2 cups|Chocolate chips|Semi-sweet chocolate chips,Semisweet chocolate chips","A few shakes|Sprinkles"],steps:["Melt the chocolate a little at a time, stirring often.","Dip each pretzel halfway and let the extra drip off.","Lay them on parchment and add sprinkles before they set.","Let them harden, then stand them in a jar or box."]},
 {k:"crispy",e:"🍚",n:"Crispy rice treats",t:"sweet",min:15,how:"cold",ahead:1,has:"gluten,dairy",ing:["6 cups|Crispy rice cereal|Rice Krispies,Rice cereal","1 bag (10 oz)|Marshmallows|Mini marshmallows","3 tablespoons|Butter|Salted butter,Unsalted butter"],steps:["Butter a 9x13 pan.","Melt the butter and marshmallows over low heat, stirring.","Take it off the heat and fold in the cereal.","Press it into the pan with buttered hands. Cut when cool."]},
 {k:"brownies",e:"🟫",n:"Brownies from a box",t:"sweet",min:10,how:"oven",ahead:1,has:"gluten,dairy,eggs",ing:["1 box|Brownie mix","What the box says|Eggs|Large eggs","What the box says|Vegetable oil|Canola oil,Oil"],steps:["Heat the oven and mix it the way the box says.","Stir in a handful of chocolate chips if you have them.","Bake, cool all the way, then cut.","Take them in the pan with a lid or foil on top."]},
 {k:"dump",e:"🍒",n:"Cherry dump cake",t:"sweet",min:5,how:"oven",ahead:1,has:"gluten,dairy,eggs",ing:["2 cans|Cherry pie filling||2|cans","1 box|Yellow cake mix","3/4 cup|Butter|Salted butter,Unsalted butter"],steps:["Heat the oven to 350°F.","Spread the pie filling in a 9x13 pan.","Shake the dry cake mix over it. Lay thin slices of butter all over the top.","Bake about 50 minutes, until golden and bubbling."]},
 {k:"appledip",e:"🍎",n:"Apples and cream cheese dip",t:"sweet",min:10,how:"cold",ahead:0,has:"dairy",ing:["1 block (8 oz)|Cream cheese","1/2 cup|Brown sugar|Light brown sugar","1 teaspoon|Vanilla|Vanilla extract","6|Apples||6|"],steps:["Let the cream cheese soften.","Beat it with the brown sugar and vanilla until smooth.","Slice the apples last. A squeeze of lemon keeps them from browning."]},
 {k:"fruit",e:"🍓",n:"Fruit tray",t:"sweet",min:15,how:"cold",ahead:0,has:"",ing:["1 bag|Grapes|Red grapes,Green grapes","2 boxes|Strawberries||2|boxes","1 bag|Clementines|Mandarins,Cuties"],steps:["Wash and dry the fruit.","Cut the grapes into small bunches and peel the clementines.","Pile it on a tray and cover it."]},
 {k:"melon",e:"🍉",n:"Watermelon wedges",t:"sweet",min:10,how:"cold",ahead:0,has:"",sea:"summer",ing:["1|Watermelon||1|"],steps:["Wash the melon, then cut it into wedges.","Chill them in a covered pan and carry it in a cooler."]},
 {k:"veggie",e:"🥕",n:"Veggie tray with ranch",t:"savory",min:15,how:"cold",ahead:1,has:"dairy,eggs",ing:["1 bag|Baby carrots|Carrots","2|Cucumbers|Cucumber|2|","1 box|Cherry tomatoes|Grape tomatoes","1 head|Broccoli|Broccoli florets","1 bottle|Ranch dressing|Ranch"],steps:["Wash and cut everything into bites.","Put the ranch in a small bowl in the middle.","Cover it and keep it cold."]},
 {k:"eggs",e:"🥚",n:"Deviled eggs",t:"savory",min:30,how:"cold",ahead:1,has:"eggs",ing:["12|Eggs|Large eggs|1|dozen","1/2 cup|Mayonnaise|Mayo","1 tablespoon|Mustard|Yellow mustard,Dijon mustard","A shake|Paprika"],steps:["Boil the eggs 11 minutes, then cool them in ice water.","Peel and halve them. Mash the yolks with the mayonnaise and mustard.","Spoon it back in and shake paprika on top.","Keep them cold on the way."]},
 {k:"caprese",e:"🍅",n:"Tomato and mozzarella skewers",t:"savory",min:15,how:"cold",ahead:0,has:"dairy",ing:["2 boxes|Cherry tomatoes|Grape tomatoes|2|boxes","2 tubs|Mozzarella balls|Mozzarella pearls|2|tubs","1 pack|Fresh basil|Basil leaves","A drizzle|Balsamic glaze"],steps:["Thread a tomato, a basil leaf and a mozzarella ball on each toothpick.","Lay them on a tray and drizzle the glaze when you get there."]},
 {k:"beandip",e:"🫘",n:"Layered bean dip",t:"savory",min:10,how:"cold",ahead:1,has:"dairy",ing:["2 cans|Refried beans||2|cans","1 tub (16 oz)|Sour cream","1 jar|Salsa","2 cups|Shredded cheese|Shredded cheddar,Shredded Mexican cheese","2 bags|Tortilla chips|Corn chips|2|bags"],steps:["Spread the beans in a 9x13 dish.","Add the sour cream, then the salsa, then the cheese.","Cover and chill. Take the chips in their bags."]},
 {k:"spinach",e:"🥬",n:"Cold spinach dip",t:"savory",min:10,how:"cold",ahead:1,has:"gluten,dairy,eggs",ing:["1 box (10 oz)|Frozen spinach|Frozen chopped spinach","1 tub (16 oz)|Sour cream","1 cup|Mayonnaise|Mayo","1 packet|Vegetable soup mix","1 box|Crackers"],steps:["Thaw the spinach and squeeze it very dry.","Stir everything but the crackers together.","Chill at least 2 hours. It's better the next day."]},
 {k:"chickdip",e:"🌶️",n:"Buffalo chicken dip",t:"savory",min:10,how:"slow",ahead:0,has:"dairy,eggs,meat",ing:["2 cans|Canned chicken|Chicken breast chunks|2|cans","1 block (8 oz)|Cream cheese","1/2 cup|Hot sauce|Buffalo sauce","1/2 cup|Ranch dressing|Ranch","1 cup|Shredded cheddar|Shredded cheese","1 bag|Tortilla chips|Corn chips"],steps:["Drain the chicken and put it all in the slow cooker except the chips.","Cook on low about 2 hours, stirring once or twice.","Take it in the slow cooker, with the chips on the side."]},
 {k:"meatballs",e:"🍡",n:"Slow cooker meatballs",t:"savory",min:5,how:"slow",ahead:0,has:"gluten,dairy,eggs,meat",ing:["1 bag (2 lb)|Frozen meatballs|Meatballs","1 jar (18 oz)|Grape jelly","1 bottle (18 oz)|BBQ sauce|Barbecue sauce"],steps:["Stir the jelly and BBQ sauce together in the slow cooker.","Add the frozen meatballs and stir to coat.","Cook on low 4 hours or high 2 hours, until hot all the way through.","Take it in the slow cooker with toothpicks."]},
 {k:"sliders",e:"🥪",n:"Ham and cheese sliders",t:"savory",min:15,how:"oven",ahead:0,has:"gluten,dairy,eggs,meat",ing:["2 packs|Hawaiian rolls|Slider buns|2|packs","1 lb|Deli ham|Sliced ham,Ham","1 pack|Swiss cheese|Sliced cheese","1/2 cup|Butter|Salted butter,Unsalted butter","1 tablespoon|Mustard|Dijon mustard,Yellow mustard"],steps:["Slice each sheet of rolls in half and lay the bottoms in a pan.","Layer on the ham and cheese, then the tops.","Melt the butter with the mustard and brush it over.","Cover with foil and bake at 350°F about 20 minutes."]},
 {k:"corn",e:"🌽",n:"Corn casserole",t:"savory",min:5,how:"oven",ahead:0,has:"gluten,dairy,eggs",ing:["1 can|Whole corn|Canned corn","1 can|Creamed corn","1 box (8.5 oz)|Corn muffin mix|Jiffy mix","1 cup|Sour cream","1/2 cup|Butter|Salted butter,Unsalted butter","2|Eggs|Large eggs"],steps:["Heat the oven to 350°F and melt the butter.","Drain the whole corn. Stir everything together.","Bake in a greased 9x13 pan about 45 minutes, until golden."]},
 {k:"potato",e:"🥔",n:"Cheesy potato casserole",t:"savory",min:10,how:"oven",ahead:0,has:"gluten,dairy,meat",ing:["1 bag (30 oz)|Frozen hash browns|Hash browns","1 tub (16 oz)|Sour cream","1 can|Cream of chicken soup","2 cups|Shredded cheddar|Shredded cheese","1/2 cup|Butter|Salted butter,Unsalted butter"],steps:["Thaw the hash browns and melt the butter.","Stir everything together in a big bowl.","Bake in a 9x13 pan at 350°F about 1 hour, until bubbling."]},
 {k:"greenbean",e:"🫛",n:"Green bean casserole",t:"savory",min:10,how:"oven",ahead:0,has:"gluten,dairy",sea:"winter",ing:["4 cans|Green beans|Canned green beans|4|cans","1 can|Cream of mushroom soup","1/2 cup|Milk|Whole milk,2% milk","1 can|Crispy fried onions|French fried onions"],steps:["Drain the beans. Stir them with the soup, milk and half the onions.","Bake at 350°F for 25 minutes.","Add the rest of the onions and bake 5 minutes more."]},
 {k:"pastasalad",e:"🥗",n:"Pasta salad",t:"savory",min:20,how:"cold",ahead:1,has:"gluten,dairy",ing:["1 box (16 oz)|Rotini|Rotini pasta","1 bottle|Italian dressing","1 box|Cherry tomatoes|Grape tomatoes","1|Cucumber|Cucumbers|1|","1 can|Sliced black olives|Black olives","1/2 cup|Parmesan|Grated parmesan,Parmesan cheese"],steps:["Cook the pasta, rinse it cold and drain it well.","Cut up the tomatoes and cucumber.","Toss it all with the dressing. Chill it overnight if you can."]},
 {k:"beans",e:"🥫",n:"Baked beans",t:"savory",min:5,how:"slow",ahead:0,has:"meat",sea:"summer",ing:["3 cans (28 oz)|Baked beans||3|cans","1/4 cup|Brown sugar|Light brown sugar","1/4 cup|Ketchup","1 tablespoon|Mustard|Yellow mustard"],steps:["Stir it all together in the slow cooker.","Cook on low 3 to 4 hours. Take it in the slow cooker."]},
 {k:"cran",e:"🧀",n:"Cranberry cream cheese and crackers",t:"savory",min:5,how:"cold",ahead:0,has:"gluten,dairy",sea:"winter",ing:["1 block (8 oz)|Cream cheese","1 can|Cranberry sauce|Whole berry cranberry sauce","1 box|Crackers"],steps:["Set the cream cheese on a plate.","Spoon the cranberry sauce over the top.","Put the crackers around it."]},
 {k:"s_cookies",e:"🍪",n:"Bakery cookies",t:"sweet",store:1,has:"gluten,dairy,eggs,nuts",ing:["1 tray|Bakery cookies||1|tray"]},
 {k:"s_cheese",e:"🧀",n:"Cheese and cracker tray",t:"savory",store:1,has:"gluten,dairy",ing:["1|Cheese and cracker tray||1|"]},
 {k:"s_fruit",e:"🍇",n:"Ready-made fruit tray",t:"sweet",store:1,has:"",ing:["1|Fruit tray||1|"]},
 {k:"s_rolls",e:"🥖",n:"Rolls and butter",t:"savory",store:1,has:"gluten,dairy,eggs",ing:["2 packs|Dinner rolls||2|packs","1|Butter|Salted butter,Unsalted butter"]},
 {k:"s_drinks",e:"🧃",n:"Drinks and ice",t:"savory",store:1,has:"",ing:["2 packs|Drinks for the party||2|packs","1 bag|Bag of ice||1|bag"]}
];
const HOW={cold:"no oven",oven:"oven",slow:"slow cooker"};
let P=null;   // the pop-up: {ev, view:"pick"|"set"|"recipe", f:<filter>, more, av:<leave-out open>, txt}

function E(id){try{return calEvents()[id]||null;}catch(e){return null;}}
function days(a,b){return Math.round((gwParseDate(b)-gwParseDate(a))/864e5);}
function plus(iso,n){return kitIsoPlus(iso,n);}
function dayTxt(iso){const n=days(_todayStr(),iso);return n===0?"today":n===1?"tomorrow":gwParseDate(iso).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});}
function js(s){return esc(String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'"));}
function avoid(){const a=(typeof kitSettings!=="undefined"&&kitSettings&&kitSettings.avoid)||{};return AV.map(x=>x[0]).filter(k=>a[k]===true);}
function meals(){return (typeof kitMeals!=="undefined"&&kitMeals)||{};}
function shopOn(){return typeof grCreate==="function"&&!(typeof areaOn==="function"&&!areaOn("kitchen"));}
function season(iso){const m=+String(iso).slice(5,7);return (m>=11||m<=2)?"winter":(m>=5&&m<=9)?"summer":"";}

// ── a dish, whatever it came from → {k,e,n,t,min,how,ahead,store,rows:[{id,amt,name,alt,qty,unit}],steps,mid}
function parseIng(s){const a=String(s).split("|");return {id:kitSlug(a[1]),amt:a[0],name:a[1],alt:(a[2]||"").split(",").filter(Boolean),qty:+a[3]||0,unit:a[4]||""};}
function fromMeal(mid){const m=meals()[mid];if(!m||!m.name)return null;
  const rows=[],seen={};String(m.ing||"").split("\n").reduce((a,l)=>a.concat(l.split(/\s\+\s/)),[]).forEach(l=>{let p=null;try{p=grIngParse(l);}catch(e){}if(!p||!p.name)return;const id=kitSlug(p.name);if(!id||seen[id])return;seen[id]=1;rows.push({id,amt:[p.qty||"",p.unit||""].join(" ").trim(),name:p.name,alt:[],qty:p.qty||0,unit:p.unit||""});});
  return {k:"m:"+mid,mid,e:m.emoji||"📖",n:m.name,t:SWEET.test(m.name)?"sweet":"savory",ahead:1,own:1,rows,steps:String(m.steps||"").split("\n").map(x=>x.trim()).filter(Boolean)};}
function fromBuilt(d){return Object.assign({},d,{k:"b:"+d.k,ahead:d.store?1:d.ahead,rows:d.ing.map(parseIng),steps:d.steps||[]});}
function dishOf(k,n,e){k=String(k||"");
  if(k.indexOf("b:")===0){const d=D.find(x=>"b:"+x.k===k);if(d)return fromBuilt(d);}
  if(k.indexOf("m:")===0){const d=fromMeal(k.slice(2));if(d)return d;}
  return {k:"t",e:e||"🥧",n:String(n||"A dish"),ahead:1,rows:[],steps:[]};}
const SWEET=/\b(cookies?|cakes?|cupcakes?|brownies?|blondies?|pies?|fudge|bars?|candy|bark|cobbler|crisp|pudding|trifle|cheesecake|donuts?|doughnuts?|truffles?|sweet|dessert|treats?|fruit)\b/i;
const PARTY=/\b(dips?|salads?|slaw|casseroles?|sliders?|meatballs?|mac|deviled|rolls?|bread|beans|potatoes|skewers?|appetizers?|party|potluck|wings|nachos|salsa|guacamole|queso)\b/i;
function ownFits(m){const T=(Array.isArray(m.tags)?m.tags:[]).map(t=>{try{return t==="side"?"side":(typeof kitLabName==="function"?kitLabName(t):t);}catch(e){return t;}}).join(" ");
  return /\bside\b|party|potluck|dessert|treat|appetizer|snack|holiday/i.test(T)||SWEET.test(m.name)||PARTY.test(m.name);}
// Leave-out words in a family's own recipe. It sorts ideas; it is never a promise that a dish is safe (the pop-up says to check labels).
const AVW={gluten:/\b(flour|bread|breadcrumbs?|panko|pasta|spaghetti|macaroni|rotini|penne|noodles?|lasagna|crackers?|cookies?|graham|pretzels?|biscuits?|crescent|croutons?|cake mix|brownie mix|muffin mix|stuffing|soy sauce|barley|couscous|orzo|rolls?|buns?|bagels?|pie crust|puff pastry|phyllo|flour tortillas?|beer|cream of (chicken|mushroom|celery)|oreos?|wafers?)\b/i,
  dairy:/\b(milk|butter|cream|cheese|cheddar|mozzarella|parmesan|yogurt|half and half|buttermilk|ghee|velveeta|ricotta|feta|swiss)\b/i,
  eggs:/\b(eggs?|mayo|mayonnaise|ranch)\b/i,nuts:/\b(peanuts?|nuts?|almonds?|pecans?|walnuts?|cashews?|pistachios?|hazelnuts?|nutella|macadamia)\b/i,
  meat:/\b(beef|chicken|pork|ham|bacon|sausages?|turkey|meatballs?|pepperoni|hamburger|steak|salami|brisket|fish|tuna|shrimp|crab)\b/i};
const AVOK={gluten:/\b(gluten[- ]?free|gf|almond flour|coconut flour|rice flour|oat flour|corn ?flour)\b/i,dairy:/\b(dairy[- ]?free|non[- ]?dairy|vegan|coconut milk|almond milk|oat milk|soy milk|coconut cream|peanut butter|almond butter|cocoa butter|apple butter|cream of tartar)\b/i,eggs:/\begg[- ]?free\b/i,nuts:/\bnut[- ]?free|nutmeg|doughnuts?\b/i,meat:/\b(veggie|vegan|meatless)\b/i};
function has(d,a){
  if(!d.own)return String(d.has||"").split(",").indexOf(a)>=0;
  const m=meals()[d.mid]||{},T=Array.isArray(m.tags)?m.tags:[];if((a==="gluten"&&T.indexOf("gf")>=0)||(a==="dairy"&&T.indexOf("df")>=0))return false;
  return String(String(m.ing||"").trim()||m.name).split("\n").some(l=>AVW[a].test(l)&&!AVOK[a].test(l));}

// ── what the house has: "mine" (this put it on the list) · "list" (it was already there) · "have" · "basic" · "got" (it was on the list and is gone) · "need"
function stateOf(r,dish){
  const g=dish&&dish.gr&&dish.gr[r.id],I=(typeof grData!=="undefined"&&grData&&grData.items)||{};
  if(g&&I[g])return {s:I[g].done?"got":"mine",g};
  if(g)return {s:"got"};
  if(dish&&dish.hv&&dish.hv[r.id])return {s:"have"};
  const names=[r.name].concat(r.alt);
  for(const n of names){let w="";try{w=grHaveIt(n);}catch(e){}if(w)return {s:"have"};}
  for(const n of names){let x=null;try{x=grFindDup(n);}catch(e){}if(x)return {s:"list"};}
  try{if(grIsBasic(r.name))return {s:"basic"};}catch(e){}
  return {s:"need"};}
function missing(d){return d.rows.filter(r=>{const s=stateOf(r,null).s;return s==="need"||s==="list";});}

// ── the ideas, best first. The score: more of it already in the house, little work when the party is close, the right time of year,
// and a dish taken before; the same dish as another party in the next two weeks goes lower.
function taken(evId){const out={},ev=E(evId)||{},A=calEvents();Object.keys(A).forEach(id=>{const e=A[id],x=e&&e.take&&e.take.dish;if(!x||id===evId||!x.k||x.k==="t")return;const o=out[x.k]=out[x.k]||{};
    if(e.date<_todayStr()){if(!o.past||e.date>o.past.date)o.past=e;}else if(Math.abs(days(e.date,ev.date))<=14)o.soon=e;});return out;}
function ideas(evId){
  const ev=E(evId);if(!ev)return [];const left=Math.max(0,days(_todayStr(),ev.date)),av=avoid(),sea=season(ev.date),T=taken(evId),ownNm={};Object.keys(meals()).forEach(id=>{const m=meals()[id];if(m&&m.name)ownNm[String(m.name).trim().toLowerCase()]=1;});
  const L=D.map(fromBuilt).concat(Object.keys(meals()).filter(id=>meals()[id]&&meals()[id].name&&!(typeof kitNope==="function"&&kitNope(id))&&(ownFits(meals()[id])||T["m:"+id])).map(fromMeal)).filter(d=>d&&!av.some(a=>has(d,a))&&!(typeof kitAvoidText==="function"&&kitAvoidText([d.n].concat(d.rows.map(r=>r.name)).join("\n"),kitAvoidList().filter(x=>!AV.some(a=>a[0]===x.k))).no.length)&&!(d.sea&&d.sea!==sea)&&(d.own||!ownNm[d.n.toLowerCase()]));   // her own recipe of the same name wins
  L.forEach((d,i)=>{const n=d.rows.length,miss=missing(d).length;d.miss=miss;let s=0;
    if(n&&!d.store)s+=4*(n-miss)/n-0.25*miss;
    if(d.sea===sea&&sea)s+=1;if(d.own)s+=1.2;if(d.min)s+=(20-d.min)/20;
    if(left<=1){if(d.store)s+=2;if((d.min||20)>=20)s-=1.5;if(left===0&&d.how==="slow")s-=1;}else if(d.store)s-=1;
    const t=T[d.k]||{};if(t.past){d.past=t.past;s+=2;}if(t.soon){d.soon=t.soon;s-=4;}
    d.sc=s-i*0.001;});
  return L.sort((a,b)=>b.sc-a.sc);}
// The first look: five that differ — the best of each kind first, one to buy among them.
function firstFive(L){const out=[],put=f=>{const d=L.find(x=>out.indexOf(x)<0&&f(x));if(d)out.push(d);};
  put(d=>d.past);put(d=>d.own);put(d=>!d.store&&d.t==="sweet");put(d=>!d.store&&d.t==="savory");put(d=>d.store);while(out.length<5&&out.length<L.length)put(()=>true);return out.slice(0,5).sort((a,b)=>b.sc-a.sc);}
function filtered(L,f){return f==="all"?L:L.filter(d=>f==="store"?d.store:f==="sweet"||f==="savory"?(d.t===f&&!d.store):f==="slow"?d.how==="slow":(d.how==="cold"&&!d.store));}

// ── drawing (the app's own pop-up, grPop: one scroll, keeps its place on a redraw) ──
const B='border-radius:11px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif;';
function chip(on,lbl,fn){return '<button onclick="'+fn+'" style="'+B+'padding:7px 11px;font-size:12px;border:1.5px solid '+(on?'#b45309':'#e2e8f0')+';background:'+(on?'#b45309':'#fff')+';color:'+(on?'#fff':'#475569')+'">'+lbl+'</button>';}
function big(lbl,fn,solid){return '<button onclick="'+fn+'" style="'+B+'width:100%;padding:11px;font-size:13.5px;margin-top:7px;'+(solid?'border:none;background:#b45309;color:#fff':'border:none;background:#f1f5f9;color:#334155')+'">'+lbl+'</button>';}
function lab(t){return '<div style="font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:.3px;margin:13px 0 5px">'+t+'</div>';}
function head(ev,t){return '<div style="font-weight:800;font-size:16px;line-height:1.3">'+t+'</div><div style="font-size:12.5px;color:#64748b;margin:3px 0 10px">'+esc(ev.emoji||"🎉")+' '+esc(ev.title||"Event")+' · '+dayTxt(ev.date)+(ev.time?' · '+esc(ev.time):'')+'</div>';}
function names(A){return A.length>4?A.slice(0,3).join(", ")+" and "+(A.length-3)+" more":A.join(", ");}
function buyLine(d){
  if(!d.rows.length)return "";const M=missing(d).map(r=>esc(r.name)),n=d.rows.length;
  if(!M.length)return '<span style="color:#15803d;font-weight:800">You should have everything</span>';
  return (n-M.length>0?'<b style="color:#15803d">Have '+(n-M.length)+' of '+n+'.</b> ':'')+'Buy: '+names(M);}
function card(d){
  const bits=[];if(d.store)bits.push("nothing to make");else{if(d.min)bits.push(d.min+" min of work");if(d.how)bits.push(HOW[d.how]);if(d.own)bits.push("your recipe");}
  const note=d.past?'You took this to '+esc(d.past.title||"a party"):(d.soon?'Also going to '+esc(d.soon.title||"another party"):'');
  return '<button onclick="ptdPick(\''+js(d.k)+'\')" style="display:flex;gap:10px;align-items:center;width:100%;text-align:left;padding:10px;margin-bottom:7px;border:1.5px solid #fde68a;border-radius:12px;background:#fffbeb;cursor:pointer;font-family:\'DM Sans\',sans-serif;color:#1a1a1a">'
    +'<span style="font-size:24px;flex:0 0 auto">'+esc(d.e)+'</span><span style="flex:1;min-width:0"><span style="display:block;font-size:14px;font-weight:800">'+esc(d.n)+'</span>'
    +'<span style="display:block;font-size:11.5px;color:#64748b">'+bits.join(" · ")+'</span>'+(d.store?'':'<span style="display:block;font-size:11.5px;color:#475569;margin-top:2px">'+buyLine(d)+'</span>')
    +(note?'<span style="display:block;font-size:11px;font-weight:700;color:#b45309;margin-top:2px">'+note+'</span>':'')+'</span><span style="font-size:12px;font-weight:800;color:#b45309;white-space:nowrap">Take it</span></button>';}
function pickHTML(ev){
  const all=ideas(P.ev),L=filtered(all,P.f),few=!P.more&&L.length>5,show=few?(P.f==="all"?firstFive(L):L.slice(0,5)):L,av=avoid();
  let h=head(ev,"🥧 What do you want to take?");
  h+='<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:9px">'+FL.map(x=>chip(P.f===x[0],x[1],"ptdFilter('"+x[0]+"')")).join("")+'</div>';
  h+=show.map(card).join("")||'<div style="font-size:13px;color:#64748b;padding:8px 0">No ideas fit that. Try another button above, or type your own.</div>';
  if(few)h+=big("Show "+(L.length-show.length)+" more ideas","ptdMore()");
  h+=lab("Or type your own")+'<div style="display:flex;gap:6px"><input id="ptd-own" maxlength="60" value="'+esc(P.txt||"")+'" placeholder="Grandma’s rolls" oninput="ptdTyped(this.value)" onkeydown="if(event.key===\'Enter\')ptdOwn()" style="flex:1;min-width:0;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:14px;font-family:\'DM Sans\',sans-serif"><button onclick="ptdOwn()" style="'+B+'border:none;background:#b45309;color:#fff;padding:9px 14px;font-size:13px">Take it</button></div>';
  h+='<div style="margin-top:12px;font-size:12px;color:#475569">Left out of the ideas: <b>'+(av.length?av.map(a=>AV.find(x=>x[0]===a)[1]).join(", "):"nothing")+'</b> <button onclick="ptdAvOpen()" style="border:none;background:none;color:#b45309;font-weight:800;font-size:12px;cursor:pointer;text-decoration:underline;padding:2px 4px;font-family:inherit">'+(P.av?"Close":"Change")+'</button></div>';
  if(P.av)h+='<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">'+AV.map(x=>chip(av.indexOf(x[0])>=0,x[1],"ptdAvoid('"+x[0]+"')")).join("")+'</div><div style="font-size:11.5px;color:#64748b;margin-top:6px">This sorts the ideas by their ingredients. It can miss things, so for an allergy always check the labels.</div>';
  h+=big(ev.take&&ev.take.dish?"Keep what I had":"Not now",ev.take&&ev.take.dish?"ptdView('set')":"grPopClose()");
  if(!(ev.take&&ev.take.dish))h+='<button onclick="ptdAnswer(\''+js(P.ev)+'\',\'no\');grPopClose()" style="'+B+'width:100%;border:none;background:none;color:#64748b;font-size:12.5px;padding:10px">We’re not taking anything</button>';
  return h;}
function adult(w){const n=w==="dad"?"Dad":"Mom";return (typeof haAdult==="function")?haAdult(w,n):n;}
function setHTML(ev){
  const x=ev.take.dish,d=dishOf(x.k,x.n,x.e),t=_todayStr(),done=ptdTodoDone(P.ev,x),verb=d.store?"Get it":"Make it";
  let h=head(ev,(done?"✅ ":"")+esc(x.e||"🥧")+" "+esc(x.n)+(done?(d.store?" is bought":" is made"):""));
  const from=plus(ev.date,-3),A=[];for(let i=0;i<4;i++){const y=plus(from,i);if(y>=t)A.push(y);}if(A.indexOf(x.day)<0&&x.day>=t)A.unshift(x.day);
  if(!done){
    h+=lab(verb+" on")+'<div style="display:flex;flex-wrap:wrap;gap:5px">'+A.map(y=>chip(y===x.day,y===ev.date?"Party day":dayTxt(y).replace(/^t/,"T"),"ptdDay('"+y+"')")).join("")+'</div>';
    h+=lab("Whose list")+'<div style="display:flex;flex-wrap:wrap;gap:5px">'+["mom","dad"].map(w=>chip(x.who===w,esc(adult(w)),"ptdWho('"+w+"')")).join("")+'</div>'
      +'<div style="font-size:12px;color:#64748b;margin-top:6px">It’s on '+esc(adult(x.who))+'’s to-do list '+(x.day<=t?"now":"starting "+dayTxt(x.day))+'.</div>';
  }
  if(d.rows.length&&shopOn()){
    h+=lab("What it needs");
    h+=d.rows.map(r=>{const s=stateOf(r,x).s,on=s==="mine"||s==="list",b=(l,f)=>'<button onclick="ptdRow(\''+js(r.id)+'\',\''+f+'\')" style="'+B+'border:1.5px solid #e2e8f0;background:#fff;color:#475569;font-size:11.5px;padding:6px 9px;white-space:nowrap">'+l+'</button>';
      const w=s==="mine"?"🛒 on the Shopping List":s==="list"?"🛒 was already on the list":s==="have"?"🥫 you have it":s==="basic"?"🧂 a basic you likely have":s==="got"?"✓ got it":"not on the list";
      return '<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #eef2f0"><span style="flex:1;min-width:0"><span style="display:block;font-size:13.5px;font-weight:700">'+esc(r.name)+(r.amt?' <span style="font-weight:600;color:#94a3b8;font-size:12px">'+esc(r.amt)+'</span>':'')+'</span><span style="display:block;font-size:11.5px;font-weight:700;color:'+(on?'#1d4ed8':s==="need"?'#b91c1c':'#15803d')+'">'+w+'</span></span>'
        +(s==="mine"?b("I have it","have"):s==="list"?"":b("Add to list","add"))+'</div>';}).join("");
  }else if(!d.rows.length&&!d.store&&shopOn())h+=lab("Need anything for it?")+'<div style="display:flex;gap:6px"><input id="ptd-need" maxlength="200" placeholder="yeast, butter" onkeydown="if(event.key===\'Enter\')ptdNeed()" style="flex:1;min-width:0;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:14px;font-family:\'DM Sans\',sans-serif"><button onclick="ptdNeed()" style="'+B+'border:none;background:#3A7D44;color:#fff;padding:9px 12px;font-size:13px">🛒 Add</button></div>'+needList(x);
  if(d.steps.length)h+=big("📖 See the recipe","ptdView('recipe')");
  h+='<div style="display:flex;gap:7px"><span style="flex:1">'+big("Change it","ptdView('pick')")+'</span><span style="flex:1">'+big(P.off?"Tap again to take it off":"Take it off","ptdOff()")+'</span></div>'+big("Done","grPopClose()",1);
  return h;}
function needList(x){const I=(typeof grData!=="undefined"&&grData&&grData.items)||{},A=Object.keys(x.gr||{}).filter(k=>I[x.gr[k]]).map(k=>esc(I[x.gr[k]].name));return A.length?'<div style="font-size:12px;font-weight:700;color:#1d4ed8;margin-top:6px">🛒 On the list: '+A.join(", ")+'</div>':"";}
function recipeHTML(ev){
  const x=ev.take.dish,d=dishOf(x.k,x.n,x.e);let h=head(ev,esc(x.e||"🥧")+" "+esc(x.n));
  h+=lab("Ingredients")+(d.mid?String(meals()[d.mid].ing||"").split("\n").map(s=>s.trim()).filter(Boolean):d.rows.map(r=>(r.amt?r.amt+" ":"")+r.name.charAt(0).toLowerCase()+r.name.slice(1))).map(l=>'<div style="font-size:14px;padding:2px 0">• '+esc(l)+'</div>').join("");
  h+=lab("Steps")+d.steps.map((s,i)=>'<div style="font-size:14px;line-height:1.4;padding:3px 0">'+(i+1)+'. '+esc(s)+'</div>').join("");
  return h+big("Back","ptdView('set')")+big("Done","grPopClose()",1);}
function draw(){const ev=P&&E(P.ev);if(!ev){grPopClose();return;}const has=ev.take&&ev.take.dish;if(P.view!=="pick"&&!has)P.view="pick";
  grPop('<div data-ptd="'+P.view+'"></div>'+(P.view==="pick"?pickHTML(ev):P.view==="recipe"?recipeHTML(ev):setHTML(ev)));}

// ── taps ─────────────────────────────────────────────────────────────────────
function ok(){if(!ptdMay())return false;if(typeof _dryRun==="function"&&_dryRun()){mwToast("Dry run: nothing is saved");return false;}return true;}
function open(id,view){if(!ptdMay()||!E(id))return;const d=(E(id).take||{}).dish;P={ev:id,view:d?(view||"set"):"pick",f:"all"};draw();}
function buy(id,ev,d,x,only){   // the rows this dish needs → the Shopping List. only = one ingredient she asked for
  if(!shopOn())return 0;let n=0;
  d.rows.forEach(r=>{if(only&&r.id!==only)return;if(!only&&stateOf(r,x).s!=="need")return;if(only&&stateOf(r,x).s==="mine")return;
    const p={name:r.name,ref:{dish:id}};if(r.qty>0)p.qty=r.qty;if(r.unit)p.unit=r.unit;
    let g="";try{g=grCreate(p,{k:"season",lbl:"🥧 "+ptdTitle(ev)},null);}catch(e){}if(g){x.gr=x.gr||{};x.gr[r.id]=g;if(x.hv)delete x.hv[r.id];n++;}});
  return n;}
function take(d){
  if(!ok())return;const id=P.ev,ev=E(id);if(!ev)return;const t=_todayStr(),was=ev.take&&ev.take.dish;
  if(was)ptdClear(id,was);
  let day=plus(ev.date,-(d.ahead||0));if(day<t)day=t;if(day>ev.date)day=ev.date;
  const x={k:d.k,n:String(d.n).slice(0,60),e:d.e||"🥧",who:(was&&was.who)||(_kioskD()?"dad":"mom"),day,for:ev.date};if(d.store)x.st=1;
  const n=buy(id,ev,d,x);ptdSave(id,{a:"yes",ts:Date.now(),dish:x});ptdTodoPut(id,x);
  P.view="set";P.off=false;P.txt="";ptdRepaint();draw();
  mwToast(x.e+" "+x.n+(n?" · "+n+" thing"+(n===1?"":"s")+" on the Shopping List":""));}
Object.assign(window,{
  partyOpen:open,partyIdeas:ideas,partyDraw:()=>{if(P&&document.querySelector("#gr-pop [data-ptd]"))draw();},
  ptdPick:k=>{take(dishOf(k));},
  ptdFilter:f=>{P.f=f;P.more=false;draw();},ptdMore:()=>{P.more=true;draw();},ptdTyped:v=>{P.txt=v;},
  ptdOwn:()=>{const v=String((document.getElementById("ptd-own")||{}).value||P.txt||"").trim();if(!v){try{document.getElementById("ptd-own").focus();}catch(e){}return;}
    const low=v.toLowerCase(),mid=(typeof grMealFind==="function")&&(r=>r&&(r.id||r))(grMealFind(v)),b=D.find(d=>d.n.toLowerCase()===low);
    take(mid&&meals()[mid]?fromMeal(mid):b?fromBuilt(b):{k:"t",e:"🥧",n:v,ahead:1,rows:[]});},
  ptdAvOpen:()=>{P.av=!P.av;draw();},
  ptdAvoid:a=>{if(!ok())return;kitSettings.avoid=Object.assign({},kitSettings.avoid);const on=kitSettings.avoid[a]!==true;if(on)kitSettings.avoid[a]=true;else delete kitSettings.avoid[a];
    try{HA_LS.setItem("ha_kit_settings",JSON.stringify(kitSettings));}catch(e){}if(typeof db!=="undefined"&&db){const r=db.ref("kitchen/settings/avoid/"+a);if(on)r.set(true);else r.remove();}draw();},
  ptdView:v=>{P.view=v;P.off=false;P.more=false;draw();},
  ptdDay:y=>{const ev=E(P.ev),x=ev&&ev.take&&ev.take.dish;if(!x||x.day===y||!ok())return;ptdTodoOff(P.ev,x);x.day=y;ptdSave(P.ev,ev.take);ptdTodoPut(P.ev,x);ptdRepaint();draw();},
  ptdWho:w=>{const ev=E(P.ev),x=ev&&ev.take&&ev.take.dish;if(!x||x.who===w||!ok())return;ptdTodoOff(P.ev,x);x.who=w;ptdSave(P.ev,ev.take);ptdTodoPut(P.ev,x);ptdRepaint();draw();},
  ptdRow:(rid,how)=>{const ev=E(P.ev),x=ev&&ev.take&&ev.take.dish;if(!x||!ok())return;const d=dishOf(x.k,x.n,x.e);
    if(how==="add")buy(P.ev,ev,d,x,rid);else{const g=(x.gr||{})[rid];if(g){ptdRowOff(P.ev,g);delete x.gr[rid];}x.hv=x.hv||{};x.hv[rid]=true;}
    ptdSave(P.ev,ev.take);ptdRepaint();draw();},
  ptdNeed:()=>{const ev=E(P.ev),x=ev&&ev.take&&ev.take.dish,i=document.getElementById("ptd-need"),v=String((i&&i.value)||"").trim();if(!x||!v||!ok())return;let on=0;
    v.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).slice(0,20).forEach(s=>{let p=null;try{p=grIngParse(s);}catch(e){}p=p||{name:s};let dup=null;try{dup=grFindDup(p.name);}catch(e){}if(dup){on++;return;}
      p.ref={dish:P.ev};const g=grCreate(p,{k:"season",lbl:"🥧 "+ptdTitle(ev)},null);if(g){x.gr=x.gr||{};x.gr[kitSlug(p.name)]=g;}});
    if(on)mwToast(on+" already on the list");ptdSave(P.ev,ev.take);ptdRepaint();draw();},
  ptdOff:()=>{if(!P.off){P.off=true;draw();return;}if(!ok())return;const ev=E(P.ev),x=ev&&ev.take&&ev.take.dish;if(x)ptdClear(P.ev,x);ptdSave(P.ev,{a:"no",ts:Date.now()});grPopClose();ptdRepaint();mwToast("Taken off, with its to-do and groceries");}
});
window.partyTest={D,has,stateOf,firstFive,filtered,dishOf,fromMeal};   // read by test_party_dish.js only
})();
