/**
 * Halalit — canonical catalog pins for famous titles (Bookcheck, library enrich, Book Quest).
 * When the reader types the core title only, narrow Open Library hits to the main novel/book.
 * If they type a longer title (e.g. "… coloring book"), do not narrow — they asked for that edition.
 */
(function (global) {
  function normKey(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function normalizeOlTitle(doc) {
    var t = doc && doc.title;
    if (Array.isArray(t)) return String(t[0] || "").trim();
    return String(t || "").trim();
  }

  function authorLine(doc) {
    var names = doc && doc.author_name;
    return names && names.length ? names.join(", ") : "";
  }

  /** Reader spelled out a non-main edition in the search box — show full catalog list. */
  var VARIANT_IN_QUERY_RE =
    /\bcoloring\b|\bcolouring\b|\bactivity\s+book\b|\bworkbook\b|\bstudy\s+guide\b|\bsparknotes\b|\bcliffsnotes\b|\baudiobook\b|\bfilm\s+comic\b|\bpicture\s+book\b|\bgraphic\s+novel\b|\bcomic\s+adaptation\b|\bart\s+of\b|\bsketchbook\b|\bart\s+book\b|\bhow\s+to\s+draw\b|\bmanga\b|\bgraphic\s+novel\s+adaptation\b/i;

  /** Catalog row is a tie-in / art book / comic — not the main novel for a pin. */
  var NON_MAIN_DOC_TITLE_RE =
    /\bcoloring\b|\bcolouring\b|\bactivity\s+book\b|\bworkbook\b|\bstudy\s+guide\b|\baudiobook\b|\bfilm\s+comic\b|\bfilm\s+comics\b|\bpicture\s+book\b|\bgraphic\s+novel\b|\bcomic\s+adaptation\b|\bthe\s+art\s+of\b|\bsketchbook\b|\bart\s+book\b|\bvolume\s+\d+\b|\bvol\.?\s*\d+\b|\bpaperback,\s*reprint\b|\bby\s+hayao\s+miyazaki\b|\bmagazine\b|\bjournal\b|\bcompanion\b|\bcritical\s+essay\b|\banalysis\s+of\b|\bmuggle\b|\bcollector'?s\b|\bbehind\s+the\s+scenes\b/i;

  /**
   * @typedef {object} CatalogPin
   * @property {string} id
   * @property {string} queryExactNorm — normalized query must equal this (core title only)
   * @property {string} [docTitleExactNorm] — catalog row title must equal this
   * @property {string} authorNeedle — substring required in author line (normalized)
   * @property {boolean} [requireAuthorNeedle] — pin only when query author matches authorNeedle
   * @property {RegExp} [authorExcludeRe]
   * @property {RegExp} [rejectDocTitleRe] — never pick these catalog rows for this pin
   * @property {string[]} [altDocTitleNorms] — other normalized titles (e.g. foreign edition names)
   * @property {string[]} [preferWorkKeys] — Open Library /works/… keys, best first
   * @property {number} [preferCoverI] — Open Library cover id when a newer reprint is not in the search batch
   * @property {string[]} [preferIsbns] — ISBNs for a recent reprint; tried before cover_i when set
   */

  /** @type {CatalogPin[]} */
  var PINS = [
    {
      id: "heidi",
      queryExactNorm: "heidi",
      docTitleExactNorm: "heidi",
      authorNeedle: "spyri",
      authorExcludeRe: /abridged|retold|adaptation|picture book|coloring/i,
    },
    {
      id: "fablehaven",
      queryExactNorm: "fablehaven",
      docTitleExactNorm: "fablehaven",
      authorNeedle: "mull",
      authorExcludeRe: /cookbook|imagination|caretaker/i,
    },
    {
      id: "kiki-delivery-service",
      queryExactNorm: "kiki s delivery service",
      docTitleExactNorm: "kiki s delivery service",
      authorNeedle: "kadono",
      authorExcludeRe: /miyazaki|oniki|animejyu|studio ghibli|je park|sumino/i,
      preferWorkKeys: ["/works/OL26649W", "/works/OL20760219W", "/works/OL39182246W"],
    },
    {
      id: "inkheart",
      queryExactNorm: "inkheart",
      docTitleExactNorm: "inkheart",
      authorNeedle: "funke",
      requireAuthorNeedle: true,
      authorExcludeRe: /sander|mason|herman|adaptation|film/i,
      rejectDocTitleRe: /\bankheart\s+4\b/i,
      altDocTitleNorms: ["tintenherz"],
      preferWorkKeys: ["/works/OL941669W"],
    },
    {
      id: "ramona-quimby",
      queryExactNorm: "ramona quimby",
      docTitleExactNorm: "ramona quimby age 8",
      authorNeedle: "cleary",
      authorExcludeRe: /adaptation|picture book|coloring/i,
      rejectDocTitleRe:
        /\bcomplete\b|\bcollection\b|\bnovels\s*\(|\bseries\b|\bdiary\b|\bart\s+of\b|\bmeet\b|\bnovel[\s-]?ties\b|\bstudy\s+guide\b|\bbook\s+guide\b|\bbeverly\s+cleary's\b/i,
      preferWorkKeys: ["/works/OL43423017W", "/works/OL151947W"],
      preferIsbns: ["9780062453273", "0062453270"],
      preferCoverI: 10789433,
    },
    {
      id: "ramona-and-her-father",
      queryExactNorm: "ramona and her father",
      docTitleExactNorm: "ramona and her father",
      authorNeedle: "cleary",
      authorExcludeRe: /adaptation|picture book|coloring/i,
      rejectDocTitleRe: /\bcomplete\b|\bcollection\b|\bnovels\s*\(|\bseries\b|\bbeezus\b/i,
      preferWorkKeys: ["/works/OL151989W"],
      preferCoverI: 10582568,
    },
    {
      id: "beezus-and-ramona",
      queryExactNorm: "beezus and ramona",
      docTitleExactNorm: "beezus and ramona",
      authorNeedle: "cleary",
      authorExcludeRe: /adaptation|picture book|coloring/i,
      rejectDocTitleRe:
        /\bcomplete\b|\bcollection\b|\bnovels\s*\(|\bbest\s+of\b|\bnovel[\s-]?ties\b|\bstudy\s+guide\b/i,
      preferWorkKeys: ["/works/OL151996W"],
      preferIsbns: ["9780062804235", "0062804235", "9780545357777", "0545357772"],
      preferCoverI: 15087592,
    },
    {
      id: "tripods",
      queryExactNorm: "tripods",
      docTitleExactNorm: "the white mountains",
      authorNeedle: "christopher",
      altDocTitleNorms: ["white mountains"],
      rejectDocTitleRe: /\bcomplete\b|\bcollection\b|\bboxed\b|\bset\b|\bcompanion\b/i,
    },
    {
      id: "tripods-the",
      queryExactNorm: "the tripods",
      docTitleExactNorm: "the white mountains",
      authorNeedle: "christopher",
      altDocTitleNorms: ["white mountains"],
      rejectDocTitleRe: /\bcomplete\b|\bcollection\b|\bboxed\b|\bset\b/i,
    },
    {
      id: "white-mountains",
      queryExactNorm: "the white mountains",
      docTitleExactNorm: "the white mountains",
      authorNeedle: "christopher",
      altDocTitleNorms: ["white mountains"],
    },
    {
      id: "harry-potter-sorcerers-stone",
      queryExactNorm: "harry potter and the sorcerer s stone",
      docTitleExactNorm: "harry potter and the sorcerer s stone",
      authorNeedle: "rowling",
      authorExcludeRe: /adaptation|study|coloring|magazine|muggle|companion/i,
      rejectDocTitleRe: /magazine|muggle|companion|critical|analysis|guide|essay|collector/i,
      altDocTitleNorms: ["harry potter and the philosopher s stone"],
      preferIsbns: ["9780590353427", "059035342X", "9781338596702"],
      preferCoverI: 8739161,
    },
    {
      id: "jinx",
      queryExactNorm: "jinx",
      docTitleExactNorm: "jinx",
      authorNeedle: "blackwood",
      authorExcludeRe: /cabot|meg\s*cabot/i,
      rejectDocTitleRe: /\bgraphic\b|\bcomic\b/i,
      preferIsbns: ["9780062129901", "0062129900"],
      preferCoverI: 7222246,
    },
    {
      id: "this-totally-bites",
      queryExactNorm: "this totally bites",
      docTitleExactNorm: "this totally bites",
      authorNeedle: "ames",
      authorExcludeRe: /friedman/i,
      altDocTitleNorms: ["this totally bites poison apple 2"],
      preferCoverI: 10545226,
    },
    /* AUTO-PINS-START — regenerate: node halalit/scripts/build-home-cover-art.mjs */
    {
      id: "auto-the-hobbit",
      queryExactNorm: "the hobbit",
      docTitleExactNorm: "the hobbit",
      authorNeedle: "tolkien",
      preferIsbns: ["2267011271","061815082X","9783608938180"],
      preferCoverI: 14627509,
    },
    {
      id: "auto-charlotte-s-web",
      queryExactNorm: "charlotte s web",
      docTitleExactNorm: "charlotte s web",
      authorNeedle: "white",
      preferIsbns: ["0606026282","9780606045551","8408166107"],
      preferCoverI: 8461797,
    },
    {
      id: "auto-the-girl-who-drank-the-moon",
      queryExactNorm: "the girl who drank the moon",
      docTitleExactNorm: "the girl who drank the moon",
      authorNeedle: "barnhill",
      preferIsbns: ["161620978X","9781616206567","1501935577"],
      preferCoverI: 7903958,
    },
    {
      id: "auto-the-lion-the-witch-and-the-wardrobe",
      queryExactNorm: "the lion the witch and the wardrobe",
      docTitleExactNorm: "the lion the witch and the wardrobe",
      authorNeedle: "lewis",
      preferIsbns: ["710506661X","0001035428","8420448664"],
      preferCoverI: 8441376,
    },
    {
      id: "auto-ameena-s-ramadan-diary",
      queryExactNorm: "ameena s ramadan diary",
      docTitleExactNorm: "ameena s ramadan diary",
      authorNeedle: "kabil",
      preferCoverI: 10874682,
    },
    {
      id: "auto-where-the-wild-things-are",
      queryExactNorm: "where the wild things are",
      docTitleExactNorm: "where the wild things are",
      authorNeedle: "sendak",
      preferIsbns: ["9650717935","9789650717933"],
      preferCoverI: 15632197,
    },
    {
      id: "auto-the-berenstain-bears-and-the-messy-room",
      queryExactNorm: "the berenstain bears and the messy room",
      docTitleExactNorm: "the berenstain bears and the messy room",
      authorNeedle: "berenstain",
      preferCoverI: 15427057,
    },
    {
      id: "auto-fortunately-the-milk",
      queryExactNorm: "fortunately the milk",
      docTitleExactNorm: "fortunately the milk",
      authorNeedle: "gaiman",
      preferIsbns: ["9780062295156","0062224093","9788364297090"],
      preferCoverI: 7347553,
    },
    {
      id: "auto-spirit-animals",
      queryExactNorm: "spirit animals",
      docTitleExactNorm: "wild born",
      authorNeedle: "scholastic",
      preferCoverI: 9395674,
    },
    {
      id: "auto-chronicles-of-prydain",
      queryExactNorm: "chronicles of prydain",
      docTitleExactNorm: "chronicles of prydain",
      authorNeedle: "alexander",
      preferIsbns: ["9780030074318","9781250000934","0805082743"],
      preferCoverI: 8726016,
    },
    {
      id: "auto-artemis-fowl",
      queryExactNorm: "artemis fowl",
      docTitleExactNorm: "artemis fowl",
      authorNeedle: "colfer",
      preferIsbns: ["8497939204","9788484411154","9758733001"],
      preferCoverI: 10212689,
    },
    {
      id: "auto-green-deen",
      queryExactNorm: "green deen",
      docTitleExactNorm: "green deen",
      authorNeedle: "matin",
      preferIsbns: ["1605094641","1605099465","1282885502"],
      preferCoverI: 9883193,
    },
    {
      id: "auto-to-kill-a-mockingbird",
      queryExactNorm: "to kill a mockingbird",
      docTitleExactNorm: "to kill a mockingbird",
      authorNeedle: "lee",
      preferIsbns: ["1572701900","9788429774498","1435132416"],
      preferCoverI: 14351077,
    },
    {
      id: "auto-pax",
      queryExactNorm: "pax",
      docTitleExactNorm: "pax",
      authorNeedle: "pennypacker",
      preferIsbns: ["0062972774","0062377035","9780062377036"],
      preferCoverI: 7442551,
    },
    {
      id: "auto-the-lorax",
      queryExactNorm: "the lorax",
      docTitleExactNorm: "the lorax",
      authorNeedle: "seuss",
      preferIsbns: ["0007305826","9990031339","9780525707318"],
      preferCoverI: 422253,
    },
    {
      id: "auto-guess-how-much-i-love-you",
      queryExactNorm: "guess how much i love you",
      docTitleExactNorm: "guess how much i love you",
      authorNeedle: "mcbratney",
      preferIsbns: ["0763674486","0763628522","9780763619428"],
      preferCoverI: 13282906,
    },
    {
      id: "auto-winnie-the-pooh",
      queryExactNorm: "winnie the pooh",
      docTitleExactNorm: "winnie the pooh",
      authorNeedle: "milne",
      preferIsbns: ["1405224525","9780613825177","9780525467564"],
      preferCoverI: 8610816,
    },
    {
      id: "auto-matilda",
      queryExactNorm: "matilda",
      docTitleExactNorm: "matilda",
      authorNeedle: "dahl",
      preferIsbns: ["1447925661","075406509X","9696627017"],
      preferCoverI: 12889769,
    },
    {
      id: "auto-echo-mountain",
      queryExactNorm: "echo mountain",
      docTitleExactNorm: "echo mountain",
      authorNeedle: "wolk",
      preferIsbns: ["9798855147063","9788379660711","9780593155813"],
      preferCoverI: 15090585,
    },
    {
      id: "auto-pay-attention-carter-jones",
      queryExactNorm: "pay attention carter jones",
      docTitleExactNorm: "pay attention carter jones",
      authorNeedle: "schmidt",
      preferIsbns: ["1783448059","9780544790858","1328526917"],
      preferCoverI: 8795096,
    },
    {
      id: "auto-snow-and-rose",
      queryExactNorm: "snow and rose",
      docTitleExactNorm: "snow rose",
      authorNeedle: "martin",
      preferCoverI: 10220115,
    },
    {
      id: "auto-the-last-bear",
      queryExactNorm: "the last bear",
      docTitleExactNorm: "last bear",
      authorNeedle: "gold",
      preferCoverI: 13143857,
    },
    {
      id: "auto-manatee-summer",
      queryExactNorm: "manatee summer",
      docTitleExactNorm: "manatee summer",
      authorNeedle: "griffith",
      preferIsbns: ["9780063094925","9780063094918","9780063094932"],
      preferCoverI: 12824169,
    },
    {
      id: "auto-spark",
      queryExactNorm: "spark",
      docTitleExactNorm: "spark",
      authorNeedle: "durst",
      preferIsbns: ["0358206383","9781536464726","9781328639882"],
      preferCoverI: 8797001,
    },
    {
      id: "auto-watership-down",
      queryExactNorm: "watership down",
      docTitleExactNorm: "watership down",
      authorNeedle: "adams",
      preferIsbns: ["1441737472","9780708980125","9780141186665"],
      preferCoverI: 6450196,
    },
    {
      id: "auto-the-magic-school-bus",
      queryExactNorm: "the magic school bus",
      docTitleExactNorm: "the magic school bus",
      authorNeedle: "x",
      preferIsbns: ["9573246309","9781442005877","0862727901"],
      preferCoverI: 383710,
    },
    {
      id: "auto-happy-happy-clover",
      queryExactNorm: "happy happy clover",
      docTitleExactNorm: "happy happy clover",
      authorNeedle: "tatsuyama",
      preferIsbns: ["1421526565","9781421526560"],
      preferCoverI: 7555593,
    },
    {
      id: "auto-the-animal-healer",
      queryExactNorm: "the animal healer",
      docTitleExactNorm: "the last leopard",
      authorNeedle: "john",
      preferIsbns: ["1842556673","9781101012734","1842555340"],
      preferCoverI: 7895789,
    },
    {
      id: "auto-how-to-change-everything",
      queryExactNorm: "how to change everything",
      docTitleExactNorm: "how to change everything",
      authorNeedle: "klein",
      preferIsbns: ["1534474536","0241492955","0241492912"],
      preferCoverI: 10693369,
    },
    {
      id: "auto-this-changes-everything",
      queryExactNorm: "this changes everything",
      docTitleExactNorm: "this changes everything",
      authorNeedle: "klein",
      preferIsbns: ["9781451697384","2330047843","9781451697391"],
      preferCoverI: 7306100,
    },
    {
      id: "auto-the-magic-finger",
      queryExactNorm: "the magic finger",
      docTitleExactNorm: "the magic finger",
      authorNeedle: "dahl",
      preferIsbns: ["0606027343","9780060213817","9788420470993"],
      preferCoverI: 9158800,
    },
    {
      id: "auto-seekers-of-the-wild-realm",
      queryExactNorm: "seekers of the wild realm",
      docTitleExactNorm: "seekers of the wild realm",
      authorNeedle: "ott",
      preferIsbns: ["1534438602","9798855100808","9781534438606"],
      preferCoverI: 10880653,
    },
    {
      id: "auto-castle-glower",
      queryExactNorm: "castle glower",
      docTitleExactNorm: "tuesdays at the castle",
      authorNeedle: "george",
      preferCoverI: 8612355,
    },
    {
      id: "auto-piper-mccloud",
      queryExactNorm: "piper mccloud",
      docTitleExactNorm: "the girl who could fly piper mccloud 1",
      authorNeedle: "forester",
      preferIsbns: ["0312374623","9780312374624"],
      preferCoverI: 7247900,
    },
    {
      id: "auto-guess-how-much-i-love-you",
      queryExactNorm: "guess how much i love you",
      docTitleExactNorm: "guess how much i love you",
      authorNeedle: "x",
      preferIsbns: ["0763674486","0763628522","9780763619428"],
      preferCoverI: 13282906,
    },
    {
      id: "auto-love-you-forever",
      queryExactNorm: "love you forever",
      docTitleExactNorm: "love you forever",
      authorNeedle: "x",
      preferIsbns: ["8995048921","0812469496","9785554587412"],
      preferCoverI: 772161,
    },
    {
      id: "auto-hop-on-pop",
      queryExactNorm: "hop on pop",
      docTitleExactNorm: "hop on pop",
      authorNeedle: "seuss",
      preferIsbns: ["0001711180","0583324215","9780001720657"],
      preferCoverI: 254551,
    },
    {
      id: "auto-are-you-my-mother",
      queryExactNorm: "are you my mother",
      docTitleExactNorm: "are you my mother",
      authorNeedle: "x",
      preferIsbns: ["9781484471098","9780001718128","9780679890478"],
      preferCoverI: 254626,
    },
    {
      id: "auto-the-witches",
      queryExactNorm: "the witches",
      docTitleExactNorm: "the witches",
      authorNeedle: "dahl",
      preferIsbns: ["9782070576975","9748680517","0756982294"],
      preferCoverI: 12374442,
    },
    {
      id: "auto-airman",
      queryExactNorm: "airman",
      docTitleExactNorm: "airman",
      authorNeedle: "colfer",
      preferIsbns: ["0141908882","9780141322216","9780141808550"],
      preferCoverI: 2815335,
    },
    {
      id: "auto-at-first-bite",
      queryExactNorm: "at first bite",
      docTitleExactNorm: "at first bite",
      authorNeedle: "ames",
      preferIsbns: ["9780606232364","9780545324878","0545324874"],
      preferCoverI: 10406232,
    },
    {
      id: "auto-gregor-the-overlander",
      queryExactNorm: "gregor the overlander",
      docTitleExactNorm: "gregor the overlander",
      authorNeedle: "collins",
      preferIsbns: ["9781417637676","9780439678131","1546148124"],
      preferCoverI: 8345963,
    },
    {
      id: "auto-wonder",
      queryExactNorm: "wonder",
      docTitleExactNorm: "wonder",
      authorNeedle: "palacio",
      preferIsbns: ["8378859428","9780141378244","9782265097384"],
      preferCoverI: 8223160,
    },
    {
      id: "auto-hatchet",
      queryExactNorm: "hatchet",
      docTitleExactNorm: "hatchet",
      authorNeedle: "paulsen",
      preferIsbns: ["9780075405955","9781874703143","1416936475"],
      preferCoverI: 11240448,
    },
    {
      id: "auto-anne-of-green-gables",
      queryExactNorm: "anne of green gables",
      docTitleExactNorm: "anne of green gables",
      authorNeedle: "montgomery",
      preferIsbns: ["9780439295772","0007925395","9798682044382"],
      preferCoverI: 14641084,
    },
    {
      id: "auto-the-bfg",
      queryExactNorm: "the bfg",
      docTitleExactNorm: "the bfg",
      authorNeedle: "dahl",
      preferIsbns: ["0756982332","9188876519","1338138901"],
      preferCoverI: 9176033,
    },
    {
      id: "auto-savvy",
      queryExactNorm: "savvy",
      docTitleExactNorm: "savvy",
      authorNeedle: "law",
      preferIsbns: ["0803733062","0141918055","9780803733060"],
      preferCoverI: 10656690,
    },
    {
      id: "auto-artemis-fowl",
      queryExactNorm: "artemis fowl",
      docTitleExactNorm: "artemis fowl",
      authorNeedle: "x",
      preferIsbns: ["8497939204","9788484411154","9758733001"],
      preferCoverI: 10212689,
    },
    {
      id: "auto-amulet",
      queryExactNorm: "amulet",
      docTitleExactNorm: "amulet",
      authorNeedle: "kibuishi",
      preferIsbns: ["9780606264990","1643102591","9782355741173"],
      preferCoverI: 8959585,
    },
    {
      id: "auto-wild-rescuers",
      queryExactNorm: "wild rescuers",
      docTitleExactNorm: "wild rescuers",
      authorNeedle: "stacyplays",
      preferIsbns: ["0062912747","0062960776","006293967X"],
      preferCoverI: 8797477,
    },
    {
      id: "auto-berenstain-bears",
      queryExactNorm: "berenstain bears",
      docTitleExactNorm: "berenstain bears",
      authorNeedle: "x",
      preferIsbns: ["9780310720997","0310720990"],
      preferCoverI: 7903996,
    },
    {
      id: "auto-the-berenstain-bears-and-the-papa-s-day-surprise",
      queryExactNorm: "the berenstain bears and the papa s day surprise",
      docTitleExactNorm: "berenstain bears and the papa s day surprise",
      authorNeedle: "berenstain",
      preferIsbns: ["0613641523","9780613641524","9780375811296"],
      preferCoverI: 5017350,
    },/* AUTO-PINS-END */
  ];

  function queryWantsNonMainEdition(queryTitle) {
    return VARIANT_IN_QUERY_RE.test(String(queryTitle || ""));
  }

  var OTHER_TRIPODS_VOL_RE =
    /\b(city of gold and lead|pool of fire|when the tripods came|tripods?\s*#?\s*[23])\b/i;

  function queryMentionsWhiteMountains(queryTitle) {
    return /\bwhite\s+mountains?\b/i.test(String(queryTitle || ""));
  }

  function queryMentionsTripodsOnly(queryTitle) {
    var q = normKey(queryTitle);
    return /\btripods?\b/.test(q) && !/\bwhite\s+mountains?\b/.test(q);
  }

  function titleOverlapScore(queryTitle, catalogTitle) {
    var q = normKey(queryTitle);
    var c = normKey(catalogTitle);
    if (!q || !c) return 0;
    if (c === q) return 100;
    if (c.indexOf(q) !== -1 || q.indexOf(c) !== -1) return 88;
    var qt = q.split(" ").filter(Boolean);
    var cs = {};
    c.split(" ").forEach(function (w) {
      cs[w] = true;
    });
    var inter = 0;
    for (var i = 0; i < qt.length; i++) if (cs[qt[i]]) inter++;
    if (!qt.length) return 0;
    return (inter / qt.length) * 72;
  }

  /** Keep pin follow-ups like a short Google list for this title—not whole series sprawl. */
  function docRelevantToQuery(queryTitle, queryAuthor, doc) {
    var ttl = normalizeOlTitle(doc);
    if (!ttl) return false;
    var ts = titleOverlapScore(queryTitle, ttl);
    if (queryMentionsWhiteMountains(queryTitle)) {
      if (OTHER_TRIPODS_VOL_RE.test(ttl)) return false;
      if (/\btripods?\b/i.test(ttl) && !/\bwhite\s+mountains?\b/i.test(ttl)) return false;
      if (/\bwhite\s+mountains?\b/i.test(ttl)) return true;
      return ts >= 58;
    }
    if (queryMentionsTripodsOnly(queryTitle)) {
      if (/\btripods?\b/i.test(ttl) || /\bwhite\s+mountains?\b/i.test(ttl)) return ts >= 40;
      return false;
    }
    return ts >= 52;
  }

  function findPinForQuery(queryTitle, queryAuthor) {
    if (queryWantsNonMainEdition(queryTitle)) return null;
    var qn = normKey(queryTitle);
    if (!qn) return null;
    var qa = normKey(queryAuthor);
    for (var i = 0; i < PINS.length; i++) {
      if (PINS[i].queryExactNorm !== qn) continue;
      var pin = PINS[i];
      if (pin.requireAuthorNeedle) {
        if (!qa || qa.indexOf(normKey(pin.authorNeedle)) === -1) return null;
      }
      return pin;
    }
    return null;
  }

  function authorMatchesPin(doc, pin) {
    if (!pin.authorNeedle) return true;
    var auth = normKey(authorLine(doc));
    if (!auth || auth.indexOf(normKey(pin.authorNeedle)) === -1) return false;
    if (pin.authorExcludeRe && pin.authorExcludeRe.test(auth)) return false;
    return true;
  }

  function docRejectedByPin(doc, pin) {
    var rawTitle = normalizeOlTitle(doc);
    if (pin.rejectDocTitleRe && pin.rejectDocTitleRe.test(rawTitle)) return true;
    if (NON_MAIN_DOC_TITLE_RE.test(normKey(rawTitle))) return true;
    return false;
  }

  function docMatchesPin(doc, pin) {
    if (docRejectedByPin(doc, pin)) return false;
    var key = String(doc.key || "");
    if (pin.preferWorkKeys && pin.preferWorkKeys.indexOf(key) !== -1) {
      return authorMatchesPin(doc, pin);
    }
    var ttl = normKey(normalizeOlTitle(doc));
    var titleOk = pin.docTitleExactNorm ? ttl === pin.docTitleExactNorm : false;
    if (!titleOk && pin.altDocTitleNorms) {
      for (var a = 0; a < pin.altDocTitleNorms.length; a++) {
        if (ttl === pin.altDocTitleNorms[a]) {
          titleOk = true;
          break;
        }
      }
    }
    if (!titleOk) return false;
    return authorMatchesPin(doc, pin);
  }

  function collectPinMatches(list, pin) {
    var matches = [];
    var seen = {};
    function tryAdd(doc) {
      var k = String(doc.key || "");
      if (k && seen[k]) return;
      if (!docMatchesPin(doc, pin)) return;
      if (k) seen[k] = true;
      matches.push(doc);
    }
    if (pin.preferWorkKeys) {
      for (var p = 0; p < pin.preferWorkKeys.length; p++) {
        for (var i = 0; i < list.length; i++) {
          if (String(list[i].key || "") === pin.preferWorkKeys[p]) tryAdd(list[i]);
        }
      }
    }
    for (var j = 0; j < list.length; j++) tryAdd(list[j]);
    return matches;
  }

  function pickPreferredDoc(matches, pin) {
    if (!matches.length) return null;
    if (matches.length === 1) return matches[0];
    var prefer = pin.preferWorkKeys || [];
    for (var p = 0; p < prefer.length; p++) {
      for (var i = 0; i < matches.length; i++) {
        if (String(matches[i].key || "") === prefer[p]) return matches[i];
      }
    }
    var best = matches[0];
    var bestYear = publishYearForPick(matches[0]);
    for (var j = 1; j < matches.length; j++) {
      var y = publishYearForPick(matches[j]);
      if (y > bestYear) {
        bestYear = y;
        best = matches[j];
      }
    }
    return best;
  }

  /** Latest known print year from Open Library (not first-edition year). */
  function newestCatalogYear(doc) {
    var py = doc && doc.publish_year;
    if (py && py.length) {
      var max = 0;
      for (var i = 0; i < py.length; i++) {
        var y = py[i];
        if (typeof y === "number" && y > 0 && y < 3000 && y > max) max = y;
      }
      if (max) return max;
    }
    var y = doc && doc.first_publish_year;
    if (typeof y === "number" && y > 0 && y < 3000) return y;
    return 0;
  }

  function publishYearForPick(doc) {
    return newestCatalogYear(doc);
  }

  /**
   * @param {object[]} docs — Open Library search docs
   * @param {string} queryTitle
   * @param {string} [_queryAuthor] — reserved; pin uses query title shape only unless extended later
   * @returns {{ docs: object[], pinned: boolean, pinId: string|null, message: string|null }}
   */
  function filterCatalogDocs(docs, queryTitle, queryAuthor) {
    var list = docs && docs.length ? docs.slice() : [];
    var pin = findPinForQuery(queryTitle, queryAuthor);
    if (!pin) return { docs: list, pinned: false, pinId: null, message: null };
    var matches = collectPinMatches(list, pin);
    if (!matches.length) return { docs: list, pinned: false, pinId: pin.id, message: null };
    var chosen = pickPreferredDoc(matches, pin);
    if (!chosen) return { docs: list, pinned: false, pinId: pin.id, message: null };
    if (pin.preferCoverI != null && pin.preferCoverI === pin.preferCoverI) {
      chosen = Object.assign({}, chosen, { cover_i: pin.preferCoverI });
    } else if (pin.preferIsbns && pin.preferIsbns.length) {
      chosen = Object.assign({}, chosen, { cover_i: undefined });
    }
    if (pin.preferIsbns && pin.preferIsbns.length) {
      var merged = pin.preferIsbns.slice();
      var seenIsbn = {};
      for (var si = 0; si < merged.length; si++) seenIsbn[merged[si]] = true;
      var oldIsbn = chosen.isbn || [];
      for (var oi = 0; oi < oldIsbn.length; oi++) {
        if (!seenIsbn[oldIsbn[oi]]) merged.push(oldIsbn[oi]);
      }
      chosen = Object.assign({}, chosen, { isbn: merged });
    }
    var out = [];
    var seen = {};
    function pushDoc(d) {
      var k = String((d && d.key) || "") || normKey(normalizeOlTitle(d)) + "|" + normKey(authorLine(d));
      if (seen[k]) return;
      seen[k] = true;
      out.push(d);
    }
    pushDoc(chosen);
    for (var ri = 0; ri < list.length && out.length < 16; ri++) {
      var row = list[ri];
      if (row === chosen) continue;
      if (!docRelevantToQuery(queryTitle, queryAuthor, row)) continue;
      pushDoc(row);
    }
    return {
      docs: out,
      pinned: true,
      pinId: pin.id,
      message: "Halalit matched the main book for this title—not tie-ins or art editions.",
    };
  }

  global.HalalitCatalogPins = {
    PINS: PINS,
    VARIANT_IN_QUERY_RE: VARIANT_IN_QUERY_RE,
    NON_MAIN_DOC_TITLE_RE: NON_MAIN_DOC_TITLE_RE,
    queryWantsNonMainEdition: queryWantsNonMainEdition,
    findPinForQuery: findPinForQuery,
    filterCatalogDocs: filterCatalogDocs,
    docRelevantToQuery: docRelevantToQuery,
    newestCatalogYear: newestCatalogYear,
  };
})(typeof window !== "undefined" ? window : globalThis);
