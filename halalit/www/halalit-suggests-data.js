/**
 * Halalit Suggests — curated display pool (hand-vetted titles only).
 * Not every VERIFIED_CLEAN regex; owner-seeded themes + series for browse.
 * Age bands match Book Quest: young_child | older_child_young_teen | older_teen_adult
 */
(function (global) {
  var BAND = {
    young_child: "young_child",
    older_child_young_teen: "older_child_young_teen",
    older_teen_adult: "older_teen_adult",
  };

  /** Map hand-vet roster ageBand → Book Quest reader band */
  var ROSTER_TO_QUEST = {
    kids: BAND.young_child,
    older_kids: BAND.older_child_young_teen,
    teens_adults: BAND.older_teen_adult,
  };

  var THEMES = [
    {
      id: "nature",
      name: "Nature & animals",
      blurb: "Wild places, creatures, and Earth-minded reads Halalit trusts.",
      occasion: "earth",
    },
    {
      id: "cozy_family",
      name: "Cozy family",
      blurb: "Warm homes, siblings, and family figures who matter.",
      occasion: "family",
    },
    {
      id: "adventure",
      name: "Adventure",
      blurb: "Quests, mysteries, and bold journeys on the hand-vetted shelf.",
      occasion: null,
    },
    {
      id: "fathers",
      name: "Father figures",
      blurb: "Dads and father-figures at the heart of the story.",
      occasion: "fathers",
    },
    {
      id: "mothers",
      name: "Mother figures",
      blurb: "Moms and mother-figures woven into the tale.",
      occasion: "mothers",
    },
    {
      id: "dragons",
      name: "Dragons & dragon bonds",
      blurb: "Hand-vetted reads where dragons matter—quests, bonds, and wild-realm adventure.",
      occasion: null,
    },
  ];

  /**
   * Series lobby entries. volumes are in reading order (book 1 first).
   * Prefer concrete volume titles when known; umbrella titles OK when that is the roster row.
   */
  var SERIES = [
    {
      id: "ramona",
      name: "Ramona Quimby",
      themeIds: ["cozy_family"],
      volumes: [
        { title: "Beezus and Ramona", author: "Beverly Cleary", ageBand: BAND.young_child },
        { title: "Ramona and Her Father", author: "Beverly Cleary", ageBand: BAND.young_child },
        { title: "Ramona Quimby", author: "Beverly Cleary", ageBand: BAND.young_child },
      ],
    },
    {
      id: "spirit-animals",
      name: "Spirit Animals",
      themeIds: ["adventure", "nature", "dragons"],
      volumes: [
        { title: "Spirit Animals", author: "Scholastic", ageBand: BAND.older_child_young_teen },
        { title: "The Dragon's Eye", author: "Sarwat Chadda", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "fablehaven",
      name: "Fablehaven",
      themeIds: ["adventure", "dragons"],
      volumes: [
        { title: "Fablehaven", author: "Brandon Mull", ageBand: BAND.older_child_young_teen },
        { title: "Rise of the Evening Star", author: "Brandon Mull", ageBand: BAND.older_child_young_teen },
        { title: "Grip of the Shadow Plague", author: "Brandon Mull", ageBand: BAND.older_child_young_teen },
        { title: "Secrets of the Dragon Sanctuary", author: "Brandon Mull", ageBand: BAND.older_child_young_teen },
        { title: "Keys to the Demon Prison", author: "Brandon Mull", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "wings-of-fire",
      name: "Wings of Fire (first arc)",
      themeIds: ["dragons", "adventure"],
      volumes: [
        { title: "The Dragonet Prophecy", author: "Tui T. Sutherland", ageBand: BAND.older_child_young_teen },
        { title: "The Lost Heir", author: "Tui T. Sutherland", ageBand: BAND.older_child_young_teen },
        { title: "The Hidden Kingdom", author: "Tui T. Sutherland", ageBand: BAND.older_child_young_teen },
        { title: "The Dark Secret", author: "Tui T. Sutherland", ageBand: BAND.older_child_young_teen },
        { title: "The Brightest Night", author: "Tui T. Sutherland", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "dragons-in-a-bag",
      name: "Dragons in a Bag",
      themeIds: ["dragons", "adventure", "cozy_family"],
      volumes: [
        { title: "Dragons in a Bag", author: "Zetta Elliott", ageBand: BAND.older_child_young_teen },
        { title: "The Dragon Thief", author: "Zetta Elliott", ageBand: BAND.older_child_young_teen },
        { title: "The Enchanted Bridge", author: "Zetta Elliott", ageBand: BAND.older_child_young_teen },
        { title: "The War of the Witches", author: "Zetta Elliott", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "unwanteds",
      name: "The Unwanteds",
      themeIds: ["dragons", "adventure"],
      volumes: [
        { title: "The Unwanteds", author: "Lisa McMann", ageBand: BAND.older_child_young_teen },
        { title: "Island of Silence", author: "Lisa McMann", ageBand: BAND.older_child_young_teen },
        { title: "Island of Fire", author: "Lisa McMann", ageBand: BAND.older_child_young_teen },
        { title: "Island of Legends", author: "Lisa McMann", ageBand: BAND.older_child_young_teen },
        { title: "Island of Shipwrecks", author: "Lisa McMann", ageBand: BAND.older_child_young_teen },
        { title: "Island of Graves", author: "Lisa McMann", ageBand: BAND.older_child_young_teen },
        { title: "Island of Dragons", author: "Lisa McMann", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "dragon-slippers",
      name: "Dragon Slippers",
      themeIds: ["dragons", "adventure"],
      volumes: [
        { title: "Dragon Slippers", author: "Jessica Day George", ageBand: BAND.older_child_young_teen },
        { title: "Dragon Flight", author: "Jessica Day George", ageBand: BAND.older_child_young_teen },
        { title: "Dragon Spear", author: "Jessica Day George", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "land-of-roar",
      name: "The Land of Roar",
      themeIds: ["dragons", "adventure"],
      volumes: [
        { title: "The Land of Roar", author: "Jenny McLachlan", ageBand: BAND.older_child_young_teen },
        { title: "Return to Roar", author: "Jenny McLachlan", ageBand: BAND.older_child_young_teen },
        { title: "The Battle for Roar", author: "Jenny McLachlan", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "seekers-wild-realm",
      name: "Seekers of the Wild Realm",
      themeIds: ["dragons", "adventure", "nature"],
      volumes: [
        { title: "Seekers of the Wild Realm", author: "Alexandra Ott", ageBand: BAND.older_child_young_teen },
        { title: "Legend of the Realm", author: "Alexandra Ott", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "prydain",
      name: "Chronicles of Prydain",
      themeIds: ["adventure"],
      volumes: [
        { title: "Chronicles of Prydain", author: "Lloyd Alexander", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "poison-apple",
      name: "Poison Apple (hand-vetted volumes)",
      themeIds: ["adventure", "cozy_family"],
      volumes: [
        { title: "This Totally Bites!", author: "Ruth Ames", ageBand: BAND.older_child_young_teen },
        { title: "At First Bite", author: "Ruth Ames", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "savvy",
      name: "Savvy (Beaumont)",
      themeIds: ["cozy_family", "fathers"],
      volumes: [
        { title: "Savvy", author: "Ingrid Law", ageBand: BAND.older_child_young_teen },
      ],
    },
    {
      id: "artemis-fowl",
      name: "Artemis Fowl",
      themeIds: ["adventure"],
      volumes: [{ title: "Artemis Fowl", author: "", ageBand: BAND.older_child_young_teen }],
    },
    {
      id: "amulet",
      name: "Amulet",
      themeIds: ["adventure"],
      volumes: [{ title: "Amulet", author: "Kazu Kibuishi", ageBand: BAND.older_teen_adult }],
    },
    {
      id: "wild-rescuers",
      name: "Wild Rescuers",
      themeIds: ["nature", "adventure"],
      volumes: [{ title: "Wild Rescuers", author: "StacyPlays", ageBand: BAND.older_child_young_teen }],
    },
    {
      id: "berenstain",
      name: "Berenstain Bears",
      themeIds: ["cozy_family", "fathers", "mothers", "nature"],
      volumes: [
        { title: "Berenstain Bears", author: "Stan and Jan Berenstain", ageBand: BAND.young_child },
        {
          title: "The Berenstain Bears and the Papa's Day Surprise",
          author: "Stan Berenstain",
          ageBand: BAND.young_child,
        },
        {
          title: "The Berenstain Bears and the Messy Room",
          author: "Stan and Jan Berenstain",
          ageBand: BAND.young_child,
        },
      ],
    },
  ];

  /** Standalone (or single-title) cards — not folded into SERIES above */
  var STANDALONES = [
    {
      title: "The Berenstain Bears and the Messy Room",
      author: "Stan and Jan Berenstain",
      ageBand: BAND.young_child,
      themeIds: ["cozy_family"],
      spotlight: false,
    },
    {
      title: "Fortunately, the Milk",
      author: "Neil Gaiman",
      ageBand: BAND.young_child,
      themeIds: ["fathers", "cozy_family"],
      spotlight: true,
    },
    {
      title: "Charlotte’s Web",
      author: "E. B. White",
      ageBand: BAND.young_child,
      themeIds: ["nature", "cozy_family"],
      spotlight: true,
    },
    {
      title: "The Lorax",
      author: "Dr. Seuss",
      ageBand: BAND.young_child,
      themeIds: ["nature"],
      spotlight: true,
    },
    {
      title: "The Girl Who Drank the Moon",
      author: "Kelly Barnhill",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["mothers", "adventure"],
      spotlight: true,
    },
    {
      title: "Echo Mountain",
      author: "Lauren Wolk",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["mothers", "cozy_family", "nature"],
      spotlight: true,
    },
    {
      title: "Pay Attention, Carter Jones",
      author: "Gary D. Schmidt",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["fathers", "cozy_family", "mothers"],
      spotlight: true,
    },
    {
      title: "To Kill a Mockingbird",
      author: "Harper Lee",
      ageBand: BAND.older_teen_adult,
      themeIds: ["fathers"],
      spotlight: true,
    },
    {
      title: "Snow and Rose",
      author: "Emily Winfield Martin",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["fathers", "cozy_family"],
      spotlight: true,
    },
    {
      title: "Pax",
      author: "Sara Pennypacker",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["nature"],
      spotlight: true,
    },
    {
      title: "The Last Bear",
      author: "Hannah Gold",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["nature"],
      spotlight: true,
    },
    {
      title: "Jinx",
      author: "Sage Blackwood",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["nature", "adventure"],
      spotlight: true,
    },
    {
      title: "Manatee Summer",
      author: "Evan Griffith",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["nature"],
      spotlight: true,
    },
    {
      title: "Spark",
      author: "Sarah Beth Durst",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["nature", "dragons"],
      spotlight: true,
    },
    {
      title: "Green Deen",
      author: "Ibrahim Abdul-Matin",
      ageBand: BAND.older_teen_adult,
      themeIds: ["nature"],
      spotlight: false,
    },
    {
      title: "Watership Down",
      author: "Richard Adams",
      ageBand: BAND.older_teen_adult,
      themeIds: ["nature", "adventure"],
      spotlight: false,
    },
    {
      title: "The Magic School Bus",
      author: "Joanna Cole",
      ageBand: BAND.young_child,
      themeIds: ["nature"],
      spotlight: false,
    },
    {
      title: "Heidi",
      author: "Johanna Spyri",
      ageBand: BAND.young_child,
      themeIds: ["nature", "cozy_family"],
      spotlight: false,
    },
    {
      title: "Happy Happy Clover",
      author: "Sayuri Tatsuyama",
      ageBand: BAND.young_child,
      themeIds: ["nature"],
      spotlight: false,
    },
    {
      title: "The Animal Healer",
      author: "Lauren St John",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["nature"],
      spotlight: false,
    },
    {
      title: "How to Change Everything",
      author: "Naomi Klein",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["nature"],
      spotlight: false,
    },
    {
      title: "This Changes Everything",
      author: "Naomi Klein",
      ageBand: BAND.older_teen_adult,
      themeIds: ["nature"],
      spotlight: false,
    },
    {
      title: "The Magic Finger",
      author: "Roald Dahl",
      ageBand: BAND.young_child,
      themeIds: ["nature"],
      spotlight: false,
    },
    {
      title: "Shadow of the Dragon: Kira",
      author: "Kate O'Hearn",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["dragons", "adventure"],
      spotlight: false,
    },
    {
      title: "Castle Glower",
      author: "Jessica Day George",
      ageBand: BAND.young_child,
      themeIds: ["cozy_family", "adventure"],
      spotlight: false,
    },
    {
      title: "Piper McCloud",
      author: "Victoria Forester",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["cozy_family", "adventure"],
      spotlight: false,
    },
    {
      title: "Guess How Much I Love You",
      author: "",
      ageBand: BAND.young_child,
      themeIds: ["cozy_family", "mothers", "fathers"],
      spotlight: false,
    },
    {
      title: "Love You Forever",
      author: "",
      ageBand: BAND.young_child,
      themeIds: ["cozy_family", "mothers"],
      spotlight: false,
    },
    {
      title: "Hop on Pop",
      author: "Dr. Seuss",
      ageBand: BAND.young_child,
      themeIds: ["fathers", "cozy_family"],
      spotlight: false,
    },
    {
      title: "Are You My Mother?",
      author: "P.D. Eastman",
      ageBand: BAND.young_child,
      themeIds: ["mothers", "cozy_family"],
      spotlight: false,
    },
    {
      title: "The Witches",
      author: "Roald Dahl",
      ageBand: BAND.young_child,
      themeIds: ["adventure"],
      spotlight: false,
    },
    {
      title: "Airman",
      author: "Eoin Colfer",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["adventure"],
      spotlight: false,
    },
    {
      title: "At First Bite",
      author: "Ruth Ames",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["adventure", "cozy_family"],
      spotlight: false,
    },
    {
      title: "Gregor the Overlander",
      author: "Suzanne Collins",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["adventure"],
      spotlight: false,
    },
    {
      title: "Wonder",
      author: "R.J. Palacio",
      ageBand: BAND.older_child_young_teen,
      themeIds: ["cozy_family"],
      spotlight: false,
    },
    {
      title: "Hatchet",
      author: "Gary Paulsen",
      ageBand: BAND.older_teen_adult,
      themeIds: ["adventure", "nature"],
      spotlight: false,
    },
    {
      title: "The Hobbit",
      author: "J. R. R. Tolkien",
      ageBand: BAND.older_teen_adult,
      themeIds: ["adventure", "dragons"],
      spotlight: false,
    },
    {
      title: "Anne of Green Gables",
      author: "L.M. Montgomery",
      ageBand: BAND.older_teen_adult,
      themeIds: ["cozy_family"],
      spotlight: false,
    },
    {
      title: "Winnie-the-Pooh",
      author: "A. A. Milne",
      ageBand: BAND.young_child,
      themeIds: ["cozy_family"],
      spotlight: false,
    },
    {
      title: "Matilda",
      author: "Roald Dahl",
      ageBand: BAND.young_child,
      themeIds: ["adventure"],
      spotlight: false,
    },
    {
      title: "The BFG",
      author: "Roald Dahl",
      ageBand: BAND.young_child,
      themeIds: ["adventure"],
      spotlight: false,
    },
  ];

  function normKeyPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'");
  }

  function bookKey(title, author) {
    return normKeyPart(title) + "|" + normKeyPart(author);
  }

  /**
   * Canonical display title/author from the hand-vetted browse pool (fixes casing and short titles).
   * @returns {{ title: string, author: string }|null}
   */
  /**
   * When the hand-vetted pool has exactly one row for this title, return its author (title-only lookups).
   */
  function uniqueAuthorForHandVettedTitle(title) {
    var rawTitle = String(title || "").trim();
    if (!rawTitle) return "";
    var pool = flattenPool();
    var matches = [];
    for (var i = 0; i < pool.length; i++) {
      if (normKeyPart(pool[i].title) === normKeyPart(rawTitle)) matches.push(pool[i]);
    }
    if (matches.length !== 1) return "";
    return matches[0].author || "";
  }

  function canonicalBook(title, author) {
    var rawTitle = String(title || "").trim();
    var rawAuthor = String(author || "").trim();
    if (!rawTitle) return null;
    var pool = flattenPool();
    for (var i = 0; i < pool.length; i++) {
      if (bookKey(pool[i].title, pool[i].author) === bookKey(rawTitle, rawAuthor)) {
        return { title: pool[i].title, author: pool[i].author || rawAuthor };
      }
    }
    var matches = [];
    for (var j = 0; j < pool.length; j++) {
      if (normKeyPart(pool[j].title) !== normKeyPart(rawTitle)) continue;
      if (rawAuthor && pool[j].author && normKeyPart(pool[j].author).indexOf(normKeyPart(rawAuthor)) === -1) {
        continue;
      }
      matches.push(pool[j]);
    }
    if (matches.length === 1) {
      return { title: matches[0].title, author: matches[0].author || rawAuthor };
    }
    if (rawAuthor) {
      for (var m = 0; m < matches.length; m++) {
        if (normKeyPart(matches[m].author).indexOf(normKeyPart(rawAuthor)) !== -1) {
          return { title: matches[m].title, author: matches[m].author || rawAuthor };
        }
      }
    }
    if (matches.length) {
      return { title: matches[0].title, author: rawAuthor || matches[0].author || "" };
    }
    return { title: rawTitle, author: rawAuthor };
  }

  /** Deduped hand-vetted browse pool (standalones + series volumes). */
  function flattenPool() {
    var out = [];
    var seen = {};
    function push(title, author, ageBand, themeId) {
      var key = (title + "|" + author).toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push({
        title: title,
        author: author || "",
        ageBand: ageBand || BAND.older_child_young_teen,
        themeId: themeId || "adventure",
      });
    }
    for (var s = 0; s < STANDALONES.length; s++) {
      var row = STANDALONES[s];
      if (!row || !row.title) continue;
      var ids = row.themeIds || ["adventure"];
      for (var ti = 0; ti < ids.length; ti++) {
        push(row.title, row.author, row.ageBand, ids[ti]);
      }
    }
    for (var si = 0; si < SERIES.length; si++) {
      var ser = SERIES[si];
      if (!ser || !ser.volumes) continue;
      var sTheme = (ser.themeIds && ser.themeIds[0]) || "adventure";
      for (var v = 0; v < ser.volumes.length; v++) {
        var vol = ser.volumes[v];
        if (!vol || !vol.title) continue;
        push(vol.title, vol.author, vol.ageBand, sTheme);
      }
    }
    return out;
  }

  global.HalalitSuggestsData = {
    BAND: BAND,
    ROSTER_TO_QUEST: ROSTER_TO_QUEST,
    THEMES: THEMES,
    SERIES: SERIES,
    STANDALONES: STANDALONES,
    SPOTLIGHT_COUNT: 12,
    SEE_MORE_PAGE: 24,
    flattenPool: flattenPool,
    canonicalBook: canonicalBook,
    uniqueAuthorForHandVettedTitle: uniqueAuthorForHandVettedTitle,
    bookKey: bookKey,
  };
})(typeof window !== "undefined" ? window : globalThis);
