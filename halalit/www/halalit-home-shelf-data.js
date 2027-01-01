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
    "coverUrl": "https://covers.openlibrary.org/b/id/10874682-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10874682-L.jpg"
    ]
  },
  {
    "title": "Artemis Fowl",
    "author": "Eoin Colfer",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/10212689-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10212689-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781400085910-L.jpg",
      "https://covers.openlibrary.org/b/isbn/8388221779-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/8388221779.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Charlotte's Web",
    "author": "E.B. White",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8461797-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8461797-L.jpg"
    ]
  },
  {
    "title": "Chronicles of Prydain",
    "author": "Lloyd Alexander",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8726016-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8726016-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780030074318-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781250000934-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0030074312-L.jpg"
    ]
  },
  {
    "title": "Echo Mountain",
    "author": "Lauren Wolk",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/15090585-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/15090585-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9788379660711-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780593155813-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0241424194.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Fablehaven",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/9312656-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9312656-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545133630-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9022553507-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/9022553507.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Fortunately, the Milk",
    "author": "Neil Gaiman",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/7347553-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7347553-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780062295156-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0062224093-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0062224093.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Green Deen",
    "author": "Ibrahim Abdul-Matin",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/9883193-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9883193-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1605094641-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1605094641.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1605099465.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Guess How Much I Love You",
    "author": "Sam McBratney",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/13282906-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/13282906-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781844281084-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0744549183-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0744549183.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Harry Potter and the Sorcerer's Stone",
    "author": "J. K. Rowling",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/276518-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/276518-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0439211166-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0439211166.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780439211161-L.jpg"
    ]
  },
  {
    "title": "Matilda",
    "author": "Roald Dahl",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/12889769-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/12889769-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780142425381-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780141346342-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1849678189.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Pax",
    "author": "Sara Pennypacker",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/7442551-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7442551-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780062377012-L.jpg"
    ]
  },
  {
    "title": "Pay Attention, Carter Jones",
    "author": "Gary D. Schmidt",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8795096-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8795096-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1783448059.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780544790858-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1328526917.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Ramona and Her Father",
    "author": "Beverly Cleary",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/15087264-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/15087264-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0812427424-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0812427424.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9783781703018-L.jpg"
    ]
  },
  {
    "title": "Spirit Animals",
    "author": "Scholastic",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/9395674-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9395674-L.jpg"
    ]
  },
  {
    "title": "The Berenstain Bears and the Messy Room",
    "author": "Stan and Jan Berenstain",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/4277846-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/4277846-L.jpg"
    ]
  },
  {
    "title": "The Girl Who Drank the Moon",
    "author": "Kelly Barnhill",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/7903958-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7903958-L.jpg",
      "https://covers.openlibrary.org/b/isbn/8491376135-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/8491376135.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9786023947317-L.jpg"
    ]
  },
  {
    "title": "The Hobbit",
    "author": "J. R. R. Tolkien",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/14627509-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/14627509-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0048230693-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/061382735X.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/0458920304-L.jpg"
    ]
  },
  {
    "title": "The Lion, the Witch and the Wardrobe",
    "author": "C. S. Lewis",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8441376-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8441376-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0060290137-L.jpg",
      "https://covers.openlibrary.org/b/isbn/061362176X-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/061362176X.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Lorax",
    "author": "Dr. Seuss",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/422253-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/422253-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0007305826-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0007305826.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780525707318-L.jpg"
    ]
  },
  {
    "title": "To Kill a Mockingbird",
    "author": "Harper Lee",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/14351077-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/14351077-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0061205699-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0061205699.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780060888701-L.jpg"
    ]
  },
  {
    "title": "Where the Wild Things Are",
    "author": "Maurice Sendak",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://images-na.ssl-images-amazon.com/images/P/1555928552.01.LZZZZZZZ.jpg",
    "coverUrlFallbacks": [
      "https://images-na.ssl-images-amazon.com/images/P/1555928552.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/id/15632197-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9650717935-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/9650717935.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Winnie-the-Pooh",
    "author": "A.A. Milne",
    "ageBand": "older_child_young_teen",
    "popular": true,
    "coverUrl": "https://covers.openlibrary.org/b/id/8610816-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8610816-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0721478433-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0721478433.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/3791513249-L.jpg"
    ]
  },
  {
    "title": "Airman",
    "author": "Eoin Colfer",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/2815335-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/2815335-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0141908882.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780141322216-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780141808550-L.jpg"
    ]
  },
  {
    "title": "Amulet",
    "author": "Kazu Kibuishi",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8959585-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8959585-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780606264990-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0545208890-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0545208890.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Anne of Green Gables",
    "author": "L.M. Montgomery",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/14641084-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/14641084-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780603551321-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781403709806-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0531169804-L.jpg"
    ]
  },
  {
    "title": "Are You My Mother?",
    "author": "P.D. Eastman",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/254626-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/254626-L.jpg"
    ]
  },
  {
    "title": "At First Bite",
    "author": "Ruth Ames",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10406232-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10406232-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780606232364-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545324878-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0545324874-L.jpg"
    ]
  },
  {
    "title": "Beezus and Ramona",
    "author": "Beverly Cleary",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9404116-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9404116-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/9780061684937.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0688310761.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780380709182-L.jpg"
    ]
  },
  {
    "title": "Berenstain Bears",
    "author": "Stan and Jan Berenstain",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/4480028-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/4480028-L.jpg"
    ]
  },
  {
    "title": "Castle Glower",
    "author": "Jessica Day George",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8612355-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8612355-L.jpg"
    ]
  },
  {
    "title": "Dragon Flight",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/6299132-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/6299132-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1408824787.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/1408817411-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1408817411.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Dragon Slippers",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/2762492-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/2762492-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1417818123-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1417818123.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/1599900572-L.jpg"
    ]
  },
  {
    "title": "Dragon Spear",
    "author": "Jessica Day George",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7086958-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7086958-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1408817403-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1408817403.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/9781408824795.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Dragons in a Bag",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8539817-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8539817-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1524770450-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1524770450.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781524770464-L.jpg"
    ]
  },
  {
    "title": "Gregor the Overlander",
    "author": "Suzanne Collins",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8345963-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8345963-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/9781417637676.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780439678131-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1546148124.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Grip of the Shadow Plague",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9318523-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9318523-L.jpg",
      "https://covers.openlibrary.org/b/isbn/849918281X-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/849918281X.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1439590605.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Happy Happy Clover",
    "author": "Sayuri Tatsuyama",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7555593-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7555593-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1421526565-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1421526565.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781421526560-L.jpg"
    ]
  },
  {
    "title": "Hatchet",
    "author": "Gary Paulsen",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/11240448-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/11240448-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1432850393-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1432850393.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/8427932065-L.jpg"
    ]
  },
  {
    "title": "Heidi",
    "author": "Johanna Spyri",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13337161-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/13337161-L.jpg"
    ]
  },
  {
    "title": "Hop on Pop",
    "author": "Dr. Seuss",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/254551-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/254551-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0001711180-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0583324215-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780001720657-L.jpg"
    ]
  },
  {
    "title": "How to Change Everything",
    "author": "Naomi Klein",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10693369-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10693369-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1534474536-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1534474536.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0241492955.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Island of Dragons",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9243811-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9243811-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493399.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/1442493372-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493372.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Island of Fire",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7951056-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7951056-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0606357963-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0606357963.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780606357968-L.jpg"
    ]
  },
  {
    "title": "Island of Graves",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10432422-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10432422-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493364.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/1442493356-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493356.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Island of Legends",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8969802-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8969802-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493305.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0606371346.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781480683372-L.jpg"
    ]
  },
  {
    "title": "Island of Shipwrecks",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12486408-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/12486408-L.jpg",
      "https://covers.openlibrary.org/b/id/10659650-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493321.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781442493315-L.jpg"
    ]
  },
  {
    "title": "Island of Silence",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10421640-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10421640-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1442407719-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442407719.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442407735.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Jinx",
    "author": "Sage Blackwood",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8027146-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8027146-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780062129901-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0062129929.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/0062129910-L.jpg"
    ]
  },
  {
    "title": "Keys to the Demon Prison",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/6338351-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/6338351-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/8499184383.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9788377478431-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9788377478424-L.jpg"
    ]
  },
  {
    "title": "Legend of the Realm",
    "author": "Alexandra Ott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://images-na.ssl-images-amazon.com/images/P/1534438610.01.LZZZZZZZ.jpg",
    "coverUrlFallbacks": [
      "https://images-na.ssl-images-amazon.com/images/P/1534438610.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1534438629.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Love You Forever",
    "author": "Robert Munsch",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/772161-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/772161-L.jpg",
      "https://covers.openlibrary.org/b/isbn/8995048921-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0812469496.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/6059933602-L.jpg"
    ]
  },
  {
    "title": "Manatee Summer",
    "author": "Evan Griffith",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12824169-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/12824169-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780063094918-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/9780063094932.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0063094924.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Piper McCloud",
    "author": "Victoria Forester",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7247900-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7247900-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0312374623-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0312374623.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780312374624-L.jpg"
    ]
  },
  {
    "title": "Ramona Quimby",
    "author": "Beverly Cleary",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/15064600-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/15064600-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780590687249-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0590503146-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0061972347-L.jpg"
    ]
  },
  {
    "title": "Return to Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/11434668-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/11434668-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780062982742-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0062982753.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1405295023.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Rise of the Evening Star",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9395138-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9395138-L.jpg",
      "https://covers.openlibrary.org/b/isbn/8377475782-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/8377475782.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/8499181325.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Savvy",
    "author": "Ingrid Law",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10656690-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10656690-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0803733062-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0803733062.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0141918055.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Secrets of the Dragon Sanctuary",
    "author": "Brandon Mull",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9395201-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9395201-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9786053431404-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9788377478950-L.jpg",
      "https://covers.openlibrary.org/b/isbn/8377478951-L.jpg"
    ]
  },
  {
    "title": "Seekers of the Wild Realm",
    "author": "Alexandra Ott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10880653-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10880653-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781534438590-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1534438599-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1534438599.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Shadow of the Dragon: Kira",
    "author": "Kate O'Hearn",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9548306-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9548306-L.jpg",
      "https://covers.openlibrary.org/b/isbn/193527905X-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/193527905X.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781935279051-L.jpg"
    ]
  },
  {
    "title": "Snow and Rose",
    "author": "Emily Winfield Martin",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/10220115-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/10220115-L.jpg"
    ]
  },
  {
    "title": "Spark",
    "author": "Sarah Beth Durst",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8797001-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8797001-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0358206383.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781328973429-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1328973425-L.jpg"
    ]
  },
  {
    "title": "The Animal Healer",
    "author": "Lauren St John",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7895789-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7895789-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1842556673-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1842556673.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781101012734-L.jpg"
    ]
  },
  {
    "title": "The Battle for Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12397289-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/12397289-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781405298148-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1405298146-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1405298146.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Berenstain Bears and the Papa's Day Surprise",
    "author": "Stan Berenstain",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/5017350-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/5017350-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0613641523-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0613641523.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780613641524-L.jpg"
    ]
  },
  {
    "title": "The BFG",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9176033-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9176033-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9788573261295-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/3499207982.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0141348364.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Brightest Night",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8476275-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8476275-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780606370172-L.jpg",
      "https://covers.openlibrary.org/b/isbn/153668127X-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/153668127X.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Dark Secret",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://images-na.ssl-images-amazon.com/images/P/0545578043.01.LZZZZZZZ.jpg",
    "coverUrlFallbacks": [
      "https://images-na.ssl-images-amazon.com/images/P/0545578043.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/133814958X-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781338149586-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545578042-L.jpg"
    ]
  },
  {
    "title": "The Dragon Thief",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/15507617-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/15507617-L.jpg"
    ]
  },
  {
    "title": "The Dragon's Eye",
    "author": "Sarwat Chadda",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8741817-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8741817-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1338116711-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1338116711.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1338268724.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Dragonet Prophecy",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13460810-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/13460810-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545443173-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545349185-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9781407147765-L.jpg"
    ]
  },
  {
    "title": "The Enchanted Bridge",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13106067-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/13106067-L.jpg"
    ]
  },
  {
    "title": "The Hidden Kingdom",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7898512-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7898512-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545349208-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0545349257-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0545349257.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Land of Roar",
    "author": "Jenny McLachlan",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13283431-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/13283431-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1094163147-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1094163147.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9781094163147-L.jpg"
    ]
  },
  {
    "title": "The Last Bear",
    "author": "Hannah Gold",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/13143857-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/13143857-L.jpg"
    ]
  },
  {
    "title": "The Lost Heir",
    "author": "Tui T. Sutherland",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7548609-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7548609-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0545942217-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0545942217.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9783785581230-L.jpg"
    ]
  },
  {
    "title": "The Magic Finger",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9158800-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9158800-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0606027343.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/9780140386165-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/9780140386165.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Magic School Bus",
    "author": "Joanna Cole",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/14385456-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/14385456-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545685832-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0545685834-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0545685834.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The Unwanteds",
    "author": "Lisa McMann",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/9243811-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/9243811-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493399.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/1442493372-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1442493372.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "The War of the Witches",
    "author": "Zetta Elliott",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/14538905-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/14538905-L.jpg"
    ]
  },
  {
    "title": "The Witches",
    "author": "Roald Dahl",
    "ageBand": "young_child",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/12374442-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/12374442-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780099504115-L.jpg",
      "https://covers.openlibrary.org/b/isbn/2070655504-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/2070655504.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "This Changes Everything",
    "author": "Naomi Klein",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7306100-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7306100-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780307401991-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9788416367009-L.jpg",
      "https://covers.openlibrary.org/b/isbn/1451697384-L.jpg"
    ]
  },
  {
    "title": "This Totally Bites!",
    "author": "Ruth Ames",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/7249326-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/7249326-L.jpg",
      "https://covers.openlibrary.org/b/isbn/0545258405-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780545258401-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0545208785.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Watership Down",
    "author": "Richard Adams",
    "ageBand": "older_teen_adult",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/6450196-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/6450196-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/6068811743.01.LZZZZZZZ.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/1509881638.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/038039586X-L.jpg"
    ]
  },
  {
    "title": "Wild Rescuers",
    "author": "StacyPlays",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8797477-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8797477-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0062912747.01.LZZZZZZZ.jpg",
      "https://covers.openlibrary.org/b/isbn/0062960776-L.jpg",
      "https://images-na.ssl-images-amazon.com/images/P/0062960776.01.LZZZZZZZ.jpg"
    ]
  },
  {
    "title": "Wonder",
    "author": "R.J. Palacio",
    "ageBand": "older_child_young_teen",
    "popular": false,
    "coverUrl": "https://covers.openlibrary.org/b/id/8223160-L.jpg",
    "coverUrlFallbacks": [
      "https://covers.openlibrary.org/b/id/8223160-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9783867427029-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9788378859420-L.jpg",
      "https://covers.openlibrary.org/b/isbn/9780553509977-L.jpg"
    ]
  }
];
  global.HalalitHomeShelfData = { BAND: BAND, books: BOOKS };
})(typeof window !== "undefined" ? window : this);
