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
  "harry potter and the sorcerer s stone|j k rowling": "https://covers.openlibrary.org/b/id/8739161-L.jpg",
  "the hobbit|j r r tolkien": "https://covers.openlibrary.org/b/id/15266208-L.jpg",
  "the lion the witch and the wardrobe|c s lewis": "https://covers.openlibrary.org/b/id/12082720-L.jpg",
  "ameena s ramadan diary|sara kabil": "https://covers.openlibrary.org/b/id/10874682-L.jpg",
  "artemis fowl|eoin colfer": "https://covers.openlibrary.org/b/isbn/9789524593311-L.jpg",
  "the berenstain bears and the messy room|stan and jan berenstain": "https://covers.openlibrary.org/b/id/15427057-L.jpg",
  "fortunately the milk|neil gaiman": "https://covers.openlibrary.org/b/id/7347553-L.jpg",
  "charlotte s web|e b white": "https://covers.openlibrary.org/b/id/15390301-L.jpg",
  "the lorax|dr seuss": "https://covers.openlibrary.org/b/isbn/9780001700123-L.jpg",
  "the girl who drank the moon|kelly barnhill": "https://covers.openlibrary.org/b/id/7903958-L.jpg",
  "echo mountain|lauren wolk": "https://covers.openlibrary.org/b/id/15090585-L.jpg",
  "pay attention carter jones|gary d schmidt": "https://covers.openlibrary.org/b/id/8795096-L.jpg",
  "to kill a mockingbird|harper lee": "https://covers.openlibrary.org/b/id/8814495-L.jpg",
  "snow and rose|emily winfield martin": "https://covers.openlibrary.org/b/title/Snow%20and%20Rose-L.jpg",
  "pax|sara pennypacker": "https://covers.openlibrary.org/b/id/7442551-L.jpg",
  "the last bear|hannah gold": "https://covers.openlibrary.org/b/title/The%20Last%20Bear-L.jpg",
  "jinx|sage blackwood": "https://covers.openlibrary.org/b/id/7222246-L.jpg",
  "manatee summer|evan griffith": "https://covers.openlibrary.org/b/id/12824169-L.jpg",
  "spark|sarah beth durst": "https://covers.openlibrary.org/b/id/8797001-L.jpg",
  "green deen|ibrahim abdul matin": "https://covers.openlibrary.org/b/id/9883193-L.jpg",
  "watership down|richard adams": "https://covers.openlibrary.org/b/id/72855-L.jpg",
  "the magic school bus|": "https://covers.openlibrary.org/b/id/8025243-L.jpg",
  "heidi|johanna spyri": "https://covers.openlibrary.org/b/id/8749033-L.jpg",
  "happy happy clover|sayuri tatsuyama": "https://covers.openlibrary.org/b/id/7655638-L.jpg",
  "the animal healer|lauren st john": "https://covers.openlibrary.org/b/title/The%20Animal%20Healer-L.jpg",
  "how to change everything|naomi klein": "https://covers.openlibrary.org/b/id/10693369-L.jpg",
  "this changes everything|naomi klein": "https://covers.openlibrary.org/b/id/15383252-L.jpg",
  "the magic finger|roald dahl": "https://covers.openlibrary.org/b/id/15456207-L.jpg",
  "seekers of the wild realm|alexandra ott": "https://covers.openlibrary.org/b/id/10880653-L.jpg",
  "castle glower|jessica day george": "https://covers.openlibrary.org/b/title/Castle%20Glower-L.jpg",
  "piper mccloud|victoria forester": "https://covers.openlibrary.org/b/id/6639840-L.jpg",
  "guess how much i love you|": "https://covers.openlibrary.org/b/isbn/9781536245394-L.jpg",
  "love you forever|": "https://covers.openlibrary.org/b/id/10690060-L.jpg",
  "hop on pop|dr seuss": "https://covers.openlibrary.org/b/isbn/9780007922604-L.jpg",
  "are you my mother|": "https://covers.openlibrary.org/b/isbn/131268318X-L.jpg",
  "the witches|roald dahl": "https://covers.openlibrary.org/b/id/9298646-L.jpg",
  "airman|eoin colfer": "https://covers.openlibrary.org/b/id/2815335-L.jpg",
  "at first bite|ruth ames": "https://covers.openlibrary.org/b/id/10406232-L.jpg",
  "gregor the overlander|suzanne collins": "https://covers.openlibrary.org/b/id/8345963-L.jpg",
  "wonder|r j palacio": "https://covers.openlibrary.org/b/id/13262703-L.jpg",
  "hatchet|gary paulsen": "https://covers.openlibrary.org/b/id/13306492-L.jpg",
  "anne of green gables|l m montgomery": "https://covers.openlibrary.org/b/isbn/9781979496667-L.jpg",
  "winnie the pooh|a a milne": "https://covers.openlibrary.org/b/isbn/9798986968711-L.jpg",
  "matilda|roald dahl": "https://covers.openlibrary.org/b/id/14653667-L.jpg",
  "the bfg|roald dahl": "https://covers.openlibrary.org/b/id/9298715-L.jpg",
  "beezus and ramona|beverly cleary": "https://covers.openlibrary.org/b/id/9404116-L.jpg",
  "ramona and her father|beverly cleary": "https://covers.openlibrary.org/b/id/10582568-L.jpg",
  "ramona quimby|beverly cleary": "https://covers.openlibrary.org/b/id/10789433-L.jpg",
  "spirit animals|scholastic": "https://covers.openlibrary.org/b/title/Spirit%20Animals-L.jpg",
  "fablehaven|brandon mull": "https://covers.openlibrary.org/b/id/9312656-L.jpg",
  "chronicles of prydain|lloyd alexander": "https://covers.openlibrary.org/b/id/8726016-L.jpg",
  "this totally bites|ruth ames": "https://covers.openlibrary.org/b/id/10545226-L.jpg",
  "savvy|ingrid law": "https://covers.openlibrary.org/b/id/12827257-L.jpg",
  "artemis fowl|": "https://covers.openlibrary.org/b/id/12638357-L.jpg",
  "amulet|kazu kibuishi": "https://covers.openlibrary.org/b/id/8959585-L.jpg",
  "wild rescuers|stacyplays": "https://covers.openlibrary.org/b/id/12084073-L.jpg",
  "berenstain bears|": "https://covers.openlibrary.org/b/id/30271-L.jpg",
  "the berenstain bears and the papa s day surprise|stan berenstain": "https://covers.openlibrary.org/b/id/5017350-L.jpg"
};
  function urlFor(title, author) {
    var k = bookKey(title, author);
    return URLS[k] || "";
  }
  global.HalalitHomeCoverArt = { bookKey: bookKey, urlFor: urlFor, URLS: URLS };
})(typeof window !== "undefined" ? window : this);
