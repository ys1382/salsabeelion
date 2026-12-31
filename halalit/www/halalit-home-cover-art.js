/**
 * Halalit — baked home shelf cover URLs (regenerate: node halalit/scripts/build-home-cover-art.mjs).
 */
(function (global) {
  function normPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }
  function bookKey(title, author) {
    return normPart(title) + "|" + normPart(author);
  }
  var URLS = {
  "ameena s ramadan diary|sara kabil": "https://covers.openlibrary.org/b/id/10874682-L.jpg",
  "artemis fowl|eoin colfer": "https://covers.openlibrary.org/b/id/10212689-L.jpg",
  "charlotte s web|e b white": "https://covers.openlibrary.org/b/id/8461797-L.jpg",
  "chronicles of prydain|lloyd alexander": "https://covers.openlibrary.org/b/id/8726016-L.jpg",
  "echo mountain|lauren wolk": "https://covers.openlibrary.org/b/id/15090585-L.jpg",
  "fablehaven|brandon mull": "https://covers.openlibrary.org/b/id/9312656-L.jpg",
  "fortunately the milk|neil gaiman": "https://covers.openlibrary.org/b/id/7347553-L.jpg",
  "green deen|ibrahim abdul matin": "https://covers.openlibrary.org/b/id/9883193-L.jpg",
  "guess how much i love you|sam mcbratney": "https://covers.openlibrary.org/b/id/13282906-L.jpg",
  "harry potter and the sorcerer s stone|j k rowling": "https://covers.openlibrary.org/b/id/276518-L.jpg",
  "matilda|roald dahl": "https://covers.openlibrary.org/b/id/12889769-L.jpg",
  "pax|sara pennypacker": "https://covers.openlibrary.org/b/id/7442551-L.jpg",
  "pay attention carter jones|gary d schmidt": "https://covers.openlibrary.org/b/id/8795096-L.jpg",
  "ramona and her father|beverly cleary": "https://covers.openlibrary.org/b/id/15087264-L.jpg",
  "spirit animals|scholastic": "https://covers.openlibrary.org/b/id/9395674-L.jpg",
  "the berenstain bears and the messy room|stan and jan berenstain": "https://covers.openlibrary.org/b/id/4277846-L.jpg",
  "the girl who drank the moon|kelly barnhill": "https://covers.openlibrary.org/b/id/7903958-L.jpg",
  "the hobbit|j r r tolkien": "https://covers.openlibrary.org/b/id/14627509-L.jpg",
  "the lion the witch and the wardrobe|c s lewis": "https://covers.openlibrary.org/b/id/8441376-L.jpg",
  "the lorax|dr seuss": "https://covers.openlibrary.org/b/id/422253-L.jpg",
  "to kill a mockingbird|harper lee": "https://covers.openlibrary.org/b/id/14351077-L.jpg",
  "where the wild things are|maurice sendak": "https://images-na.ssl-images-amazon.com/images/P/1555928552.01.LZZZZZZZ.jpg",
  "winnie the pooh|a a milne": "https://covers.openlibrary.org/b/id/8610816-L.jpg",
  "airman|eoin colfer": "https://covers.openlibrary.org/b/id/2815335-L.jpg",
  "amulet|kazu kibuishi": "https://covers.openlibrary.org/b/id/8959585-L.jpg",
  "anne of green gables|l m montgomery": "https://covers.openlibrary.org/b/id/14641084-L.jpg",
  "are you my mother|p d eastman": "https://covers.openlibrary.org/b/id/254626-L.jpg",
  "at first bite|ruth ames": "https://covers.openlibrary.org/b/id/10406232-L.jpg",
  "beezus and ramona|beverly cleary": "https://covers.openlibrary.org/b/id/9404116-L.jpg",
  "berenstain bears|stan and jan berenstain": "https://covers.openlibrary.org/b/id/4480028-L.jpg",
  "castle glower|jessica day george": "https://covers.openlibrary.org/b/id/8612355-L.jpg",
  "dragon flight|jessica day george": "https://covers.openlibrary.org/b/id/6299132-L.jpg",
  "dragon slippers|jessica day george": "https://covers.openlibrary.org/b/id/2762492-L.jpg",
  "dragon spear|jessica day george": "https://covers.openlibrary.org/b/id/7086958-L.jpg",
  "dragons in a bag|zetta elliott": "https://covers.openlibrary.org/b/id/8539817-L.jpg",
  "gregor the overlander|suzanne collins": "https://covers.openlibrary.org/b/id/8345963-L.jpg",
  "grip of the shadow plague|brandon mull": "https://covers.openlibrary.org/b/id/9318523-L.jpg",
  "happy happy clover|sayuri tatsuyama": "https://covers.openlibrary.org/b/id/7555593-L.jpg",
  "hatchet|gary paulsen": "https://covers.openlibrary.org/b/id/11240448-L.jpg",
  "heidi|johanna spyri": "https://covers.openlibrary.org/b/id/13337161-L.jpg",
  "hop on pop|dr seuss": "https://covers.openlibrary.org/b/id/254551-L.jpg",
  "how to change everything|naomi klein": "https://covers.openlibrary.org/b/id/10693369-L.jpg",
  "island of dragons|lisa mcmann": "https://covers.openlibrary.org/b/id/9243811-L.jpg",
  "island of fire|lisa mcmann": "https://covers.openlibrary.org/b/id/7951056-L.jpg",
  "island of graves|lisa mcmann": "https://covers.openlibrary.org/b/id/10432422-L.jpg",
  "island of legends|lisa mcmann": "https://covers.openlibrary.org/b/id/8969802-L.jpg",
  "island of shipwrecks|lisa mcmann": "https://covers.openlibrary.org/b/id/12486408-L.jpg",
  "island of silence|lisa mcmann": "https://covers.openlibrary.org/b/id/10421640-L.jpg",
  "jinx|sage blackwood": "https://covers.openlibrary.org/b/id/8027146-L.jpg",
  "keys to the demon prison|brandon mull": "https://covers.openlibrary.org/b/id/6338351-L.jpg",
  "legend of the realm|alexandra ott": "https://images-na.ssl-images-amazon.com/images/P/1534438610.01.LZZZZZZZ.jpg",
  "love you forever|robert munsch": "https://covers.openlibrary.org/b/id/772161-L.jpg",
  "manatee summer|evan griffith": "https://covers.openlibrary.org/b/id/12824169-L.jpg",
  "piper mccloud|victoria forester": "https://covers.openlibrary.org/b/id/7247900-L.jpg",
  "ramona quimby|beverly cleary": "https://covers.openlibrary.org/b/id/15064600-L.jpg",
  "return to roar|jenny mclachlan": "https://covers.openlibrary.org/b/id/11434668-L.jpg",
  "rise of the evening star|brandon mull": "https://covers.openlibrary.org/b/id/9395138-L.jpg",
  "savvy|ingrid law": "https://covers.openlibrary.org/b/id/10656690-L.jpg",
  "secrets of the dragon sanctuary|brandon mull": "https://covers.openlibrary.org/b/id/9395201-L.jpg",
  "seekers of the wild realm|alexandra ott": "https://covers.openlibrary.org/b/id/10880653-L.jpg",
  "shadow of the dragon kira|kate o hearn": "https://covers.openlibrary.org/b/id/9548306-L.jpg",
  "snow and rose|emily winfield martin": "https://covers.openlibrary.org/b/id/10220115-L.jpg",
  "spark|sarah beth durst": "https://covers.openlibrary.org/b/id/8797001-L.jpg",
  "the animal healer|lauren st john": "https://covers.openlibrary.org/b/id/7895789-L.jpg",
  "the battle for roar|jenny mclachlan": "https://covers.openlibrary.org/b/id/12397289-L.jpg",
  "the berenstain bears and the papa s day surprise|stan berenstain": "https://covers.openlibrary.org/b/id/5017350-L.jpg",
  "the bfg|roald dahl": "https://covers.openlibrary.org/b/id/9176033-L.jpg",
  "the brightest night|tui t sutherland": "https://covers.openlibrary.org/b/id/8476275-L.jpg",
  "the dark secret|tui t sutherland": "https://covers.openlibrary.org/b/id/12649941-L.jpg",
  "the dragon thief|zetta elliott": "https://covers.openlibrary.org/b/id/15507617-L.jpg",
  "the dragon s eye|sarwat chadda": "https://covers.openlibrary.org/b/id/8741817-L.jpg",
  "the dragonet prophecy|tui t sutherland": "https://covers.openlibrary.org/b/id/13460810-L.jpg",
  "the enchanted bridge|zetta elliott": "https://covers.openlibrary.org/b/id/13106067-L.jpg",
  "the hidden kingdom|tui t sutherland": "https://covers.openlibrary.org/b/id/7898512-L.jpg",
  "the land of roar|jenny mclachlan": "https://covers.openlibrary.org/b/id/13283431-L.jpg",
  "the last bear|hannah gold": "https://covers.openlibrary.org/b/id/13143857-L.jpg",
  "the lost heir|tui t sutherland": "https://covers.openlibrary.org/b/id/7548609-L.jpg",
  "the magic finger|roald dahl": "https://covers.openlibrary.org/b/id/9158800-L.jpg",
  "the magic school bus|joanna cole": "https://covers.openlibrary.org/b/id/14385456-L.jpg",
  "the unwanteds|lisa mcmann": "https://covers.openlibrary.org/b/id/9243811-L.jpg",
  "the war of the witches|zetta elliott": "https://covers.openlibrary.org/b/id/14538905-L.jpg",
  "the witches|roald dahl": "https://covers.openlibrary.org/b/id/12374442-L.jpg",
  "this changes everything|naomi klein": "https://covers.openlibrary.org/b/id/7306100-L.jpg",
  "this totally bites|ruth ames": "https://covers.openlibrary.org/b/id/7249326-L.jpg",
  "watership down|richard adams": "https://covers.openlibrary.org/b/id/6450196-L.jpg",
  "wild rescuers|stacyplays": "https://covers.openlibrary.org/b/id/8797477-L.jpg",
  "wonder|r j palacio": "https://covers.openlibrary.org/b/id/8223160-L.jpg"
};
  var FALLBACKS = {
  "ameena s ramadan diary|sara kabil": [
    "https://covers.openlibrary.org/b/id/10874682-L.jpg"
  ],
  "artemis fowl|eoin colfer": [
    "https://covers.openlibrary.org/b/id/10212689-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9781400085910-L.jpg",
    "https://covers.openlibrary.org/b/isbn/8388221779-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/8388221779.01.LZZZZZZZ.jpg"
  ],
  "charlotte s web|e b white": [
    "https://covers.openlibrary.org/b/id/8461797-L.jpg"
  ],
  "chronicles of prydain|lloyd alexander": [
    "https://covers.openlibrary.org/b/id/8726016-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780030074318-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9781250000934-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0030074312-L.jpg"
  ],
  "echo mountain|lauren wolk": [
    "https://covers.openlibrary.org/b/id/15090585-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9788379660711-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780593155813-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0241424194.01.LZZZZZZZ.jpg"
  ],
  "fablehaven|brandon mull": [
    "https://covers.openlibrary.org/b/id/9312656-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545133630-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9022553507-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/9022553507.01.LZZZZZZZ.jpg"
  ],
  "fortunately the milk|neil gaiman": [
    "https://covers.openlibrary.org/b/id/7347553-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780062295156-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0062224093-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0062224093.01.LZZZZZZZ.jpg"
  ],
  "green deen|ibrahim abdul matin": [
    "https://covers.openlibrary.org/b/id/9883193-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1605094641-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1605094641.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1605099465.01.LZZZZZZZ.jpg"
  ],
  "guess how much i love you|sam mcbratney": [
    "https://covers.openlibrary.org/b/id/13282906-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9781844281084-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0744549183-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0744549183.01.LZZZZZZZ.jpg"
  ],
  "harry potter and the sorcerer s stone|j k rowling": [
    "https://covers.openlibrary.org/b/id/276518-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0439211166-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0439211166.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780439211161-L.jpg"
  ],
  "matilda|roald dahl": [
    "https://covers.openlibrary.org/b/id/12889769-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780142425381-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780141346342-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1849678189.01.LZZZZZZZ.jpg"
  ],
  "pax|sara pennypacker": [
    "https://covers.openlibrary.org/b/id/7442551-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780062377012-L.jpg"
  ],
  "pay attention carter jones|gary d schmidt": [
    "https://covers.openlibrary.org/b/id/8795096-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1783448059.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780544790858-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1328526917.01.LZZZZZZZ.jpg"
  ],
  "ramona and her father|beverly cleary": [
    "https://covers.openlibrary.org/b/id/15087264-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0812427424-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0812427424.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9783781703018-L.jpg"
  ],
  "spirit animals|scholastic": [
    "https://covers.openlibrary.org/b/id/9395674-L.jpg"
  ],
  "the berenstain bears and the messy room|stan and jan berenstain": [
    "https://covers.openlibrary.org/b/id/4277846-L.jpg"
  ],
  "the girl who drank the moon|kelly barnhill": [
    "https://covers.openlibrary.org/b/id/7903958-L.jpg",
    "https://covers.openlibrary.org/b/isbn/8491376135-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/8491376135.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9786023947317-L.jpg"
  ],
  "the hobbit|j r r tolkien": [
    "https://covers.openlibrary.org/b/id/14627509-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0048230693-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/061382735X.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/0458920304-L.jpg"
  ],
  "the lion the witch and the wardrobe|c s lewis": [
    "https://covers.openlibrary.org/b/id/8441376-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0060290137-L.jpg",
    "https://covers.openlibrary.org/b/isbn/061362176X-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/061362176X.01.LZZZZZZZ.jpg"
  ],
  "the lorax|dr seuss": [
    "https://covers.openlibrary.org/b/id/422253-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0007305826-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0007305826.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780525707318-L.jpg"
  ],
  "to kill a mockingbird|harper lee": [
    "https://covers.openlibrary.org/b/id/14351077-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0061205699-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0061205699.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780060888701-L.jpg"
  ],
  "where the wild things are|maurice sendak": [
    "https://images-na.ssl-images-amazon.com/images/P/1555928552.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/id/15632197-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9650717935-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/9650717935.01.LZZZZZZZ.jpg"
  ],
  "winnie the pooh|a a milne": [
    "https://covers.openlibrary.org/b/id/8610816-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0721478433-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0721478433.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/3791513249-L.jpg"
  ],
  "airman|eoin colfer": [
    "https://covers.openlibrary.org/b/id/2815335-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0141908882.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780141322216-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780141808550-L.jpg"
  ],
  "amulet|kazu kibuishi": [
    "https://covers.openlibrary.org/b/id/8959585-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780606264990-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0545208890-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0545208890.01.LZZZZZZZ.jpg"
  ],
  "anne of green gables|l m montgomery": [
    "https://covers.openlibrary.org/b/id/14641084-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780603551321-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9781403709806-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0531169804-L.jpg"
  ],
  "are you my mother|p d eastman": [
    "https://covers.openlibrary.org/b/id/254626-L.jpg"
  ],
  "at first bite|ruth ames": [
    "https://covers.openlibrary.org/b/id/10406232-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780606232364-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545324878-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0545324874-L.jpg"
  ],
  "beezus and ramona|beverly cleary": [
    "https://covers.openlibrary.org/b/id/9404116-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/9780061684937.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0688310761.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780380709182-L.jpg"
  ],
  "berenstain bears|stan and jan berenstain": [
    "https://covers.openlibrary.org/b/id/4480028-L.jpg"
  ],
  "castle glower|jessica day george": [
    "https://covers.openlibrary.org/b/id/8612355-L.jpg"
  ],
  "dragon flight|jessica day george": [
    "https://covers.openlibrary.org/b/id/6299132-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1408824787.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/1408817411-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1408817411.01.LZZZZZZZ.jpg"
  ],
  "dragon slippers|jessica day george": [
    "https://covers.openlibrary.org/b/id/2762492-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1417818123-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1417818123.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/1599900572-L.jpg"
  ],
  "dragon spear|jessica day george": [
    "https://covers.openlibrary.org/b/id/7086958-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1408817403-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1408817403.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/9781408824795.01.LZZZZZZZ.jpg"
  ],
  "dragons in a bag|zetta elliott": [
    "https://covers.openlibrary.org/b/id/8539817-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1524770450-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1524770450.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781524770464-L.jpg"
  ],
  "gregor the overlander|suzanne collins": [
    "https://covers.openlibrary.org/b/id/8345963-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/9781417637676.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780439678131-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1546148124.01.LZZZZZZZ.jpg"
  ],
  "grip of the shadow plague|brandon mull": [
    "https://covers.openlibrary.org/b/id/9318523-L.jpg",
    "https://covers.openlibrary.org/b/isbn/849918281X-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/849918281X.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1439590605.01.LZZZZZZZ.jpg"
  ],
  "happy happy clover|sayuri tatsuyama": [
    "https://covers.openlibrary.org/b/id/7555593-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1421526565-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1421526565.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781421526560-L.jpg"
  ],
  "hatchet|gary paulsen": [
    "https://covers.openlibrary.org/b/id/11240448-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1432850393-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1432850393.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/8427932065-L.jpg"
  ],
  "heidi|johanna spyri": [
    "https://covers.openlibrary.org/b/id/13337161-L.jpg"
  ],
  "hop on pop|dr seuss": [
    "https://covers.openlibrary.org/b/id/254551-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0001711180-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0583324215-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780001720657-L.jpg"
  ],
  "how to change everything|naomi klein": [
    "https://covers.openlibrary.org/b/id/10693369-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1534474536-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1534474536.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0241492955.01.LZZZZZZZ.jpg"
  ],
  "island of dragons|lisa mcmann": [
    "https://covers.openlibrary.org/b/id/9243811-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493399.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/1442493372-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493372.01.LZZZZZZZ.jpg"
  ],
  "island of fire|lisa mcmann": [
    "https://covers.openlibrary.org/b/id/7951056-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0606357963-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0606357963.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780606357968-L.jpg"
  ],
  "island of graves|lisa mcmann": [
    "https://covers.openlibrary.org/b/id/10432422-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493364.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/1442493356-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493356.01.LZZZZZZZ.jpg"
  ],
  "island of legends|lisa mcmann": [
    "https://covers.openlibrary.org/b/id/8969802-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493305.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0606371346.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781480683372-L.jpg"
  ],
  "island of shipwrecks|lisa mcmann": [
    "https://covers.openlibrary.org/b/id/12486408-L.jpg",
    "https://covers.openlibrary.org/b/id/10659650-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493321.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781442493315-L.jpg"
  ],
  "island of silence|lisa mcmann": [
    "https://covers.openlibrary.org/b/id/10421640-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1442407719-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442407719.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442407735.01.LZZZZZZZ.jpg"
  ],
  "jinx|sage blackwood": [
    "https://covers.openlibrary.org/b/id/8027146-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780062129901-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0062129929.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/0062129910-L.jpg"
  ],
  "keys to the demon prison|brandon mull": [
    "https://covers.openlibrary.org/b/id/6338351-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/8499184383.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9788377478431-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9788377478424-L.jpg"
  ],
  "legend of the realm|alexandra ott": [
    "https://images-na.ssl-images-amazon.com/images/P/1534438610.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1534438629.01.LZZZZZZZ.jpg"
  ],
  "love you forever|robert munsch": [
    "https://covers.openlibrary.org/b/id/772161-L.jpg",
    "https://covers.openlibrary.org/b/isbn/8995048921-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0812469496.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/6059933602-L.jpg"
  ],
  "manatee summer|evan griffith": [
    "https://covers.openlibrary.org/b/id/12824169-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780063094918-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/9780063094932.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0063094924.01.LZZZZZZZ.jpg"
  ],
  "piper mccloud|victoria forester": [
    "https://covers.openlibrary.org/b/id/7247900-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0312374623-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0312374623.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780312374624-L.jpg"
  ],
  "ramona quimby|beverly cleary": [
    "https://covers.openlibrary.org/b/id/15064600-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780590687249-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0590503146-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0061972347-L.jpg"
  ],
  "return to roar|jenny mclachlan": [
    "https://covers.openlibrary.org/b/id/11434668-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780062982742-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0062982753.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1405295023.01.LZZZZZZZ.jpg"
  ],
  "rise of the evening star|brandon mull": [
    "https://covers.openlibrary.org/b/id/9395138-L.jpg",
    "https://covers.openlibrary.org/b/isbn/8377475782-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/8377475782.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/8499181325.01.LZZZZZZZ.jpg"
  ],
  "savvy|ingrid law": [
    "https://covers.openlibrary.org/b/id/10656690-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0803733062-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0803733062.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0141918055.01.LZZZZZZZ.jpg"
  ],
  "secrets of the dragon sanctuary|brandon mull": [
    "https://covers.openlibrary.org/b/id/9395201-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9786053431404-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9788377478950-L.jpg",
    "https://covers.openlibrary.org/b/isbn/8377478951-L.jpg"
  ],
  "seekers of the wild realm|alexandra ott": [
    "https://covers.openlibrary.org/b/id/10880653-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9781534438590-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1534438599-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1534438599.01.LZZZZZZZ.jpg"
  ],
  "shadow of the dragon kira|kate o hearn": [
    "https://covers.openlibrary.org/b/id/9548306-L.jpg",
    "https://covers.openlibrary.org/b/isbn/193527905X-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/193527905X.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781935279051-L.jpg"
  ],
  "snow and rose|emily winfield martin": [
    "https://covers.openlibrary.org/b/id/10220115-L.jpg"
  ],
  "spark|sarah beth durst": [
    "https://covers.openlibrary.org/b/id/8797001-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0358206383.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781328973429-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1328973425-L.jpg"
  ],
  "the animal healer|lauren st john": [
    "https://covers.openlibrary.org/b/id/7895789-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1842556673-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1842556673.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781101012734-L.jpg"
  ],
  "the battle for roar|jenny mclachlan": [
    "https://covers.openlibrary.org/b/id/12397289-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9781405298148-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1405298146-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1405298146.01.LZZZZZZZ.jpg"
  ],
  "the berenstain bears and the papa s day surprise|stan berenstain": [
    "https://covers.openlibrary.org/b/id/5017350-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0613641523-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0613641523.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780613641524-L.jpg"
  ],
  "the bfg|roald dahl": [
    "https://covers.openlibrary.org/b/id/9176033-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9788573261295-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/3499207982.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0141348364.01.LZZZZZZZ.jpg"
  ],
  "the brightest night|tui t sutherland": [
    "https://covers.openlibrary.org/b/id/8476275-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780606370172-L.jpg",
    "https://covers.openlibrary.org/b/isbn/153668127X-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/153668127X.01.LZZZZZZZ.jpg"
  ],
  "the dark secret|tui t sutherland": [
    "https://covers.openlibrary.org/b/id/12649941-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0545578043.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545813082-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9787544839877-L.jpg"
  ],
  "the dragon thief|zetta elliott": [
    "https://covers.openlibrary.org/b/id/15507617-L.jpg"
  ],
  "the dragon s eye|sarwat chadda": [
    "https://covers.openlibrary.org/b/id/8741817-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1338116711-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1338116711.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1338268724.01.LZZZZZZZ.jpg"
  ],
  "the dragonet prophecy|tui t sutherland": [
    "https://covers.openlibrary.org/b/id/13460810-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545443173-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545349185-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9781407147765-L.jpg"
  ],
  "the enchanted bridge|zetta elliott": [
    "https://covers.openlibrary.org/b/id/13106067-L.jpg"
  ],
  "the hidden kingdom|tui t sutherland": [
    "https://covers.openlibrary.org/b/id/7898512-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545349208-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0545349257-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0545349257.01.LZZZZZZZ.jpg"
  ],
  "the land of roar|jenny mclachlan": [
    "https://covers.openlibrary.org/b/id/13283431-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1094163147-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1094163147.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9781094163147-L.jpg"
  ],
  "the last bear|hannah gold": [
    "https://covers.openlibrary.org/b/id/13143857-L.jpg"
  ],
  "the lost heir|tui t sutherland": [
    "https://covers.openlibrary.org/b/id/7548609-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0545942217-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0545942217.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9783785581230-L.jpg"
  ],
  "the magic finger|roald dahl": [
    "https://covers.openlibrary.org/b/id/9158800-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0606027343.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/9780140386165-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/9780140386165.01.LZZZZZZZ.jpg"
  ],
  "the magic school bus|joanna cole": [
    "https://covers.openlibrary.org/b/id/14385456-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545685832-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0545685834-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0545685834.01.LZZZZZZZ.jpg"
  ],
  "the unwanteds|lisa mcmann": [
    "https://covers.openlibrary.org/b/id/9243811-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493399.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/1442493372-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1442493372.01.LZZZZZZZ.jpg"
  ],
  "the war of the witches|zetta elliott": [
    "https://covers.openlibrary.org/b/id/14538905-L.jpg"
  ],
  "the witches|roald dahl": [
    "https://covers.openlibrary.org/b/id/12374442-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780099504115-L.jpg",
    "https://covers.openlibrary.org/b/isbn/2070655504-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/2070655504.01.LZZZZZZZ.jpg"
  ],
  "this changes everything|naomi klein": [
    "https://covers.openlibrary.org/b/id/7306100-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780307401991-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9788416367009-L.jpg",
    "https://covers.openlibrary.org/b/isbn/1451697384-L.jpg"
  ],
  "this totally bites|ruth ames": [
    "https://covers.openlibrary.org/b/id/7249326-L.jpg",
    "https://covers.openlibrary.org/b/isbn/0545258405-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780545258401-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0545208785.01.LZZZZZZZ.jpg"
  ],
  "watership down|richard adams": [
    "https://covers.openlibrary.org/b/id/6450196-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/6068811743.01.LZZZZZZZ.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/1509881638.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/038039586X-L.jpg"
  ],
  "wild rescuers|stacyplays": [
    "https://covers.openlibrary.org/b/id/8797477-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0062912747.01.LZZZZZZZ.jpg",
    "https://covers.openlibrary.org/b/isbn/0062960776-L.jpg",
    "https://images-na.ssl-images-amazon.com/images/P/0062960776.01.LZZZZZZZ.jpg"
  ],
  "wonder|r j palacio": [
    "https://covers.openlibrary.org/b/id/8223160-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9783867427029-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9788378859420-L.jpg",
    "https://covers.openlibrary.org/b/isbn/9780553509977-L.jpg"
  ]
};
  function urlFor(title, author) {
    var k = bookKey(title, author);
    if (URLS[k]) return URLS[k];
    var t = normPart(title);
    var keys = Object.keys(URLS);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf(t + "|") === 0) return URLS[keys[i]];
    }
    return "";
  }
  function urlListFor(title, author) {
    var k = bookKey(title, author);
    if (FALLBACKS[k] && FALLBACKS[k].length) return FALLBACKS[k].slice();
    var one = urlFor(title, author);
    return one ? [one] : [];
  }
  global.HalalitHomeCoverArt = {
    bookKey: bookKey,
    urlFor: urlFor,
    urlListFor: urlListFor,
    URLS: URLS,
    FALLBACKS: FALLBACKS,
  };
})(typeof window !== "undefined" ? window : this);
