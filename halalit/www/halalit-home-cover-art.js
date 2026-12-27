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
  "artemis fowl|eoin colfer": "https://covers.openlibrary.org/b/title/Artemis%20Fowl-L.jpg",
  "charlotte s web|e b white": "https://covers.openlibrary.org/b/title/Charlotte's%20Web-L.jpg",
  "chronicles of prydain|lloyd alexander": "https://covers.openlibrary.org/b/title/Chronicles%20of%20Prydain-L.jpg",
  "echo mountain|lauren wolk": "https://covers.openlibrary.org/b/title/Echo%20Mountain-L.jpg",
  "fablehaven|brandon mull": "https://covers.openlibrary.org/b/title/Fablehaven-L.jpg",
  "fortunately the milk|neil gaiman": "https://covers.openlibrary.org/b/title/Fortunately%2C%20the%20Milk-L.jpg",
  "green deen|ibrahim abdul matin": "https://covers.openlibrary.org/b/title/Green%20Deen-L.jpg",
  "guess how much i love you|sam mcbratney": "https://covers.openlibrary.org/b/title/Guess%20How%20Much%20I%20Love%20You-L.jpg",
  "harry potter and the sorcerer s stone|j k rowling": "https://covers.openlibrary.org/b/title/Harry%20Potter%20and%20the%20Sorcerer's%20Stone-L.jpg",
  "matilda|roald dahl": "https://covers.openlibrary.org/b/title/Matilda-L.jpg",
  "pax|sara pennypacker": "https://covers.openlibrary.org/b/title/Pax-L.jpg",
  "pay attention carter jones|gary d schmidt": "https://covers.openlibrary.org/b/title/Pay%20Attention%2C%20Carter%20Jones-L.jpg",
  "ramona and her father|beverly cleary": "https://covers.openlibrary.org/b/title/Ramona%20and%20Her%20Father-L.jpg",
  "spirit animals|scholastic": "https://covers.openlibrary.org/b/id/9395674-L.jpg",
  "the berenstain bears and the messy room|stan and jan berenstain": "https://covers.openlibrary.org/b/title/The%20Berenstain%20Bears%20and%20the%20Messy%20Room-L.jpg",
  "the girl who drank the moon|kelly barnhill": "https://covers.openlibrary.org/b/title/The%20Girl%20Who%20Drank%20the%20Moon-L.jpg",
  "the hobbit|j r r tolkien": "https://covers.openlibrary.org/b/title/The%20Hobbit-L.jpg",
  "the lion the witch and the wardrobe|c s lewis": "https://covers.openlibrary.org/b/title/The%20Lion%2C%20the%20Witch%20and%20the%20Wardrobe-L.jpg",
  "the lorax|dr seuss": "https://covers.openlibrary.org/b/title/The%20Lorax-L.jpg",
  "to kill a mockingbird|harper lee": "https://covers.openlibrary.org/b/title/To%20Kill%20a%20Mockingbird-L.jpg",
  "where the wild things are|maurice sendak": "https://covers.openlibrary.org/b/title/Where%20the%20Wild%20Things%20Are-L.jpg",
  "winnie the pooh|a a milne": "https://covers.openlibrary.org/b/title/Winnie-the-Pooh-L.jpg",
  "airman|eoin colfer": "https://covers.openlibrary.org/b/title/Airman-L.jpg",
  "amulet|kazu kibuishi": "https://covers.openlibrary.org/b/title/Amulet-L.jpg",
  "anne of green gables|l m montgomery": "https://covers.openlibrary.org/b/title/Anne%20of%20Green%20Gables-L.jpg",
  "are you my mother|": "https://covers.openlibrary.org/b/title/Are%20You%20My%20Mother%3F-L.jpg",
  "artemis fowl|": "https://covers.openlibrary.org/b/title/Artemis%20Fowl-L.jpg",
  "at first bite|ruth ames": "https://covers.openlibrary.org/b/title/At%20First%20Bite-L.jpg",
  "beezus and ramona|beverly cleary": "https://covers.openlibrary.org/b/title/Beezus%20and%20Ramona-L.jpg",
  "berenstain bears|": "https://covers.openlibrary.org/b/title/Berenstain%20Bears-L.jpg",
  "castle glower|jessica day george": "https://covers.openlibrary.org/b/id/8612355-L.jpg",
  "dragon flight|jessica day george": "https://covers.openlibrary.org/b/title/Dragon%20Flight-L.jpg",
  "dragon slippers|jessica day george": "https://covers.openlibrary.org/b/title/Dragon%20Slippers-L.jpg",
  "dragon spear|jessica day george": "https://covers.openlibrary.org/b/title/Dragon%20Spear-L.jpg",
  "dragons in a bag|zetta elliott": "https://covers.openlibrary.org/b/title/Dragons%20in%20a%20Bag-L.jpg",
  "gregor the overlander|suzanne collins": "https://covers.openlibrary.org/b/title/Gregor%20the%20Overlander-L.jpg",
  "grip of the shadow plague|brandon mull": "https://covers.openlibrary.org/b/title/Grip%20of%20the%20Shadow%20Plague-L.jpg",
  "guess how much i love you|": "https://covers.openlibrary.org/b/title/Guess%20How%20Much%20I%20Love%20You-L.jpg",
  "happy happy clover|sayuri tatsuyama": "https://covers.openlibrary.org/b/title/Happy%20Happy%20Clover-L.jpg",
  "hatchet|gary paulsen": "https://covers.openlibrary.org/b/title/Hatchet-L.jpg",
  "heidi|johanna spyri": "https://covers.openlibrary.org/b/title/Heidi-L.jpg",
  "hop on pop|dr seuss": "https://covers.openlibrary.org/b/title/Hop%20on%20Pop-L.jpg",
  "how to change everything|naomi klein": "https://covers.openlibrary.org/b/title/How%20to%20Change%20Everything-L.jpg",
  "island of dragons|lisa mcmann": "https://covers.openlibrary.org/b/title/Island%20of%20Dragons-L.jpg",
  "island of fire|lisa mcmann": "https://covers.openlibrary.org/b/title/Island%20of%20Fire-L.jpg",
  "island of graves|lisa mcmann": "https://covers.openlibrary.org/b/title/Island%20of%20Graves-L.jpg",
  "island of legends|lisa mcmann": "https://covers.openlibrary.org/b/title/Island%20of%20Legends-L.jpg",
  "island of shipwrecks|lisa mcmann": "https://covers.openlibrary.org/b/title/Island%20of%20Shipwrecks-L.jpg",
  "island of silence|lisa mcmann": "https://covers.openlibrary.org/b/title/Island%20of%20Silence-L.jpg",
  "jinx|sage blackwood": "https://covers.openlibrary.org/b/title/Jinx-L.jpg",
  "keys to the demon prison|brandon mull": "https://covers.openlibrary.org/b/title/Keys%20to%20the%20Demon%20Prison-L.jpg",
  "legend of the realm|alexandra ott": "https://covers.openlibrary.org/b/title/Legend%20of%20the%20Realm-L.jpg",
  "love you forever|": "https://covers.openlibrary.org/b/title/Love%20You%20Forever-L.jpg",
  "manatee summer|evan griffith": "https://covers.openlibrary.org/b/title/Manatee%20Summer-L.jpg",
  "piper mccloud|victoria forester": "https://covers.openlibrary.org/b/title/Piper%20McCloud-L.jpg",
  "ramona quimby|beverly cleary": "https://covers.openlibrary.org/b/title/Ramona%20Quimby-L.jpg",
  "return to roar|jenny mclachlan": "https://covers.openlibrary.org/b/title/Return%20to%20Roar-L.jpg",
  "rise of the evening star|brandon mull": "https://covers.openlibrary.org/b/title/Rise%20of%20the%20Evening%20Star-L.jpg",
  "savvy|ingrid law": "https://covers.openlibrary.org/b/title/Savvy-L.jpg",
  "secrets of the dragon sanctuary|brandon mull": "https://covers.openlibrary.org/b/title/Secrets%20of%20the%20Dragon%20Sanctuary-L.jpg",
  "seekers of the wild realm|alexandra ott": "https://covers.openlibrary.org/b/title/Seekers%20of%20the%20Wild%20Realm-L.jpg",
  "shadow of the dragon kira|kate o hearn": "https://covers.openlibrary.org/b/title/Shadow%20of%20the%20Dragon%3A%20Kira-L.jpg",
  "snow and rose|emily winfield martin": "https://covers.openlibrary.org/b/id/10220115-L.jpg",
  "spark|sarah beth durst": "https://covers.openlibrary.org/b/title/Spark-L.jpg",
  "the animal healer|lauren st john": "https://covers.openlibrary.org/b/title/The%20Animal%20Healer-L.jpg",
  "the battle for roar|jenny mclachlan": "https://covers.openlibrary.org/b/title/The%20Battle%20for%20Roar-L.jpg",
  "the berenstain bears and the papa s day surprise|stan berenstain": "https://covers.openlibrary.org/b/title/The%20Berenstain%20Bears%20and%20the%20Papa's%20Day%20Surprise-L.jpg",
  "the bfg|roald dahl": "https://covers.openlibrary.org/b/title/The%20BFG-L.jpg",
  "the brightest night|tui t sutherland": "https://covers.openlibrary.org/b/title/The%20Brightest%20Night-L.jpg",
  "the dark secret|tui t sutherland": "https://covers.openlibrary.org/b/title/The%20Dark%20Secret-L.jpg",
  "the dragon thief|zetta elliott": "https://covers.openlibrary.org/b/id/15507617-L.jpg",
  "the dragon s eye|sarwat chadda": "https://covers.openlibrary.org/b/title/The%20Dragon's%20Eye-L.jpg",
  "the dragonet prophecy|tui t sutherland": "https://covers.openlibrary.org/b/title/The%20Dragonet%20Prophecy-L.jpg",
  "the enchanted bridge|zetta elliott": "https://covers.openlibrary.org/b/id/13106067-L.jpg",
  "the hidden kingdom|tui t sutherland": "https://covers.openlibrary.org/b/title/The%20Hidden%20Kingdom-L.jpg",
  "the land of roar|jenny mclachlan": "https://covers.openlibrary.org/b/title/The%20Land%20of%20Roar-L.jpg",
  "the last bear|hannah gold": "https://covers.openlibrary.org/b/id/13143857-L.jpg",
  "the lost heir|tui t sutherland": "https://covers.openlibrary.org/b/title/The%20Lost%20Heir-L.jpg",
  "the magic finger|roald dahl": "https://covers.openlibrary.org/b/title/The%20Magic%20Finger-L.jpg",
  "the magic school bus|": "https://covers.openlibrary.org/b/title/The%20Magic%20School%20Bus-L.jpg",
  "the unwanteds|lisa mcmann": "https://covers.openlibrary.org/b/title/The%20Unwanteds-L.jpg",
  "the war of the witches|zetta elliott": "https://covers.openlibrary.org/b/id/14538905-L.jpg",
  "the witches|roald dahl": "https://covers.openlibrary.org/b/title/The%20Witches-L.jpg",
  "this changes everything|naomi klein": "https://covers.openlibrary.org/b/title/This%20Changes%20Everything-L.jpg",
  "this totally bites|ruth ames": "https://covers.openlibrary.org/b/title/This%20Totally%20Bites!-L.jpg",
  "watership down|richard adams": "https://covers.openlibrary.org/b/title/Watership%20Down-L.jpg",
  "wild rescuers|stacyplays": "https://covers.openlibrary.org/b/title/Wild%20Rescuers-L.jpg",
  "wonder|r j palacio": "https://covers.openlibrary.org/b/title/Wonder-L.jpg"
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
