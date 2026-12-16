/**
 * Owner Amazon Associates links — only titles with an explicit short URL here.
 * The Associates sentence is shown on Book Wander book close-up, every hand-checked
 * Bookcheck result, and every Book Quest pick. New books on those lists get it
 * from the page, not from a per-title paste. Add a url only when the owner sends one.
 * Each outbound link also needs a visible "(paid link)" label (FTC + Associates).
 */
(function (global) {
  var SITE_STATEMENT = "As an Amazon Associate I earn from qualifying purchases.";

  var ENTRIES = [
    {
      titleRe: /\bhow to change everything\b/i,
      authorRe: /klein|naomi|stefoff/i,
      url: "https://amzn.to/4A1dUqn",
    },
    {
      titleRe: /\bguess how much i love you\b/i,
      url: "https://link.amazon/B079Ud3g6",
    },
    {
      titleRe: /\bare you my mother\b/i,
      authorRe: /eastman/i,
      url: "https://link.amazon/B0fn3GMDN",
    },
    {
      titleRe: /\bbartholomew and the oobleck\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0bel79GH",
    },
    {
      titleRe: /\bberenstain bears and the messy room\b/i,
      authorRe: /berenstain/i,
      url: "https://link.amazon/B08HY4dAd",
    },
    {
      titleRe: /\bvery busy spider\b/i,
      authorRe: /carle|eric/i,
      url: "https://link.amazon/B0ijjS2jU",
    },
    {
      titleRe: /\bthe twits\b|\btwits\b/i,
      authorRe: /dahl|roald/i,
      url: "https://link.amazon/B0eMTQzdk",
    },
    {
      titleRe: /\bwhere the wild things are\b/i,
      authorRe: /sendak|maurice/i,
      url: "https://link.amazon/B0h43jxah",
    },
    {
      titleRe: /\bsneetches\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0dt6sY5o",
    },
    {
      titleRe: /\brainbow fish\b(?!\s+(?:to|and)\b)/i,
      authorRe: /pfister|marcus/i,
      url: "https://link.amazon/B08Nem4RJ",
    },
    {
      titleRe: /\bmagic finger\b/i,
      authorRe: /dahl|roald/i,
      url: "https://link.amazon/B00uw9tHq",
    },
    {
      titleRe: /\bcat in the hat comes back\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0eCAgRY1",
    },
    {
      titleRe: /\benormous crocodile\b/i,
      authorRe: /dahl|roald/i,
      url: "https://link.amazon/B0fMdGsCq",
    },
    {
      titleRe: /\bgiraffe(?: and)? the pelly and me\b/i,
      authorRe: /dahl|roald/i,
      url: "https://link.amazon/B0eJoYjHD",
    },
    {
      titleRe: /\blittle engine that could\b/i,
      authorRe: /piper|watty|munk/i,
      url: "https://link.amazon/B089e4tRM",
    },
    {
      titleRe: /\bthe lorax\b|\blorax\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0izJjQoQ",
    },
    {
      titleRe: /\bfalling up\b/i,
      authorRe: /silverstein/i,
      url: "https://link.amazon/B077ihyG3",
    },
    {
      titleRe: /\bunbreakable code\b|\bbook scavenger\b(?:\s*[:,-]?\s*)?(?:book\s*)?#?\s*2\b/i,
      authorRe: /bertman|chambliss/i,
      url: "https://link.amazon/B0hX3YNK7",
    },
    {
      titleRe: /\bforest of wonders\b|\bwing (?:&|and) claw\b(?:\s*[:,-]?\s*)?(?:book\s*)?#?\s*1\b/i,
      authorRe: /park|linda sue/i,
      url: "https://link.amazon/B0amNquA3",
    },
    {
      titleRe: /\bcavern of secrets\b|\bwing (?:&|and) claw\b(?:\s*[:,-]?\s*)?(?:book\s*)?#?\s*2\b/i,
      authorRe: /park|linda sue/i,
      url: "https://link.amazon/B04eBSRXk",
    },
    {
      titleRe: /\bbeast of stone\b|\bwing (?:&|and) claw\b(?:\s*[:,-]?\s*)?(?:book\s*)?#?\s*3\b/i,
      authorRe: /park|linda sue/i,
      url: "https://link.amazon/B0dONp1p2",
    },
    {
      titleRe: /\bgirl and the witch'?s garden\b/i,
      authorRe: /bowman|erin/i,
      url: "https://link.amazon/B01TjckIa",
    },
    {
      titleRe: /\bthe gilded girl\b/i,
      authorRe: /colman|alyssa|coleman/i,
      url: "https://link.amazon/B01TeoHmH",
    },
    {
      titleRe: /\btarnished garden\b|\bgilded magic\b(?:\s*[,#:-]?\s*)?(?:book\s*)?#?\s*2\b/i,
      authorRe: /colman|alyssa|coleman/i,
      url: "https://link.amazon/B01if8E5H",
    },
    {
      titleRe: /\balcatraz escape\b|\bbook scavenger\b(?:\s*[:,-]?\s*)?(?:book\s*)?#?\s*3\b/i,
      authorRe: /bertman|chambliss/i,
      url: "https://link.amazon/B0aOZYLkR",
    },
    {
      titleRe: /\bbrown girl dreaming\b/i,
      authorRe: /woodson|jacqueline/i,
      url: "https://link.amazon/B0d471Wq0",
    },
    {
      titleRe: /half[-\s]?moon investigations/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B0a6VUEDy",
    },
    {
      titleRe: /\bwonder\s*light\b|\bunicorns of the mist\b/i,
      authorRe: /russell|r\.?\s*r/i,
      url: "https://link.amazon/B0ikD69PK",
    },
    {
      titleRe: /\bbook scavenger\b/i,
      authorRe: /bertman|chambliss/i,
      url: "https://link.amazon/B04UQKDxt",
    },
    {
      titleRe: /\bto kill a mockingbird\b/i,
      authorRe: /lee|harper/i,
      url: "https://link.amazon/B07eBvJSz",
    },
    {
      titleRe: /\bbioluminescence\b/i,
      authorRe: /zimmer|marc/i,
      url: "https://link.amazon/B0icS4lkp",
    },
    {
      titleRe: /^(?:the\s+)?unicorn\s+thief\s*$/i,
      authorRe: /russell|r\.?\s*r/i,
      url: "https://link.amazon/B07CKXcO3",
      label: "Kindle on Amazon",
    },
    {
      titleRe: /\bhappily for now\b/i,
      authorRe: /jones|kelly/i,
      url: "https://link.amazon/B06H2Yyb1",
    },
    {
      titleRe: /\bgreen deen\b/i,
      authorRe: /abdul[-\s]?matin|ibrahim/i,
      url: "https://link.amazon/B00RX9Jmr",
    },
    {
      titleRe: /\bameena'?s ramadan diary\b/i,
      authorRe: /kabil|el[-\s]?banna|banna|sara|abubakr/i,
      url: "https://link.amazon/B04mWKfKl",
    },
    {
      titleRe: /\bat first bite\b/i,
      authorRe: /ames|friedman|aimee|ruth|poison\s*apple/i,
      url: "https://link.amazon/B08HTy0TD",
    },
    {
      titleRe: /\bguardians of the taiga\b/i,
      authorRe: /stacyplays|stacy/i,
      url: "https://link.amazon/B09v93kMn",
    },
    {
      titleRe: /\bescape to the mesa\b/i,
      authorRe: /stacyplays|stacy/i,
      url: "https://link.amazon/B0eI324M4",
    },
    {
      titleRe: /\bexpedition on the tundra\b/i,
      authorRe: /stacyplays|stacy/i,
      url: "https://link.amazon/B0gcQpePS",
    },
    {
      titleRe: /\bsentinels in the deep ocean\b/i,
      authorRe: /stacyplays|stacy/i,
      url: "https://link.amazon/B00qQa3GC",
    },
    {
      titleRe: /\bisland of dragons\b/i,
      authorRe: /mcmann|lisa/i,
      url: "https://link.amazon/B01yVTcLn",
    },
    {
      titleRe: /\bisland of graves\b/i,
      authorRe: /mcmann|lisa/i,
      url: "https://link.amazon/B062n4bPI",
    },
    {
      titleRe: /\bisland of shipwrecks\b/i,
      authorRe: /mcmann|lisa/i,
      url: "https://link.amazon/B00cJwzr1",
    },
    {
      titleRe: /\bisland of legends\b/i,
      authorRe: /mcmann|lisa/i,
      url: "https://link.amazon/B041fSCVe",
    },
    {
      titleRe: /\bisland of fire\b/i,
      authorRe: /mcmann|lisa/i,
      url: "https://link.amazon/B09XmUgxU",
    },
    {
      titleRe: /\bisland of silence\b/i,
      authorRe: /mcmann|lisa/i,
      url: "https://link.amazon/B0brdDCzH",
    },
    {
      titleRe: /\bthe unwanteds\b(?!\s*quests)/i,
      authorRe: /mcmann|lisa/i,
      url: "https://link.amazon/B09wUwwTZ",
    },
    {
      titleRe: /\bthe unicorn quest\b/i,
      authorRe: /benko|kamilla/i,
      url: "https://link.amazon/B00SsCyf4",
    },
    {
      titleRe: /\bsecret in the stone\b/i,
      authorRe: /benko|kamilla/i,
      url: "https://link.amazon/B03IbXWfO",
    },
    {
      titleRe: /\bfire in the star\b/i,
      authorRe: /benko|kamilla/i,
      url: "https://link.amazon/B0aWzGXFB",
    },
    {
      titleRe: /\bthe rose legacy\b/i,
      authorRe: /george|jessica/i,
      url: "https://link.amazon/B0dRnn1Sx",
    },
    {
      titleRe: /\bqueen'?s secret\b/i,
      authorRe: /george|jessica/i,
      url: "https://link.amazon/B07ZY5rzO",
    },
    {
      titleRe: /\brider'?s reign\b/i,
      authorRe: /george|jessica/i,
      url: "https://link.amazon/B04Qk4nI8",
    },
    {
      titleRe: /\bprince of nowhere\b/i,
      authorRe: /hassan|rochelle/i,
      url: "https://link.amazon/B0cjZ4LES",
    },
    {
      titleRe: /\blast bear\b/i,
      authorRe: /gold|hannah/i,
      url: "https://link.amazon/B02hMIach",
    },
    {
      titleRe: /\bmedusa\b/i,
      authorRe: /marsh|katherine/i,
      url: "https://link.amazon/B06crh1nU",
    },
    {
      titleRe: /\bmayhem at misfit mansion\b/i,
      authorRe: /davault|kay/i,
      url: "https://link.amazon/B0gf7ZDSA",
    },
    {
      titleRe: /\bmisfit mansion\b/i,
      authorRe: /davault|kay/i,
      url: "https://link.amazon/B0ff0AQir",
    },
    {
      titleRe: /\bgirl who drank the moon\b/i,
      authorRe: /barnhill|kelly/i,
      url: "https://link.amazon/B0eGBGtKB",
    },
    {
      titleRe: /\bspark\b/i,
      authorRe: /baron|chris/i,
      url: "https://link.amazon/B05TCvGv3",
    },
    {
      titleRe: /\bspark\b/i,
      authorRe: /durst|sarah\s*beth/i,
      url: "https://link.amazon/B0ibeHueP",
    },
    {
      titleRe: /\bsnow and rose\b|\bsnow & rose\b/i,
      authorRe: /martin|emily|winfield/i,
      url: "https://link.amazon/B04pki9ga",
    },
    {
      titleRe: /\bseekers of the (?:wild )?realm\b/i,
      authorRe: /ott|alexandra/i,
      url: "https://link.amazon/B0hV5XKTj",
    },
    {
      titleRe: /\blegend of the realm\b/i,
      authorRe: /ott|alexandra/i,
      url: "https://link.amazon/B0gSjcYSD",
    },
    {
      titleRe: /\bgirl who could fly\b|\bpiper mccloud\b/i,
      authorRe: /forester|victoria/i,
      url: "https://link.amazon/B0etCbxX9",
    },
    {
      titleRe: /\bboy who knew everything\b/i,
      authorRe: /forester|victoria/i,
      url: "https://link.amazon/B0iH73HFn",
    },
    {
      titleRe: /\bcoraline\b/i,
      authorRe: /gaiman|neil/i,
      url: "https://link.amazon/B08m0AQe9",
    },
    {
      titleRe: /\bhorrible harry and the green slime\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B0crobebv",
    },
    {
      titleRe: /\bhorrible harry and the ant invasion\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B088jYcQz",
    },
    {
      titleRe: /\bhorrible harry goes to sea\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B0c6QHjyz",
    },
    {
      titleRe: /\bhorrible harry and the drop of doom\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B0hqZlNq6",
    },
    {
      titleRe: /\bhorrible harry and the purple people\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B07Yze6EL",
    },
    {
      titleRe: /\bhorrible harry and the dungeon\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B09zM5sil",
    },
    {
      titleRe: /\bhorrible harry and the goog\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B09h3tq5J",
    },
    {
      titleRe: /\bhorrible harry takes the cake\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B0gI60lxm",
    },
    {
      titleRe: /\bhorrible harry and the triple revenge\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B0gDXyXgx",
    },
    {
      titleRe: /\bhorrible harry and the scarlet scissors\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B04ARebiy",
    },
    {
      titleRe: /\bhorrible harry bugs the three bears\b/i,
      authorRe: /kline|suzy/i,
      url: "https://link.amazon/B0bhdoAqr",
    },
    {
      titleRe: /\bbrown bear,?\s*brown bear\b/i,
      authorRe: /martin|carle|bill|eric/i,
      url: "https://link.amazon/B0a0P9lih",
    },
    {
      titleRe: /\bthe cat in the hat\b(?!.*comes back)/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0ajK8zTP",
    },
    {
      titleRe: /\blove you forever\b/i,
      authorRe: /munsch|robert/i,
      url: "https://link.amazon/B045mCTFl",
    },
    {
      titleRe: /\bheidi\b/i,
      authorRe: /spyri|johanna/i,
      url: "https://link.amazon/B04vqX8Ih",
    },
    {
      titleRe: /\bgoodnight moon\b/i,
      authorRe: /brown|margaret/i,
      url: "https://link.amazon/B02ER9mV3",
    },
    {
      titleRe: /\bfox in socks\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B04GrXRYE",
    },
    {
      titleRe: /\bnate the great\b.*\bpillowcase\b|\bpillowcase\b.*\bnate the great\b/i,
      authorRe: /sharmat|weinman|marjorie/i,
      url: "https://link.amazon/B0iGA1tXg",
    },
    {
      titleRe: /\byertle the turtle\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0fv3X2ua",
    },
    {
      titleRe: /\bmr\.?\s*brown can moo\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0eFzZo8b",
    },
    {
      titleRe: /\boh,?\s*say can you say\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0eaFUzDc",
    },
    {
      titleRe: /\bi wish that i had duck feet\b|\bhad duck feet\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B04zucP3A",
    },
    {
      titleRe: /\bwocket in my pocket\b|\bthere'?s a wocket\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B05qP20On",
    },
    {
      titleRe: /\bten apples up on top\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B09epEFi3",
    },
    {
      titleRe: /\btwo bad ants\b/i,
      authorRe: /van allsburg|chris/i,
      url: "https://link.amazon/B0bpuZxd7",
    },
    {
      titleRe: /\bblue hat,?\s*green hat\b/i,
      authorRe: /boynton|sandra/i,
      url: "https://link.amazon/B0guYhi4w",
    },
    {
      titleRe: /\bgoing to bed book\b/i,
      authorRe: /boynton|sandra/i,
      url: "https://link.amazon/B0c7TpJnP",
    },
    {
      titleRe: /\bopposites\b/i,
      authorRe: /boynton|sandra/i,
      url: "https://link.amazon/B06Ue6Q5G",
    },
    {
      titleRe: /\bmoo,?\s*baa,?\s*la la la\b/i,
      authorRe: /boynton|sandra/i,
      url: "https://link.amazon/B0haZDNG1",
    },
    {
      titleRe: /\bthe giving tree\b|\bgiving tree\b/i,
      authorRe: /silverstein|shel/i,
      url: "https://link.amazon/B037lzU8R",
    },
    {
      titleRe: /\bfive little monkeys\b.*\bjumping on the bed\b|\bjumping on the bed\b.*\bfive little monkeys\b/i,
      authorRe: /christelow|eileen/i,
      url: "https://link.amazon/B0guJAKF8",
    },
    {
      titleRe: /\bdiary of a worm\b/i,
      authorRe: /cronin|doreen/i,
      url: "https://link.amazon/B0bSgL28a",
    },
    {
      titleRe: /\binside outside upside down\b/i,
      authorRe: /berenstain|stan|jan/i,
      url: "https://link.amazon/B0gZXZQ5Z",
    },
    {
      titleRe: /\brunaway bunny\b/i,
      authorRe: /brown|margaret/i,
      url: "https://link.amazon/B06HLPlWJ",
    },
    {
      titleRe: /\ba big guy took my ball\b/i,
      authorRe: /willems|mo/i,
      url: "https://link.amazon/B0cFRQqcd",
    },
    {
      titleRe: /\brunny babbit returns\b|\brunny babbit\b.*\banother billy sook\b/i,
      authorRe: /silverstein|shel/i,
      url: "https://link.amazon/B08MCl7js",
    },
    {
      titleRe: /\bshould i share my ice cream\b/i,
      authorRe: /willems|mo/i,
      url: "https://link.amazon/B00bdscnG",
    },
    {
      titleRe: /\bmarvin k\.?\s*mooney\b.*\bgo now\b|\bmarvin k\.?\s*mooney\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0eTV31wF",
    },
    {
      titleRe: /\bi can read with my eyes shut\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B04pthDKJ",
    },
    {
      titleRe: /\bin a people house\b/i,
      authorRe: /seuss|geisel|eastman/i,
      url: "https://link.amazon/B0c8MxDTy",
    },
    {
      titleRe: /\bgreat day for up\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0cRhlx0O",
    },
    {
      titleRe: /\bput me in the zoo\b/i,
      authorRe: /lopshire|robert/i,
      url: "https://link.amazon/B07u2Hqso",
    },
    {
      titleRe: /\bpay attention,?\s*carter jones\b|\bcarter jones\b/i,
      authorRe: /schmidt|gary\s*d\.?\s*schmidt/i,
      url: "https://link.amazon/B0f8iCKFh",
    },
    {
      titleRe: /\bdon'?t let the pigeon drive the bus\b|\bpigeon drive the bus\b/i,
      authorRe: /willems|mo/i,
      url: "https://link.amazon/B02p4wQN7",
    },
    {
      titleRe: /\bthe king'?s stilts\b|\bking'?s stilts\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B04e5pyGD",
    },
    {
      titleRe: /\bdr\.?\s*seuss'?s sleep book\b|\bsleep book\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B08TYZJmn",
    },
    {
      titleRe: /\bhorton hears a who\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0bQdJ6bf",
    },
    {
      titleRe: /\boh,?\s*the places you'?ll go\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B0haMoz6U",
    },
    {
      titleRe: /\bone fish two fish red fish blue fish\b|\bone fish, two fish\b/i,
      authorRe: /seuss|geisel/i,
      url: "https://link.amazon/B07BblKXY",
    },
    {
      titleRe: /\bchicka chicka boom boom\b/i,
      authorRe: /martin|archambault|ehlert|bill/i,
      url: "https://link.amazon/B05O3dG1O",
    },
    {
      titleRe: /\bsquire\s*&\s*knight\b.*\bwayward travelers\b|\bwayward travelers\b.*\bsquire\s*&\s*knight\b|\bsquire\s*&\s*knight\b/i,
      authorRe: /chantler|scott/i,
      url: "https://link.amazon/B02Tva5YK",
    },
    {
      titleRe: /\bbears'? picnic\b|\bthe bears'? picnic\b/i,
      authorRe: /berenstain|stan|jan/i,
      url: "https://link.amazon/B0i9oGK5f",
    },
    {
      titleRe: /\bharold and the purple crayon\b/i,
      authorRe: /johnson|crockett/i,
      url: "https://link.amazon/B06tkfDnm",
    },
    {
      titleRe: /fortunately,?\s*the milk/i,
      authorRe: /gaiman|neil/i,
      url: "https://link.amazon/B028zwX3L",
    },
    {
      titleRe: /\bthe tell-tale start\b/i,
      authorRe: /mcalpine|gordon/i,
      url: "https://link.amazon/B07tGgGCX",
    },
    {
      titleRe: /\bonce upon a midnight eerie\b|\bonce upon a midnight dreary\b/i,
      authorRe: /mcalpine|gordon/i,
      url: "https://link.amazon/B0es8T9W5",
    },
    {
      titleRe: /\bthe pet and the pendulum\b/i,
      authorRe: /mcalpine|gordon/i,
      url: "https://link.amazon/B09urpXag",
    },
    {
      titleRe: /^\bjinx\b(?!.*\bmagic\b)(?!.*\bfire\b)/i,
      authorRe: /blackwood|sage/i,
      url: "https://link.amazon/B06Zn2ZFG",
    },
    {
      titleRe: /\bjinx'?s magic\b/i,
      authorRe: /blackwood|sage/i,
      url: "https://link.amazon/B07bwyHPP",
    },
    {
      titleRe: /\bjinx'?s fire\b/i,
      authorRe: /blackwood|sage/i,
      url: "https://link.amazon/B06a14tVK",
    },
    {
      titleRe: /\beasy guide to american sign language\b/i,
      authorRe: /heller|lora/i,
      url: "https://link.amazon/B0b2yg1dT",
    },
    {
      titleRe: /\bdragons in a bag\b/i,
      authorRe: /elliott|zetta/i,
      url: "https://link.amazon/B09NLcnk2",
    },
    {
      titleRe: /\bthe dragon thief\b/i,
      authorRe: /elliott|zetta/i,
      url: "https://link.amazon/B02LmMuJJ",
    },
    {
      titleRe: /\bthe witch'?s boy\b/i,
      authorRe: /elliott|zetta/i,
      url: "https://link.amazon/B07HXCPKJ",
    },
    {
      titleRe: /\bthe enchanted bridge\b/i,
      authorRe: /elliott|zetta/i,
      url: "https://link.amazon/B0dg0zITM",
    },
    {
      titleRe: /\bthe war of the witches\b/i,
      authorRe: /elliott|zetta/i,
      url: "https://link.amazon/B0hc9kDsp",
    },
    {
      titleRe: /\bthe graveyard book\b|\bgraveyard book\b/i,
      authorRe: /gaiman|neil/i,
      url: "https://link.amazon/B05kMT2CX",
    },
    {
      titleRe: /\becho mountain\b/i,
      authorRe: /wolk|lauren\s*wolk/i,
      url: "https://link.amazon/B08Z8wDy3",
    },
    {
      titleRe: /\ba wolf called wander\b|\bwolf called wander\b/i,
      authorRe: /parry|rosanne/i,
      url: "https://link.amazon/B02nvC9Ip",
    },
    {
      titleRe: /\ba whale of the wild\b|\bwhale of the wild\b/i,
      authorRe: /parry|rosanne/i,
      url: "https://link.amazon/B0hmLl0x7",
    },
    {
      titleRe: /\bthe land of roar\b/i,
      authorRe: /mclachlan|jenny/i,
      url: "https://link.amazon/B0daAYYVn",
    },
    {
      titleRe: /\breturn to roar\b/i,
      authorRe: /mclachlan|jenny/i,
      url: "https://link.amazon/B08rYwVr4",
    },
    {
      titleRe: /\bbattle for roar\b/i,
      authorRe: /mclachlan|jenny/i,
      url: "https://link.amazon/B0e5ayP97",
    },
    {
      titleRe: /\bruins of gorlan\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B0iHXbUsp",
    },
    {
      titleRe: /\bburning bridge\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B06mEkPI4",
    },
    {
      titleRe: /\bicebound land\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B06d4lr0r",
    },
    {
      titleRe: /\bbattle for skandia\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B08N3QSek",
    },
    {
      titleRe: /\bsorcerer in the north\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B08WGmFtB",
    },
    {
      titleRe: /\bsiege of macindaw\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B06jP501a",
    },
    {
      titleRe: /\berak'?s ransom\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B0iwJgKlR",
    },
    {
      titleRe: /\bkings of clonmel\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B09CvPiZ7",
    },
    {
      titleRe: /\bhalt'?s peril\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B032j210N",
    },
    {
      titleRe: /\bempire of nihon-ja\b|\bthe emperor of nihon-ja\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B07rLJUb4",
    },
    {
      titleRe: /\blost stories\b/i,
      authorRe: /flanagan|john/i,
      url: "https://link.amazon/B09EMxuC7",
    },
    {
      titleRe: /\bsky raiders\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0cTquPe0",
    },
    {
      titleRe: /\brogue knight\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0cMTc1Vi",
    },
    {
      titleRe: /\bcrystal keepers\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0fJE9axG",
    },
    {
      titleRe: /\bdeath weavers\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0hxvfN30",
    },
    {
      titleRe: /\btime jumpers\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B09Xt5Gji",
    },
    {
      titleRe: /\bworld without heroes\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0dIxWule",
    },
    {
      titleRe: /\bseeds of rebellion\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B00G4MX5O",
    },
    {
      titleRe: /\bchasing the prophecy\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B04S44dyU",
    },
    {
      titleRe: /\barctic incident\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B0imEre6B",
    },
    {
      titleRe: /\beternity code\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B094vC5NU",
    },
    {
      titleRe: /\bopal deception\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B0801PkYx",
    },
    {
      titleRe: /\blost colony\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B01ujn2Cb",
    },
    {
      titleRe: /\btime paradox\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B04pTpdhS",
    },
    {
      titleRe: /\batlantis complex\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B02SCk4mQ",
    },
    {
      titleRe: /\blast guardian\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B0eSYw6Qx",
    },
    {
      titleRe: /\bartemis fowl\b(?!\s+and\b)/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/A07Zqd2BY",
    },
    {
      titleRe: /\bairman\b/i,
      authorRe: /colfer|eoin/i,
      url: "https://link.amazon/B08FdipPt",
    },
    {
      titleRe: /\bgirl with the silver eyes\b|\bthe girl with the silver eyes\b/i,
      authorRe: /willo\s*davis\s*roberts|w\.?\s*d\.?\s*roberts|roberts/i,
      url: "https://link.amazon/B0cNukqE4",
    },
    {
      titleRe: /\bvampire plagues?\b.*\blondon\b|\blondon\b.*\bvampire plagues?\b|\blondon,?\s*1850\b/i,
      authorRe: /rook|sebastian/i,
      url: "https://link.amazon/B09Pa4KiH",
    },
    {
      titleRe: /\bthe hobbit\b|\bhobbit, or there and back again\b/i,
      authorRe: /tolkien|j\.?\s*r\.?\s*r\.?\s*tolkien/i,
      url: "https://link.amazon/B0eQtwX5S",
    },
    {
      titleRe: /\bfellowship of the ring\b/i,
      authorRe: /tolkien|j\.?\s*r\.?\s*r\.?\s*tolkien/i,
      url: "https://link.amazon/B0gdvB5kS",
    },
    {
      titleRe: /\bthe two towers\b/i,
      authorRe: /tolkien|j\.?\s*r\.?\s*r\.?\s*tolkien/i,
      url: "https://link.amazon/B0bCddSqf",
    },
    {
      titleRe: /\breturn of the king\b/i,
      authorRe: /tolkien|j\.?\s*r\.?\s*r\.?\s*tolkien/i,
      url: "https://link.amazon/B0gtozPog",
    },
    {
      titleRe: /\bbook of three\b/i,
      authorRe: /alexander|lloyd/i,
      url: "https://link.amazon/B0bjd1BXO",
    },
    {
      titleRe: /\bblack cauldron\b/i,
      authorRe: /alexander|lloyd/i,
      url: "https://link.amazon/B07UULAx5",
    },
    {
      titleRe: /\bcastle of llyr\b/i,
      authorRe: /alexander|lloyd/i,
      url: "https://link.amazon/B0bPaH7pa",
    },
    {
      titleRe: /\btaran wanderer\b/i,
      authorRe: /alexander|lloyd/i,
      url: "https://link.amazon/B04m6SeC3",
    },
    {
      titleRe: /\bhigh king\b/i,
      authorRe: /alexander|lloyd/i,
      url: "https://link.amazon/B0aOb5tif",
    },
    {
      titleRe: /\bgregor the overlander\b/i,
      authorRe: /collins|suzanne/i,
      url: "https://link.amazon/B0aN6cXOw",
    },
    {
      titleRe: /\bprophecy of bane\b/i,
      authorRe: /collins|suzanne/i,
      url: "https://link.amazon/B0aGkjdss",
    },
    {
      titleRe: /\bcurse of the warmbloods\b/i,
      authorRe: /collins|suzanne/i,
      url: "https://link.amazon/B06BA9KaW",
    },
    {
      titleRe: /\bmarks of secret\b/i,
      authorRe: /collins|suzanne/i,
      url: "https://link.amazon/B0cNcDEsa",
    },
    {
      titleRe: /\bcode of claw\b/i,
      authorRe: /collins|suzanne/i,
      url: "https://link.amazon/B07CvxXtS",
    },
    {
      titleRe: /\bthe dragonet prophecy\b|\bdragonet prophecy\b/i,
      authorRe: /sutherland|tui/i,
      url: "https://link.amazon/B08omgowL",
    },
    {
      titleRe: /\bthe lost heir\b/i,
      authorRe: /sutherland|tui/i,
      url: "https://link.amazon/B09kBzpsd",
    },
    {
      titleRe: /\bthe hidden kingdom\b/i,
      authorRe: /sutherland|tui/i,
      url: "https://link.amazon/B03WgbLhc",
    },
    {
      titleRe: /\bthe dark secret\b/i,
      authorRe: /sutherland|tui/i,
      url: "https://link.amazon/B020o3JXe",
    },
    {
      titleRe: /\bthe brightest night\b/i,
      authorRe: /sutherland|tui/i,
      url: "https://link.amazon/B09Yf94bE",
    },
    {
      titleRe: /\bmiscalculations of lightning girl\b|\blightning girl\b/i,
      authorRe: /mcanulty|stacy/i,
      url: "https://link.amazon/B0hSMLQ55",
    },
    {
      titleRe: /\bbeyond the bright sea\b/i,
      authorRe: /wolk|lauren/i,
      url: "https://link.amazon/B0heHZ1Xo",
    },
    {
      titleRe: /\bogre enchanted\b/i,
      authorRe: /levine|gail/i,
      url: "https://link.amazon/B00EQ8Xv7",
    },
    {
      titleRe: /\bgirl who could not dream\b|\bthe girl who could not dream\b/i,
      authorRe: /durst|sarah\s*beth/i,
      url: "https://link.amazon/B0aS7WeCX",
    },
    {
      titleRe: /\bhowl'?s moving castle\b/i,
      authorRe: /wynne jones|diana wynne|\bjones,?\s*diana/i,
      url: "https://link.amazon/B0afmhCMD",
    },
    {
      titleRe: /\bella enchanted\b/i,
      authorRe: /levine|gail/i,
      url: "https://link.amazon/B06hJKgey",
    },
    {
      titleRe: /^\s*fablehaven\s*$/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0bBfVfDq",
    },
    {
      titleRe: /\brise of the evening star\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B07XspVDF",
    },
    {
      titleRe: /\bgrip of the shadow plague\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0fMpRfkU",
    },
    {
      titleRe: /\bsecrets of the dragon sanctuary\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B07h5LCMR",
    },
    {
      titleRe: /\bkeys to the demon prison\b/i,
      authorRe: /mull|brandon/i,
      url: "https://link.amazon/B0ep58APN",
    },
    {
      titleRe: /\bwhen you trap a tiger\b/i,
      authorRe: /keller|tae/i,
      url: "https://link.amazon/B0fWlinY5",
    },
    {
      titleRe: /\bsave me a seat\b/i,
      authorRe: /weeks|sarah/i,
      url: "https://link.amazon/B03o4ed3k",
    },
    {
      titleRe: /\btreasure island\b/i,
      authorRe: /stevenson|robert/i,
      url: "https://link.amazon/B0iAc09Sg",
    },
    {
      titleRe: /^\s*savvy\s*$/i,
      authorRe: /law|ingrid/i,
      url: "https://link.amazon/B0ggrgBQ9",
    },
    {
      titleRe: /\bcity of fire\b/i,
      authorRe: /yep|laurence/i,
      url: "https://link.amazon/B00g8kvW4",
    },
    {
      titleRe: /\bcity of ice\b/i,
      authorRe: /yep|laurence/i,
      url: "https://link.amazon/B017EAMK3",
    },
    {
      titleRe: /\bcity of death\b/i,
      authorRe: /yep|laurence/i,
      url: "https://link.amazon/B0hBw4JWg",
    },
    {
      titleRe: /\btime and space machine\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B0jdrpPbU",
    },
    {
      titleRe: /\bspy force revealed\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B0dYSQHHU",
    },
    {
      titleRe: /\bnightmare vortex\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B0gsPKhPO",
    },
    {
      titleRe: /\bhollywood mission\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B06A98Pbv",
    },
    {
      titleRe: /\bamazon experiment\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B0g4ng5Sw",
    },
    {
      titleRe: /\bblue'?s revenge\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B0bO4lLu3",
    },
    {
      titleRe: /\bvenice job\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B0d5pSDRl",
    },
    {
      titleRe: /\bmission in malta\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B013bSJsS",
    },
    {
      titleRe: /\bfrench code\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B06Aj9MOD",
    },
    {
      titleRe: /\bfinal curtain\b/i,
      authorRe: /abela|deborah/i,
      url: "https://link.amazon/B0djQJBEi",
    },
    {
      titleRe: /^\s*brume\b|\bbrume\b.*\bvolume\s*1\b|\bbrume\b.*\btome\s*1\b/i,
      authorRe: /p[eé]lissier|jer[oô]me/i,
      url: "https://link.amazon/B0dIlj7B2",
    },
    {
      titleRe: /\bwhite giraffe\b/i,
      authorRe: /st\.?\s*john|lauren/i,
      url: "https://link.amazon/B06n95IKB",
    },
    {
      titleRe: /\bdolphin song\b/i,
      authorRe: /st\.?\s*john|lauren/i,
      url: "https://link.amazon/B0iSGcQVJ",
    },
    {
      titleRe: /\blast leopard\b/i,
      authorRe: /st\.?\s*john|lauren/i,
      url: "https://link.amazon/B0f4Seq5Q",
    },
    {
      titleRe: /\belephant'?s tale\b/i,
      authorRe: /st\.?\s*john|lauren/i,
      url: "https://link.amazon/B0cUJB2MC",
    },
    {
      titleRe: /\bmez'?s magic\b/i,
      authorRe: /schrefer|eliot/i,
      url: "https://link.amazon/B00G2ixkn",
    },
  ];

  /**
   * Home hero covers — owner affiliate pool only (must match linkForBook).
   * Order = display priority; first six with a link are shown.
   */
  var HOME_FEATURED_CANDIDATES = [
    { title: "Ameena's Ramadan Diary", author: "Sara Kabil" },
    { title: "Fablehaven", author: "Brandon Mull" },
    { title: "The Hobbit", author: "J. R. R. Tolkien" },
    { title: "The Girl Who Drank the Moon", author: "Kelly Barnhill" },
    { title: "The Berenstain Bears and the Messy Room", author: "Stan and Jan Berenstain" },
    { title: "Green Deen", author: "Ibrahim Abdul-Matin" },
    { title: "The Unbreakable Code", author: "Jennifer Chambliss Bertman" },
    { title: "Where the Wild Things Are", author: "Maurice Sendak" },
    { title: "Guess How Much I Love You", author: "Sam McBratney" },
    { title: "Mez's Magic", author: "Eliot Schrefer" },
    { title: "The Lorax", author: "Dr. Seuss" },
    { title: "Rainbow Fish", author: "Marcus Pfister" },
  ];

  function linkForBook(title, author) {
    var tl = String(title || "").toLowerCase();
    var al = String(author || "").toLowerCase();
    if (!tl) return null;
    for (var i = 0; i < ENTRIES.length; i++) {
      var e = ENTRIES[i];
      if (!e.titleRe.test(tl)) continue;
      if (e.authorRe && al && !e.authorRe.test(al)) continue;
      return { url: e.url, label: e.label || "View on Amazon" };
    }
    return null;
  }

  function homeFeaturedCovers(limit) {
    var max = typeof limit === "number" ? limit : 6;
    var out = [];
    for (var i = 0; i < HOME_FEATURED_CANDIDATES.length && out.length < max; i++) {
      var c = HOME_FEATURED_CANDIDATES[i];
      if (linkForBook(c.title, c.author)) out.push(c);
    }
    return out;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function marketplaceDuaCollapsibleHtml() {
    return (
      '<details class="halalit-affiliate__dua">' +
      '<summary class="halalit-affiliate__dua-summary">Marketplace Du\u2019a for Free Rewards</summary>' +
      '<div class="halalit-affiliate__dua-body">' +
      '<p class="halalit-affiliate__dua-ar" dir="rtl" lang="ar">' +
      "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ حَيٌّ لاِ يَمُوتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ" +
      "</p>" +
      '<p class="halalit-affiliate__dua-translit" lang="en">' +
      "L\u0101 il\u0101ha ill\u0101 ll\u0101hu wa\u1e25dahu l\u0101 shar\u012bka lahu, lahu l-mulku, walahu l-\u1e25amdu, yu\u1e25y\u012b wa yum\u012btu, wahuwa \u1e25ayyun l\u0292i yam\u016btu, bi-yadihi l-khayru, wahuwa \u0292al\u0101 kulli shay\u0292in qad\u012br" +
      "</p>" +
      '<p class="halalit-affiliate__dua-en">' +
      escapeHtml(
        "None has the right to be worshipped except Allah, alone, without partner, to Him belongs all sovereignty and praise. He gives life and causes death, and He is living and does not die. In His hand is all good and He is over all things, omnipotent."
      ) +
      "</p>" +
      '<p class="halalit-affiliate__dua-note">' +
      escapeHtml(
        "It is stated that whoever recites this du\u2019a in the marketplace, then Allah (swt) will reward him with a million hasanat, remove a million sins from his record, and elevate his rank by a million in paradise. It is also stated that a house will be built for him in Jannah. Recorded by Tirmidhi 5:291."
      ) +
      "</p>" +
      "</div></details>"
    );
  }

  /** Compact row for browse lists — link only when owner URL exists. */
  function linkRowCompactHtml(title, author) {
    var hit = linkForBook(title, author);
    if (!hit || !hit.url) return "";
    var label = hit.label || "View on Amazon";
    return (
      '<p class="halalit-affiliate__row halalit-affiliate__row--compact">' +
      '<a class="halalit-affiliate__link" href="' +
      escapeHtml(hit.url) +
      '" target="_blank" rel="noopener noreferrer sponsored">' +
      escapeHtml(label) +
      "</a> " +
      '<span class="halalit-affiliate__tag">(paid link)</span>' +
      "</p>"
    );
  }

  /** Sentence on every book. Amazon button only when this title has an owner URL. */
  function blockHtml(title, author) {
    var hit = linkForBook(title, author);
    var linkRow = "";
    var duaRow = "";
    if (hit && hit.url) {
      var label = hit.label || "View on Amazon";
      linkRow =
        '<p class="halalit-affiliate__row">' +
        '<a class="halalit-affiliate__link" href="' +
        escapeHtml(hit.url) +
        '" target="_blank" rel="noopener noreferrer sponsored">' +
        escapeHtml(label) +
        "</a> " +
        '<span class="halalit-affiliate__tag">(paid link)</span>' +
        "</p>";
      duaRow = marketplaceDuaCollapsibleHtml();
    }
    return (
      '<div class="halalit-affiliate">' +
      '<p class="halalit-affiliate__statement">' +
      escapeHtml(SITE_STATEMENT) +
      "</p>" +
      linkRow +
      duaRow +
      "</div>"
    );
  }

  global.HalalitAmazonAffiliate = {
    SITE_STATEMENT: SITE_STATEMENT,
    linkForBook: linkForBook,
    homeFeaturedCovers: homeFeaturedCovers,
    linkRowCompactHtml: linkRowCompactHtml,
    blockHtml: blockHtml,
  };
})(typeof window !== "undefined" ? window : global);