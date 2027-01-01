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
      id: "charlottes-web",
      queryExactNorm: "charlotte s web",
      docTitleExactNorm: "charlotte s web",
      authorNeedle: "white",
      requireAuthorNeedle: true,
      authorExcludeRe: /critical|study guide|coloring/i,
      preferCoverI: 8461797,
    },
    {
      id: "heidi",
      queryExactNorm: "heidi",
      docTitleExactNorm: "heidi",
      authorNeedle: "spyri",
      authorExcludeRe: /abridged|retold|adaptation|picture book|coloring/i,
      preferCoverI: 13337161,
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
      preferCoverI: 8027146,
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
    {
      id: "dragons-in-a-bag-zetta",
      queryExactNorm: "dragons in a bag",
      docTitleExactNorm: "dragons in a bag",
      authorNeedle: "elliott",
      authorExcludeRe: /collection set|5 books|boxed|super summary/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\b\d+\s*books\b/i,
      preferCoverI: 8539817,
    },
    {
      id: "the-dragon-thief-zetta",
      queryExactNorm: "the dragon thief",
      docTitleExactNorm: "the dragon thief",
      authorNeedle: "elliott",
      altDocTitleNorms: ["dragon thief"],
      authorExcludeRe: /collection set|5 books|boxed/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\b\d+\s*books\b/i,
      preferCoverI: 15507617,
    },
    {
      id: "the-enchanted-bridge-zetta",
      queryExactNorm: "the enchanted bridge",
      docTitleExactNorm: "enchanted bridge",
      authorNeedle: "elliott",
      altDocTitleNorms: ["enchanted bridge", "the enchanted bridge"],
      authorExcludeRe: /collection set|5 books|boxed/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\b\d+\s*books\b/i,
      preferCoverI: 13106067,
    },
    {
      id: "the-war-of-the-witches-zetta",
      queryExactNorm: "the war of the witches",
      docTitleExactNorm: "war of the witches",
      authorNeedle: "elliott",
      altDocTitleNorms: ["war of the witches", "the war of the witches"],
      authorExcludeRe: /collection set|5 books|boxed|dicks|terrance|khalid|carranza|maite|super summary/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\bwitch queen\b|\bmoon beam\b|\b\d+\s*books\b/i,
      preferCoverI: 14538905,
    },
    {
      id: "pax-pennypacker",
      queryExactNorm: "pax",
      docTitleExactNorm: "pax",
      authorNeedle: "pennypacker",
      requireAuthorNeedle: true,
      authorExcludeRe: /welters|sacrament|penance|o\.s\.b/i,
      rejectDocTitleRe: /sacrament|penance|confession|o\.s\.b/i,
      preferCoverI: 7442551,
      preferIsbns: ["9780062377012"],
    },
  /* AUTO-PINS-START — regenerate: node halalit/scripts/build-home-cover-art.mjs */
    {
      id: "auto-ameena-s-ramadan-diary",
      queryExactNorm: "ameena s ramadan diary",
      docTitleExactNorm: "ameena s ramadan diary",
      authorNeedle: "kabil",
      preferCoverI: 10874682,
    },
    {
      id: "auto-artemis-fowl",
      queryExactNorm: "artemis fowl",
      docTitleExactNorm: "artemis fowl",
      authorNeedle: "colfer",
      preferIsbns: ["9781400085910","8388221779","9789984055275"],
      preferCoverI: 10212689,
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
      id: "auto-echo-mountain",
      queryExactNorm: "echo mountain",
      docTitleExactNorm: "echo mountain",
      authorNeedle: "wolk",
      preferIsbns: ["9798855147063","9788379660711","9780593155813"],
      preferCoverI: 15090585,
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
      id: "auto-green-deen",
      queryExactNorm: "green deen",
      docTitleExactNorm: "green deen",
      authorNeedle: "matin",
      preferIsbns: ["1605094641","1605099465","1282885502"],
      preferCoverI: 9883193,
    },
    {
      id: "auto-guess-how-much-i-love-you",
      queryExactNorm: "guess how much i love you",
      docTitleExactNorm: "guess how much i love you",
      authorNeedle: "mcbratney",
      preferIsbns: ["9781844281084","0744549183","9780744597776"],
      preferCoverI: 13282906,
    },
    {
      id: "auto-matilda",
      queryExactNorm: "matilda",
      docTitleExactNorm: "matilda",
      authorNeedle: "dahl",
      preferIsbns: ["0788734504","9780142425381","9780141346342"],
      preferCoverI: 12889769,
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
      id: "auto-spirit-animals",
      queryExactNorm: "spirit animals",
      docTitleExactNorm: "spirit animals",
      authorNeedle: "scholastic",
      preferCoverI: 9395674,
    },
    {
      id: "auto-the-berenstain-bears-and-the-messy-room",
      queryExactNorm: "the berenstain bears and the messy room",
      docTitleExactNorm: "the berenstain bears and the messy room",
      authorNeedle: "berenstain",
      preferCoverI: 4277846,
    },
    {
      id: "auto-the-girl-who-drank-the-moon",
      queryExactNorm: "the girl who drank the moon",
      docTitleExactNorm: "the girl who drank the moon",
      authorNeedle: "barnhill",
      preferIsbns: ["8491376135","9786023947317","9781848126473"],
      preferCoverI: 7903958,
    },
    {
      id: "auto-the-hobbit",
      queryExactNorm: "the hobbit",
      docTitleExactNorm: "the hobbit",
      authorNeedle: "tolkien",
      preferIsbns: ["0048230693","061382735X","9780395454022"],
      preferCoverI: 14627509,
    },
    {
      id: "auto-the-lion-the-witch-and-the-wardrobe",
      queryExactNorm: "the lion the witch and the wardrobe",
      docTitleExactNorm: "the lion the witch and the wardrobe",
      authorNeedle: "lewis",
      preferIsbns: ["0060290137","9780812424324","061362176X"],
      preferCoverI: 8441376,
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
      id: "auto-to-kill-a-mockingbird",
      queryExactNorm: "to kill a mockingbird",
      docTitleExactNorm: "to kill a mockingbird",
      authorNeedle: "lee",
      preferIsbns: ["0061205699","9780060888701","6046983290"],
      preferCoverI: 14351077,
    },
    {
      id: "auto-where-the-wild-things-are",
      queryExactNorm: "where the wild things are",
      docTitleExactNorm: "where the wild things are",
      authorNeedle: "sendak",
      preferIsbns: ["1555928552","9781555928551"],
    },
    {
      id: "auto-winnie-the-pooh",
      queryExactNorm: "winnie the pooh",
      docTitleExactNorm: "winnie the pooh",
      authorNeedle: "milne",
      preferIsbns: ["9788385840107","0721478433","3791513249"],
      preferCoverI: 8610816,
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
      id: "auto-amulet",
      queryExactNorm: "amulet",
      docTitleExactNorm: "amulet",
      authorNeedle: "kibuishi",
      preferIsbns: ["9780606264990","1643102591","9782355741173"],
      preferCoverI: 8959585,
    },
    {
      id: "auto-anne-of-green-gables",
      queryExactNorm: "anne of green gables",
      docTitleExactNorm: "anne of green gables",
      authorNeedle: "montgomery",
      preferIsbns: ["9780603551321","9798735870104","9798591692407"],
      preferCoverI: 14641084,
    },
    {
      id: "auto-are-you-my-mother",
      queryExactNorm: "are you my mother",
      docTitleExactNorm: "are you my mother",
      authorNeedle: "eastman",
      preferCoverI: 254626,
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
      id: "auto-berenstain-bears",
      queryExactNorm: "berenstain bears",
      docTitleExactNorm: "berenstain bears",
      authorNeedle: "berenstain",
      preferCoverI: 4480028,
    },
    {
      id: "auto-castle-glower",
      queryExactNorm: "castle glower",
      docTitleExactNorm: "castle glower",
      authorNeedle: "george",
      preferCoverI: 8612355,
    },
    {
      id: "auto-dragon-flight",
      queryExactNorm: "dragon flight",
      docTitleExactNorm: "dragon flight",
      authorNeedle: "george",
      preferIsbns: ["1408824787","1408817411","1599901102"],
      preferCoverI: 6299132,
    },
    {
      id: "auto-dragon-slippers",
      queryExactNorm: "dragon slippers",
      docTitleExactNorm: "dragon slippers",
      authorNeedle: "george",
      preferIsbns: ["1417818123","1599900572","9780545214094"],
      preferCoverI: 2762492,
    },
    {
      id: "auto-dragon-spear",
      queryExactNorm: "dragon spear",
      docTitleExactNorm: "dragon spear",
      authorNeedle: "george",
      preferIsbns: ["1408817403","9781408824795","1599905167"],
      preferCoverI: 7086958,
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
      id: "auto-grip-of-the-shadow-plague",
      queryExactNorm: "grip of the shadow plague",
      docTitleExactNorm: "grip of the shadow plague",
      authorNeedle: "mull",
      preferIsbns: ["849918281X","1484447131","1439590605"],
      preferCoverI: 9318523,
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
      id: "auto-hatchet",
      queryExactNorm: "hatchet",
      docTitleExactNorm: "hatchet",
      authorNeedle: "paulsen",
      preferIsbns: ["9780807283202","1432850393","8427932065"],
      preferCoverI: 11240448,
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
      id: "auto-how-to-change-everything",
      queryExactNorm: "how to change everything",
      docTitleExactNorm: "how to change everything",
      authorNeedle: "klein",
      preferIsbns: ["1534474536","0241492955","0241492912"],
      preferCoverI: 10693369,
    },
    {
      id: "auto-island-of-dragons",
      queryExactNorm: "island of dragons",
      docTitleExactNorm: "the unwanteds",
      authorNeedle: "mcmann",
      preferIsbns: ["1442493399","1442493372","1536403342"],
      preferCoverI: 9243811,
    },
    {
      id: "auto-island-of-fire",
      queryExactNorm: "island of fire",
      docTitleExactNorm: "island of fire the unwanteds 3",
      authorNeedle: "mcmann",
      preferIsbns: ["0606357963","9780606357968","9781442458468"],
      preferCoverI: 7951056,
    },
    {
      id: "auto-island-of-graves",
      queryExactNorm: "island of graves",
      docTitleExactNorm: "island of graves the unwanteds 6",
      authorNeedle: "mcmann",
      preferIsbns: ["1484490754","9781442493360","1442493364"],
      preferCoverI: 10432422,
    },
    {
      id: "auto-island-of-legends",
      queryExactNorm: "island of legends",
      docTitleExactNorm: "island of legends the unwanteds 4",
      authorNeedle: "mcmann",
      preferIsbns: ["1484457935","9781442493308","9781484457931"],
      preferCoverI: 8969802,
    },
    {
      id: "auto-island-of-shipwrecks",
      queryExactNorm: "island of shipwrecks",
      docTitleExactNorm: "island of shipwrecks",
      authorNeedle: "mcmann",
      preferCoverI: 12486408,
    },
    {
      id: "auto-island-of-silence",
      queryExactNorm: "island of silence",
      docTitleExactNorm: "island of silence the unwanteds 2",
      authorNeedle: "mcmann",
      preferIsbns: ["1442407719","9781484404478","9781442407732"],
      preferCoverI: 10421640,
    },
    {
      id: "auto-keys-to-the-demon-prison",
      queryExactNorm: "keys to the demon prison",
      docTitleExactNorm: "keys to the demon prison",
      authorNeedle: "mull",
      preferIsbns: ["8499184383","9788499184388","9788377478431"],
      preferCoverI: 6338351,
    },
    {
      id: "auto-legend-of-the-realm",
      queryExactNorm: "legend of the realm",
      docTitleExactNorm: "legend of the realm",
      authorNeedle: "ott",
      preferIsbns: ["1534438610","9781534438620","9781534438613"],
    },
    {
      id: "auto-love-you-forever",
      queryExactNorm: "love you forever",
      docTitleExactNorm: "love you forever",
      authorNeedle: "munsch",
      preferIsbns: ["8995048921","0812469496","9785554587412"],
      preferCoverI: 772161,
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
      id: "auto-piper-mccloud",
      queryExactNorm: "piper mccloud",
      docTitleExactNorm: "the girl who could fly piper mccloud 1",
      authorNeedle: "forester",
      preferIsbns: ["0312374623","9780312374624"],
      preferCoverI: 7247900,
    },
    {
      id: "auto-return-to-roar",
      queryExactNorm: "return to roar",
      docTitleExactNorm: "return to roar",
      authorNeedle: "mclachlan",
      preferIsbns: ["9780062982742","0062982753","9781405295017"],
      preferCoverI: 11434668,
    },
    {
      id: "auto-rise-of-the-evening-star",
      queryExactNorm: "rise of the evening star",
      docTitleExactNorm: "rise of the evening star",
      authorNeedle: "mull",
      preferIsbns: ["9781955876506","8377475782","8499181325"],
      preferCoverI: 9395138,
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
      id: "auto-secrets-of-the-dragon-sanctuary",
      queryExactNorm: "secrets of the dragon sanctuary",
      docTitleExactNorm: "secrets of the dragon sanctuary",
      authorNeedle: "mull",
      preferIsbns: ["1955876525","9786053431404","9788377478950"],
      preferCoverI: 9395201,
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
      id: "auto-shadow-of-the-dragon-kira",
      queryExactNorm: "shadow of the dragon kira",
      docTitleExactNorm: "shadow of the dragon book 1",
      authorNeedle: "hearn",
      preferIsbns: ["193527905X","9781935279051"],
      preferCoverI: 9548306,
    },
    {
      id: "auto-snow-and-rose",
      queryExactNorm: "snow and rose",
      docTitleExactNorm: "snow and rose",
      authorNeedle: "martin",
      preferCoverI: 10220115,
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
      id: "auto-the-animal-healer",
      queryExactNorm: "the animal healer",
      docTitleExactNorm: "the last leopard",
      authorNeedle: "john",
      preferIsbns: ["1842556673","9781101012734","1842555340"],
      preferCoverI: 7895789,
    },
    {
      id: "auto-the-battle-for-roar",
      queryExactNorm: "the battle for roar",
      docTitleExactNorm: "battle for roar",
      authorNeedle: "mclachlan",
      preferIsbns: ["9781405298131","9781405298148","1405298146"],
      preferCoverI: 12397289,
    },
    {
      id: "auto-the-berenstain-bears-and-the-papa-s-day-surprise",
      queryExactNorm: "the berenstain bears and the papa s day surprise",
      docTitleExactNorm: "berenstain bears and the papa s day surprise",
      authorNeedle: "berenstain",
      preferIsbns: ["0613641523","9780613641524","9780375811296"],
      preferCoverI: 5017350,
    },
    {
      id: "auto-the-bfg",
      queryExactNorm: "the bfg",
      docTitleExactNorm: "the bfg",
      authorNeedle: "dahl",
      preferIsbns: ["9788573261295","3499207982","0141348364"],
      preferCoverI: 9176033,
    },
    {
      id: "auto-the-brightest-night",
      queryExactNorm: "the brightest night",
      docTitleExactNorm: "the brightest night",
      authorNeedle: "sutherland",
      preferIsbns: ["9798225008321","9780606370172","153668127X"],
      preferCoverI: 8476275,
    },
    {
      id: "auto-the-dark-secret",
      queryExactNorm: "the dark secret",
      docTitleExactNorm: "the dark secret",
      authorNeedle: "sutherland",
      preferIsbns: ["0545578043","133814958X","9781338149586","9780545578042"],
    },
    {
      id: "auto-the-dragon-s-eye",
      queryExactNorm: "the dragon s eye",
      docTitleExactNorm: "the dragon s eye",
      authorNeedle: "chadda",
      preferIsbns: ["1338116711","1338268724","9781338189865"],
      preferCoverI: 8741817,
    },
    {
      id: "auto-the-dragonet-prophecy",
      queryExactNorm: "the dragonet prophecy",
      docTitleExactNorm: "the dragonet prophecy",
      authorNeedle: "sutherland",
      preferIsbns: ["9781546138778","9798855132304","9780545443173"],
      preferCoverI: 13460810,
    },
    {
      id: "auto-the-hidden-kingdom",
      queryExactNorm: "the hidden kingdom",
      docTitleExactNorm: "the hidden kingdom",
      authorNeedle: "sutherland",
      preferIsbns: ["1484423682","9780545349208","0545349257"],
      preferCoverI: 7898512,
    },
    {
      id: "auto-the-land-of-roar",
      queryExactNorm: "the land of roar",
      docTitleExactNorm: "the land of roar",
      authorNeedle: "mclachlan",
      preferIsbns: ["9798855088274","1094163147","9781094163147"],
      preferCoverI: 13283431,
    },
    {
      id: "auto-the-last-bear",
      queryExactNorm: "the last bear",
      docTitleExactNorm: "the last bear",
      authorNeedle: "gold",
      preferCoverI: 13143857,
    },
    {
      id: "auto-the-lost-heir",
      queryExactNorm: "the lost heir",
      docTitleExactNorm: "the lost heir",
      authorNeedle: "sutherland",
      preferIsbns: ["0545942217","1536453366","9781536453362"],
      preferCoverI: 7548609,
    },
    {
      id: "auto-the-magic-finger",
      queryExactNorm: "the magic finger",
      docTitleExactNorm: "the magic finger",
      authorNeedle: "dahl",
      preferIsbns: ["0606027343","9789681906214","9780140386165"],
      preferCoverI: 9158800,
    },
    {
      id: "auto-the-magic-school-bus",
      queryExactNorm: "the magic school bus",
      docTitleExactNorm: "dinosaurs turtleback school library binding edition the magic school bus",
      authorNeedle: "cole",
      preferIsbns: ["9780545685832","054568594X","0545685834"],
      preferCoverI: 14385456,
    },
    {
      id: "auto-the-unwanteds",
      queryExactNorm: "the unwanteds",
      docTitleExactNorm: "the unwanteds",
      authorNeedle: "mcmann",
      preferIsbns: ["1442493399","1442493372","1536403342"],
      preferCoverI: 9243811,
    },
    {
      id: "auto-the-witches",
      queryExactNorm: "the witches",
      docTitleExactNorm: "the witches",
      authorNeedle: "dahl",
      preferIsbns: ["9780788700828","9780099504115","2070655504"],
      preferCoverI: 12374442,
    },
    {
      id: "auto-this-changes-everything",
      queryExactNorm: "this changes everything",
      docTitleExactNorm: "this changes everything",
      authorNeedle: "klein",
      preferIsbns: ["9780307401991","9781442372917","9788416367009"],
      preferCoverI: 7306100,
    },
    {
      id: "auto-watership-down",
      queryExactNorm: "watership down",
      docTitleExactNorm: "watership down",
      authorNeedle: "adams",
      preferIsbns: ["6068811743","1509881638","9789867806369"],
      preferCoverI: 6450196,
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
      id: "auto-wonder",
      queryExactNorm: "wonder",
      docTitleExactNorm: "wonder",
      authorNeedle: "palacio",
      preferIsbns: ["9783867427029","9788378859420","9780553509977"],
      preferCoverI: 8223160,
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
    if (pin.preferIsbns && pin.preferIsbns.length) {
      var merged = pin.preferIsbns.slice();
      var seenIsbn = {};
      for (var si = 0; si < merged.length; si++) seenIsbn[merged[si]] = true;
      var oldIsbn = chosen.isbn || [];
      for (var oi = 0; oi < oldIsbn.length; oi++) {
        if (!seenIsbn[oldIsbn[oi]]) merged.push(oldIsbn[oi]);
      }
      chosen = Object.assign({}, chosen, { isbn: merged });
      chosen = Object.assign({}, chosen, { cover_i: undefined });
      if (pin.preferCoverI != null && pin.preferCoverI === pin.preferCoverI) {
        chosen = Object.assign({}, chosen, { halalitPinCoverI: pin.preferCoverI });
      }
    } else if (pin.preferCoverI != null && pin.preferCoverI === pin.preferCoverI) {
      chosen = Object.assign({}, chosen, { cover_i: pin.preferCoverI });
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
