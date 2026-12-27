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
  "harry potter and the sorcerer s stone|j k rowling": "https://covers.openlibrary.org/b/id/276518-L.jpg",
  "the hobbit|j r r tolkien": "https://covers.openlibrary.org/b/id/14627509-L.jpg",
  "charlotte s web|e b white": "https://covers.openlibrary.org/b/id/8461797-L.jpg",
  "the girl who drank the moon|kelly barnhill": "https://covers.openlibrary.org/b/title/The%20Girl%20Who%20Drank%20the%20Moon-L.jpg",
  "fablehaven|brandon mull": "https://covers.openlibrary.org/b/id/9312656-L.jpg",
  "the lion the witch and the wardrobe|c s lewis": "https://covers.openlibrary.org/b/id/8441376-L.jpg",
  "ameena s ramadan diary|sara kabil": "https://covers.openlibrary.org/b/id/10874682-L.jpg",
  "where the wild things are|maurice sendak": "https://covers.openlibrary.org/b/id/15632197-L.jpg",
  "the berenstain bears and the messy room|stan and jan berenstain": "https://covers.openlibrary.org/b/id/15427057-L.jpg",
  "fortunately the milk|neil gaiman": "https://covers.openlibrary.org/b/id/7347553-L.jpg",
  "ramona and her father|beverly cleary": "https://covers.openlibrary.org/b/id/15087264-L.jpg",
  "spirit animals|scholastic": "https://covers.openlibrary.org/b/id/9395674-L.jpg",
  "chronicles of prydain|lloyd alexander": "https://covers.openlibrary.org/b/id/8726016-L.jpg",
  "artemis fowl|eoin colfer": "https://covers.openlibrary.org/b/id/10212689-L.jpg",
  "green deen|ibrahim abdul matin": "https://covers.openlibrary.org/b/id/9883193-L.jpg",
  "to kill a mockingbird|harper lee": "https://covers.openlibrary.org/b/id/14351077-L.jpg",
  "pax|sara pennypacker": "https://covers.openlibrary.org/b/id/7442551-L.jpg",
  "the lorax|dr seuss": "https://covers.openlibrary.org/b/id/422253-L.jpg",
  "guess how much i love you|sam mcbratney": "https://covers.openlibrary.org/b/id/13282906-L.jpg",
  "winnie the pooh|a a milne": "https://covers.openlibrary.org/b/id/8610816-L.jpg",
  "matilda|roald dahl": "https://covers.openlibrary.org/b/id/12889769-L.jpg",
  "echo mountain|lauren wolk": "https://covers.openlibrary.org/b/id/15090585-L.jpg",
  "pay attention carter jones|gary d schmidt": "https://covers.openlibrary.org/b/id/8795096-L.jpg",
  "snow and rose|emily winfield martin": "https://covers.openlibrary.org/b/id/10220115-L.jpg",
  "the last bear|hannah gold": "https://covers.openlibrary.org/b/id/13143857-L.jpg",
  "jinx|sage blackwood": "https://covers.openlibrary.org/b/id/8027146-L.jpg",
  "manatee summer|evan griffith": "https://covers.openlibrary.org/b/id/12824169-L.jpg",
  "spark|sarah beth durst": "https://covers.openlibrary.org/b/id/8797001-L.jpg",
  "watership down|richard adams": "https://covers.openlibrary.org/b/id/6450196-L.jpg",
  "the magic school bus|": "https://covers.openlibrary.org/b/id/383710-L.jpg",
  "heidi|johanna spyri": "https://covers.openlibrary.org/b/title/Heidi-L.jpg",
  "happy happy clover|sayuri tatsuyama": "https://covers.openlibrary.org/b/id/7555593-L.jpg",
  "the animal healer|lauren st john": "https://covers.openlibrary.org/b/id/7895789-L.jpg",
  "how to change everything|naomi klein": "https://covers.openlibrary.org/b/id/10693369-L.jpg",
  "this changes everything|naomi klein": "https://covers.openlibrary.org/b/id/7306100-L.jpg",
  "the magic finger|roald dahl": "https://covers.openlibrary.org/b/id/9158800-L.jpg",
  "castle glower|jessica day george": "https://covers.openlibrary.org/b/id/8612355-L.jpg",
  "piper mccloud|victoria forester": "https://covers.openlibrary.org/b/id/7247900-L.jpg",
  "guess how much i love you|": "https://covers.openlibrary.org/b/id/13282906-L.jpg",
  "love you forever|": "https://covers.openlibrary.org/b/id/772161-L.jpg",
  "hop on pop|dr seuss": "https://covers.openlibrary.org/b/id/254551-L.jpg",
  "are you my mother|": "https://covers.openlibrary.org/b/id/254626-L.jpg",
  "the witches|roald dahl": "https://covers.openlibrary.org/b/id/12374442-L.jpg",
  "airman|eoin colfer": "https://covers.openlibrary.org/b/id/2815335-L.jpg",
  "at first bite|ruth ames": "https://covers.openlibrary.org/b/id/10406232-L.jpg",
  "gregor the overlander|suzanne collins": "https://covers.openlibrary.org/b/id/8345963-L.jpg",
  "wonder|r j palacio": "https://covers.openlibrary.org/b/id/8223160-L.jpg",
  "hatchet|gary paulsen": "https://covers.openlibrary.org/b/id/11240448-L.jpg",
  "anne of green gables|l m montgomery": "https://covers.openlibrary.org/b/title/Anne%20of%20Green%20Gables-L.jpg",
  "the bfg|roald dahl": "https://covers.openlibrary.org/b/id/9176033-L.jpg",
  "beezus and ramona|beverly cleary": "https://covers.openlibrary.org/b/id/9404116-L.jpg",
  "ramona quimby|beverly cleary": "https://covers.openlibrary.org/b/id/15064600-L.jpg",
  "the dragon s eye|sarwat chadda": "https://covers.openlibrary.org/b/id/8741817-L.jpg",
  "rise of the evening star|brandon mull": "https://covers.openlibrary.org/b/id/9395138-L.jpg",
  "grip of the shadow plague|brandon mull": "https://covers.openlibrary.org/b/id/9318523-L.jpg",
  "secrets of the dragon sanctuary|brandon mull": "https://covers.openlibrary.org/b/id/9395201-L.jpg",
  "keys to the demon prison|brandon mull": "https://covers.openlibrary.org/b/id/6338351-L.jpg",
  "the dragonet prophecy|tui t sutherland": "https://covers.openlibrary.org/b/id/13460810-L.jpg",
  "the lost heir|tui t sutherland": "https://covers.openlibrary.org/b/id/7548609-L.jpg",
  "the hidden kingdom|tui t sutherland": "https://covers.openlibrary.org/b/id/9174201-L.jpg",
  "the dark secret|tui t sutherland": "https://covers.openlibrary.org/b/id/12649941-L.jpg",
  "the brightest night|tui t sutherland": "https://covers.openlibrary.org/b/id/8476275-L.jpg",
  "dragons in a bag|zetta elliott": "https://covers.openlibrary.org/b/id/8539817-L.jpg",
  "the dragon thief|zetta elliott": "https://covers.openlibrary.org/b/id/15507617-L.jpg",
  "the enchanted bridge|zetta elliott": "https://covers.openlibrary.org/b/id/13106067-L.jpg",
  "the war of the witches|zetta elliott": "https://covers.openlibrary.org/b/id/14538905-L.jpg",
  "the unwanteds|lisa mcmann": "https://covers.openlibrary.org/b/id/9243811-L.jpg",
  "island of silence|lisa mcmann": "https://covers.openlibrary.org/b/id/10421640-L.jpg",
  "island of fire|lisa mcmann": "https://covers.openlibrary.org/b/id/7951056-L.jpg",
  "island of legends|lisa mcmann": "https://covers.openlibrary.org/b/id/8969802-L.jpg",
  "island of shipwrecks|lisa mcmann": "https://covers.openlibrary.org/b/id/12486408-L.jpg",
  "island of graves|lisa mcmann": "https://covers.openlibrary.org/b/id/10432422-L.jpg",
  "island of dragons|lisa mcmann": "https://covers.openlibrary.org/b/id/9243811-L.jpg",
  "dragon slippers|jessica day george": "https://covers.openlibrary.org/b/id/2762492-L.jpg",
  "dragon flight|jessica day george": "https://covers.openlibrary.org/b/id/6299132-L.jpg",
  "dragon spear|jessica day george": "https://covers.openlibrary.org/b/id/7086958-L.jpg",
  "the land of roar|jenny mclachlan": "https://covers.openlibrary.org/b/id/13283431-L.jpg",
  "return to roar|jenny mclachlan": "https://covers.openlibrary.org/b/id/11434668-L.jpg",
  "seekers of the wild realm|alexandra ott": "https://covers.openlibrary.org/b/id/10880653-L.jpg",
  "this totally bites|ruth ames": "https://covers.openlibrary.org/b/id/7249326-L.jpg",
  "savvy|ingrid law": "https://covers.openlibrary.org/b/id/10656690-L.jpg",
  "artemis fowl|": "https://covers.openlibrary.org/b/id/10212689-L.jpg",
  "amulet|kazu kibuishi": "https://covers.openlibrary.org/b/id/8959585-L.jpg",
  "wild rescuers|stacyplays": "https://covers.openlibrary.org/b/id/8797477-L.jpg",
  "berenstain bears|": "https://covers.openlibrary.org/b/id/7903996-L.jpg",
  "the berenstain bears and the papa s day surprise|stan berenstain": "https://covers.openlibrary.org/b/id/5017350-L.jpg"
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
  global.HalalitHomeCoverArt = { bookKey: bookKey, urlFor: urlFor, URLS: URLS };
})(typeof window !== "undefined" ? window : this);
