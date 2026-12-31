/**
 * Halalit — home page shelf rows only (not Book Wander). Regenerate: node halalit/scripts/build-home-shelf-data.mjs
 * coverUrl filled by: node halalit/scripts/build-home-cover-art.mjs
 */
(function (global) {
  var BAND = {
    young_child: "young_child",
    older_child_young_teen: "older_child_young_teen",
    older_teen_adult: "older_teen_adult",
  };
  var BOOKS = [
  {
    "title": "Ameena's Ramadan Diary",
    "author": "Sara Kabil",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/10874682-L.jpg"
  },
  {
    "title": "Artemis Fowl",
    "author": "Eoin Colfer",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/10212689-L.jpg"
  },
  {
    "title": "Charlotte's Web",
    "author": "E.B. White",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8461797-L.jpg"
  },
  {
    "title": "Chronicles of Prydain",
    "author": "Lloyd Alexander",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8726016-L.jpg"
  },
  {
    "title": "Echo Mountain",
    "author": "Lauren Wolk",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/15090585-L.jpg"
  },
  {
    "title": "Fablehaven",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/9312656-L.jpg"
  },
  {
    "title": "Fortunately, the Milk",
    "author": "Neil Gaiman",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/7347553-L.jpg"
  },
  {
    "title": "Green Deen",
    "author": "Ibrahim Abdul-Matin",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/9883193-L.jpg"
  },
  {
    "title": "Guess How Much I Love You",
    "author": "Sam McBratney",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/13282906-L.jpg"
  },
  {
    "title": "Harry Potter and the Sorcerer's Stone",
    "author": "J. K. Rowling",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/276518-L.jpg"
  },
  {
    "title": "Matilda",
    "author": "Roald Dahl",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/12889769-L.jpg"
  },
  {
    "title": "Pax",
    "author": "Sara Pennypacker",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/7442551-L.jpg"
  },
  {
    "title": "Pay Attention, Carter Jones",
    "author": "Gary D. Schmidt",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8795096-L.jpg"
  },
  {
    "title": "Ramona and Her Father",
    "author": "Beverly Cleary",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/15087264-L.jpg"
  },
  {
    "title": "Spirit Animals",
    "author": "Scholastic",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/9395674-L.jpg"
  },
  {
    "title": "The Berenstain Bears and the Messy Room",
    "author": "Stan and Jan Berenstain",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/4277846-L.jpg"
  },
  {
    "title": "The Girl Who Drank the Moon",
    "author": "Kelly Barnhill",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/7903958-L.jpg"
  },
  {
    "title": "The Hobbit",
    "author": "J. R. R. Tolkien",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/14627509-L.jpg"
  },
  {
    "title": "The Lion, the Witch and the Wardrobe",
    "author": "C. S. Lewis",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8441376-L.jpg"
  },
  {
    "title": "The Lorax",
    "author": "Dr. Seuss",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/422253-L.jpg"
  },
  {
    "title": "To Kill a Mockingbird",
    "author": "Harper Lee",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/14351077-L.jpg"
  },
  {
    "title": "Where the Wild Things Are",
    "author": "Maurice Sendak",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://images-na.ssl-images-amazon.com/images/P/1555928552.01.LZZZZZZZ.jpg"
  },
  {
    "title": "Winnie-the-Pooh",
    "author": "A.A. Milne",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8610816-L.jpg"
  },
  {
    "title": "Airman",
    "author": "Eoin Colfer",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/2815335-L.jpg"
  },
  {
    "title": "Amulet",
    "author": "Kazu Kibuishi",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8959585-L.jpg"
  },
  {
    "title": "Anne of Green Gables",
    "author": "L.M. Montgomery",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/14641084-L.jpg"
  },
  {
    "title": "Are You My Mother?",
    "author": "P.D. Eastman",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/254626-L.jpg"
  },
  {
    "title": "At First Bite",
    "author": "Ruth Ames",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10406232-L.jpg"
  },
  {
    "title": "Beezus and Ramona",
    "author": "Beverly Cleary",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9404116-L.jpg"
  },
  {
    "title": "Berenstain Bears",
    "author": "Stan and Jan Berenstain",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/4480028-L.jpg"
  },
  {
    "title": "Castle Glower",
    "author": "Jessica Day George",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8612355-L.jpg"
  },
  {
    "title": "Dragon Flight",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/6299132-L.jpg"
  },
  {
    "title": "Dragon Slippers",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/2762492-L.jpg"
  },
  {
    "title": "Dragon Spear",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7086958-L.jpg"
  },
  {
    "title": "Dragons in a Bag",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8539817-L.jpg"
  },
  {
    "title": "Gregor the Overlander",
    "author": "Suzanne Collins",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8345963-L.jpg"
  },
  {
    "title": "Grip of the Shadow Plague",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9318523-L.jpg"
  },
  {
    "title": "Happy Happy Clover",
    "author": "Sayuri Tatsuyama",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7555593-L.jpg"
  },
  {
    "title": "Hatchet",
    "author": "Gary Paulsen",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/11240448-L.jpg"
  },
  {
    "title": "Heidi",
    "author": "Johanna Spyri",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13337161-L.jpg"
  },
  {
    "title": "Hop on Pop",
    "author": "Dr. Seuss",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/254551-L.jpg"
  },
  {
    "title": "How to Change Everything",
    "author": "Naomi Klein",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10693369-L.jpg"
  },
  {
    "title": "Island of Dragons",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9243811-L.jpg"
  },
  {
    "title": "Island of Fire",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7951056-L.jpg"
  },
  {
    "title": "Island of Graves",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10432422-L.jpg"
  },
  {
    "title": "Island of Legends",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8969802-L.jpg"
  },
  {
    "title": "Island of Shipwrecks",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12486408-L.jpg"
  },
  {
    "title": "Island of Silence",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10421640-L.jpg"
  },
  {
    "title": "Jinx",
    "author": "Sage Blackwood",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8027146-L.jpg"
  },
  {
    "title": "Keys to the Demon Prison",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/6338351-L.jpg"
  },
  {
    "title": "Legend of the Realm",
    "author": "Alexandra Ott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://images-na.ssl-images-amazon.com/images/P/1534438610.01.LZZZZZZZ.jpg"
  },
  {
    "title": "Love You Forever",
    "author": "Robert Munsch",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/772161-L.jpg"
  },
  {
    "title": "Manatee Summer",
    "author": "Evan Griffith",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12824169-L.jpg"
  },
  {
    "title": "Piper McCloud",
    "author": "Victoria Forester",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7247900-L.jpg"
  },
  {
    "title": "Ramona Quimby",
    "author": "Beverly Cleary",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/15064600-L.jpg"
  },
  {
    "title": "Return to Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/11434668-L.jpg"
  },
  {
    "title": "Rise of the Evening Star",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9395138-L.jpg"
  },
  {
    "title": "Savvy",
    "author": "Ingrid Law",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10656690-L.jpg"
  },
  {
    "title": "Secrets of the Dragon Sanctuary",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9395201-L.jpg"
  },
  {
    "title": "Seekers of the Wild Realm",
    "author": "Alexandra Ott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10880653-L.jpg"
  },
  {
    "title": "Shadow of the Dragon: Kira",
    "author": "Kate O'Hearn",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9548306-L.jpg"
  },
  {
    "title": "Snow and Rose",
    "author": "Emily Winfield Martin",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10220115-L.jpg"
  },
  {
    "title": "Spark",
    "author": "Sarah Beth Durst",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8797001-L.jpg"
  },
  {
    "title": "The Animal Healer",
    "author": "Lauren St John",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7895789-L.jpg"
  },
  {
    "title": "The Battle for Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12397289-L.jpg"
  },
  {
    "title": "The Berenstain Bears and the Papa's Day Surprise",
    "author": "Stan Berenstain",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/5017350-L.jpg"
  },
  {
    "title": "The BFG",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9176033-L.jpg"
  },
  {
    "title": "The Brightest Night",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8476275-L.jpg"
  },
  {
    "title": "The Dark Secret",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12649941-L.jpg"
  },
  {
    "title": "The Dragon Thief",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/15507617-L.jpg"
  },
  {
    "title": "The Dragon's Eye",
    "author": "Sarwat Chadda",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8741817-L.jpg"
  },
  {
    "title": "The Dragonet Prophecy",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13460810-L.jpg"
  },
  {
    "title": "The Enchanted Bridge",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13106067-L.jpg"
  },
  {
    "title": "The Hidden Kingdom",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7898512-L.jpg"
  },
  {
    "title": "The Land of Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13283431-L.jpg"
  },
  {
    "title": "The Last Bear",
    "author": "Hannah Gold",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13143857-L.jpg"
  },
  {
    "title": "The Lost Heir",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7548609-L.jpg"
  },
  {
    "title": "The Magic Finger",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9158800-L.jpg"
  },
  {
    "title": "The Magic School Bus",
    "author": "Joanna Cole",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/383710-L.jpg"
  },
  {
    "title": "The Unwanteds",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9243811-L.jpg"
  },
  {
    "title": "The War of the Witches",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/14538905-L.jpg"
  },
  {
    "title": "The Witches",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12374442-L.jpg"
  },
  {
    "title": "This Changes Everything",
    "author": "Naomi Klein",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7306100-L.jpg"
  },
  {
    "title": "This Totally Bites!",
    "author": "Ruth Ames",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7249326-L.jpg"
  },
  {
    "title": "Watership Down",
    "author": "Richard Adams",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/6450196-L.jpg"
  },
  {
    "title": "Wild Rescuers",
    "author": "StacyPlays",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8797477-L.jpg"
  },
  {
    "title": "Wonder",
    "author": "R.J. Palacio",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8223160-L.jpg"
  }
];
  global.HalalitHomeShelfData = { BAND: BAND, books: BOOKS };
})(typeof window !== "undefined" ? window : this);
