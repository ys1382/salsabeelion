/**
 * Halalit — canonical title + author (regenerate: node halalit/scripts/publish-canonical-books.mjs)
 * Edit source: halalit/halalit-canonical-books.json (or Owner → Canonical books tool)
 * Resolve logic mirrors halalit/scripts/canonical-book-identity.mjs
 */
(function (global) {
  var BOOKS = [
  {
    "id": "a-little-snow-fairy-sugar-haruka-aoi",
    "title": "A Little Snow Fairy Sugar",
    "author": "Haruka Aoi"
  },
  {
    "id": "alice-s-adventures-in-wonderland-and-through-the-looking-glass-lewis-car",
    "title": "Alice's Adventures in Wonderland and Through the Looking-Glass",
    "author": "Lewis Carroll"
  },
  {
    "id": "ameena-s-ramadan-diary-sara-kabil",
    "title": "Ameena's Ramadan Diary",
    "author": "Sara Kabil",
    "amazonUrl": "https://link.amazon/B04mWKfKl"
  },
  {
    "id": "are-you-my-mother-p-d-eastman",
    "title": "Are You My Mother?",
    "author": "P.D. Eastman",
    "amazonUrl": "https://link.amazon/B0fn3GMDN"
  },
  {
    "id": "artemis-fowl-eoin-colfer",
    "title": "Artemis Fowl",
    "author": "Eoin Colfer"
  },
  {
    "id": "at-first-bite-ruth-ames",
    "title": "At First Bite",
    "author": "Ruth Ames",
    "amazonUrl": "https://link.amazon/B08HTy0TD"
  },
  {
    "id": "bartholomew-and-the-oobleck-dr-seuss",
    "title": "Bartholomew and the Oobleck",
    "author": "Dr. Seuss",
    "amazonUrl": "https://link.amazon/B0bel79GH"
  },
  {
    "id": "beezus-and-ramona-beverly-cleary",
    "title": "Beezus and Ramona",
    "author": "Beverly Cleary"
  },
  {
    "id": "berenstain-bears-stan-and-jan-berenstain",
    "title": "Berenstain Bears",
    "author": "Stan and Jan Berenstain"
  },
  {
    "id": "bioluminescence-marc-zimmer",
    "title": "Bioluminescence",
    "author": "Marc Zimmer",
    "amazonUrl": "https://link.amazon/B0icS4lkp"
  },
  {
    "id": "book-scavenger-jennifer-chambliss-bertman",
    "title": "Book Scavenger",
    "author": "Jennifer Chambliss Bertman",
    "amazonUrl": "https://link.amazon/B04UQKDxt"
  },
  {
    "id": "brown-bear-brown-bear-what-do-you-see-bill-martin-jr-and-eric-carle",
    "title": "Brown Bear, Brown Bear, What Do You See?",
    "author": "Bill Martin Jr. and Eric Carle",
    "amazonUrl": "https://link.amazon/B0a0P9lih"
  },
  {
    "id": "brown-girl-dreaming-jacqueline-woodson",
    "title": "Brown Girl Dreaming",
    "author": "Jacqueline Woodson",
    "amazonUrl": "https://link.amazon/B0d471Wq0"
  },
  {
    "id": "castle-glower-jessica-day-george",
    "title": "Castle Glower",
    "author": "Jessica Day George"
  },
  {
    "id": "charlotte-s-web-e-b-white",
    "title": "Charlotte's Web",
    "author": "E.B. White"
  },
  {
    "id": "chicka-chicka-boom-boom-bill-martin-jr-and-john-archambault",
    "title": "Chicka Chicka Boom Boom",
    "author": "Bill Martin Jr. and John Archambault",
    "amazonUrl": "https://link.amazon/B05O3dG1O"
  },
  {
    "id": "chronicles-of-prydain-lloyd-alexander",
    "title": "Chronicles of Prydain",
    "author": "Lloyd Alexander"
  },
  {
    "id": "clifford-the-big-red-dog-norman-bridwell",
    "title": "Clifford the Big Red Dog",
    "author": "Norman Bridwell"
  },
  {
    "id": "cloudy-with-a-chance-of-meatballs-judi-barrett",
    "title": "Cloudy with a Chance of Meatballs",
    "author": "Judi Barrett"
  },
  {
    "id": "coraline-neil-gaiman",
    "title": "Coraline",
    "author": "Neil Gaiman",
    "amazonUrl": "https://link.amazon/B08m0AQe9"
  },
  {
    "id": "curious-george-h-a-and-margret-rey",
    "title": "Curious George",
    "author": "H.A. and Margret Rey"
  },
  {
    "id": "don-t-let-the-pigeon-drive-the-bus-mo-willems",
    "title": "Don't Let the Pigeon Drive the Bus",
    "author": "Mo Willems"
  },
  {
    "id": "dr-seuss-batch-king-s-stilts-through-butter-battle-book-dr-seuss",
    "title": "Dr. Seuss batch, King's Stilts through Butter Battle Book",
    "author": "Dr. Seuss"
  },
  {
    "id": "dr-seuss-s-sleep-book-dr-seuss",
    "title": "Dr. Seuss's Sleep Book",
    "author": "Dr. Seuss"
  },
  {
    "id": "dragons-in-a-bag-zetta-elliott",
    "title": "Dragons in a Bag",
    "author": "Zetta Elliott",
    "amazonUrl": "https://link.amazon/B09NLcnk2"
  },
  {
    "id": "echo-mountain-lauren-wolk",
    "title": "Echo Mountain",
    "author": "Lauren Wolk",
    "amazonUrl": "https://link.amazon/B08Z8wDy3"
  },
  {
    "id": "edgar-and-allan-poe-gordon-mcalpine",
    "title": "Edgar and Allan Poe",
    "author": "Gordon McAlpine"
  },
  {
    "id": "fablehaven-brandon-mull",
    "title": "Fablehaven",
    "author": "Brandon Mull",
    "amazonUrl": "https://link.amazon/B0bBfVfDq"
  },
  {
    "id": "fortunately-the-milk-neil-gaiman",
    "title": "Fortunately, the Milk",
    "author": "Neil Gaiman",
    "amazonUrl": "https://link.amazon/B028zwX3L"
  },
  {
    "id": "fox-in-socks-dr-seuss",
    "title": "Fox in Socks",
    "author": "Dr. Seuss",
    "amazonUrl": "https://link.amazon/B04GrXRYE"
  },
  {
    "id": "geronimo-stilton-series-geronimo-stilton",
    "title": "Geronimo Stilton series",
    "author": "Geronimo Stilton"
  },
  {
    "id": "goodnight-moon-margaret-wise-brown",
    "title": "Goodnight Moon",
    "author": "Margaret Wise Brown",
    "amazonUrl": "https://link.amazon/B02ER9mV3"
  },
  {
    "id": "green-deen-ibrahim-abdul-matin",
    "title": "Green Deen",
    "author": "Ibrahim Abdul-Matin",
    "amazonUrl": "https://link.amazon/B00RX9Jmr"
  },
  {
    "id": "green-eggs-and-ham-dr-seuss",
    "title": "Green Eggs and Ham",
    "author": "Dr. Seuss"
  },
  {
    "id": "guess-how-much-i-love-you-sam-mcbratney",
    "title": "Guess How Much I Love You",
    "author": "Sam McBratney",
    "amazonUrl": "https://link.amazon/B079Ud3g6"
  },
  {
    "id": "half-moon-investigations-eoin-colfer",
    "title": "Half Moon Investigations",
    "author": "Eoin Colfer",
    "amazonUrl": "https://link.amazon/B0a6VUEDy"
  },
  {
    "id": "happily-for-now-kelly-jones",
    "title": "Happily for Now",
    "author": "Kelly Jones",
    "amazonUrl": "https://link.amazon/B06H2Yyb1"
  },
  {
    "id": "happy-happy-clover-sayuri-tatsuyama",
    "title": "Happy Happy Clover",
    "author": "Sayuri Tatsuyama"
  },
  {
    "id": "harold-and-the-purple-crayon-crockett-johnson",
    "title": "Harold and the Purple Crayon",
    "author": "Crockett Johnson",
    "amazonUrl": "https://link.amazon/B06tkfDnm"
  },
  {
    "id": "harry-potter-and-the-sorcerer-s-stone-j-k-rowling",
    "title": "Harry Potter and the Sorcerer's Stone",
    "author": "J. K. Rowling"
  },
  {
    "id": "heidi-johanna-spyri",
    "title": "Heidi",
    "author": "Johanna Spyri",
    "amazonUrl": "https://link.amazon/B04vqX8Ih"
  },
  {
    "id": "henry-huggins-beverly-cleary",
    "title": "Henry Huggins",
    "author": "Beverly Cleary"
  },
  {
    "id": "hop-on-pop-dr-seuss",
    "title": "Hop on Pop",
    "author": "Dr. Seuss"
  },
  {
    "id": "horton-hears-a-who-dr-seuss",
    "title": "Horton Hears a Who!",
    "author": "Dr. Seuss",
    "amazonUrl": "https://link.amazon/B0bQdJ6bf"
  },
  {
    "id": "if-i-ran-the-circus-dr-seuss",
    "title": "If I Ran the Circus",
    "author": "Dr. Seuss"
  },
  {
    "id": "if-i-ran-the-zoo-dr-seuss",
    "title": "If I Ran the Zoo",
    "author": "Dr. Seuss"
  },
  {
    "id": "james-and-the-giant-peach-roald-dahl",
    "title": "James and the Giant Peach",
    "author": "Roald Dahl"
  },
  {
    "id": "love-you-forever-robert-munsch",
    "title": "Love You Forever",
    "author": "Robert Munsch",
    "amazonUrl": "https://link.amazon/B045mCTFl"
  },
  {
    "id": "manatee-summer-evan-griffith",
    "title": "Manatee Summer",
    "author": "Evan Griffith"
  },
  {
    "id": "matilda-roald-dahl",
    "title": "Matilda",
    "author": "Roald Dahl"
  },
  {
    "id": "mrs-smith-s-spy-school-for-girls-beth-mcmullen",
    "title": "Mrs. Smith's Spy School for Girls",
    "author": "Beth McMullen"
  },
  {
    "id": "oh-the-places-you-ll-go-dr-seuss",
    "title": "Oh, the Places You'll Go!",
    "author": "Dr. Seuss",
    "amazonUrl": "https://link.amazon/B0haMoz6U"
  },
  {
    "id": "one-fish-two-fish-red-fish-blue-fish-dr-seuss",
    "title": "One Fish Two Fish Red Fish Blue Fish",
    "author": "Dr. Seuss"
  },
  {
    "id": "pax-sara-pennypacker",
    "title": "Pax",
    "author": "Sara Pennypacker"
  },
  {
    "id": "pay-attention-carter-jones-gary-d-schmidt",
    "title": "Pay Attention, Carter Jones",
    "author": "Gary D. Schmidt"
  },
  {
    "id": "piper-mccloud-victoria-forester",
    "title": "Piper McCloud",
    "author": "Victoria Forester"
  },
  {
    "id": "ramona-and-her-father-beverly-cleary",
    "title": "Ramona and Her Father",
    "author": "Beverly Cleary"
  },
  {
    "id": "ramona-quimby-beverly-cleary",
    "title": "Ramona Quimby",
    "author": "Beverly Cleary"
  },
  {
    "id": "ribsy-beverly-cleary",
    "title": "Ribsy",
    "author": "Beverly Cleary"
  },
  {
    "id": "savvy-ingrid-law",
    "title": "Savvy",
    "author": "Ingrid Law",
    "amazonUrl": "https://link.amazon/B0ggrgBQ9"
  },
  {
    "id": "seekers-of-the-wild-realm-alexandra-ott",
    "title": "Seekers of the Wild Realm",
    "author": "Alexandra Ott",
    "amazonUrl": "https://link.amazon/B0hV5XKTj"
  },
  {
    "id": "snow-and-rose-emily-winfield-martin",
    "title": "Snow and Rose",
    "author": "Emily Winfield Martin"
  },
  {
    "id": "spark-sarah-beth-durst",
    "title": "Spark",
    "author": "Sarah Beth Durst",
    "amazonUrl": "https://link.amazon/B0ibeHueP"
  },
  {
    "id": "spark-chris-baron",
    "title": "Spark",
    "author": "Chris Baron",
    "amazonUrl": "https://link.amazon/B05TCvGv3"
  },
  {
    "id": "spirit-animals-scholastic",
    "title": "Spirit Animals",
    "author": "Scholastic"
  },
  {
    "id": "squire-knight-scott-chantler",
    "title": "Squire & Knight",
    "author": "Scott Chantler"
  },
  {
    "id": "the-500-hats-of-bartholomew-cubbins-dr-seuss",
    "title": "The 500 Hats of Bartholomew Cubbins",
    "author": "Dr. Seuss"
  },
  {
    "id": "the-berenstain-bears-and-the-messy-room-stan-and-jan-berenstain",
    "title": "The Berenstain Bears and the Messy Room",
    "author": "Stan and Jan Berenstain",
    "amazonUrl": "https://link.amazon/B08HY4dAd"
  },
  {
    "id": "the-bfg-roald-dahl",
    "title": "The BFG",
    "author": "Roald Dahl"
  },
  {
    "id": "the-call-of-the-wild-jack-london",
    "title": "The Call of the Wild",
    "author": "Jack London"
  },
  {
    "id": "the-cat-in-the-hat-dr-seuss",
    "title": "The Cat in the Hat",
    "author": "Dr. Seuss"
  },
  {
    "id": "the-cat-in-the-hat-comes-back-dr-seuss",
    "title": "The Cat in the Hat Comes Back",
    "author": "Dr. Seuss",
    "amazonUrl": "https://link.amazon/B0eCAgRY1"
  },
  {
    "id": "the-enormous-crocodile-roald-dahl",
    "title": "The Enormous Crocodile",
    "author": "Roald Dahl",
    "amazonUrl": "https://link.amazon/B0fMdGsCq"
  },
  {
    "id": "the-fancy-nancy-series-jane-o-connor",
    "title": "The Fancy Nancy series",
    "author": "Jane O'Connor"
  },
  {
    "id": "the-gilded-girl-duology-alyssa-colman",
    "title": "The Gilded Girl duology",
    "author": "Alyssa Colman",
    "amazonUrl": "https://link.amazon/B01TeoHmH"
  },
  {
    "id": "the-giraffe-and-the-pelly-and-me-roald-dahl",
    "title": "The Giraffe and the Pelly and Me",
    "author": "Roald Dahl",
    "amazonUrl": "https://link.amazon/B0eJoYjHD"
  },
  {
    "id": "the-girl-and-the-witch-s-garden-erin-bowman",
    "title": "The Girl and the Witch's Garden",
    "author": "Erin Bowman",
    "amazonUrl": "https://link.amazon/B01TjckIa"
  },
  {
    "id": "the-girl-who-drank-the-moon-kelly-barnhill",
    "title": "The Girl Who Drank the Moon",
    "author": "Kelly Barnhill",
    "amazonUrl": "https://link.amazon/B0eGBGtKB"
  },
  {
    "id": "the-girl-with-the-silver-eyes-willo-davis-roberts",
    "title": "The Girl with the Silver Eyes",
    "author": "Willo Davis Roberts"
  },
  {
    "id": "the-giving-tree-and-where-the-sidewalk-ends-shel-silverstein",
    "title": "The Giving Tree and Where the Sidewalk Ends",
    "author": "Shel Silverstein"
  },
  {
    "id": "the-graveyard-book-neil-gaiman",
    "title": "The Graveyard Book",
    "author": "Neil Gaiman"
  },
  {
    "id": "the-hobbit-j-r-r-tolkien",
    "title": "The Hobbit",
    "author": "J. R. R. Tolkien"
  },
  {
    "id": "the-land-of-roar-jenny-mclachlan",
    "title": "The Land of Roar",
    "author": "Jenny McLachlan",
    "amazonUrl": "https://link.amazon/B0daAYYVn"
  },
  {
    "id": "the-last-bear-hannah-gold",
    "title": "The Last Bear",
    "author": "Hannah Gold",
    "amazonUrl": "https://link.amazon/B02hMIach"
  },
  {
    "id": "the-lion-the-witch-and-the-wardrobe-c-s-lewis",
    "title": "The Lion, the Witch and the Wardrobe",
    "author": "C. S. Lewis"
  },
  {
    "id": "the-little-engine-that-could-watty-piper",
    "title": "The Little Engine That Could",
    "author": "Watty Piper",
    "amazonUrl": "https://link.amazon/B089e4tRM"
  },
  {
    "id": "the-lorax-dr-seuss",
    "title": "The Lorax",
    "author": "Dr. Seuss"
  },
  {
    "id": "the-magic-finger-roald-dahl",
    "title": "The Magic Finger",
    "author": "Roald Dahl",
    "amazonUrl": "https://link.amazon/B00uw9tHq"
  },
  {
    "id": "the-magic-school-bus-original-series-joanna-cole",
    "title": "The Magic School Bus (original series)",
    "author": "Joanna Cole",
    "alsoTitles": [
      "The Magic School Bus"
    ]
  },
  {
    "id": "the-prince-of-nowhere-rochelle-hassan",
    "title": "The Prince of Nowhere",
    "author": "Rochelle Hassan",
    "amazonUrl": "https://link.amazon/B0cjZ4LES"
  },
  {
    "id": "the-rainbow-fish-marcus-pfister",
    "title": "The Rainbow Fish",
    "author": "Marcus Pfister"
  },
  {
    "id": "the-rose-legacy-jessica-day-george",
    "title": "The Rose Legacy",
    "author": "Jessica Day George",
    "amazonUrl": "https://link.amazon/B0dRnn1Sx"
  },
  {
    "id": "the-sneetches-and-other-stories-dr-seuss",
    "title": "The Sneetches and Other Stories",
    "author": "Dr. Seuss",
    "amazonUrl": "https://link.amazon/B0dt6sY5o"
  },
  {
    "id": "the-twits-roald-dahl",
    "title": "The Twits",
    "author": "Roald Dahl"
  },
  {
    "id": "the-two-princesses-of-bamarre-gail-carson-levine",
    "title": "The Two Princesses of Bamarre",
    "author": "Gail Carson Levine"
  },
  {
    "id": "the-unicorn-quest-trilogy-kamilla-benko",
    "title": "The Unicorn Quest trilogy",
    "author": "Kamilla Benko",
    "amazonUrl": "https://link.amazon/B00SsCyf4"
  },
  {
    "id": "the-unwanteds-lisa-mcmann",
    "title": "The Unwanteds",
    "author": "Lisa McMann"
  },
  {
    "id": "the-very-busy-spider-eric-carle",
    "title": "The Very Busy Spider",
    "author": "Eric Carle",
    "amazonUrl": "https://link.amazon/B0ijjS2jU"
  },
  {
    "id": "the-very-hungry-caterpillar-eric-carle",
    "title": "The Very Hungry Caterpillar",
    "author": "Eric Carle"
  },
  {
    "id": "the-witches-roald-dahl",
    "title": "The Witches",
    "author": "Roald Dahl"
  },
  {
    "id": "the-wolf-princess-cathryn-constable",
    "title": "The Wolf Princess",
    "author": "Cathryn Constable"
  },
  {
    "id": "this-changes-everything-naomi-klein",
    "title": "This Changes Everything",
    "author": "Naomi Klein"
  },
  {
    "id": "tidesong-wendy-xu",
    "title": "Tidesong",
    "author": "Wendy Xu"
  },
  {
    "id": "to-kill-a-mockingbird-harper-lee",
    "title": "To Kill a Mockingbird",
    "author": "Harper Lee",
    "amazonUrl": "https://link.amazon/B07eBvJSz"
  },
  {
    "id": "unicorn-school-linda-chapman",
    "title": "Unicorn School",
    "author": "Linda Chapman"
  },
  {
    "id": "where-the-wild-things-are-maurice-sendak",
    "title": "Where the Wild Things Are",
    "author": "Maurice Sendak",
    "amazonUrl": "https://link.amazon/B0h43jxah"
  },
  {
    "id": "where-s-spot-eric-hill",
    "title": "Where's Spot?",
    "author": "Eric Hill"
  },
  {
    "id": "white-fang-jack-london",
    "title": "White Fang",
    "author": "Jack London"
  },
  {
    "id": "wild-rescuers-stacyplays",
    "title": "Wild Rescuers",
    "author": "StacyPlays"
  },
  {
    "id": "wing-claw-linda-sue-park",
    "title": "Wing & Claw",
    "author": "Linda Sue Park"
  },
  {
    "id": "winnie-the-pooh-a-a-milne",
    "title": "Winnie-the-Pooh",
    "author": "A.A. Milne"
  },
  {
    "id": "wonder-light-unicorns-of-the-mist-r-r-russell",
    "title": "Wonder Light / Unicorns of the Mist",
    "author": "R.R. Russell",
    "amazonUrl": "https://link.amazon/B0ikD69PK"
  },
  {
    "id": "yertle-the-turtle-and-other-stories-dr-seuss",
    "title": "Yertle the Turtle and Other Stories",
    "author": "Dr. Seuss",
    "amazonUrl": "https://link.amazon/B0fv3X2ua"
  }
];

  function normPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function bookKey(title, author) {
    return normPart(title) + "|" + normPart(author);
  }

  function authorTokens(author) {
    return normPart(author)
      .split(" ")
      .filter(function (w) {
        return w.length >= 2;
      });
  }

  function authorsMatch(want, have) {
    var q = normPart(want);
    var h = normPart(have);
    if (!q || !h) return !q && !h;
    if (q === h) return true;
    if (h.indexOf(q) !== -1 || q.indexOf(h) !== -1) return true;
    var qTok = authorTokens(want);
    var hTok = authorTokens(have);
    var qLast = qTok.length ? qTok[qTok.length - 1] : "";
    var hLast = hTok.length ? hTok[hTok.length - 1] : "";
    return qLast.length >= 3 && qLast === hLast;
  }

  var byExact = Object.create(null);
  var byTitle = Object.create(null);
  var byAlsoTitle = Object.create(null);
  for (var i = 0; i < BOOKS.length; i++) {
    var b = BOOKS[i];
    byExact[bookKey(b.title, b.author || "")] = b;
    var tk = normPart(b.title);
    if (!byTitle[tk]) byTitle[tk] = [];
    byTitle[tk].push(b);
    var alts = b.alsoTitles || [];
    for (var a = 0; a < alts.length; a++) {
      var ak = normPart(alts[a]);
      if (!ak) continue;
      if (!byAlsoTitle[ak]) byAlsoTitle[ak] = [];
      byAlsoTitle[ak].push(b);
    }
  }

  function candidatesForTitle(title) {
    var tk = normPart(title);
    var list = (byTitle[tk] || []).concat(byAlsoTitle[tk] || []);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length; i++) {
      var id = list[i].id || bookKey(list[i].title, list[i].author);
      if (seen[id]) continue;
      seen[id] = true;
      out.push(list[i]);
    }
    return out;
  }

  function resolve(title, author) {
    var t = String(title || "").trim();
    var inputAuthor = String(author || "").trim();
    if (!t) return null;
    var ex = byExact[bookKey(t, inputAuthor)];
    if (ex) return { title: t, author: ex.author || inputAuthor, book: ex, ambiguous: false };
    var candidates = candidatesForTitle(t);
    if (!candidates.length) return { title: t, author: inputAuthor, book: null, ambiguous: false };
    if (inputAuthor) {
      var matched = [];
      for (var j = 0; j < candidates.length; j++) {
        if (authorsMatch(inputAuthor, candidates[j].author)) matched.push(candidates[j]);
      }
      if (matched.length === 1) {
        return { title: t, author: matched[0].author || inputAuthor, book: matched[0], ambiguous: false };
      }
      if (matched.length > 1) return { title: t, author: inputAuthor, book: null, ambiguous: true };
    }
    if (candidates.length === 1) {
      return { title: t, author: candidates[0].author || inputAuthor, book: candidates[0], ambiguous: false };
    }
    return { title: t, author: inputAuthor, book: null, ambiguous: true };
  }

  function authorForTitle(title) {
    var r = resolve(title, "");
    return r && r.author ? r.author : "";
  }

  function recordFor(title, author) {
    var r = resolve(title, author);
    return r && r.book ? r.book : null;
  }

  global.HalalitCanonicalBooks = {
    books: BOOKS,
    resolve: resolve,
    authorForTitle: authorForTitle,
    recordFor: recordFor,
  };
})(typeof window !== "undefined" ? window : this);
