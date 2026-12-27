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
    "coverUrl": "https://covers.openlibrary.org/b/title/Artemis%20Fowl-L.jpg"
  },
  {
    "title": "Charlotte's Web",
    "author": "E. B. White",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Charlotte's%20Web-L.jpg"
  },
  {
    "title": "Chronicles of Prydain",
    "author": "Lloyd Alexander",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Chronicles%20of%20Prydain-L.jpg"
  },
  {
    "title": "Echo Mountain",
    "author": "Lauren Wolk",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Echo%20Mountain-L.jpg"
  },
  {
    "title": "Fablehaven",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Fablehaven-L.jpg"
  },
  {
    "title": "Fortunately, the Milk",
    "author": "Neil Gaiman",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Fortunately%2C%20the%20Milk-L.jpg"
  },
  {
    "title": "Green Deen",
    "author": "Ibrahim Abdul-Matin",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Green%20Deen-L.jpg"
  },
  {
    "title": "Guess How Much I Love You",
    "author": "Sam McBratney",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Guess%20How%20Much%20I%20Love%20You-L.jpg"
  },
  {
    "title": "Harry Potter and the Sorcerer's Stone",
    "author": "J. K. Rowling",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Harry%20Potter%20and%20the%20Sorcerer's%20Stone-L.jpg"
  },
  {
    "title": "Matilda",
    "author": "Roald Dahl",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Matilda-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/Pay%20Attention%2C%20Carter%20Jones-L.jpg"
  },
  {
    "title": "Ramona and Her Father",
    "author": "Beverly Cleary",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Ramona%20and%20Her%20Father-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Berenstain%20Bears%20and%20the%20Messy%20Room-L.jpg"
  },
  {
    "title": "The Girl Who Drank the Moon",
    "author": "Kelly Barnhill",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Girl%20Who%20Drank%20the%20Moon-L.jpg"
  },
  {
    "title": "The Hobbit",
    "author": "J. R. R. Tolkien",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Hobbit-L.jpg"
  },
  {
    "title": "The Lion, the Witch and the Wardrobe",
    "author": "C. S. Lewis",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Lion%2C%20the%20Witch%20and%20the%20Wardrobe-L.jpg"
  },
  {
    "title": "The Lorax",
    "author": "Dr. Seuss",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Lorax-L.jpg"
  },
  {
    "title": "To Kill a Mockingbird",
    "author": "Harper Lee",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/To%20Kill%20a%20Mockingbird-L.jpg"
  },
  {
    "title": "Where the Wild Things Are",
    "author": "Maurice Sendak",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Where%20the%20Wild%20Things%20Are-L.jpg"
  },
  {
    "title": "Winnie-the-Pooh",
    "author": "A. A. Milne",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/title/Winnie-the-Pooh-L.jpg"
  },
  {
    "title": "Airman",
    "author": "Eoin Colfer",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Airman-L.jpg"
  },
  {
    "title": "Amulet",
    "author": "Kazu Kibuishi",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Amulet-L.jpg"
  },
  {
    "title": "Anne of Green Gables",
    "author": "L.M. Montgomery",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Anne%20of%20Green%20Gables-L.jpg"
  },
  {
    "title": "Are You My Mother?",
    "author": "",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Are%20You%20My%20Mother%3F-L.jpg"
  },
  {
    "title": "Artemis Fowl",
    "author": "",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Artemis%20Fowl-L.jpg"
  },
  {
    "title": "At First Bite",
    "author": "Ruth Ames",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/At%20First%20Bite-L.jpg"
  },
  {
    "title": "Beezus and Ramona",
    "author": "Beverly Cleary",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Beezus%20and%20Ramona-L.jpg"
  },
  {
    "title": "Berenstain Bears",
    "author": "",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Berenstain%20Bears-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/Dragon%20Flight-L.jpg"
  },
  {
    "title": "Dragon Slippers",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Dragon%20Slippers-L.jpg"
  },
  {
    "title": "Dragon Spear",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Dragon%20Spear-L.jpg"
  },
  {
    "title": "Dragons in a Bag",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Dragons%20in%20a%20Bag-L.jpg"
  },
  {
    "title": "Gregor the Overlander",
    "author": "Suzanne Collins",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Gregor%20the%20Overlander-L.jpg"
  },
  {
    "title": "Grip of the Shadow Plague",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Grip%20of%20the%20Shadow%20Plague-L.jpg"
  },
  {
    "title": "Guess How Much I Love You",
    "author": "",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Guess%20How%20Much%20I%20Love%20You-L.jpg"
  },
  {
    "title": "Happy Happy Clover",
    "author": "Sayuri Tatsuyama",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Happy%20Happy%20Clover-L.jpg"
  },
  {
    "title": "Hatchet",
    "author": "Gary Paulsen",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Hatchet-L.jpg"
  },
  {
    "title": "Heidi",
    "author": "Johanna Spyri",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Heidi-L.jpg"
  },
  {
    "title": "Hop on Pop",
    "author": "Dr. Seuss",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Hop%20on%20Pop-L.jpg"
  },
  {
    "title": "How to Change Everything",
    "author": "Naomi Klein",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/How%20to%20Change%20Everything-L.jpg"
  },
  {
    "title": "Island of Dragons",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Island%20of%20Dragons-L.jpg"
  },
  {
    "title": "Island of Fire",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Island%20of%20Fire-L.jpg"
  },
  {
    "title": "Island of Graves",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Island%20of%20Graves-L.jpg"
  },
  {
    "title": "Island of Legends",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Island%20of%20Legends-L.jpg"
  },
  {
    "title": "Island of Shipwrecks",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Island%20of%20Shipwrecks-L.jpg"
  },
  {
    "title": "Island of Silence",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Island%20of%20Silence-L.jpg"
  },
  {
    "title": "Jinx",
    "author": "Sage Blackwood",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Jinx-L.jpg"
  },
  {
    "title": "Keys to the Demon Prison",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Keys%20to%20the%20Demon%20Prison-L.jpg"
  },
  {
    "title": "Legend of the Realm",
    "author": "Alexandra Ott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Legend%20of%20the%20Realm-L.jpg"
  },
  {
    "title": "Love You Forever",
    "author": "",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Love%20You%20Forever-L.jpg"
  },
  {
    "title": "Manatee Summer",
    "author": "Evan Griffith",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Manatee%20Summer-L.jpg"
  },
  {
    "title": "Piper McCloud",
    "author": "Victoria Forester",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Piper%20McCloud-L.jpg"
  },
  {
    "title": "Ramona Quimby",
    "author": "Beverly Cleary",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Ramona%20Quimby-L.jpg"
  },
  {
    "title": "Return to Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Return%20to%20Roar-L.jpg"
  },
  {
    "title": "Rise of the Evening Star",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Rise%20of%20the%20Evening%20Star-L.jpg"
  },
  {
    "title": "Savvy",
    "author": "Ingrid Law",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Savvy-L.jpg"
  },
  {
    "title": "Secrets of the Dragon Sanctuary",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Secrets%20of%20the%20Dragon%20Sanctuary-L.jpg"
  },
  {
    "title": "Seekers of the Wild Realm",
    "author": "Alexandra Ott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Seekers%20of%20the%20Wild%20Realm-L.jpg"
  },
  {
    "title": "Shadow of the Dragon: Kira",
    "author": "Kate O'Hearn",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Shadow%20of%20the%20Dragon%3A%20Kira-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/Spark-L.jpg"
  },
  {
    "title": "The Animal Healer",
    "author": "Lauren St John",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Animal%20Healer-L.jpg"
  },
  {
    "title": "The Battle for Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Battle%20for%20Roar-L.jpg"
  },
  {
    "title": "The Berenstain Bears and the Papa's Day Surprise",
    "author": "Stan Berenstain",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Berenstain%20Bears%20and%20the%20Papa's%20Day%20Surprise-L.jpg"
  },
  {
    "title": "The BFG",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20BFG-L.jpg"
  },
  {
    "title": "The Brightest Night",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Brightest%20Night-L.jpg"
  },
  {
    "title": "The Dark Secret",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Dark%20Secret-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Dragon's%20Eye-L.jpg"
  },
  {
    "title": "The Dragonet Prophecy",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Dragonet%20Prophecy-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Hidden%20Kingdom-L.jpg"
  },
  {
    "title": "The Land of Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Land%20of%20Roar-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Lost%20Heir-L.jpg"
  },
  {
    "title": "The Magic Finger",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Magic%20Finger-L.jpg"
  },
  {
    "title": "The Magic School Bus",
    "author": "",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Magic%20School%20Bus-L.jpg"
  },
  {
    "title": "The Unwanteds",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Unwanteds-L.jpg"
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
    "coverUrl": "https://covers.openlibrary.org/b/title/The%20Witches-L.jpg"
  },
  {
    "title": "This Changes Everything",
    "author": "Naomi Klein",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/This%20Changes%20Everything-L.jpg"
  },
  {
    "title": "This Totally Bites!",
    "author": "Ruth Ames",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/This%20Totally%20Bites!-L.jpg"
  },
  {
    "title": "Watership Down",
    "author": "Richard Adams",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Watership%20Down-L.jpg"
  },
  {
    "title": "Wild Rescuers",
    "author": "StacyPlays",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Wild%20Rescuers-L.jpg"
  },
  {
    "title": "Wonder",
    "author": "R.J. Palacio",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/title/Wonder-L.jpg"
  }
];
  global.HalalitHomeShelfData = { BAND: BAND, books: BOOKS };
})(typeof window !== "undefined" ? window : this);
