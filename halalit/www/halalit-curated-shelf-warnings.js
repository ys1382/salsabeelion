/**
 * Halalit— hand-checked warnings when public catalogs miss themes (romance threads,
 * mature tone, group demonization, etc.) that still matter for the family shelf even when they are not the main plot.
 * flag_review entries block recommendations; verified_clean may use comfort toggles (family, romance, deity, magic, substance); family portrayal notes are advisory only (see FAMILY_PORTRAYAL_NOTES).
 * deity_comfort entries are catalog or not-yet-verified deity notes—Book Quest skips them only when the reader excludes deity/mythology; hand-verified clean deity titles use VERIFIED_CLEAN + requiresDeityMythologyOptIn instead.
 * verified_clean entries are owner (or future team) hand-checks— required before Halalit recommends comics, manga, or graphic novels (see VERIFIED_CLEAN).
 * no_recommend_known_fanservice— plot may be vetted clean, but Halalit will not recommend when the series is known to include fanservice (see NO_RECOMMEND_KNOWN_FANSERVICE).
 * fanservice_caution_graphic— hand-vetted comics with lighter fanservice risk; caution + no auto-recommend, not the heavy list (see FANSERVICE_CAUTION_GRAPHIC).
 */
(function (global) {
 /** First line = title in Bookcheck; following lines = short bullets. */
 function bookNote(title, bullets, closing) {
 var lines = [title];
 if (bullets) {
 for (var i = 0; i < bullets.length; i++) lines.push(bullets[i]);
 }
 if (closing) lines.push(closing);
 return lines.join("\n");
 }

 /** Shown on hand-checked graphic novels and comics when panels may show outfit/posing modesty issues. */
 var GRAPHIC_PHYSICAL_IMMODESTY_NOTE =
 "Graphic novels and comics often show physical immodesty in panels (outfits, poses) that blurbs won’t mention—preview the art even when the story seems clean.";

 var LITTLE_HOUSE_SERIES_TITLE_RE =
 /little house on the prairie|little house in the big woods|farmer boy|on the banks of plum creek|by the shores of silver lake|the long winter|little town on the prairie|these happy golden years|\blittle house\b/i;

 var DEITY_COMFORT_LABEL = "Deity or mythology (comfort note)";

 var DEITY_COMFORT_DETAIL =
 "Deity, spirits, or folklore treated as real—some readers skip these. Not calling it inappropriate.";

 var DEITY_COMFORT_DETAIL_VERIFIED =
 "Hand-checked clean, but tags still mention deity or mythology—comfort note for readers who avoid that theme.";

 var GRACE_LIN_FOLKLORE_TRILOGY_TITLE_RE =
 /\bwhere the mountain meets the moon\b|\bstarry river of the sky\b|\bwhen the sea turned to silver\b/i;

 var GRACE_LIN_FOLKLORE_TRILOGY_DETAIL = bookNote(
 "Grace Lin folklore trilogy",
 [
 "Chinese mythology and spirits treated as real—comfort note for readers who avoid deity themes.",
 "Wine in all three books; at least one scene presents wine positively in a magical fix.",
 "Serious family-bashing tone (cold or unfair parents—not physical abuse).",
 "Light side-character romance in book 1 only (they marry later; not a heavy dating plot).",
 "Otherwise clean middle-grade fantasy."
 ],
 "Won’t Book Quest—not inappropriate."
 );

 /**
 * Optional hand entries when catalogs miss deity/mythology (automatic scan handles most titles).
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, detail?: string}>}
 */
 var ANZU_REALM_OF_DARKNESS_DETAIL = bookNote(
 "Anzu and the Realm of Darkness (Mai K. Nguyen)",
 [
 "Very deity- and mythology-heavy—Shinto-style spirits, gods, demons, Yomi treated as real.",
 "Ancestors honored and prayed to; spirits answer (e.g. grandmother in the spirit realm).",
 "Some underworld scenes scary for sensitive readers.",
 "Brief mild language; graphic novel—preview comics pacing if your family is cautious.",
 "Plot otherwise clean for Halalit’s check."
 ],
 "Won’t Book Quest—not inappropriate."
 );

 var DEITY_COMFORT = [
 {
 titleRe: GRACE_LIN_FOLKLORE_TRILOGY_TITLE_RE,
 detail: GRACE_LIN_FOLKLORE_TRILOGY_DETAIL,
 },
 {
 titleRe: /\banzu\b.*\brealm of darkness\b|\brealm of darkness\b.*\banzu\b/i,
 authorRe: /nguyen|mai\s*k/i,
 detail: ANZU_REALM_OF_DARKNESS_DETAIL,
 },
 {
 titleRe: /\bhow the grinch stole christmas\b|\bgrinch stole christmas\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("How the Grinch Stole Christmas! (Dr. Seuss)", [
 "Christian Christmas story—comfort note for readers who avoid religious-holiday or deity themes."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bwarriors\b|\bwarrior cats\b|\binto the wild\b|\ba forest divided\b|\bdawn of the clans\b/i,
 authorRe: /hunter|erin/i,
 detail: bookNote("Warriors (Warrior Cats)", [
 "Cat-clan fiction with romance threads; nothing explicit.",
 "StarClan and related spirit afterlife read as mythology/deity comfort for some families.",
 "Halalit won’t auto-recommend the line; not calling it inappropriate."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\briordan presents\b|\badventures on the roof of the world\b/i,
 authorRe: /riordan/i,
 detail: bookNote("Rick Riordan Presents", [
 "Most titles lean heavily on deity or mythology from many cultures—comfort note for readers who avoid that theme.",
 "Individual books not owner-vetted here—preview each title."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\baru shah\b|\baru shah and the end of time\b/i,
 authorRe: /chokshi|roshani/i,
 detail: bookNote("Aru Shah (Roshani Chokshi)", [
 "Hindu mythology and gods treated as real—deity/mythology comfort note.",
 "Rest of plot not fully owner-vetted in this note—preview before sharing."
 ], "Won’t Book Quest—not inappropriate."),
 }
 ];
 /**
 * Owner hand-verified clean for the family shelf (whole series or title pattern).
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, detail: string}>}
 */
 var VERIFIED_CLEAN = [
 {
 titleRe: /\bthe dragon'?s eye\b/i,
 authorRe: /chadda|sarwat\s*chadda|khan|joshua\s*khan/i,
 requiresMagicOptIn: true,
 detail: bookNote("The Dragon's Eye (Spirit Animals, Fall of the Beasts #8— Sarwat Chadda)", [
 "Hand-verified clean for this volume—not a blanket pass for the whole Spirit Animals line or for this author's other books.",
 "Shared-world fantasy magic—exclude magic in Advanced recommendations settings on the play page if needed.",
 "See the WARNING note below about Sarwat Chadda (pen name Joshua Khan) and his other titles."
 ]),
 },
 {
 titleRe: /\bspirit animals\b/i,
 authorRe: /mull|stiefvater|chibnall|hunter|hale|lu|scholastic/i,
 requiresMagicOptIn: true,
 detail: bookNote("Spirit Animals (Scholastic)", [
 "Hand-verified clean cover to cover.",
 "Light romance hints and some strained family moments—not enough to break shelf rules.",
 "Fantasy magic—Book Quest includes these when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bwild born\b|\bhunted\b|\bblood ties\b|\bfire and ice\b|\bagainst the tide\b|\brise and fall\b|\btree of life\b|\bthe eres problem\b|\bimmortal guardians\b|\bthe burning tide\b|\bwild and free\b|\bheart of the land\b/i,
 authorRe: /mull|stiefvater|chibnall|hunter|hale|lu|scholastic/i,
 requiresMagicOptIn: true,
 detail: bookNote("Spirit Animals (Scholastic)", [
 "Hand-verified clean cover to cover.",
 "Light romance hints and some strained family moments—not enough to break shelf rules.",
 "Fantasy magic—Book Quest includes these when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bunicorn chronicles\b/i,
 detail: bookNote("Unicorn Chronicles (Bruce Coville)", [
 "Hand-verified clean overall—no dirty romance.",
 "Book 3 (Dark Whispers): brief one-line nod to immodesty; rest of the line stays modest."
 ]),
 },
 {
 titleRe:
 /\binto the land of the unicorns\b|\bsong of the wanderer\b|\bdark whispers\b|\bthe last hunt\b/i,
 authorRe: /coville/i,
 detail: bookNote("Unicorn Chronicles (Bruce Coville)", [
 "Hand-verified clean overall—no dirty romance.",
 "Book 3 (Dark Whispers): brief one-line nod to immodesty; rest of the line stays modest."
 ]),
 },
 {
 titleRe: /\bunicorn school\b/i,
 authorRe: /chapman/i,
 magicPresent: "present",
 detail: bookNote("Unicorn School (Linda Chapman)", [
 "Hand-verified clean chapter-book series.",
 "Fantasy magic—Book Quest includes these when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed.",
 "This pass is Unicorn School only—not Unicorn Academy, and not her other series."
 ]),
 },
 {
 titleRe:
 /\bfirst[- ]class friends\b|\bthe surprise party\b|\bthe treasure hunt\b|\bthe school play\b|\bthe pet show\b|\bteam magic\b/i,
 authorRe: /chapman/i,
 requireAuthor: true,
 magicPresent: "present",
 detail: bookNote("Unicorn School (Linda Chapman)", [
 "Hand-verified clean chapter-book series.",
 "Fantasy magic—Book Quest includes these when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed.",
 "This pass is Unicorn School only—not Unicorn Academy, and not her other series."
 ]),
 },
 {
 titleRe: /\bpeter nimble\b|\bfantastic eyes\b/i,
 authorRe: /auxier/i,
 detail: bookNote("Peter Nimble and His Fantastic Eyes (Jonathan Auxier, The Vanished Kingdom book 1)", [
 "Hand-verified clean—book 1 only.",
 "Owner is not adding public affiliate links for this series line—book 2, Sophie Quire and the Last Storyguard, is a hard reject (a female villain in a suggestive helpless-victim disguise); later volumes are not owner-vetted here.",
 "Book Quest can suggest book 1 when otherwise clean. It will not suggest book 2 or the series line."
 ]),
 },
 {
 titleRe:
 /\bvampire plagues?\b.*\blondon\b|\blondon\b.*\bvampire plagues?\b|\blondon,?\s*1850\b/i,
 authorRe: /rook|jeapes/i,
 magicPresent: "present",
 requiresDeityMythologyOptIn: true,
 requiresSubstanceOptIn: true,
 detail: bookNote("Vampire Plagues: London, 1850 (Sebastian Rook, book 1)", [
 "Hand-verified clean—book 1 only.",
 "Sebastian Rook is the name on the books. Ben Jeapes wrote this volume.",
 "Paranormal undeath and vampire “god” cult tones—exclude magic and/or deity/mythology in Advanced recommendations settings on the play page if needed.",
 "Tavern scene—alcohol present but not the focus; exclude alcohol/drug mentions in Advanced settings if needed.",
 "Heavier vampire peril—see category flags; not super gory or adult in owner recall.",
 "The rest of the series is not checked yet."
 ]),
 },
 {
 titleRe: /\bchronicles of prydain\b|\bprydain chronicles\b/i,
 authorRe: /alexander/i,
 magicPresent: "present",
 requiresSubstanceOptIn: true,
 detail: bookNote("Chronicles of Prydain (Lloyd Alexander)", [
 "Hand-verified clean overall.",
 "Old-world feast objects and brief drink mentions—not glamorized alcohol culture.",
 "Fantasy magic—Book Quest includes these when otherwise clean—exclude magic and/or alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bbook of three\b|\bblack cauldron\b|\bcastle of llyr\b|\btaran wanderer\b|\bhigh king\b/i,
 authorRe: /alexander/i,
 magicPresent: "present",
 requiresSubstanceOptIn: true,
 detail: bookNote("Chronicles of Prydain (Lloyd Alexander)", [
 "Hand-verified clean overall.",
 "Old-world feast objects and brief drink mentions—not glamorized alcohol culture.",
 "Fantasy magic—Book Quest includes these when otherwise clean—exclude magic and/or alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bunicorn quest\b|\bsecret in the stone\b|\bfire in the star\b/i,
 authorRe: /benko|kamilla/i,
 detail: bookNote("The Unicorn Quest trilogy (Kamilla Benko)", [
 "Hand-verified clean— <em>The Unicorn Quest</em>, <em>Secret in the Stone</em>, and <em>Fire in the Star</em>.",
 "Fantasy magic and sister adventure throughout—see catalog flags.",
 "No foul or harsh language or insults in owner Dec 10 pass."
 ]),
 },
 {
 titleRe: /\bwolf princess\b/i,
 authorRe: /constable|cathryn/i,
 detail: bookNote("The Wolf Princess (Cathryn Constable)", [
 "Hand-verified clean.",
 "Owner Earth Week medium-maybe—wild setting and nature mood; stewardship message not as central as Jinx-tier picks."
 ]),
 },
 {
 titleRe: /\bprince of nowhere\b/i,
 authorRe: /hassan|rochelle/i,
 magicPresent: "present",
 detail: bookNote("The Prince of Nowhere (Rochelle Hassan)", [
 "Hand-verified clean cover to cover.",
 "Enchanted mist, magic letters, and a shape-shifting friend. A pass if your family doesn’t read fantasy magic.",
 "No alcohol or drug focus in owner recall—see catalog notes."
 ]),
 },
 {
 titleRe: /\bgreen deen\b/i,
 authorRe: /abdul-?matin|ibrahim/i,
 detail: bookNote("Green Deen (Ibrahim Abdul-Matin)", [
 "Hand-verified clean—nonfiction for teens and adults.",
 "Islamic beliefs are on every page—the author ties Muslim faith and practice to caring for water, land, waste, and food; preview if your family skips religious nonfiction.",
 "Positive stewardship message—see catalog positive note.",
 "No foul language, scary violence, romance, anti-family thread, substances, or fantasy magic in owner recall—Book Quest nonfiction shelf only."
 ]),
 },
 {
 titleRe: /\bgirls who look(?:ed)? under rocks\b/i,
 authorRe: /atkins|jeannine/i,
 detail: bookNote("Girls Who Looked Under Rocks (Jeannine Atkins)", [
 "Hand-verified clean—owner called it a fun younger nonfiction read.",
 "Chapter-book biographies of women naturalists—not a toddler board book; best for school-age readers.",
 "Book Quest nonfiction nature track when reader age band fits."
 ]),
 },
 {
 titleRe: /\bbioluminescence\b/i,
 authorRe: /zimmer|marc/i,
 detail: bookNote("Bioluminescence (Marc Zimmer)", [
 "Hand-verified clean—kids’ factual nature/science book; animal photos only, no human pictures.",
 "Teaches how living things glow in nature—see catalog positive note.",
 "No story plot, foul language, substances, romance, scariness, or family themes in owner recall.",
 "Best for readers past earliest learn-to-read—not a board book; some bigger words.",
 "Book Quest nonfiction nature track when reader age band fits."
 ]),
 },
 {
 titleRe: /\bescape\b.*\bsurvivor(?:'s|s)?\s*guide\b|\bsurvivor(?:'s|s)?\s*guide\b/i,
 authorRe: /hynes|margaret/i,
 detail: bookNote("Escape: A Survivor's Guide (Margaret Hynes)", [
 "Hand-verified clean—juvenile nonfiction survival guide with playful fantasy escape scenarios (e.g. vampires, aliens).",
 "Comic-style illustrated characters—preview if your family is cautious about panel art.",
 "Book Quest nonfiction when reader age band fits."
 ]),
 },
 {
 titleRe: /\beasy guide to american sign language\b/i,
 authorRe: /heller|lora/i,
 detail: bookNote("Easy Guide to American Sign Language (Lora Heller, ed.)", [
 "Hand-verified clean—educational nonfiction ASL reference with illustrated signs and basic phrases.",
 "Positive message: learning sign helps you communicate with people who have a harder time using spoken voice—see catalog positive note.",
 "No story plot, foul language, substances, romance, scariness, or family themes in owner recall.",
 "Younger toddlers probably would not choose this alone—best for older kids and up learning practical signs.",
 "Book Quest nonfiction when reader age band fits."
 ]),
 },
 {
 titleRe: /\bseekers of the (?:wild )?realm\b|\blegend of the realm\b/i,
 authorRe: /ott|alexandra/i,
 magicPresent: "present",
 detail: bookNote("Seekers of the Wild Realm duology (Alexandra Ott — book 1: Seekers of the Wild Realm; book 2: Legend of the Realm)", [
 "Hand-verified clean across both books—middle-grade fantasy.",
 "Owner Parents Week pick (book 1); duology also on Earth Week list.",
 "Fantasy creatures and magic abilities (healers, empaths, and more)—Book Quest includes when magic is allowed.",
 "Book 1: she becomes the first girl Seeker in a traditionally male line of work—see catalog positive note.",
 "Book 2: pandemic-style magical illness; author ties it to coronavirus in an endnote—preview sensitive readers.",
 "No foul language, substances, romance, or immodesty in owner recall.",
 "Parents, scariness, and gender-friction beats—see catalog family and violence notes."
 ]),
 },
 {
 titleRe: /\bameena'?s ramadan diary\b/i,
 authorRe: /kabil|sara/i,
 requiresIslamicLiteratureInterest: true,
 detail: bookNote("Ameena's Ramadan Diary (Sara Kabil)", [
 "Hand-verified clean—realistic fiction for Muslim readers and families.",
 "Ramadan and Islamic practice are central—preparing for and fasting during Ramadan; see catalog positive note.",
 "Chapter-book reading level—few pictures, some bigger words; not toddler board-book age, nothing inappropriate for older kids.",
 "No foul language, substances, romance, or immodesty in owner recall.",
 "Slice-of-life family—see catalog family note.",
 "Halalit recommends when your shelf already shows interest in Islamic literature (titles you added or read)."
 ]),
 },
 {
 titleRe: /\bat first bite\b/i,
 authorRe: /ames|friedman|aimee|ruth/i,
 romancePresent: "high_school",
 detail: bookNote("At First Bite (Poison Apple #8, Ruth Ames)", [
 "Hand-verified clean.",
 "Light romance and crush beats—not adult, dark, or LGBTQ.",
 "Book Quest includes these when otherwise clean—exclude light romance in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bthis totally bites\b/i,
 authorRe: /ames|friedman|aimee|ruth/i,
 romancePresent: "high_school",
 detail: bookNote("This Totally Bites! (Poison Apple #2, Ruth Ames)", [
 "Hand-verified clean.",
 "Light romance, crushes, and a prom—preview if school dances matter for your family.",
 "Not adult, dark, or LGBTQ romance.",
 "Book Quest includes these when otherwise clean—exclude light romance in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /^\s*brume\b|\bbrume\b.*\bvolume\s*1\b|\bbrume\b.*\btome\s*1\b/i,
 authorRe: /p[eé]lissier|jer[oô]me/i,
 detail: bookNote("Brume, volume 1 (Jérôme Pélissier)", [
 "Hand-verified clean—volume 1 only.",
 "Graphic novel—preview panel art.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Later volumes in the series are not owner hand-vetted here.",
 "Public affiliate link covers volume 1 only."
 ]),
 },
 {
 titleRe: /\bpoison apple\b|\brotten apple\b/i,
 detail: bookNote("Poison Apple & Rotten Apple (Scholastic lines)", [
 "Generally clean—typical crush and light romance without adult-level content.",
 "No known adult-level romances in the line so far; several books include a main character falling in love.",
 "Volumes vary by author—preview when a title is new to you.",
 "Book Quest includes hand-vetted volumes when otherwise clean—exclude light romance in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bdragon slippers\b|\bdragon flight\b|\bdragon spear\b/i,
 authorRe: /george|jessica/i,
 romancePresent: "high_school",
 requiresDeityMythologyOptIn: true,
 detail: bookNote("Dragon Slippers (Jessica Day George, trilogy)", [
 "Hand-verified clean.",
 "Greek-style deity/mythology treated as real—comfort note for readers who avoid that theme.",
 "Light dating romance—kissing/hugging only.",
 "Extended family mostly annoying or friction—not villainized parents.",
 "Book Quest includes these when otherwise clean—exclude light romance and/or deity/mythology in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bmedusa\b/i,
 authorRe: /marsh|katherine/i,
 requiresDeityMythologyOptIn: true,
 magicPresent: "present",
 detail: bookNote("Medusa (Katherine Marsh — The Myth of Monsters, book 1)", [
 "Hand-verified mostly plot-clean for book 1—middle-grade Greek-mythology fantasy; books 2–3 not owner-read or owner-vetted in this note.",
 "Olympian gods, myth magic, prophecies/oracles, and an underworld-style afterlife (Asphodel, Tartarus, and similar) treated as real—Book Quest includes when magic and deity comfort allow.",
 "Does not frame classmates as illegitimate demigod children; Zeus’s affairs are referenced without graphic sexual detail.",
 "Anti-sexism and pro-women thread; biased “history written by victors” message—see catalog positive note.",
 "No foul language in owner recall; light crush emphasis—not adult romance.",
 "Mixed family: heroine loves her living family; some ancestors were corrupt—see catalog family and scariness notes.",
 "Alcohol not a focus—Dionysus appears; Hestia deliberately overserves him wine so he cannot permanently vote against the heroes—not drunkard glamor.",
 "Opens with the mythical Medusa imprisoned in an insane asylum—preview readers sensitive to asylum or psychiatric-institution imagery."
 ]),
 },
 {
 titleRe: /\bmayhem at misfit mansion\b|\bmisfit mansion\b/i,
 authorRe: /davault|kay/i,
 magicPresent: "present",
 romancePresent: "innocent",
 negativeFamilyPortrayal: true,
 detail: bookNote("Misfit Mansion (Kay Davault — graphic novels, books 1–2)", [
 "Hand-verified mostly plot-clean across books 1 and 2—middle-grade graphic novels; spooky Halloween-town tone, not religious belief focus.",
 "Sentient “horror” creatures and myth-magic are real in-world—Book Quest includes when magic is allowed.",
 "Halloween is a story focus—no other religion or belief systems in owner recall.",
 "Light romance comfort: adult-adjacent humans may have mutual or one-sided feelings—it is unclear if they were dating; no kissing or hugging in owner recall.",
 "Mixed family comfort: pro–found-family message; rude characters scoff at found family; aunt neglected nephew to pursue horror-hunting; book 2 deepens their two-way bond—see catalog family note.",
 "No foul language or alcohol in owner recall; sleeveless dress in art—no bikini fanservice; still preview panels.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Book Quest includes when otherwise clean—exclude magic, light romance, and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\brose legacy\b|\bqueen'?s secret\b|\brider'?s reign\b/i,
 authorRe: /george|jessica/i,
 magicPresent: "present",
 romancePresent: "innocent",
 negativeFamilyPortrayal: true,
 detail: bookNote("The Rose Legacy (Jessica Day George, trilogy)", [
 "Hand-verified clean across all three books—middle-grade horse fantasy.",
 "Magical horse–rider bond (“the Way”) is central—Book Quest includes when magic is allowed.",
 "Corrupt faction spreads false plague fears about horses; peril, capture, and a shooting—see catalog scariness note.",
 "Mixed family tone—loving uncle on her father’s side; rejecting maternal relatives; mother is a villain who neglects parenting—see catalog family note.",
 "Father’s early girl-and-horse raising reads as encouraging the Way, not evil lab horror in owner recall.",
 "Light crush beats; mother and villain emperor plan a political marriage in book 3—not a romance arc for the heroine.",
 "Brief native-people beliefs in book 2; wine may appear—not promoted; no drunkard or smoking focus.",
 "Book Quest includes when otherwise clean—exclude magic, light romance, and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bshadow of the dragon\b(?!:\s*elspeth)/i,
 authorRe: /o'hearn|hearn|kate/i,
 requiresDeityMythologyOptIn: true,
 detail: bookNote("Shadow of the Dragon: Kira (Kate O'Hearn, book 1)", [
 "Hand-verified clean (book 1 only).",
 "Brief deity or mythology mentions—comfort note for readers who avoid that theme.",
 "Book 2 (Elspeth) and any later volumes not owner-vetted—Halalit won’t recommend those until vetted.",
 "Book Quest includes book 1 when otherwise clean—exclude deity/mythology in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bwingbearer\b/i,
 authorRe: /liu|marjorie\s*m/i,
 requiresDeityMythologyOptIn: true,
 requiresMagicOptIn: true,
 detail: bookNote("Wingbearer (Marjorie M. Liu— graphic novel)", [
 "Hand-verified clean—graphic novel.",
 "Afterlife mythology treated as real—comfort note for readers who avoid deity/mythology themes.",
 "Owner: no fanservice—still preview panel art.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Different book: Nicki Pau Preto's prose Wingbearer series is not this title—catalog may match the wrong author.",
 "Book Quest includes when otherwise clean—exclude magic and/or deity/mythology in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\btime and space machine\b|\bspy force revealed\b|\bnightmare vortex\b|\bhollywood mission\b|\bamazon experiment\b|\bblue'?s revenge\b|\bfinal curtain\b/i,
 authorRe: /abela|deborah/i,
 romancePresent: "innocent",
 detail: bookNote("Spy Force / Max Remy (Deborah Abela)", [
 "Hand-verified clean for books 1–6 and 10 (<em>The Final Curtain</em>).",
 "Earlier books: romance hints; some family friction toward the mother—not only imperfect-family noise.",
 "<em>The Final Curtain</em>: apparent high-school-level romance; one main character kisses another.",
 "Book Quest includes these when otherwise clean—exclude light romance in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bvenice job\b|\bmission in malta\b|\bfrench code\b/i,
 authorRe: /abela|deborah/i,
 detail: bookNote("Spy Force / Max Remy— volumes 7–9 (Deborah Abela)", [
 "Public affiliate link only—not owner hand-vetted cover to cover.",
 "<em>The Venice Job</em>, <em>Mission in Malta</em>, and <em>The French Code</em>—preview separately.",
 "Books 1–6 and 10 are hand-vetted (see main Spy Force note)."
 ]),
 },
 {
 titleRe: /\bspy force\b|\bmax remy\b/i,
 authorRe: /abela|deborah/i,
 romancePresent: "innocent",
 detail: bookNote("Spy Force / Max Remy (Deborah Abela)", [
 "Hand-verified clean for books 1–6 and 10.",
 "Volumes 7–9 (<em>The Venice Job</em>, <em>Mission in Malta</em>, <em>The French Code</em>) are not owner hand-vetted—affiliate links may still appear.",
 "See volume-specific notes for romance and family beats."
 ]),
 },
 {
 titleRe:
 /\bartemis fowl\b|\barctic incident\b|\beternity code\b|\bopal deception\b|\blost colony\b|\btime paradox\b|\batlantis complex\b|\blast guardian\b/i,
 authorRe: /colfer/i,
 magicPresent: "present",
 requiresSubstanceOptIn: true,
 romancePresent: "innocent",
 detail: bookNote("Artemis Fowl (Eoin Colfer — owner pass covers books 1–8)", [
 "Hand-verified clean overall for the main series—see category flags; intensity rises in later books.",
 "Sci-fi fairy world—centaurs, healing magic, resurrection beat, time travel, possession, and blood-magic stakes in later volumes.",
 "Christmas is mentioned in book 1—not a religious-focus story.",
 "Wine and drunk-fairy beats (book 1 protagonist wine glass); substances stay mentioned across the series—not addiction culture.",
 "Made-up swears more than explicit foul language in owner recall.",
 "Fighting throughout—not blood-and-gore or adult, but sustained peril; book 7–8 are heaviest.",
 "Kiss in book 8—exclude light romance in Advanced recommendations settings if needed.",
 "Family reads positive in owner series pass—friendship and saving the world together.",
 "Public affiliate link on Halalit is book 1—do not assume the same ASIN for every volume."
 ]),
 },
 {
 titleRe:
 /\btale dark and grimm\b|\bin a glass grimmly\b|\bthe grimm conclusion\b|\bgrimm conclusion\b/i,
 authorRe: /gidwitz|adam\s*gidwitz/i,
 detail: bookNote("A Tale Dark and Grimm (Adam Gidwitz)", [
 "Hand-verified clean on romance for the series.",
 "Very dark Grimm violence and horror—Teens/Adults only; not for young-child or older-kid picks.",
 "Owner: largely not sexist—preview if that matters for your family.",
 "Fractured fairy-tale retellings—preview for sensitive readers."
 ]),
 },
 {
 titleRe: /\bairman\b/i,
 authorRe: /eoin\s*colfer/i,
 requiresSubstanceOptIn: true,
 romancePresent: "innocent",
 negativeFamilyPortrayal: true,
 detail: bookNote("Airman (Eoin Colfer)", [
 "Hand-verified clean overall.",
 "Alcohol is part of island culture—bar and tavern scenes; exclude alcohol/drug mentions in Advanced recommendations settings on the play page if needed.",
 "Light romance—crush builds to one kiss near the end; not a dating arc and no earlier hugging or kissing in owner recall.",
 "Heavier adventure—airship stakes, kidnapping, and thriller beats; not always dark but above light middle grade.",
 "Father is deceived by the villain and attacks his captive son in disguise—painful mistaken-identity beat; loving family otherwise.",
 "Older kids and up for interest and intensity; not a young-child or board-book pick."
 ]),
 },
 {
 titleRe: /half moon investigations/i,
 authorRe: /eoin\s*colfer/i,
 detail: bookNote("Half Moon Investigations (Eoin Colfer)", [
 "Hand-verified clean overall.",
 "Mystery with sharper humor and some heavier beats than light MG—still not a dark teen title.",
 "No fantasy magic or religious-belief focus in owner recall.",
 "Older kids and up for interest; preview before the youngest readers."
 ]),
 },
 {
 titleRe:
 /\branger'?s apprentice\b|\bruins of gorlan\b|\bburning bridge\b|\bicebound land\b|\bbattle for skandia\b|\bsorcerer in the north\b|\bsiege of macindaw\b|\berak'?s ransom\b|\bkings of clonmel\b|\bhalt'?s peril\b|\bempire of nihon-ja\b|\bthe emperor of nihon-ja\b|\blost stories\b|\broyal ranger\b/i,
 authorRe: /flanagan|john/i,
 requiresSubstanceOptIn: true,
 requiresCulturalMisrepresentationOptIn: true,
 detail: bookNote("Ranger's Apprentice (John Flanagan)", [
 "Hand-verified clean—for now on the OK list.",
 "Alcohol and light drug-related mentions—about Hobbit-level; some drug beats are called out in the story itself.",
 "Cultural misrepresentation note is separate below—not group demonization.",
 "Book Quest includes when otherwise clean—exclude alcohol/drug-related or cultural misrepresentation in Advanced recommendations settings if needed."
 ]),
 },
 {
 titleRe:
 /\banimal healer\b|\bwhite giraffe\b|\bdolphin song\b|\blast leopard\b|\belephant'?s tale\b/i,
 authorRe: /st\.?\s*john|lauren/i,
 detail: bookNote("The Animal Healer (Lauren St John)", [
 "Hand-verified clean for books 1–4 (The White Giraffe through The Elephant's Tale).",
 "Books 5–6 not owner-vetted yet—preview before sharing the full series.",
 "Alcohol addiction mentioned by book 3—the addiction is condemned."
 ]),
 },
 {
 titleRe: /\bfancy nancy\b/i,
 authorRe: /o'?\s*connor|glasser/i,
 detail:
 "Hand-verified for Halalit’s family shelf: the Fancy Nancy series (Jane O’Connor) reads as clean kids’ books.",
 },
 {
 titleRe:
 /\blion,?\s+the\s+witch\s+and\s+the\s+wardrobe\b|\bthe\s+lion,?\s+the\s+witch\s+and\s+the\s+wardrobe\b/i,
 authorRe: /c\.?\s*s\.?\s*lewis|cs\s*lewis/i,
 magicPresent: "present",
 requiresDeityMythologyOptIn: true,
 detail: bookNote("The Lion, the Witch and the Wardrobe (C. S. Lewis)", [
 "Hand-verified clean for this book (Chronicles of Narnia book 1).",
 "Fantasy magic—witch, enchantments, and the winter spell—comfort note for families who skip magic in stories.",
 "Christian allegory and theology (Aslan as Christ-figure, creation and resurrection parallels)—comfort note for readers who exclude deity/mythology in Advanced recommendations settings.",
 "Later Narnia volumes are not owner-vetted on Halalit—preview each title separately.",
 "Book Quest includes book 1 when otherwise clean—exclude magic and/or deity/mythology in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bthe hobbit\b|\bhobbit, or there and back again\b/i,
 authorRe: /tolkien|j\.?\s*r\.?\s*r\.?\s*tolkien/i,
 magicPresent: "present",
 requiresSubstanceOptIn: true,
 detail: bookNote("The Hobbit (J. R. R. Tolkien)", [
 "Hand-verified clean in core plot.",
 "Owner Earth Week maybe—beauty and wonder in wild landscapes (same lane as Heidi), not an ecology advocacy book.",
 "Fantasy magic, wizards, and enchanted objects—comfort note for families who skip magic in stories.",
 "Alcohol references (beer, wine)—not drunkard-normalizing.",
 "Book Quest includes when otherwise clean—exclude magic and/or alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\blord of the rings\b|\bfellowship of the ring\b|\bthe two towers\b|\breturn of the king\b/i,
 authorRe: /tolkien|j\.?\s*r\.?\s*r\.?\s*tolkien/i,
 magicPresent: "present",
 requiresSubstanceOptIn: true,
 detail: bookNote("The Lord of the Rings (J. R. R. Tolkien)", [
 "Hand-verified clean for the main trilogy.",
 "Owner Earth Week maybe—beauty in wild country and stewardship-of-land themes in places; not a modern environmentalism book.",
 "Medieval-style alcohol (ale, wine at feasts)—not a hard ban; preview if you avoid alcohol mentions.",
 "Fantasy magic, wizards, and enchanted objects—comfort note for families who skip magic in stories.",
 "War and dark tone—Teens/Adults interest band; not for young-child readers.",
 "Book Quest includes for Older Teen/Adult readers when otherwise clean—exclude magic and/or alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bluck uglies\b|\bfork[- ]?tongue charmers\b|\brise of the ragged clover\b|\blast reckoning\b/i,
 authorRe: /durham|paul\s*durham/i,
 detail: bookNote("Luck Uglies (Paul Durham)", [
 "Owner family-week on hold—some negative family portrayal; not abuse; idk; may assign to a week later.",
 "Books 1–2 firm; book 3 looks plot-clean but not fully re-checked here.",
 "Often upper MG / mild teen level—not a content fail.",
 "Father is outlaw/thief who also protects the village; mother disapproves of thievery.",
 "Non-graphic backstory violence toward Bog Noblins; inn alcohol (setting, not drunkard culture).",
 "Preview if you avoid gray-morality fathers, creature-violence backstory, or inn alcohol."
 ]),
 },
 {
 titleRe: /\ba wrinkle in time\b|\ba wind in the door\b/i,
 authorRe: /l[’'`]?engle|lengle|madeleine/i,
 magicPresent: "present",
 detail: bookNote("A Wrinkle in Time / A Wind in the Door (first two books)", [
 "Hand-verified plot-clean overall.",
 "Protagonist sometimes framed harshly for not handling crisis pressure perfectly."
 ]),
 },
 {
 titleRe: /\bramona\b|\bramona quimby\b/i,
 authorRe: /cleary/i,
 detail: bookNote("Ramona Quimby", [
 "Hand-verified plot-clean overall.",
 "Owner Parents Week pick—pretty good family books overall.",
 "Second-to-last book in the line: wedding/menu wine mention (not drunkard framing).",
 "Mostly imperfect-family conflict, not villain-parent framing.",
 "Ramona and Her Father: smoking addiction/recovery."
 ]),
 },
 {
 titleRe: /\bboxcar children\b|\bthe boxcar children\b/i,
 authorRe: /warner/i,
 detail: bookNote("The Boxcar Children (Gertrude Chandler Warner, book 1 only)", [
 "Hand-verified clean—book 1 only; rest of series not owner-vetted here.",
 "Owner Grandparents Week pick.",
 "Parent/grandfather conflict implied in backstory—not active family-bashing."
 ]),
 },
 {
 titleRe: /\bcharlotte'?s web\b/i,
 authorRe: /white|e\.?\s*b\.?\s*white/i,
 detail:
 "Hand-verified for Halalit’s family shelf: Charlotte’s Web reads as clean.",
 },
 {
 titleRe: /\bthe bfg\b|\bbfg\b/i,
 authorRe: /dahl|roald/i,
 detail: bookNote("The BFG", [
 "Hand-verified plot-clean overall.",
 "Frobscottle party can feel like a jokey wine-drinking analog (playful, not drunkard framing)."
 ]),
 },
 {
 titleRe: /\bharriet the spy\b/i,
 authorRe: /fitzhugh/i,
 detail: bookNote("Harriet the Spy", [
 "Hand-verified clean overall.",
 "Later book in the line: kid crush on an adult—preview if that matters for your family."
 ]),
 },
 {
 titleRe: /\bwatership down\b/i,
 authorRe: /adams|richard\s*adams/i,
 detail: bookNote("Watership Down (Richard Adams)", [
 "Hand-verified plot-clean overall for Halalit’s shelf rules.",
 "Heavy tone: rabbits face real peril and horror—preview for sensitive readers.",
 "Lapine phrases can imply crude ideas (e.g. “eat poop”) without English profanity in the prose novel.",
 "Graphic-novel / comics editions: at least one real English cuss word—preview that format separately."
 ]),
 },
 {
 titleRe: /\bedgar\b.*\ballen\b.*\bpoe\b|\bedgar and allen poe\b/i,
 authorRe: /mcalpine|gordon/i,
 detail: bookNote("Edgar and Allan Poe (Gordon McAlpine)", [
  "Hand-verified for Halalit’s family shelf—the kid-twin mystery series.",
  "Owner recall: no immodesty; romance not a focus—owner is unsure whether a fictional Poe twin has a crush on Emily Dickinson.",
  "See catalog romance note; otherwise clean in owner recall."
 ]),
 },
 {
 titleRe:
 /\bnevermore\b|\bthe tell-tale start\b|\bthe pet and the pendulum\b|\bonce upon a midnight eerie\b|\bonce upon a midnight dreary\b|\bbest of all possible worlds\b|\btell-tale surprise\b|\bpoe must die\b|\bjoin the club\b/i,
 authorRe: /mcalpine|gordon/i,
 detail: bookNote("Edgar and Allan Poe (Gordon McAlpine)", [
  "Hand-verified for Halalit’s family shelf—the kid-twin mystery series.",
  "Owner recall: no immodesty; romance not a focus—owner is unsure whether a fictional Poe twin has a crush on Emily Dickinson.",
  "See catalog romance note; otherwise clean in owner recall."
 ]),
 },
 {
 titleRe: /\bthat can be arranged\b/i,
 authorRe: /fahmy|huda\s*fahmy/i,
 detail: bookNote("That Can Be Arranged (Huda Fahmy)", [
 "Hand-verified clean overall for Halalit’s family shelf—not the Huda F graphic series (those titles stay off the shelf).",
 "Some community-bashing beats (mosque/social crowd friction)—preview if that tone bothers your family."
 ]),
 },
 {
 titleRe: /\bmagic tree house\b/i,
 authorRe: /osborne|mary\s*pope/i,
 detail: bookNote("Magic Tree House (Mary Pope Osborne)", [
 "Hand-verified for Halalit’s family shelf: core Magic Tree House reads as clean kids’ adventure.",
 "Merlin Missions and Fact Trackers not fully re-vetted here—preview separately.",
 "Some titles include holiday representation; parents are present without a sustained parent-bashing tone."
 ]),
 },
 {
 titleRe: /\bwhere the wild things are\b/i,
 authorRe: /sendak|maurice/i,
 detail: bookNote("Where the Wild Things Are (Maurice Sendak)", [
 "Hand-verified clean—classic picture book for young children.",
 "Dreamlike journey to wild creatures—see catalog scariness note; no real harm on the page.",
 "No alcohol or drugs, romance, or foul language in owner recall."
 ]),
 },
 {
 titleRe: /\bthe cat in the hat\b(?!\s+comes back)|\bcat in the hat\b(?!\s+comes back)/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("The Cat in the Hat (Dr. Seuss)", [
 "Hand-verified clean—classic mischief-day picture book.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ]),
 },
 {
 titleRe: /\bmysterious benedict society\b|\bextraordinary education of nicholas benedict\b/i,
 authorRe: /stewart|trenton/i,
 detail: bookNote("The Mysterious Benedict Society (Trenton Lee Stewart)", [
 "Hand-verified clean overall.",
 "Some brother-bashing friction—not solely because they’re family.",
 "Book 3: brief dark moment near the end—preview for sensitive readers."
 ]),
 },
 {
 titleRe:
 /\bfablehaven\b|\brise of the evening star\b|\bgrip of the shadow plague\b|\bsecrets of the dragon sanctuary\b|\bkeys to the demon prison\b/i,
 authorRe: /mull|brandon/i,
 magicPresent: "present",
 detail: bookNote("Fablehaven (Brandon Mull)", [
 "Hand-verified clean overall.",
 "Some parent-bashing tone—parents aren’t trusted with the truth while kids take on dangerous world-saving stakes.",
 "Public affiliate links cover all five books in the main series.",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bsky raiders\b|\brogue knight\b|\bcrystal keepers\b|\bdeath weavers\b|\btime jumpers\b/i,
 authorRe: /mull|brandon/i,
 magicPresent: "present",
 detail: bookNote("Five Kingdoms (Brandon Mull)", [
 "Listed on Halalit with owner affiliate links—all five books.",
 "Same adventure-fantasy lane as Fablehaven; owner has not posted separate cover-to-cover plot notes for this series.",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bworld without heroes\b|\bseeds of rebellion\b|\bchasing the prophecy\b/i,
 authorRe: /mull|brandon/i,
 magicPresent: "present",
 detail: bookNote("Beyonders (Brandon Mull)", [
 "Listed on Halalit with owner affiliate links—all three books.",
 "Same adventure-fantasy lane as Fablehaven; owner has not posted separate cover-to-cover plot notes for this trilogy.",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bgirl with the silver eyes\b|\bthe girl with the silver eyes\b/i,
 authorRe: /willo\s*davis\s*roberts|w\.?\s*d\.?\s*roberts/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("The Girl with the Silver Eyes (Willo Davis Roberts)", [
 "Hand-verified clean for this title only.",
 "Illustrated novel—not a board book; older kids and up for interest.",
 "Brief alcohol mention—someone drinks a glass of wine; not glamorized drinking culture.",
 "Other Willo Davis Roberts books are not hand-vetted on Halalit—preview each title separately."
 ]),
 },
 {
 titleRe:
 /\balice'?s adventures in wonderland\b|\bthrough the looking[- ]glass\b|\blooking[- ]glass and what alice found there\b|\balice in wonderland\b/i,
 authorRe: /carroll|lewis\s*carroll|dodgson/i,
 detail:
 "Hand-verified for Halalit’s family shelf: Alice’s Adventures in Wonderland and Through the Looking-Glass read as clean.",
 },
 {
 titleRe: /\bhatchet\b/i,
 authorRe: /paulsen|gary/i,
 requiresMentalHealthComfortOptIn: true,
 negativeFamilyPortrayal: true,
 detail: bookNote("Hatchet (Gary Paulsen)", [
 "Hand-verified clean overall.",
 "Mental-illness mention—mental-health comfort note for older-child and teen+ readers.",
 "Parent-bashing tone—Brian’s mother secretly dating a stranger; painful family fracture.",
 "Book Quest includes when otherwise clean—exclude mental-health weight and/or negative family portrayal in Advanced recommendations settings if needed."
 ]),
 },
 {
 titleRe: /\bbrian'?s winter\b/i,
 authorRe: /paulsen|gary/i,
 detail: bookNote("Brian’s Winter (Gary Paulsen)", [
 "Hand-verified clean overall.",
 "Survival beat where Brian marks territory the way animals do—not rear-end or toilet humor."
 ]),
 },
 {
 titleRe: /\bbrown girl dreaming\b/i,
 authorRe: /woodson|jacqueline/i,
 detail: bookNote("Brown Girl Dreaming (Jacqueline Woodson)", [
  "Hand-verified for Halalit’s family shelf—memoir in verse for older kids and up.",
  "No fantasy magic—nonfiction poetry narrative.",
  "Owner pass: no romantic storyline and no immodesty.",
  "Real religious life on the page: she grows up as one of Jehovah’s Witnesses; her mother’s brother becomes Muslim while in jail—see catalog belief notes.",
  "Preview if your family avoids memoir with real-world religion."
 ]),
 },
 {
 titleRe: /\bwonder\b/i,
 authorRe: /palacio|r\.?\s*j\.?\s*palacio/i,
 excludesBookQuest: true,
 detail: bookNote("Wonder (R.J. Palacio)", [
 "Hand-verified mostly clean.",
 "Childish gross-out humor—passing wind, peeing on a tree; flag for parents who skip that tone (not why Book Quest is parked).",
 "Jokey insult: one boy calls another boy’s friend their “boyfriend”—teasing, not LGBTQ representation; flag for parents (not why Book Quest is parked).",
 "Notes for parents: passing mention or two—the father was married to his first wife, had a relationship with another unmarried woman, and when her baby was on the way was about to marry her; owner unsure how much younger kids will catch the meaning—that beat is why Halalit won’t suggest it in Book Quest.",
 "Not a hard shelf ban—you can still look it up here before you share."
 ]),
 },
 {
 titleRe: /\becho mountain\b/i,
 authorRe: /wolk|lauren\s*wolk/i,
 detail: bookNote("Echo Mountain (Lauren Wolk)", [
 "Hand-verified clean.",
 "Set after the Great Depression—homestead hardship on a Maine mountain is lived history, not a one-off horror beat.",
 "Characters read as Christian and attend church; faith is on the page but not the plot’s center. No fantasy magic.",
 "No alcohol, drugs, foul language, or physical romance in owner recall.",
 "See catalog flags for father’s injury, family tone, and emotional peril.",
 "Owner Mother’s Week pick—preview for sensitive readers."
 ]),
 },
 {
 titleRe: /fortunately,?\s*the milk/i,
 authorRe: /gaiman|neil/i,
 magicPresent: "present",
 detail: bookNote("Fortunately, the Milk (Neil Gaiman)", [
  "Hand-verified clean overall.",
  "No alcohol or drug mentions.",
  "Owner Father’s Week pick.",
  "Illustrated short novel—not a board book or a full chapter book; best as read-aloud for young children; older kids can enjoy it too.",
  "Whimsical fantasy (pirates, dinosaurs, time-travel aliens)—Book Quest includes when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed.",
  "Tall-tale adventure also tosses in gods and other mythic figures played for laughs—not meant as real theology; preview if your family avoids deity or mythology in kids’ fiction."
 ]),
 },
 {
 titleRe: /\bcoraline\b/i,
 authorRe: /gaiman|neil/i,
 magicPresent: "present",
 detail: bookNote("Coraline (Neil Gaiman)", [
  "Hand-verified clean on Halalit’s romance and immodesty rules—owner pass: no romantic storyline and no immodesty.",
  "Fantasy horror (Other World, button eyes)—very scary for younger readers; preview scariness in catalog notes.",
  "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bgirl who drank the moon\b/i,
 authorRe: /barnhill|kelly/i,
 magicPresent: "present",
 detail: bookNote("The Girl Who Drank the Moon (Kelly Barnhill)", [
 "Hand-verified clean overall.",
 "Owner Mother’s Week and Grandparents Week pick.",
 "Fantasy magic—Book Quest includes when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed.",
 "Positive themes: a birth mother keeps searching through grief; love can include both biological and adoptive family—see catalog positive note."
 ]),
 },
 {
 titleRe: /\blast kids on earth\b/i,
 authorRe: /brallier|max/i,
 detail: bookNote("The Last Kids on Earth (Max Brallier)", [
 "Hand-verified clean overall—no LGBTQ threads.",
 "Childish gross-out humor (zombie-apocalypse jokes, bodily grossness)—preview if that bothers your family."
 ]),
 },
 {
 titleRe: /\bgoodnight moon\b/i,
 authorRe: /brown|margaret\s*wise/i,
 detail: bookNote("Goodnight Moon (Margaret Wise Brown)", [
 "Hand-verified clean—classic bedtime picture book for very young children.",
 "Sweet good-night routine—says good night to things around the room.",
 "No alcohol or drugs, scary beats, romance, belief/magic focus, or foul language."
 ]),
 },
 {
 titleRe: /\brunaway bunny\b/i,
 authorRe: /brown|margaret\s*wise/i,
 detail: bookNote("The Runaway Bunny (Margaret Wise Brown)", [
 "Hand-verified clean—comfort picture book for young children.",
 "Gentle fable about a mother’s steady love when her child imagines running away.",
 "No alcohol or drugs, scary beats, romance, belief/magic focus, or foul language."
 ]),
 },
 {
 titleRe: /\bfive little monkeys\b.*\bjumping on the bed\b/i,
 authorRe: /christelow|eileen/i,
 detail: bookNote("Five Little Monkeys Jumping on the Bed (Eileen Christelow)", [
 "Hand-verified clean—silly cautionary picture book for young children.",
 "Monkeys bump heads falling off the bed—see catalog scariness note; not graphic.",
 "No foul language, substances, romance, immodesty, beliefs, or anti-family thread in owner recall."
 ]),
 },
 {
 titleRe: /\bdiary of a worm\b/i,
 authorRe: /cronin|doreen/i,
 detail: bookNote("Diary of a Worm (Doreen Cronin)", [
 "Hand-verified clean—humorous picture book for young children.",
 "No alcohol or drugs, immodesty, foul language, fantasy magic, or religious-belief focus in owner recall.",
 "Family reads warmly—see catalog notes."
 ]),
 },
 {
 titleRe: /\binside outside upside down\b/i,
 authorRe: /berenstain|stan|jan/i,
 detail: bookNote("The Berenstain Bears Inside, Outside, Upside Down (Stan and Jan Berenstain)", [
 "Hand-verified clean—early Berenstain Bears for young children.",
 "Same series catalog flags as other Berenstain titles on Halalit—see family, romance, substance, and beliefs notes."
 ]),
 },
 {
 titleRe: /\bbears'? picnic\b|\bthe bears'? picnic\b/i,
 authorRe: /berenstain|stan|jan/i,
 detail: bookNote("The Bears' Picnic (Stan and Jan Berenstain)", [
 "Hand-verified clean—early Berenstain Bears read-aloud for young children.",
 "Same series catalog flags—see family, romance, substance, and beliefs notes."
 ]),
 },
 {
 titleRe: /\bnate the great\b/i,
 authorRe: /sharmat|weinman|marjorie/i,
 detail: bookNote("Nate the Great (Marjorie Sharmat)", [
 "Hand-verified clean—easy-reader mystery for young kids.",
 "No fantasy magic or religious-belief focus in owner recall."
 ]),
 },
 {
 titleRe: /\btwo bad ants\b/i,
 authorRe: /van allsburg|chris/i,
 detail: bookNote("Two Bad Ants (Chris Van Allsburg)", [
 "Hand-verified clean—picture-book adventure for young kids.",
 "Two ants wander from their colony into a human house—see catalog scariness note.",
 "No alcohol or drugs, romance, belief/magic focus, or foul language."
 ]),
 },
 {
 titleRe: /\bthe going to bed book\b|\bgoing to bed book\b/i,
 authorRe: /boynton|sandra/i,
 detail: bookNote("The Going to Bed Book (Sandra Boynton)", [
 "Hand-verified clean—toddler board book.",
 "Getting ready for bed is shown as playful and fun—see catalog positive note.",
 "No foul language, scary beats, family strain, romance, substances, belief, or magic focus in owner recall."
 ]),
 },
 {
 titleRe: /\bblue hat,?\s*green hat\b|\bblue hat green hat\b/i,
 authorRe: /boynton|sandra/i,
 detail: bookNote("Blue Hat, Green Hat (Sandra Boynton)", [
 "Hand-verified clean—toddler board book.",
 "Humorous lesson in putting clothes on the right way—see catalog positive note.",
 "Animal characters only—cartoon animals, not human immodesty.",
 "No foul language, scary beats, family strain, romance, substances, or belief/magic focus in owner recall."
 ]),
 },
 {
 titleRe: /\bmoo,?\s*baa,?\s*la la la\b/i,
 authorRe: /boynton|sandra/i,
 detail: bookNote("Moo, Baa, La La La! (Sandra Boynton)", [
 "Hand-verified clean—toddler and young-child board book."
 ]),
 },
 {
 titleRe: /\bopposites\b/i,
 authorRe: /boynton|sandra/i,
 detail: bookNote("Opposites (Sandra Boynton)", [
  "Hand-verified clean—board book for young children.",
  "No fantasy magic or religious-belief focus in owner recall.",
  "Owner pass: no romantic storyline and no immodesty."
 ]),
 },
 {
 titleRe: /\bheidi\b/i,
 authorRe: /spyri|johanna/i,
 detail: bookNote("Heidi (Johanna Spyri)", [
 "Hand-verified clean—fine for Halalit to recommend.",
 "Living in nature, mountain community, friendship, and family kindness—including Clara’s disability and Peter’s grandmother’s blindness—as strengths.",
 "Mixed family start: orphan Heidi, reluctant aunt, feuding aunt and grandfather; grandfather is cranky in reputation but devoted and kind to Heidi. Not abuse.",
 "Mild scariness—Peter is rough with goats; Heidi sleepwalks and is mistaken for a ghost.",
 "Young Heidi in period dress on the mountain; no romance. No alcohol or drugs.",
 "Christian characters and gratitude on the page; see faith-in-story note—not Halalit’s deity/mythology tier."
 ]),
 },
 {
 titleRe: LITTLE_HOUSE_SERIES_TITLE_RE,
 authorRe: /wilder|laura\s*ingalls/i,
 excludesBookQuest: true,
 detail: bookNote("Little House books (Laura Ingalls Wilder)", [
 "Hand-verified clean on Halalit's core content rules.",
 "If reading this series, keep in mind the pro-colonial narrative—look it up in Bookcheck for the full note."
 ]),
 },
 {
 titleRe: /\bcurious george\b/i,
 authorRe: /rey|h\.?\s*a\.?\s*rey|margret/i,
 detail: bookNote("Curious George (H.A. / Margret Rey)", [
 "Hand-verified clean overall for the line.",
 "Original book specifically: the Man in the Yellow Hat takes George from the wild like a kidnapping—don’t normalize that beat; preview or skip the first book.",
 "Some later books include holiday representation—preview if your family skips seasonal holiday stories."
 ]),
 },
 {
 titleRe: /\bgeronimo stilton\b/i,
 authorRe: /stilton|geronimo/i,
 detail: "Hand-verified for Halalit’s family shelf: Geronimo Stilton reads very clean.",
 },
 {
 titleRe: /\bwho was\b|\bwho is\b|\bwho were\b/i,
 detail: bookNote("Who Was / Who Is (biography series)", [
 "Generally clean on content—not full history coverage, but nothing flagged.",
 "Individual titles may touch war, tragedy, or mature lives—preview like any biography."
 ]),
 },
 {
 titleRe: /\bmagic school bus\b/i,
 authorRe: /cole|joanna|degen|bruce\s*degen/i,
 detail: bookNote("The Magic School Bus (original series)", [
 "Generally fine.",
 "Gross-out body humor (e.g. inside a dog’s nose, fire-hydrant smells)—not adult content."
 ]),
 },
 {
 titleRe: /\bberenstain bears\b|\bthe berenstain bears\b|\bbears'? picnic\b|\binside outside upside down\b|\bmessy room\b/i,
 authorRe: /berenstain/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("Berenstain Bears (Stan and Jan Berenstain)", [
 "Hand-verified clean—cozy picture and easy-reader series for young children.",
 "Owner Parents Week pick—loving family tone; parents are imperfect but good people, not an anti-family series.",
 "Some volumes show smoking—not promoted as good; Book Quest includes when substance comfort allows.",
 "Christian holiday books appear in the line (Christmas, Easter, Thanksgiving, and similar)—no fantasy magic; preview if your family skips religious holiday stories.",
 "Kid-level romance only in some titles—Valentine’s Day beats, Too-Tall liking Sister Bear; no adult romance or immodesty.",
 "The Berenstain Bears Go Green / Earth Day—owner Earth Week pick. Messy Room and Bears’ Picnic—owner hand-checks.",
 "Spooky, police, and slapstick beats—see catalog violence/scariness note; nothing harsher in owner recall.",
 "See catalog flags for language, family, romance, and positive notes."
 ]),
 },
 {
 titleRe: /\bclifford\b|\bclifford the big red dog\b/i,
 authorRe: /bridwell|norman/i,
 detail: bookNote("Clifford the Big Red Dog", [
 "Generally fine.",
 "Some books include Christian holiday content—preview for families who skip religious holidays."
 ]),
 },
 {
 titleRe: /\bsisters\b/i,
 authorRe: /telgemeier|raina/i,
 detail: bookNote("Sisters (Raina Telgemeier)", [
 "Hand-verified clean overall.",
 "Family-bashing tone in places—not only imperfect-family friction.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe:
 /\bthe unwanteds\b(?!\s*quests)|\bisland of silence\b|\bisland of fire\b|\bisland of legends\b|\bisland of shipwrecks\b|\bisland of graves\b|\bisland of dragons\b/i,
 authorRe: /mcmann|lisa/i,
 magicPresent: "present",
 negativeFamilyPortrayal: true,
 detail: bookNote("The Unwanteds (first series— Lisa McMann)", [
 "Hand-verified clean— <em>The Unwanteds</em> through <em>Island of Dragons</em>.",
 "Magic-school fantasy; Book Quest skips when magic is turned off.",
 "Owner Dec 11 pass—no foul language; drugs not a focus; one seaweed may grant immortality—fantasy beat, not substance culture.",
 "High-school-level romance feelings between Alex and a girl he meets—not adult; no immodesty—see catalog romance note.",
 "Family starts harsh—parents surrender him to supposed death; brother serves a tyrant before a redemption arc—see catalog family note.",
 "Marked-for-death opening, mid-series war, magical “heart attack” killings, creature deaths—see catalog scariness note.",
 "Sequel line <em>Unwanteds Quests</em> is not covered here—owner has not finished reading it.",
 "Book Quest includes when magic is allowed—exclude negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bmeet samantha\b|\bsamantha\b.*\bamerican girl\b|\bamerican girl\b.*\bsamantha\b/i,
 authorRe: /adler|susan|tripp|valerie/i,
 detail: bookNote("American Girl— Samantha (scope)", [
 "Hand-verified clean for Samantha books.",
 "Other American Girl lines and characters not owner-vetted here—check each separately."
 ]),
 },
 {
 titleRe: /\bvery hungry caterpillar\b|\bhungry caterpillar\b/i,
 authorRe: /carle|eric/i,
 detail:
 "Hand-verified for Halalit’s family shelf: The Very Hungry Caterpillar reads as clean.",
 },
 {
 titleRe: /\bdon'?t let the pigeon drive the bus\b|\bpigeon drive the bus\b/i,
 authorRe: /willems|mo/i,
 detail: bookNote("Don’t Let the Pigeon Drive the Bus (Mo Willems)", [
 "Hand-verified clean—playful picture book for young children.",
 "No magic, substances, or belief themes on the page."
 ]),
 },
 {
 titleRe: /\ba big guy took my ball\b/i,
 authorRe: /willems|mo/i,
 detail: bookNote("A Big Guy Took My Ball! (Mo Willems)", [
 "Hand-verified clean—Elephant & Piggie picture book for young children.",
 "No magic, substances, or belief themes on the page."
 ]),
 },
 {
 titleRe: /\bshould i share my ice cream\b/i,
 authorRe: /willems|mo/i,
 detail: bookNote("Should I Share My Ice Cream? (Mo Willems)", [
 "Hand-verified clean—Elephant & Piggie picture book for young children.",
 "No magic, substances, or belief themes on the page."
 ]),
 },
 {
 titleRe: /\brunny babbit returns\b|\brunny babbit\b.*\banother billy sook\b/i,
 authorRe: /silverstein|shel/i,
 detail: bookNote("Runny Babbit (Shel Silverstein)", [
 "Hand-verified clean—silly spoonerism poetry; Runny Babbit Returns: Another Billy Sook and the Runny Babbit line read similarly.",
 "Whimsical tone only—no alcohol or drug mentions; no magic or religious belief threads.",
 "No immodest dress or body humor in the series—preview if your reader is sensitive to food-as-romance gags (e.g. marrying noodles)."
 ]),
 },
 {
 titleRe: /\bput me in the zoo\b/i,
 authorRe: /lopshire|robert/i,
 detail: bookNote("Put Me in the Zoo (Robert Lopshire)", [
 "Hand-verified clean—early easy reader for young children.",
 "The spotted creature changes his spots—whimsical cartoon logic; owner read as unclear whether that is magic or unexplained silliness.",
 "No alcohol or drugs; no scary beats; no romance; circus ending—see catalog flags."
 ]),
 },
 {
 titleRe: /\bmarvin k\.?\s*mooney\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Marvin K. Mooney Will You Please Go Now! (Dr. Seuss)", [
  "Hand-verified clean—funny rhyming read-aloud for young children.",
  "Marvin is nudged to leave for something unstated—not a “leave your family forever” message in owner recall.",
  "No alcohol, foul language, romance, immodesty, or anti-family tone—see catalog notes."
 ]),
 },
 {
 titleRe: /\bin a people house\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel|eastman/i,
 detail: bookNote("In a People House (Dr. Seuss)", [
  "Hand-verified clean—easy-reader tour of household objects.",
  "Cat and mouse guests are shooed out when the people come home—cartoon chase, not animal-abuse horror in owner recall.",
  "No romance, immodesty, anti-parent tone, or foul language—see catalog notes."
 ]),
 },
 {
 titleRe: /\bgreat day for up\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Great Day for Up! (Dr. Seuss)", [
  "Hand-verified clean—upbeat read-aloud about rising and getting going.",
  "Pro-productivity, get-out-of-bed energy without grim preachiness—see catalog positive note.",
  "No scary beats, romance, immodesty, alcohol, foul language, or anti-parent tone in owner recall."
 ]),
 },
 {
 titleRe: /\bthe lorax\b|\blorax\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("The Lorax (Dr. Seuss)", [
 "Hand-verified clean—whimsical Dr. Seuss picture book.",
 "Environmental caution tale—see catalog scariness and positive representation notes.",
 "Owner Dec 11 pass—no racist terms, romance, or drugs; no foul language in owner recall."
 ]),
 },
 {
 titleRe: /\bharold and the purple crayon\b|\bharold\b.*\bpurple crayon\b/i,
 authorRe: /johnson|crockett/i,
 magicPresent: "present",
 detail: bookNote("Harold and the Purple Crayon (Crockett Johnson)", [
 "Hand-verified clean—classic picture book for young children.",
 "Whimsical fantasy—a boy’s purple crayon draws whatever he needs; Book Quest includes when magic is allowed.",
 "He wanders through adventures but always finds his way back home—see catalog positive note.",
 "No foul language, substances, romance, immodesty, scary violence, anti-family thread, or real-world belief focus in owner recall."
 ]),
 },
 {
 titleRe: /\btreasure island\b/i,
 authorRe: /stevenson|robert\s*louis/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("Treasure Island (Robert Louis Stevenson)", [
 "Hand-verified clean overall.",
 "Jim and his mother run an inn—alcohol is part of that setting; exclude alcohol/drug mentions in Advanced recommendations settings on the play page if needed.",
 "Classic pirate adventure violence—see category flags in Bookcheck for shootings and peril; not gory in owner recall."
 ]),
 },
 {
 titleRe: /\bella enchanted\b/i,
 authorRe: /levine|gail/i,
 magicPresent: "present",
 romancePresent: "high_school",
 requiresSubstanceOptIn: true,
 negativeFamilyPortrayal: true,
 detail: bookNote("Ella Enchanted (Gail Carson Levine)", [
 "Hand-verified clean overall—Cinderella retelling with a fairy-tale romance thread (below high-school intensity).",
 "Obedience curse and fantasy magic—exclude magic in Advanced recommendations settings on the play page if needed.",
 "Light fairy-tale romance—exclude light romance in Advanced recommendations settings if needed.",
 "Likely brief wine-in-glasses mentions—not a substance-focus story; exclude alcohol/drug mentions in Advanced settings if needed.",
 "Father and stepfamily are harsh; loving mother died early—preview negative family portrayal comfort settings.",
 "No illustrated pages—no panel immodesty; prose only."
 ]),
 },
 {
 titleRe: /\bogre enchanted\b/i,
 authorRe: /levine|gail/i,
 magicPresent: "present",
 detail: bookNote("Ogre Enchanted (Gail Carson Levine)", [
 "Listed on Halalit with owner affiliate link.",
 "Companion to Ella Enchanted—magic adventure in the same world.",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bmiscalculations of lightning girl\b|\blightning girl\b/i,
 authorRe: /mcanulty|stacy/i,
 detail: bookNote("The Miscalculations of Lightning Girl (Stacy McAnulty)", [
 "Listed on Halalit with owner affiliate link.",
 "Contemporary middle grade—math, friendship, and growing up."
 ]),
 },
 {
 titleRe: /\bbeyond the bright sea\b/i,
 authorRe: /wolk|lauren/i,
 detail: bookNote("Beyond the Bright Sea (Lauren Wolk)", [
 "Listed on Halalit with owner affiliate link.",
 "Historical island mystery—family and identity; same author as Echo Mountain."
 ]),
 },
 {
 titleRe: /\bgirl who could not dream\b|\bthe girl who could not dream\b/i,
 authorRe: /durst|sarah\s*beth/i,
 magicPresent: "present",
 detail: bookNote("The Girl Who Could Not Dream (Sarah Beth Durst)", [
 "Listed on Halalit with owner affiliate link.",
 "Not the same book as Spark (Sarah Beth Durst).",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bhowl'?s moving castle\b/i,
 authorRe: /wynne jones|diana wynne|\bjones,?\s*diana/i,
 magicPresent: "present",
 detail: bookNote("Howl's Moving Castle (Diana Wynne Jones)", [
 "Hand-verified clean for this book only.",
 "Halalit recommends the novel as a standalone; books 2 and 3 are not on Halalit's recommend list.",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bcastle in the air\b/i,
 authorRe: /wynne jones|diana wynne|\bjones,?\s*diana/i,
 tier: "flag_review",
 detail: bookNote("Castle in the Air (Diana Wynne Jones)", [
 "Not on Halalit's recommend list—Howl's Moving Castle is recommended as a standalone only."
 ]),
 },
 {
 titleRe:
 /\bgregor the overlander\b|\bprophecy of bane\b|\bcurse of the warmbloods\b|\bmarks of secret\b|\bcode of claw\b|\bunderland chronicles\b/i,
 authorRe: /collins|suzanne/i,
 requiresMagicOptIn: true,
 detail: bookNote("Gregor the Overlander (Suzanne Collins)", [
 "Hand-verified clean overall.",
 "Romance hints—nothing heavier in scope reviewed."
 ]),
 },
 {
 titleRe: /\bwonder\s*light\b|\bunicorns of the mist\b|^(?:the\s+)?unicorn\s+thief\s*$/i,
 authorRe: /russell|r\.?\s*r/i,
 requiresMagicOptIn: true,
 negativeFamilyPortrayal: true,
 detail: bookNote("Unicorns of the Mist (R.R. Russell, books 1–2)", [
 "Hand-verified clean— <em>Wonder Light: Unicorns of the Mist</em> (book 1) and <em>The Unicorn Thief</em> (book 2).",
 "Fantasy magic and unicorns throughout—Book Quest skips when magic is turned off.",
 "Owner Dec 11 pass—no drug focus; no foul language; minor crush beats in book 1 only—see catalog romance note.",
 "Mixed family—mother in jail, stepfamily blame, ranch for troubled girls; Ben’s royal mother in book 2—see catalog family note.",
 "Unicorn-herder duty, war and draft stakes in book 2, weapons training, and deaths—see catalog positive and scariness notes.",
 "Book Quest includes when magic is allowed—exclude negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bthe giving tree\b|\bgiving tree\b/i,
 authorRe: /silverstein|shel/i,
 detail: bookNote("The Giving Tree (Shel Silverstein)", [
 "Hand-verified clean—picture-book fable for young children.",
 "A talking, sentient tree—could be read as light fantasy/magic; enchantment is not the story’s focus.",
 "No alcohol or drugs, scary beats, romance, or foul language in owner recall.",
 "See catalog flags for themes of sacrifice, unconditional love, and family.",
 ]),
 },
 {
 titleRe: /\bwhere the sidewalk ends\b|\bsidewalk ends\b|\ba light in the attic\b|\blight in the attic\b/i,
 authorRe: /silverstein|shel/i,
 detail:
 "Hand-verified for Halalit’s family shelf: Where the Sidewalk Ends and A Light in the Attic read as clean.",
 },
 {
 titleRe: /\bchicka chicka boom boom\b/i,
 authorRe: /martin|archambault|ehlert/i,
 detail: bookNote("Chicka Chicka Boom Boom", [
 "Hand-verified clean—alphabet rhyme for young children.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "No alcohol focus, scary violence, romance, or anti-family message in owner recall."
 ]),
 },
 {
 titleRe: /\bbrown bear, brown bear\b|\bbrown bear\b.*\bwhat do you see\b/i,
 authorRe: /martin|carle/i,
 detail: bookNote("Brown Bear, Brown Bear, What Do You See?", [
 "Hand-verified clean—very young children's picture book.",
 "Bold animal visuals and real animal names in a repeating call-and-response—good for toddlers and early preschool.",
 "No alcohol or drugs; no scary beats; no romance; no foul language.",
 ]),
 },
 {
 titleRe: /\blittle engine that could\b|\bthe little engine that could\b/i,
 authorRe: /piper|watty|munk|long/i,
 requiresMagicOptIn: true,
 detail: bookNote("The Little Engine That Could (Watty Piper)", [
 "Hand-verified clean—classic picture book for young children.",
 "Positive “I think I can” perseverance—see catalog positive note.",
 "Talking, willing train reads as implied light fantasy—not spelled out as magic; Book Quest includes when magic is allowed.",
 "No foul language, substances, romance, immodesty, scary violence, or anti-family thread in owner recall."
 ]),
 },
 {
 titleRe: /\bsecret of the old clock\b/i,
 authorRe: /keene|drew|carolyn/i,
 detail: bookNote("Nancy Drew— The Secret of the Old Clock", [
 "Hand-verified clean for this book.",
 "Rest of the Nancy Drew line not owner-vetted—preview other titles separately."
 ]),
 },
 {
 titleRe: /\brainbow fish\b|\bthe rainbow fish\b/i,
 authorRe: /pfister|marcus/i,
 detail: bookNote("The Rainbow Fish (Marcus Pfister)", [
 "Hand-verified clean—picture book for young children.",
 "No LGBTQ themes—the “rainbow” is the fish’s shiny scales, not pride symbolism; see catalog romance note if the title worried you.",
 "Positive takeaway: sharing his scales helps the Rainbow Fish feel more at peace with his friends.",
 "No foul language, scary violence, family strain, romance, substances, or real-world belief focus in owner recall."
 ]),
 },
 {
 titleRe: /\bcloudy with a chance of meatballs\b|\bcloudy\b.*\bmeatballs\b/i,
 authorRe: /barrett|judi/i,
 detail:
 "Hand-verified for Halalit’s family shelf: Cloudy with a Chance of Meatballs reads as clean.",
 },
 {
 titleRe: /\bthe witches\b|\bwitches\b/i,
 authorRe: /dahl|roald/i,
 detail: bookNote("The Witches (Roald Dahl)", [
 "Hand-verified for Halalit’s family shelf.",
 "Owner Grandparents Week pick."
 ]),
 },
 {
 titleRe: /\bthe twits\b|\btwits\b/i,
 authorRe: /dahl|roald/i,
 detail: bookNote("The Twits (Roald Dahl)", [
 "Hand-verified for Halalit’s family shelf.",
 "Hero side includes sentient animals (e.g. the Roly-Poly Bird)—no spellcraft or real-world religion named in owner recall.",
 "Villain couple is cruel and gross; comeuppance is the point."
 ]),
 },
 {
 titleRe: /\bthe graveyard book\b|\bgraveyard book\b/i,
 authorRe: /gaiman|neil/i,
 detail: bookNote("The Graveyard Book (Neil Gaiman)", [
 "Hand-verified clean—the plot reads clean though the tone is grim throughout.",
 "Ghosts, graveyard life, and a menacing threat to the boy—preview for sensitive or younger readers."
 ]),
 },
 {
 titleRe: /\bthe sneetches\b|\bsneetches and other stories\b|\bsneetches\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("The Sneetches and Other Stories (Dr. Seuss)", [
 "Hand-verified clean—picture-story collection for young readers.",
 "Owner Dec 11 pass—no racist terms, romance, or drugs; no foul or harsh language—see catalog flags."
 ]),
 },
 {
 titleRe: /\bfox in socks\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Fox in Socks (Dr. Seuss)", [
 "Hand-verified clean—tongue-twister read-aloud.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ]),
 },
 {
 titleRe: /\bhop on pop\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Hop on Pop (Dr. Seuss)", [
 "Hand-verified for Halalit’s family shelf.",
 "Owner family-week candidate—Father’s Week idk."
 ]),
 },
 {
 titleRe: /\blove you forever\b/i,
 authorRe: /munsch|robert/i,
 detail: bookNote("Love You Forever (Robert Munsch)", [
 "Hand-verified clean—picture book spanning childhood into adulthood.",
 "Warm parent–child bond across a lifetime—see catalog Family and parents note.",
 "No alcohol or drugs, scary beats, romance, belief/magic focus, or foul language in owner recall.",
 "Owner Parents Week pick."
 ]),
 },
 {
 titleRe: /\bare you my mother\b/i,
 authorRe: /eastman|p\.?\s*d\.?\s*eastman/i,
 detail: bookNote("Are You My Mother? (P.D. Eastman)", [
 "Hand-verified clean—early easy reader for young children.",
 "A hatchling searches for his mother and recognizes her at the end—see catalog family and positive notes.",
 "Brief scary beats—a Snort machine lifts him, then returns him to the nest; a staring cat/kitten—see catalog scariness note.",
 "No foul language, substances, romance, immodesty, or belief/magic focus in owner recall."
 ]),
 },
 {
 titleRe: /\bthe enormous crocodile\b|\benormous crocodile\b/i,
 authorRe: /dahl|roald/i,
 detail: bookNote("The Enormous Crocodile (Roald Dahl)", [
 "Hand-verified for Halalit’s family shelf.",
 "Cartoon villainy—a greedy crocodile plots to eat children; his tricks fail.",
 "No alcohol or drug mentions in owner recall."
 ]),
 },
 {
 titleRe: /\bthe magic finger\b|\bmagic finger\b/i,
 authorRe: /dahl|roald/i,
 magicPresent: "present",
 detail: bookNote("The Magic Finger (Roald Dahl)", [
 "Hand-verified clean—short Dahl fantasy for older picture-book / early chapter readers.",
 "Owner Dec 11 pass—no swearing, drugs, romance, or immodesty.",
 "Duck-hunting neighbors return with dead ducks, then are magically turned into ducks—see catalog scariness note.",
 "Family bands together while transformed; they reform and befriend birds—pro-family by the end—see catalog family and positive notes.",
 "Fantasy magic—Book Quest includes when magic is allowed."
 ]),
 },
 {
 titleRe: /\bhenry huggins\b/i,
 authorRe: /cleary|beverly/i,
 detail: "Hand-verified for Halalit’s family shelf: Henry Huggins reads as clean.",
 },
 {
 titleRe: /\bone fish two fish red fish blue fish\b|\bone fish, two fish\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("One Fish Two Fish Red Fish Blue Fish (Dr. Seuss)", [
 "Hand-verified clean—silly early-reader rhyme parade.",
 "Owner Dec 11 pass—no racist terms, romance, or drugs; no foul language—see catalog flags.",
 "Cartoon beat—two fish bully a third; boy in shower (upper half only) and boy in boxing shorts sparring with a creature—see catalog violence and romance notes."
 ]),
 },
 {
 titleRe: /\bthe cat in the hat comes back\b|\bcat in the hat comes back\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("The Cat in the Hat Comes Back (Dr. Seuss)", [
 "Hand-verified clean—sequel mess-and-cleanup rhyme story.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ]),
 },
 {
 titleRe: /\byertle the turtle\b|\byertle the turtle and other stories\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Yertle the Turtle and Other Stories (Dr. Seuss)", [
  "Hand-verified clean—story collection for young readers.",
  "No alcohol, foul language, romance, or immodesty in owner recall; not an anti-parent book.",
  "Collection includes cartoon peril—a rabbit faces a bear who wants to eat him and tricks his way free; not graphic eating horror."
 ]),
 },
 {
 titleRe: /\bbartholomew and the oobleck\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Bartholomew and the Oobleck (Dr. Seuss)", [
  "Hand-verified clean—King Derwin learns not to mess with what nature never meant to fall from the sky.",
  "Sticky green oobleck rains like a gluey natural disaster; see catalog scariness note—not body horror.",
  "No romance, immodesty, alcohol, foul language, or anti-parent message in owner recall."
 ]),
 },
 {
 titleRe: /\bthe very busy spider\b|\bvery busy spider\b/i,
 authorRe: /carle|eric/i,
 detail: bookNote("The Very Busy Spider (Eric Carle)", [
 "Hand-verified clean—board book with touch-and-feel web textures.",
 "Hard-work message—the spider keeps spinning its web while farm friends ask it to play—see catalog positive note.",
 "No foul language, alcohol, romance, immodesty, or scary violence in owner recall."
 ]),
 },
 {
 titleRe: /\bribsy\b/i,
 authorRe: /cleary|beverly/i,
 detail: "Hand-verified for Halalit’s family shelf: Ribsy reads as clean.",
 },
 {
 titleRe: /\bbeezus and ramona\b/i,
 authorRe: /cleary|beverly/i,
 detail: bookNote("Beezus and Ramona (Beverly Cleary)", [
 "Hand-verified clean overall.",
 "Light family friction—a lesson that you don’t have to love your sister all the time; preview if that tone bothers your family."
 ]),
 },
 {
 titleRe: /\bwhere'?s spot\b|\bwheres spot\b/i,
 authorRe: /hill|eric/i,
 detail: "Hand-verified for Halalit’s family shelf: Where’s Spot? reads as clean.",
 },
 {
 titleRe: /\bthe giraffe and the pelly and me\b|\bgiraffe and the pelly and me\b/i,
 authorRe: /dahl|roald/i,
 requiresMagicOptIn: true,
 requiresSubstanceOptIn: true,
 detail: bookNote("The Giraffe and the Pelly and Me (Roald Dahl)", [
 "Hand-verified clean—whimsical easy chapter book for young readers.",
 "Fantasy animal magic—talking giraffe, pelican, and monkey; pelican beak holds as much water as he wants; giraffe neck grows as long as she needs; Book Quest includes when magic is allowed.",
 "Their benefactor smokes on the page—not promoted as good; preview substance comfort settings if needed.",
 "No foul language, anti-family thread, or real-world religious belief focus—see catalog scariness and positive notes.",
 "No romance in owner recall."
 ]),
 },
 {
 titleRe: /\bhorton hears a who\b|\bhorton hears a who!\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Horton Hears a Who! (Dr. Seuss)", [
 "Hand-verified clean—a person’s a person no matter how small.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ]),
 },
 {
 titleRe: /\bdr\.?\s*seuss'?s sleep book\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Dr. Seuss's Sleep Book (Dr. Seuss)", [
  "Hand-verified clean—soothing bedtime read that cheers healthy sleep for children.",
  "No scary beats, romance, immodesty, alcohol, foul language, or anti-parent tone in owner recall.",
  "See catalog positive representation note."
 ]),
 },
 {
 titleRe: /\b500 hats of bartholomew cubbins\b|\bthe 500 hats of bartholomew cubbins\b|\bbartholomew cubbins\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail:
 "Hand-verified for Halalit’s family shelf: The 500 Hats of Bartholomew Cubbins reads as clean.",
 },
 {
 titleRe: /\bif i ran the zoo\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: "Hand-verified for Halalit’s family shelf: If I Ran the Zoo reads as clean.",
 },
 {
 titleRe: /\bif i ran the circus\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: "Hand-verified for Halalit’s family shelf: If I Ran the Circus reads as clean.",
 },
 {
 titleRe: /\bthe king'?s stilts\b|\bking'?s stilts\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("The King's Stilts (Dr. Seuss)", [
 "Hand-verified clean—longer Seuss story with a joyful king and stolen stilts.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ]),
 },
 {
 titleRe: /\bi can read with my eyes shut\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("I Can Read With My Eyes Shut! (Dr. Seuss)", [
 "Hand-verified clean—playful reading pep-talk for kids.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ]),
 },
 {
 titleRe: /\boh, the places you'?ll go\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail: bookNote("Oh, the Places You'll Go! (Dr. Seuss)", [
 "Hand-verified clean—upbeat life-journey encouragement for readers big and small.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags.",
 "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ]),
 },
 {
 titleRe:
 /\bon beyond zebra\b|\bscrambled eggs super\b|\bthe foot book\b|\bthidwick the big[- ]hearted moose\b|\bdid i ever tell you how lucky you are\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 detail:
 "Hand-verified for Halalit’s family shelf: these Dr. Seuss titles read as clean.",
 },
 {
 titleRe: /\bhouse at pooh corner\b|\bwhen we were very young\b|\bnow we are six\b/i,
 authorRe: /milne|a\.?\s*a\.?\s*milne/i,
 detail: bookNote("Winnie-the-Pooh companion books (A.A. Milne)", [
 "Hand-verified for Halalit’s family shelf—same line as Winnie-the-Pooh.",
 "Owner has not re-read these three cover to cover; verdict follows the Pooh legacy."
 ]),
 },
 {
 titleRe: /\bguess how much i love you\b/i,
 authorRe: /mcbratney|sam/i,
 detail: bookNote("Guess How Much I Love You (Sam McBratney)", [
 "Hand-verified for Halalit’s family shelf.",
 "Owner Parents Week pick—a parent and child rabbit trade “how much I love you” one-upmanship; see catalog notes.",
 "No foul language, scary beats, substances, romance, or immodesty in owner recall."
 ]),
 },
 {
 titleRe: /\bwonderful wizard of oz\b|\bthe wizard of oz\b/i,
 authorRe: /baum|l\.?\s*frank/i,
 detail: bookNote("The Wonderful Wizard of Oz (L. Frank Baum)", [
 "Hand-verified clean overall.",
 "Inadvertent villain deaths—the house lands on one witch; a splash kills another without Dorothy realizing at first.",
 "Preview for sensitive readers."
 ]),
 },
 {
 titleRe:
 /\bozma of oz\b|\bdorothy and the wizard in oz\b|\bthe road to oz\b|\bemerald city of oz\b|\bthe patchwork girl of oz\b|\btik[- ]tok of oz\b|\bthe scarecrow of oz\b|\brinkitink in oz\b|\bthe lost princess of oz\b|\bthe tin woodman of oz\b|\bthe magic of oz\b|\bglinda of oz\b/i,
 authorRe: /baum|l\.?\s*frank/i,
 detail: bookNote("Oz series (L. Frank Baum, volumes after book 1)", [
 "Hand-verified clean for the rest of the line.",
 "Book 2—The Marvelous Land of Oz—is flagged separately; owner is still re-checking that volume."
 ]),
 },
 {
 titleRe: /\bspiderwick\b|\bfield guide\b.*\bspiderwick\b|\blucinda'?s secret\b|\bseeing stone\b|\bironwood tree\b|\bwrath of mulgarath\b|\bnectar of dreams\b|\bnixie'?s song\b|\bgiant problem\b|\bwyrm king\b/i,
 authorRe: /black|holly|diterlizzi|tony/i,
 detail:
 "Hand-verified for Halalit’s family shelf: The Spiderwick Chronicles (and Beyond) read as clean across the series.",
 },
 {
 titleRe: /\bbook scavenger\b|\bunbreakable code\b|\balcatraz escape\b/i,
 authorRe: /bertman|chambliss/i,
 detail: bookNote("Book Scavenger series (Jennifer Chambliss Bertman)", [
 "Hand-verified clean— all three books.",
 "Book Scavenger, The Unbreakable Code, and The Alcatraz Escape.",
 "Light parent friction about moving—not sustained parent-bashing.",
 "No foul or harsh language or insults in owner Dec 10 pass—see catalog flags."
 ]),
 },
 {
 titleRe: /\bcastle glower\b|\btuesdays at the castle\b|\bwednesdays in the tower\b|\bthursdays with the crown\b|\bfridays with the wizards\b|\bsaturdays at sea\b/i,
 authorRe: /george|jessica/i,
 detail: bookNote("Castle Glower (Jessica Day George)", [
 "Hand-verified clean.",
 "Owner Parents Week pick.",
 "Light romance threads—nothing beyond kissing/hugging."
 ]),
 },
 {
 titleRe: /\bdragons in a bag\b|\bthe dragon thief\b|\bdragon thief\b|\benchanted bridge\b|\bwar of the witches\b/i,
 authorRe: /elliott|zetta/i,
 magicPresent: "present",
 detail: bookNote("Dragons in a Bag (Zetta Elliott, books 1–4)", [
 "Hand-verified clean— <em>Dragons in a Bag</em>, <em>The Dragon Thief</em>, <em>The Enchanted Bridge</em>, and <em>The War of the Witches</em>.",
 "Urban fantasy magic throughout—Book Quest skips when magic is turned off.",
 "Owner Dec 11 pass—no foul language; drugs neither focused nor glamorized; no romance or immodesty.",
 "Family is complicated but basically pro-family—see catalog family note.",
 "Non-graphic fighting; late-series battle for reality with deaths—see catalog scariness note.",
 "<em>The Witch’s Boy</em> is a separate volume—not covered by this owner pass."
 ]),
 },
 {
 titleRe: /\beva evergreen\b/i,
 authorRe: /abe|julie/i,
 detail: bookNote("Eva Evergreen (Julie Abe)", [
 "Book 1 hand-verified clean.",
 "Book 2 not owner-vetted here—preview before sharing."
 ]),
 },
 {
 titleRe: /\bjinx\b|\bjinx'?s magic\b|\bjinx'?s fire\b/i,
 authorRe: /blackwood|sage/i,
 magicPresent: "present",
 detail: bookNote("Jinx (Sage Blackwood, trilogy)", [
 "Hand-verified clean across the trilogy.",
 "Fantasy magic throughout—tree-speaking, emotion-reading, bottled deaths, and battle magic; Book Quest includes when magic is allowed.",
 "Does not promote substance use in owner recall.",
 "No on-page focus on God or real-world religion—see catalog family and scariness notes.",
 "Light crush beats and one implied kiss—see catalog romance note; not adult.",
 "A friend’s family has a disturbing custom around dining with the dead—preview that belief beat.",
 "Major side character also faces harsh treatment from a guardian—not only Jinx’s family line."
 ]),
 },
 {
 titleRe: /\bthe gilded girl\b|\btarnished garden\b|\bgilded magic\b/i,
 authorRe: /colman|alyssa/i,
 magicPresent: "present",
 requiresSubstanceOptIn: true,
 detail: bookNote("Gilded Magic duology (Alyssa Colman)", [
 "Hand-verified clean— <em>The Gilded Girl</em> (book 1) and <em>The Tarnished Garden</em> (book 2).",
 "Magical-realism school fantasy—Little Princess / Secret Garden spirit; speaks against classism and for equality in owner recall.",
 "Owner Dec 11 pass—no foul language; drugs mentioned but not a focus—one heroine’s father had addiction and died before the story; see catalog language note.",
 "Sisters deeply bonded, reunited in book 1, together in book 2; other heroine has a loving father—see catalog family note.",
 "Book 2—house dragon may have a mild crush on another cat at most; no immodesty.",
 "Book Quest includes when magic is allowed—exclude alcohol/drug-related content in Advanced recommendations settings if needed."
 ]),
 },
 {
 titleRe: /\bmeesh the bad demon\b|\bmeesh\b.*\bbad demon\b/i,
 authorRe: /lam|michelle/i,
 ownerAiThemeAbsent: { lgbtq: true, deity_mythology: true },
 detail: bookNote("Meesh the Bad Demon (Michelle Lam)", [
 "Hand-verified clean.",
 "Owner read: no explicit LGBTQ—awkward girl friendship reads as introversion and demon/fairy tension, not romance.",
 "Fantasy “demons” are a species—not religious demonology or worship.",
 "Some parent-bashing beats toward family—not only imperfect-family friction.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 /* Owner vet batch— Jun 2026: recommend with comfort toggles / flags (not hard ban) */
 {
 titleRe: /\bmatilda\b/i,
 authorRe: /dahl|roald/i,
 negativeFamilyPortrayal: true,
 detail: bookNote("Matilda (Roald Dahl)", [
 "Hand-verified clean.",
 "Severe family-bashing toward parents—sustained neglect/hostility, not physical abuse.",
 "Book Quest includes when otherwise clean—exclude negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bjames and the giant peach\b|\bthe giant peach\b/i,
 authorRe: /dahl|roald/i,
 negativeFamilyPortrayal: true,
 detail: bookNote("James and the Giant Peach (Roald Dahl)", [
 "Hand-verified clean.",
 "Severe family-bashing toward the protagonist's family—cruel/neglectful, not physical abuse.",
 "Book Quest includes when otherwise clean—exclude negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bcharlie and the chocolate factory\b|\bcharlie and the great glass elevator\b/i,
 authorRe: /dahl|roald/i,
 detail: bookNote("Charlie and the Chocolate Factory (Roald Dahl)", [
 "Hand-verified clean for Halalit’s family shelf—no crass wording that would keep it off recommend.",
 "Includes the Great Glass Elevator sequel under the same hand-check line."
 ]),
 },
 {
 titleRe: /\bgeorge'?s marvelous medicine\b|\bgeorge'?s marvellous medicine\b|\bmarvelous medicine\b/i,
 authorRe: /dahl|roald/i,
 negativeFamilyPortrayal: true,
 detail: bookNote("George’s Marvelous Medicine (Roald Dahl)", [
 "Hand-verified plot-clean overall for Halalit’s shelf rules.",
 "Severe grandmother-bashing—family portrayed very negatively (poisoning framed without remorse).",
 "Book Quest includes when otherwise clean—exclude negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bpax\b|pax, journey home/i,
 authorRe: /pennypacker|sara/i,
 negativeFamilyPortrayal: true,
 requiresMentalHealthComfortOptIn: true,
 detail: bookNote("Pax (Sara Pennypacker)", [
 "Hand-verified clean.",
 "Journey Home (book 2): protagonist helps heal land scarred by war his father fought in—strong Earth Week stewardship angle.",
 "Mental-health weight and dark-mentality moments—comfort note for older-child and teen+ readers.",
 "Negative family portrayal beats.",
 "Book Quest includes when otherwise clean—exclude mental-health weight and/or negative family portrayal in Advanced recommendations settings if needed."
 ]),
 },
 {
 titleRe:
 /\bgirl who could fly\b|\bboy who knew everything\b|\bgirl who fell out of the sky\b|\bpiper mccloud\b/i,
 authorRe: /forester|victoria/i,
 negativeFamilyPortrayal: true,
 romancePresent: "innocent",
 requiresMagicOptIn: true,
 requiresSubstanceOptIn: true,
 detail: bookNote("Piper McCloud trilogy (Victoria Forester)", [
 "Hand-verified clean— <em>The Girl Who Could Fly</em>, <em>The Boy Who Knew Everything</em>, and <em>The Girl Who Fell Out of the Sky</em>.",
 "Owner Dec 11 pass—no foul language; no immodesty; wine may appear once, barely mentioned—not a drug story.",
 "Book 3—high-school-level romantic feelings and dancing; care made clear; no hugging or kissing in owner recall—see catalog romance note.",
 "Mixed family—supportive parents for Piper; Conrad’s father was mind-wiped and controlled—grandfather is the real villain—see catalog family note.",
 "Dark institute in book 1, mind control in book 2, series-level scariness in book 3—see catalog scariness note.",
 "Accept your natural gifts; book 3 stresses worth beyond powers—see catalog positive note.",
 "Book Quest includes when magic is allowed—exclude light romance, negative family portrayal, and/or substance mentions in Advanced recommendations settings if needed."
 ]),
 },
 {
 titleRe: /\bhorrible harry\b/i,
 authorRe: /kline|suzy/i,
 romancePresent: "innocent",
 detail: bookNote("Horrible Harry (Suzy Kline, linked classroom series)", [
 "Hand-verified clean across the linked volumes—early chapter books for young readers.",
 "Friendship, fairness, and small moral lessons in each story—see catalog positive note.",
 "Light kid romance—Harry’s crush on Song Lee, pretend wedding play, one Georgie Porgie kiss beat he gets scolded for; no ongoing kissing or hugging in owner recall.",
 "Christian holidays appear; not a focus on other religions; no fantasy magic.",
 "Anti-smoking message in owner recall—substances not promoted.",
 "Mild scariness only—misread friendly adults, Miss Mackle sick, steep drop ride in Drop of Doom; not mature violence.",
 "Gross-out mischief tone in some books—preview squeamish readers.",
 "Book Quest includes when otherwise clean—exclude light romance in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bgirl and the witch'?s garden\b/i,
 authorRe: /bowman|erin/i,
 negativeFamilyPortrayal: true,
 magicPresent: "present",
 detail: bookNote("The Girl and the Witch's Garden (Erin Bowman)", [
 "Hand-verified clean—middle-grade herbal-magic fantasy.",
 "Immortality-potion magic and witch-garden fantasy—Book Quest includes when magic is allowed.",
 "Moral thread: humans should not chase immortality—see catalog positive note.",
 "Scariness is deceit and betrayal, not gore—grandmother controls her daughter (the mother), sees grandchildren as expendable; good father dies of illness off graphic pages.",
 "No foul language, real-world religion focus, romance, or immodesty in owner recall.",
 "Wine may appear in passing—not promoted; no drunkard-level substance abuse in owner recall.",
 "Book Quest includes when otherwise clean—exclude magic and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bhappily for now\b/i,
 authorRe: /jones|kelly/i,
 negativeFamilyPortrayal: true,
 requiresSubstanceOptIn: true,
 detail: bookNote("Happily for Now (Kelly Jones)", [
 "Hand-verified clean.",
 "The heroine stays with her great-aunt while her mother is in rehab; mother’s addiction is implied, not glamorized.",
 "See catalog family and substance notes.",
 "Book Quest includes when otherwise clean—exclude negative family portrayal and/or alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bpay attention carter jones\b|\bcarter jones\b/i,
 authorRe: /schmidt|gary\s*d\.?\s*schmidt/i,
 requireAuthor: true,
 negativeFamilyPortrayal: true,
 detail: bookNote("Pay Attention, Carter Jones (Gary D. Schmidt)", [
 "Hand-verified clean—middle-grade realistic fiction.",
 "No alcohol or drug focus in owner Dec 11 pass—see catalog language note.",
 "Mild language: one “crap,” repeated “pain in the glutes,” and schoolmates’ “Tory” / “Tory traitor” insults—see catalog language note.",
 "Mixed family thread: father in Germany has been close to another mother and son there while his own family is left behind emotionally; mother and sisters are supportive—see catalog family and positive notes.",
 "Past grief—a younger brother died after a fever; father shoots a snake that nearly bites him—see catalog scariness note.",
 "Shirt-off victory cheer after cricket success—no illustrated immodesty in owner recall.",
 "Book Quest includes when otherwise clean—exclude negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\banne of green gables\b/i,
 authorRe: /montgomery|l\.?\s*m\.?\s*montgomery/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("Anne of Green Gables (L.M. Montgomery)", [
 "Hand-verified clean.",
 "Mild romance overall.",
 "Key scene: Anne (a minor) serves currant wine as cordial; another minor gets very drunk.",
 "Book Quest includes when otherwise clean—exclude alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\banne of green gables\b.*\bgraphic\b|\bgraphic\b.*\banne of green gables\b/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("Anne of Green Gables (graphic novel adaptation)", [
 "Graphic adaptation—hand-verified clean.",
 "Same substance/romance notes as the prose novel (currant-wine cordial scene).",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Book Quest includes when otherwise clean—exclude alcohol/drug-related content in Advanced recommendations settings if needed."
 ]),
 },
 {
 titleRe: /\bflunked\b|\bfairy tale reform school\b|\bcharmed\b|\btricked\b|\bspellbound\b|\bwished\b/i,
 authorRe: /calonita|jen/i,
 requiresLightRomanceOptIn: true,
 detail: bookNote("Fairy Tale Reform School (Jen Calonita)", [
 "Hand-verified clean with light/dating romance mentions.",
 "Series ends on a cliffhanger—note for parents finishing the arc.",
 "Book Quest includes when otherwise clean—exclude light romance in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\btwo princesses of bamarre\b/i,
 authorRe: /levine|gail/i,
 romancePresent: "innocent",
 detail: bookNote("The Two Princesses of Bamarre (Gail Carson Levine)", [
 "Hand-verified clean with light romance—no kissing until after marriage.",
 "Flag possible Stockholm-style attachment toward a dragon captor—parent preview.",
 "Book Quest includes when otherwise clean—exclude light romance in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bframed\b|\bvanished(?!\s+kingdom)\b|\btrapped\b/i,
 authorRe: /ponti|james/i,
 detail: bookNote("Framed! (James Ponti)", [
 "Hand-verified clean.",
 "Book 3: parent-bashing beats—preview that volume."
 ]),
 },
 {
 titleRe: /\bhappy happy clover\b/i,
 authorRe: /tatsuyama|sayuri/i,
 requiresDeityMythologyOptIn: true,
 detail: bookNote("Happy Happy Clover (Sayuri Tatsuyama, manga)", [
 "Hand-verified clean.",
 "Owner Earth Week pick—gentle meadow/rabbit nature story.",
 "Brief deity-style mythology in a later volume—comfort note.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Book Quest includes when otherwise clean—exclude deity/mythology in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bwhen you trap a tiger\b/i,
 authorRe: /keller|tae/i,
 requiresDeityMythologyOptIn: true,
 negativeFamilyPortrayal: true,
 detail: bookNote("When You Trap a Tiger (Tae Keller)", [
 "Hand-verified clean.",
 "Deity or folklore treated as real; possible family negativity.",
 "Book Quest includes when otherwise clean—exclude deity/mythology and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\btrials of morrigan crow\b|\bnevermoor:\s*the trials of morrigan crow\b/i,
 authorRe: /townsend|jessica/i,
 magicPresent: "present",
 negativeFamilyPortrayal: true,
 detail: bookNote("Nevermoor: The Trials of Morrigan Crow (Jessica Townsend, book 1)", [
 "Hand-verified clean—book 1 only.",
 "Very negative family portrayal—not merely annoying family friction.",
 "Owner is not adding public affiliate links for the Nevermoor line—books 2 onward read odd in tone at best and introduce LGBTQ storylines at worst; an Israfel beat misrepresents Muslim beliefs in later volumes.",
 "Fantasy magic—Book Quest may include book 1 when otherwise clean; exclude magic and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bcity of fire\b|\bcity of ice\b|\bcity of death\b|\bcity trilogy\b/i,
 authorRe: /yep|laurence/i,
 requiresDeityMythologyOptIn: true,
 romancePresent: "innocent",
 requiresSubstanceOptIn: true,
 negativeFamilyPortrayal: true,
 detail: bookNote("City Trilogy (Laurence Yep)— City of Fire, City of Ice, City of Death", [
 "Hand-verified largely clean.",
 "Very deity- and mythology-heavy—Chinese-style spirits, gods, and folklore treated as real.",
 "Wine in all three books; at least one scene presents wine positively in a magical fix.",
 "Some one-sided romantic tension between two tanukis in book 1—preview if that bothers you.",
 "Parent negativity toward mostly absent biological family—not only imperfect-family friction.",
 "Book Quest includes when otherwise clean—exclude deity/mythology, light romance, alcohol/drug-related content, and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bland of roar\b|\breturn to roar\b|\bbattle for roar\b/i,
 authorRe: /mclachlan|jenny/i,
 magicPresent: "present",
 detail: bookNote("The Land of Roar (Jenny McLachlan, trilogy)", [
 "Hand-verified clean— book 1 cover to cover; books 2–3 OK for readers per owner though the second half of the trilogy was not re-read cover to cover yet.",
 "Imaginary-world fantasy adventure with dragons and magic.",
 "Later Land of Roar spin-offs not owner-vetted here—preview separately.",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bland of elyon\b|\bdark hills divide\b|\bbeyond the valley of thorns\b/i,
 authorRe: /carman|patrick/i,
 requiresDeityMythologyOptIn: true,
 detail: bookNote("The Land of Elyon (Patrick Carman)", [
 "Hand-verified clean.",
 "Owner Earth Week strong-maybe—forest/wild-world adventure; vet message strength when you read.",
 "Some deity or mythology treated as real later—comfort note for parents.",
 "Book Quest includes when otherwise clean—exclude deity/mythology in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bcall of the wild\b/i,
 authorRe: /london|jack/i,
 detail: bookNote("The Call of the Wild (Jack London)", [
 "Hand-verified for Halalit's family shelf.",
 "Classic survival tale—preview intensity and darkness for younger readers."
 ]),
 },
 {
 titleRe: /\bwhite fang\b/i,
 authorRe: /london|jack/i,
 detail: bookNote("White Fang (Jack London)", [
 "Hand-verified for Halalit's family shelf.",
 "Classic survival tale—preview intensity and darkness for younger readers."
 ]),
 },
 {
 titleRe: /\bqueenie peavy\b/i,
 authorRe: /burch|robert/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("Queenie Peavy (Robert Burch)", [
 "Hand-verified largely clean.",
 "Protagonist and best friend smoke at one point and it isn't called out—parent preview.",
 "Book Quest includes when otherwise clean—exclude alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bsave me a seat\b/i,
 authorRe: /weeks|sarah/i,
 detail: bookNote("Save Me a Seat (Sarah Weeks)", [
 "Hand-verified clean.",
 "Pro-family school story—two boys learn not to judge by appearances.",
 "Bullying on the page—not always called out in the moment; not bloody or physically violent in owner recall.",
 "See category flags in Bookcheck for leech-job gross-out and bullying beats."
 ]),
 },
 {
 titleRe: /\bto kill a mockingbird\b/i,
 authorRe: /lee|harper/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("To Kill a Mockingbird (Harper Lee)", [
 "Hand-verified.",
 "Owner Father’s Week pick—Atticus/father figure central.",
 "Racism and injustice are central; the story condemns them.",
 "Mrs. Dubose breaks free from morphine (opium-related medicine) before she dies—not glamorized.",
 "Dolphus Raymond lets people believe he drinks from a bag in public; he is actually drinking soda.",
 "Book Quest includes when otherwise clean—exclude alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bbabymouse\b/i,
 authorRe: /holm|jennifer/i,
 detail: bookNote("Babymouse (Jennifer L. Holm, graphic novels)", [
 "Most volumes hand-verified clean—Book Quest includes when otherwise clean.",
 "Skip the “Beach Babe” installment (beach/bikini immodesty)—see that separate hand note when the title matches.",
 "Christian holiday beats may appear in some volumes—preview if that matters.",
 "No fanservice for most volumes—still preview panel art.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bellie makes her move\b/i,
 authorRe: /kaye|marilyn/i,
 detail: bookNote("Ellie Makes Her Move (Marilyn Kaye)", [
 "Book 1 hand-verified clean—rest of series not owner-vetted yet."
 ]),
 },
 {
 titleRe: /\bfloors\b/i,
 authorRe: /carman|patrick/i,
 detail: bookNote("Floors (Patrick Carman)", [
 "Books 1–2 fine—rest not owner-vetted yet.",
 "Owner family-week maybe—does not center dad; week not assigned."
 ]),
 },
 {
 titleRe: /\boperation sisterhood\b/i,
 authorRe: /rhuday|olugbemisola/i,
 detail: bookNote("Operation Sisterhood (Olugbemisola Rhuday-Perkovich)", [
 "Book 1 fine—rest not owner-vetted yet.",
 "Owner family-week maybe—does not center mom; week not assigned."
 ]),
 },
 {
 titleRe: /\blost rainforest\b|\bmez'?s magic\b/i,
 authorRe: /schrefer|eliot/i,
 detail: bookNote("The Lost Rainforest (Eliot Schrefer)", [
 "Hand-verified clean for book 1 (Mez's Magic)—rainforest animal-POV fantasy.",
 "Owner unsure how strong the pro-environmental message is—nature setting yes; stewardship advocacy idk for Earth Week framing.",
 "Volumes after book 1 not owner-vetted yet—preview before sharing the full series."
 ]),
 },
 {
 titleRe: /\brevenge of magic\b|\btimeless one\b/i,
 authorRe: /riley|james/i,
 detail: bookNote("The Revenge of Magic (James Riley)", [
 "Books 1–4 clean with family negativity.",
 "Book 5 not owner-vetted—recheck before recommending the full set."
 ]),
 },
 {
 titleRe: /\bhexbridge castle\b/i,
 authorRe: /kent|gabrielle/i,
 detail: bookNote("The Secrets of Hexbridge Castle (Gabrielle Kent)", [
 "Book 1 clean—rest not owner-vetted yet."
 ]),
 },
 {
 titleRe: /\bdragon of trelian\b|\btrelian\b/i,
 authorRe: /knudsen|michelle/i,
 detail: bookNote("Trelian (Michelle Knudsen)", [
 "Book 1 likely fine—rest not owner-vetted yet."
 ]),
 },
 {
 titleRe: /\bsci-fi junior high\b/i,
 authorRe: /martin|john/i,
 detail: bookNote("Sci-Fi Junior High", [
 "Book 1 hand-verified clean—rest of series not owner-vetted yet."
 ]),
 },
 {
 titleRe: /\bsheets\b/i,
 authorRe: /thummler|brenna/i,
 detail: bookNote("Sheets (Brenna Thummler, graphic novels)", [
 "Book 1 reads clean.",
 "Book 2 leans into mental-health themes—series not fully owner-vetted.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bpocket peaches\s*:\s*at the fair\b|\bpocket peaches\b(?!\s*:)/i,
 authorRe: /wang|dora\s*wang/i,
 detail: bookNote("Pocket Peaches (Dora Wang, graphic novels— books 1–2)", [
 "Hand-verified clean for book 1 (Pocket Peaches) and book 2 (At the Fair).",
 "Graphic novels—not chapter books; cozy little-kids comics tone, better suited to younger readers than older kids or teens.",
 "Book 3 (Game On) and later volumes not owner-vetted—preview separately.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\blittle snow fairy sugar\b/i,
 authorRe: /aoi|haruka/i,
 detail: bookNote("A Little Snow Fairy Sugar (Haruka Aoi, manga)", [
 "Hand-verified clean—owner still checking outfit art in panels.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bsummer vamp\b/i,
 authorRe: /karim|violet/i,
 detail: bookNote("Summer Vamp (Violet Chan Karim, graphic novels)", [
 "Hand-verified fine.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bmidwatch institute\b/i,
 authorRe: /rossell|judith/i,
 detail: bookNote("The Midwatch Institute for Wayward Girls (Judith Rossell)", [
 "Hand-verified clean.",
 "Cover art: cartoon girls in dresses with bare knees—preview covers.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\brebel genius\b|\bwarrior genius\b|\bgeniuses\b/i,
 authorRe: /dimartino|michael/i,
 detail: bookNote("Geniuses (Michael Dante DiMartino)", [
 "Hand-verified largely clean.",
 "Darker tone—preview intensity; books 1–2 read cleaner—preview the rest."
 ]),
 },
 {
 titleRe: /\bmagisterium\b|\biron trial\b|\bcopper gauntlet\b|\bbronze key\b|\bsilver mask\b|\bgolden boy\b/i,
 authorRe: /black|holly|clare|cassandra/i,
 detail: bookNote("Magisterium (Holly Black & Cassandra Clare)", [
 "Hand-verified largely clean but dark with okayed manipulation.",
 "Parent discretion—preview darkness for younger readers."
 ]),
 },
 {
 titleRe: /\bmrs\. smith'?s spy school|spy school for girls\b/i,
 authorRe: /mcmullen|beth/i,
 detail: bookNote("Mrs. Smith's Spy School for Girls", [
 "Hand-verified clean.",
 "Some side-character parent-bashing—not the lead's parents throughout."
 ]),
 },
 {
 titleRe: /\bnever after\b|\bthirteenth fairy\b/i,
 authorRe: /de la cruz|melissa/i,
 detail: bookNote("Never After (Melissa de la Cruz)", [
 "Books 1–2 read largely clean with some dark-mentality beats.",
 "Rest of series not owner-vetted—preview later volumes."
 ]),
 },
 {
 titleRe: /\boutlaws\b.*royal academy rebels/i,
 authorRe: /calonita|jen/i,
 detail: bookNote("Royal Academy Rebels— Outlaws (Jen Calonita)", [
 "Hand-verified clean—owner may recheck the full series."
 ]),
 },
 {
 titleRe: /\bsavvy\b|\bscumble\b|\bswitch\b/i,
 authorRe: /law|ingrid/i,
 magicPresent: "present",
 detail: bookNote("Savvy (Ingrid Law)", [
 "Hand-verified very clean for the series.",
 "Owner Parents Week and Father’s Week pick—book 1 only; not Mother’s Week (mother shown non-negatively).",
 "Some romance—characters clearly in love; no dating plot.",
 "Family savvy (magical gifts on a milestone birthday)—fantasy magic.",
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bsnow and rose\b|\bsnow & rose\b/i,
 authorRe: /winfield\s*martin|emily\s*winfield/i,
 magicPresent: "present",
 detail: bookNote("Snow and Rose (Emily Winfield Martin)", [
  "Hand-verified clean—sister fairy-tale fantasy for older kids.",
  "Owner Dec 11 pass—no foul language; drugs neither focused nor treated positively.",
  "No romance or immodesty in owner recall.",
  "Strong pro-family bond after they lose their home and their father is missing—they lean on one another when family is all they have—see catalog family note.",
  "Scariness: trophy-hunter, bandits, and a villain buried by gold—not graphic hero kills—see catalog scariness note.",
  "Fairy-tale magic—Book Quest includes when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bsquire\s*&\s*knight\b|\bsquire and knight\b/i,
 authorRe: /chantler|scott/i,
 magicPresent: "present",
 detail: bookNote("Squire & Knight (Scott Chantler — graphic novels)", [
 "Hand-verified mostly plot-clean—middle-grade fantasy graphic novel(s); duology in progress—this note covers owner’s pass on <em>Wayward Travelers</em> beats; preview any later volume separately.",
 "Fantasy magic is central—misplaced spells drive much of the trouble—Book Quest includes when magic is allowed.",
 "No foul language or romance in owner recall; tavern setting where adults drink—protagonist does not—see catalog language note.",
 "Modest-by-comic standards but preview panels—deeper-neckline dress; another outfit sits off the shoulders without bare chest—see catalog romance/immodesty note.",
 "Mystery-minded hero investigates rumors instead of mob panic—see catalog positive note.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bshrunken head\b|\bcuriosity house\b/i,
 authorRe: /oliver|lauren/i,
 detail: bookNote("The Curiosity House (Lauren Oliver)", [
 "Hand-verified clean.",
 "Brief dark-mindset beat (reads as a villain's lie) in book 1.",
 "Rest of series not owner-vetted—preview later volumes."
 ]),
 },
 {
 titleRe: /\blast bear\b/i,
 authorRe: /gold|hannah/i,
 detail: bookNote("The Last Bear (Hannah Gold)", [
 "Hand-verified clean—pro-nature climate and Arctic wildlife care.",
 "Girl and polar bear face serious travel peril; she secretly moves the bear by boat without telling her father—family strain over trust, not cruelty.",
 "No alcohol or drugs; no magic or religious belief threads; no romance.",
 "The Lost Whale, Finding Bear, and any later Hannah Gold titles not owner-vetted here—preview separately."
 ]),
 },
 {
 titleRe: /\bwolf called wander\b|\bwhale of the wild\b|\ba whale of the wild\b/i,
 authorRe: /parry|rosanne/i,
 detail: bookNote("Voice of the Wilderness (Rosanne Parry— A Wolf Called Wander, A Whale of the Wild)", [
 "Hand-verified clean—wolf migration and orca/ocean wildness; respect for wild country.",
 "A Wolf Called Wander: wolf POV survival migration—humans pursue with guns, pack loses territory, father killed by rivals, mother’s fate unknown; pod cares for one another but scatters; not super graphic; no alcohol or drugs; no romance or immodesty; no magic or religious belief.",
 "A Whale of the Wild: animal-POV orca pod facing environmental harm—stillborn calf loss, family separation, human-caused danger; no graphic violence; no substances, romance, or belief/magic threads.",
 "Pro-nature survival stories; preview intensity for sensitive readers.",
 "Other books in Rosanne Parry’s wilderness-animal line are not hand-vetted on Halalit yet—they may read similarly in tone, but preview each title separately until the owner vets them."
 ]),
 },
 {
 titleRe: /\btwistrose key\b/i,
 authorRe: /almhjell|tone/i,
 detail: bookNote("The Twistrose Key (Tone Almhjell)", [
 "Book 1 clean—book 2 got scary; may suit older children.",
 "Book 2 not fully owner-vetted—preview before sharing the series."
 ]),
 },
 {
 titleRe: /\bhero'?s guide\b|\bthe hero'?s guide\b|\bleague of princes\b/i,
 authorRe: /healy|christopher/i,
 negativeFamilyPortrayal: true,
 romancePresent: "innocent",
 requiresSubstanceOptIn: true,
 detail: bookNote("The Hero's Guide / League of Princes (Christopher Healy)", [
 "Hand-verified clean.",
 "Romance hints; little kissing until late book three.",
 "Bar scene with drinking/barfight—brief alcohol beat.",
 "Notable family-bashing tone—advisory, not a hard ban.",
 "Book Quest includes when otherwise clean—exclude light romance, alcohol/drug-related content, and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bamulet\b|\bstonekeeper\b|\bstonekeeper'?s curse\b|\bcloud searchers\b|\blast council\b|\bprince of the elves\b|\bsword of ages\b|\bescape from lucien\b|\bfirelight\b|\bsupernova\b/i,
 authorRe: /kibuishi|kazu/i,
 detail: bookNote("Amulet (Kazu Kibuishi, graphic novels)", [
 "Hand-verified overall clean; brief mental-health representation in some volumes.",
 "Father read as possessed/corpse—strained parent beats, not sustained villain-parent framing.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bgreen eggs and ham\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 requiresSubstanceOptIn: true,
 detail: bookNote("Green Eggs and Ham (Dr. Seuss)", [
 "Hand-verified with caution notes.",
 "Human-worship framing, alcohol, and racism beats—parent preview.",
 "Book Quest includes when otherwise clean—exclude alcohol/drug-related content in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bjedi academy\b|\bstar wars:\s*jedi academy\b|\breturn of the padawan\b|\bphantom bully\b|\bnew class\b|\bforce oversleeps\b|\bprincipal strikes back\b|\battack of the furball\b|\bat last,?\s*jedi\b|\battack of the journal\b/i,
 authorRe: /brown|jeffrey|krosoczka|jarrett|ignatow|amy/i,
 detail: bookNote("Star Wars: Jedi Academy (graphic novels)", [
 "Hand-verified mostly clean.",
 "Sequel beats: parent-bashing and a younger boy's crush on a girl normalized in ways that felt odd—preview later volumes.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\btidesong\b|\btide song\b/i,
 authorRe: /wendy\s*xu|\bxu,?\s*wendy/i,
 magicPresent: "present",
 detail: bookNote("Tidesong (Wendy Xu, graphic novel)", [
 "Standalone graphic novel—hand-verified clean.",
 "No fanservice—still preview panel art.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Fantasy magic—Book Quest includes when otherwise clean; exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bwild rescuers\b|\bguardians of the taiga\b|\bescape to the mesa\b|\bexpedition on the tundra\b|\bsentinels in the deep ocean\b/i,
 authorRe: /stacyplays|stacy/i,
 magicPresent: "present",
 detail: bookNote("Wild Rescuers (StacyPlays)", [
 "Hand-verified clean across all four books—middle-grade wildlife rescue adventures.",
 "Fantasy-science tone—enhanced or magical wolves and rescue tech read as magic and/or light sci-fi; Book Quest includes when magic is allowed.",
 "Orphan lead raised by a wolf pack; human parents died before the story (helicopter crash revealed toward series end)—see catalog family note.",
 "No foul language, substances, or romance; Stacy dresses modestly in owner recall.",
 "Dangerous rescue peril without graphic violence—see catalog scariness note.",
 "Pro-environment stewardship through animal rescues in real-world habitats."
 ]),
 },
 {
 titleRe: /\bhow to change everything\b/i,
 authorRe: /klein|naomi|stefoff/i,
 detail: bookNote("How to Change Everything (Naomi Klein)", [
 "Hand-verified clean—nature nonfiction for older kids through adults. The cover calls it the young human’s guide.",
 "It talks about natural disasters and encounters with environmental racism. It does not describe graphic violence."
 ]),
 },
 {
 titleRe: /\bspark\b/i,
 authorRe: /durst|sarah\s*beth/i,
 magicPresent: "present",
 negativeFamilyPortrayal: true,
 detail: bookNote("Spark (Sarah Beth Durst)", [
 "Hand-verified clean—middle-grade fantasy where guardians bond with storm beasts; not Chris Baron’s different novel titled Spark.",
 "Storm-beast bonding magic is normal in this world—Book Quest includes when magic is allowed.",
 "Pro-environment arc against a corrupt politician who hides a destructive, inhumane lightning-relay practice—see catalog positive and scariness notes.",
 "Family strain: protagonist’s parents care but misunderstand her and struggle to back her against the villain; best friend’s parents are cold—see catalog family note.",
 "No foul language, substances, romance, or immodesty in owner recall.",
 "Book Quest includes when otherwise clean—exclude magic and/or negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe: /\bspark\b/i,
 authorRe: /baron|chris/i,
 detail: bookNote("Spark (Chris Baron)", [
 "Hand-verified clean—verse novel for middle-grade readers; owner Earth Week pick.",
 "Not Sarah Beth Durst’s different novel titled Spark.",
 "Wildfire destroys their forest home for a time—see catalog scariness note.",
 "Father shows stress about job and money—not an anti-parent message; see catalog family note.",
 "Environmental stewardship is central—see catalog positive note.",
 "No substances, foul language, gore, romance, immodesty, or fantasy magic in owner recall.",
 "Christian holidays may be mentioned in passing—not the focus; no belief/magic thread."
 ]),
 },
 {
 titleRe: /\bmanatee summer\b/i,
 authorRe: /griffith|evan/i,
 negativeFamilyPortrayal: true,
 detail: bookNote("Manatee Summer (Evan Griffith)", [
 "Hand-verified clean—summer manatee rescue and Florida wild-water care.",
 "Owner family-week on hold—negative family portrayal; not abuse; may assign to a week later.",
 "Parent negativity around a divorced absent father—not only imperfect-family friction.",
 "Book Quest includes when otherwise clean—exclude negative family portrayal in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bwing & claw\b|\bwing and claw\b|\bforest of wonders\b|\bcavern of secrets\b|\bbeast of stone\b/i,
 authorRe: /park|linda sue/i,
 magicPresent: "present",
 detail: bookNote("Wing & Claw (Linda Sue Park, trilogy)", [
  "Hand-verified clean across the series—botanical/animal fantasy with herbal magic.",
  "Owner pass: no romantic storyline and no immodesty across the trilogy.",
  "Book Quest includes when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed.",
  "Owner unsure whether the line belongs on an Earth Week stewardship list—fine for general shelf and Book Quest."
 ]),
 }

 ];

 var FANSERVICE_NO_RECOMMEND_CLOSING =
 "Known fanservice in panels—preview the art for your home.";

 var USER_DISCRETION_PARENT_WARNING_CLOSING =
 "Preview panels and outfits arc by arc; you decide for your home.";

 var USER_DISCRETION_PREVIEW_CLOSING =
 "Preview these flags and decide for your home.";

 var PARTIAL_HAND_CHECK_LEAD =
 "Partial hand-check—not full cover-to-cover. Flags below are from what the owner actually read:";
 var PARTIAL_HAND_CHECK_CLOSING = "Not on Book Quest.";

 var POKEMON_GOLD_SILVER_CRYSTAL_TITLE_RE =
 /\bpokemon\b.*\b(gold|silver)\b|\b(gold and silver|gold & silver|goldsilver)\b.*\bpokemon\b|\bpokemon adventures\b.*\bcrystal\b|\bcrystal\b.*\b(pokemon adventures|pocket monsters)\b/i;

 var POKEMON_XY_TITLE_RE =
 /\bpokemon\b.*\b(x and y|x & y|x\/y)\b|\b(x and y|x & y|x\/y)\b.*\bpokemon\b|\bpokemon adventures\b.*\b(x and y|x & y|x\/y)\b|\bpocket monsters special\b.*\b(x and y|x & y|x\/y)\b/i;

 var TRANSFORMERS_ENERGON_UNIVERSE_RE =
 /\btransformers[\s:—-]*energon\b|\benergon universe\b|\btransformers\b.*\b(skybound|energon)\b|\bskybound\b.*\btransformers\b/i;

 /**
 * Hand-vetted titles parked on parent discretion—not hardest auto-reject (e.g. Pokemon manga while owner decides).
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, detail: string, requiresMentalHealthComfortOptIn?: boolean, requiresCulturalMisrepresentationOptIn?: boolean}>}
 */
 var USER_DISCRETION_PARKED = [
 {
 authorWide: true,
 authorRe: /hana\s*tooke|\btooke\b/i,
 exceptTitleRe: /\bunadoptables\b/i,
 detail: bookNote("Hana Tooke— other books", [
 "The Unadoptables is a firm reject: the main character’s parents were apparently never married.",
 "Preview another Tooke book if the story centers on a child whose parents were not married."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 authorWide: true,
 authorRe: /judith\s*eagle|eagle,?\s*judith|(?:^|\s)eagle$/i,
 exceptTitleRe: /\bsecret starling\b/i,
 detail: bookNote("Judith Eagle— other books", [
 "The Secret Starling is a firm reject: the main character’s parents were apparently never married.",
 "Preview another Eagle book if the story centers on a child whose parents were not married."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bcity of dragons\b|\bawakening storm\b|\brise of the shadowfire\b|\bquest for the true dragon\b/i,
 authorRe: /yogis|jaimal/i,
 requireAuthor: true,
 detail: bookNote("City of Dragons (Jaimal Yogis)", [
 "The plot is mostly clean. Book 3, Quest for the True Dragon, focuses more on romance.",
 "Gods and mythology are treated as real.",
 "Book 3 also has a jealous dating situation—preview that volume.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\binkheart\b/i,
 authorRe: /funke|cornelia/i,
 detail: bookNote("Inkheart (Cornelia Funke)— first book only", [
 "The color white is tied to 'innocence,' which hints at harm a parent should know about. The book makes clear Capricorn does not do that, and nothing happens on the page.",
 "Inkspell and Inkdeath are not covered here—look those up separately.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bwinnie[- ]the[- ]?pooh\b/i,
 authorRe: /milne|a\.?\s*a\.?\s*milne/i,
 detail: bookNote("Winnie-the-Pooh (A.A. Milne)", [
 "Owner parked—was hand-verified clean; off auto-recommend until re-checked.",
 "Off Book Wander and Book Quest until the owner clears parked.",
 "Companion Milne Pooh books are not covered by this pin—look each up separately."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bto kill a mockingbird\b.*\bgraphic\b|\bgraphic\b.*\bto kill a mockingbird\b/i,
 authorRe: /fordham|fred/i,
 detail: bookNote("To Kill a Mockingbird: A Graphic Novel (Fred Fordham)", [
 "Owner parked—not read cover to cover yet; off auto-recommend until hand-vetted.",
 "Harper Lee’s prose novel stays hand-checked separately—same story, different format.",
 "Graphic novels need a panel-level pass—preview outfit art when you read it.",
 "Off Book Wander and Book Quest until the owner clears parked."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bharry potter\b/i,
 authorRe: /rowling|j\.?\s*k\.?\s*rowling/i,
 detail: bookNote("Harry Potter (J.K. Rowling)", [
 "Owner parked—recommendation copy and shelf notes are being edited.",
 "Was hand-verified clean; off Book Wander and Book Quest until the owner clears parked.",
 "When re-enabled, expect magic and light alcohol (feast wine, butterbeer) comfort notes."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bthis changes everything\b/i,
 authorRe: /klein|naomi/i,
 detail: bookNote("This Changes Everything (Naomi Klein)", [
 "Owner parked—was hand-verified clean; off auto-recommend until re-checked.",
 "Off Book Wander and Book Quest until the owner clears parked.",
 "Dense climate nonfiction for teens/adults—not a young-child pick."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bblack beauty\b/i,
 authorRe: /sewell|anna/i,
 requiresCulturalMisrepresentationOptIn: true,
 detail: bookNote("Black Beauty (Anna Sewell)", [
 "Plot reads clean—horse autobiography with sad, realistic beats about horse abuse and cruelty; best for Older kids, not young children.",
 "Uses the outdated word \"gypsies\" (Roma stereotyping)—flag for readers.",
 "Ridicules the Muslim name Abdullah—cultural misrepresentation flag; preview if that matters for your family."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: POKEMON_GOLD_SILVER_CRYSTAL_TITLE_RE,
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Pokemon Adventures— Gold & Silver arc (Crystal main character)", [
 "Parked on Halalit’s parent-discretion list—not the hardest fanservice auto-reject.",
 "Clothes become more revealing in this arc than Red & Blue–Lance—Crystal’s outfits are often very short and tight; preview every volume.",
 "Heavier modesty concern than the early arcs; owner hasn’t compared every volume here to Satoko and Nada—still preview."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe: POKEMON_XY_TITLE_RE,
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Pokemon Adventures— X & Y storyline", [
 "Parked on Halalit’s parent-discretion list—not the hardest fanservice auto-reject.",
 "Clothes become more revealing again in the X & Y storyline—preview human characters and outfits volume by volume.",
 "Owner still weighing how X & Y compares to Satoko and Nada and to the early Red & Blue–Lance arc—plot not fully re-checked in this note."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe: /ポケットモンスター|ポケモン/i,
 authorRe: /kusaka|hidenori|日下|mato/i,
 detail: bookNote("Pokemon Adventures manga (Halalit scope: Red & Blue through Lance antagonist arc)", [
 "Japanese catalog title (Pocket Monsters Special)—same parent-discretion series as Pokemon Adventures in English.",
 "Plot largely clean in this scope—crush mentions; no main-character dating or kissing through the Lance arc.",
 "Modesty (checked arc): worst recurring outfits are short pants and short shirts; boy swimming scenes may be the other preview beat—lighter than Satoko and Nada (e.g. no bikini beat in book 1 of that series).",
 "Later in the series, clothes become more revealing in the Gold & Silver arc and again in the X & Y storyline—use those hand notes when the title matches; owner still weighing later arcs vs Satoko and Nada.",
 "Comic violence (some blood); Halalit won’t auto-recommend—parent preview, then you decide."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe: /\bpokemon\b.*\bmanga\b|\bpokemon adventures\b|\bpocket monsters special\b/i,
 detail: bookNote("Pokemon Adventures manga (Halalit scope: Red & Blue through Lance antagonist arc)", [
 "Parked on Halalit’s parent-discretion list—preview panels and outfits; you decide for your home.",
 "Plot largely clean in this scope—crush mentions; no main-character dating or kissing through the Lance arc.",
 "Modesty (checked arc): worst recurring outfits are short pants and short shirts; boy swimming scenes may be the other preview beat—lighter than Satoko and Nada (e.g. no bikini beat in book 1 of that series).",
 "Later in the series, clothes become more revealing in the Gold & Silver arc and again in the X & Y storyline—use those hand notes when the title matches; owner still weighing later arcs vs Satoko and Nada.",
 "Comic violence (some blood); Halalit won’t auto-recommend."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe: TRANSFORMERS_ENERGON_UNIVERSE_RE,
 requiresMentalHealthComfortOptIn: true,
 detail: bookNote("Transformers— Energon Universe (Skybound, current series)", [
 "Parked on Halalit’s parent-discretion list—see as we go, not hardest fanservice auto-reject.",
 "Skybound Energon Universe line only—other Transformers publishers or eras aren’t covered here.",
 "Robot leads mean less panel fanservice than human-led manga; humans still appear—main human girl wears short pants and a short shirt in checked volumes; preview panels.",
 "Modesty in checked volumes reads lighter than Satoko and Nada (e.g. no bikini beat in book 1 of that series)—still preview humans when they appear.",
 "Book 4: mental-health weight—comfort note for Older Child / Young Teen and Older Teen / Adult readers.",
 "Halalit won’t auto-recommend—preview volume by volume, then you decide."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe: /\bsatoko and nada\b|\bsatoko to nada\b|\bsatoko & nada\b/i,
 authorRe: /yupechika/i,
 requiresCulturalMisrepresentationOptIn: true,
 detail: bookNote("Satoko and Nada (Yupechika, manga)", [
 "Parked on Halalit’s parent-discretion list—see as we go, not hardest rom-com manga fanservice auto-reject.",
 "Plot reads largely clean—slice-of-life friendship between a Japanese college student and a Saudi roommate.",
 "Heavier fanservice than early Pokemon Adventures (Red & Blue–Lance) and Energon Universe in checked volumes—e.g. bikini in book 1; preview human characters and outfits when it shows up.",
 "Later Pokemon arcs (Gold & Silver, X & Y) may spike more; owner still weighing those against this series volume by volume.",
 "Cross-cultural and faith portrayals get a separate cultural-misrepresentation note—preview before sharing.",
 "Halalit won’t auto-recommend—volume by volume, then you decide."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe: /\bbabymouse\b.*\bbeach babe\b|\bbeach babe\b.*\babymouse\b/i,
 authorRe: /holm|jennifer/i,
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Babymouse: Beach Babe (Jennifer L. Holm)", [
 "beach/bikini immodesty flag; not a series-wide Babymouse ban.",
 "Not on Book Quest; most other Babymouse volumes are hand-verified for Book Quest when otherwise clean."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe:
 /\bbaby[- ]?sitters? club\b|\bbsc\b.*\b(graphic|novel)\b|\bboy[- ]?crazy stacey\b|\bthe truth about stacey\b|\bjessi'?s secret language\b|\bkristy'?s great idea\b|\bkristy'?s big day\b|\bclaudia and mean janine\b|\bdawn and the impossible three\b/i,
 detail: bookNote("The Baby-Sitters Club (Ann M. Martin)", [
 "Beach scenes in some volumes or graphic editions may show bikinis—preview those; otherwise dating/kissing and light wine or smoking notes apply.",
 "Often harsh family attitude in some volumes—e.g. Jessi’s Secret Language: parents won’t learn sign for their deaf child.",
 "Halalit won’t auto-recommend—preview volume by volume, then you decide."
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe:
 /\baspca\b.*\b(guide to cats|complete guide to cats)\b|\b(guide to cats|complete guide to cats)\b.*\baspca\b|\baspca complete guide to cats\b/i,
 authorRe: /aspca|american society|prevention of cruelty|o'?neil|oneil|jacqueline/i,
 requiresCulturalMisrepresentationOptIn: true,
 detail: bookNote("ASPCA Complete Guide to Cats", [
 "at least one brief beat of cultural misrepresentation—preview before you share.",
 "Pet-care nonfiction; not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PARENT_WARNING_CLOSING),
 },
 {
 titleRe: /\bfireborn\b/i,
 authorRe: /forward|toby/i,
 detail: bookNote("Fireborn (Toby Forward)", [
 "Parked on Halalit’s parent-discretion list—not a hardest auto-reject.",
 "Not treated as affirming LGBTQ or LGBTQ advocacy.",
 "Plot beat: the main antagonist (a male wizard) becomes a woman through a disastrous attempt to steal one of the protagonist’s magic—forced/magic gender-change, not an identity arc.",
 "No “I feel like a woman / free from being a man” storyline; that character stays irredeemably evil.",
 "Soft note for LGBTQ-avoiders: not explicitly LGBTQ, but a forced/magic gender-change beat may still feel uncomfortable—",
 "Not on Book Quest; Halalit won’t auto-recommend."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bfantastic mr\.?\s*fox\b|\bfantastic mister fox\b/i,
 authorRe: /dahl|roald/i,
 detail: bookNote("Fantastic Mr Fox (Roald Dahl)", [
 "Parked on Halalit’s parent-discretion list—not a hardest auto-reject.",
 "Serious positivity toward alcohol—nuance note for parents.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bdanny, the champion of the world\b|\bdanny the champion of the world\b|\bchampion of the world\b/i,
 authorRe: /dahl|roald/i,
 detail: bookNote("Danny, the Champion of the World (Roald Dahl)", [
 "Parked on Halalit’s parent-discretion list—not a hardest auto-reject.",
 "Thievery is glorified to a certain extent when it isn’t required for survival—parent discretion.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\ba little princess\b|\blittle princess\b/i,
 authorRe: /burnett/i,
 detail: bookNote("A Little Princess (Frances Hodgson Burnett)", [
 "Parked on Halalit’s parent-discretion list—not a hardest auto-reject.",
 "Pro-colonial narrative—imperial or colonial framing treated as natural or good.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bthe secret garden\b|\bsecret garden\b/i,
 authorRe: /burnett/i,
 detail: bookNote("The Secret Garden (Frances Hodgson Burnett)", [
 "Parked on Halalit’s parent-discretion list—not a hardest auto-reject.",
 "Pro-colonial narrative—imperial or colonial framing treated as natural or good.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 }
 ];

 /**
 * Owner plot-vet with known fanservice— not on VERIFIED_CLEAN; blocks recommendations and Book Quest.
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, detail: string}>}
 */
 var NO_RECOMMEND_KNOWN_FANSERVICE = [
 {
 titleRe: /\bsorceline\b/i,
 authorRe: /douy[eé]|antista/i,
 immodestyPresent: "nudity_fanservice",
 detail: bookNote("Sorceline (Sylvia Douyé / Paola Antista)", [
 "Plot hand-vetted largely clean.",
 "panel immodesty: the protagonist’s mother wears a deep v-neck throughout the first five books.",
 "Books 1–5 hold the series on that call; later volumes not each owner-vetted here.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], FANSERVICE_NO_RECOMMEND_CLOSING),
 },
 {
 titleRe:
 /\bbeet the vandel buster\b|\bbouken ou beet\b|\bboken ou beet\b|\bboukenoh beet\b|\badventure king beet\b|\bvandel buster excellion\b/i,
 authorRe: /sanjo|riku|inada|koji/i,
 detail: bookNote("Beet the Vandel Buster (Riku Sanjo / Koji Inada, manga)", [
 "Halalit won’t recommend this series on the family shelf or in Book Quest.",
 "Hardest no: fanservice in panels (primary reason)—same heavy known-fanservice list as Sorceline and outright rom-com manga fanservice.",
 "Without the fanservice, might be reader discretion; fanservice plus creepy sexist moments together are a firm never.",
 "Heavier content—not a light middle-grade read.",
 "Little girl worshipping her mother—preview that beat for your family.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], FANSERVICE_NO_RECOMMEND_CLOSING),
 }
 ];

 var FANSERVICE_CAUTION_CLOSING =
 "Lighter fanservice caution than Sorceline or outright rom-com manga fanservice—not the heavy auto-reject list. Preview human characters and outfits.";

 /**
 * Hand-vetted comics with some fanservice risk but not the heavy no-recommend list (e.g. robot-led lines).
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, detail: string}>}
 */
 var FANSERVICE_CAUTION_GRAPHIC = [];

 /**
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, tier: string, detail: string}>}
 */
 var PHOEBE_AND_HER_UNICORN_SERIES_TITLE_RE =
 /\bphoebe\b.*\bunicorn\b|\bheavenly nostrils\b|\bmarigold heavenly nostrils\b|\bunicorn on a roll\b|\bunicorn vs\.?\s*goblins\b|\brazzle dazzle unicorn\b|\bunicorn crossing\b|\bunicorn\b.*\bmagic storm\b|\bmagic storm\b.*\bunicorn\b|\bunicorn of many hats\b|\bunicorn theater\b|\bunicorn bowling\b|\bthe unicorn whisperer\b|\bcamping with unicorns\b|\bvirtual unicorn experience\b|\bunicorn famous\b|\bunicorn playlist\b|\bunicorn selfies\b|\bunicornado\b|\bpunk rock unicorn\b|\bunicorn for a day\b|\bunicorn crush\b|\bunicorn time machine\b|\bunicorn book club\b|\bgalactic unicorn\b|\bunicorn secrets\b/i;

 var ENOLA_HOLMES_NOVEL_TITLE_RE =
 /\benola holmes and the case of\b|\benola holmes and the black barouche\b|\bthe case of the (?:missing marquess|left[- ]handed lady|bizarre bouquets|peculiar pink fan|cryptic crinoline|gypsy good|disappearing duchess)\b|\bthe case of the gypsy good[- ]?bye\b|\bthe boy in buttons\b|\bthe elegant escapade\b|\bthe mark of the mongoose\b/i;

 var ENOLA_HOLMES_GRAPHIC_TITLE_RE =
 /\benola holmes\b.*\bgraphic\b|\bgraphic\b.*\benola holmes\b|\benola holmes\b.*\bblasco\b|\bmycroft'?s dangerous game\b/i;

 var HUDA_F_GRAPHIC_TITLE_RE =
 /\bhuda f\s+are you\b|\bhuda f\s+cares\b|\bhuda f\s+wants to know\b|\bhuda f\s+would love you\b|\bhuda f\b/i;

 var HUDA_F_GRAPHIC_DETAIL = bookNote(
 "Huda F graphic novels (Huda Fahmy)",
 [
 "Hand-checked plot tone: largely clean; romance outside marriage is called out when it comes up.",
 "Every series title is a pun on a crude three-letter swear phrase—",
 "Middle-grade / YA graphic memoir—preview comics pacing if your family is cautious."
 ],
 "Outside Halalit recommendations and Book Quest."
 );

 var ENOLA_HOLMES_NOVEL_DETAIL = bookNote(
 "Enola Holmes— Springer novels books 1–6 (not graphic editions)",
 [
 "Parent discretion for books 1–6—not a hardest auto-reject.",
 "Plot mostly clean mystery.",
 "Romani called “Gypsy/Gypsies”; book six title/wording flagged.",
 "Strong family-bashing and period sexism; painful escape beat (not fistfight gore).",
 "Adult references off the main plots (Cryptic Crinoline prologue; mistaken illegitimacy rumor; book six procuress).",
 "Nothing explicit happens. The books imply that women face a risk of sexual violence, including that women are less safe than men when they are out on their own.",
 "The word “virginal” is used.",
 "Preview for younger tweens.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ],
 USER_DISCRETION_PREVIEW_CLOSING
 );

 /**
 * Owner-rejected pro-colonial titles— hardest never-recommend; lookup via Bookcheck title search.
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, displayTitle: string, displayAuthor: string, detail: string}>}
 */
 /**
 * Hardest never-recommend pro-colonial list— empty while Burnett titles sit on parent discretion
 * (see USER_DISCRETION_PARKED + PRO_COLONIAL_CAUTION_NOTES). Keep array for API callers.
 */
 var PRO_COLONIAL_NO_RECOMMEND = [];

 var BEAGLE_UNICORN_REJECT = bookNote("The Last Unicorn and Two Hearts (Peter S. Beagle)", [
 "The Last Unicorn: a captive wizard turns the tree he is tied to into a semi-human woman who falls in love with him. That scene feels immodest.",
 "Two Hearts, the novella in this world, includes gang sexual violence. It is also collected in The Way Home, with the later novella Sooz.",
 "Alcohol in the novel, and family negativity."
 ]);

 var WARNINGS = [
 {
 titleRe: /\ba mango[- ]shaped space\b/i,
 authorRe: /wendy\s*mass|mass,?\s*wendy/i,
 tier: "parked",
 detail: bookNote("A Mango-Shaped Space (Wendy Mass)", [
 PARTIAL_HAND_CHECK_LEAD,
 "Middle-grade: crushes and a first kiss; brief talk about how babies are made.",
 "Grief and pet loss; brief discussion touching suicide—preview for sensitive readers.",
 PARTIAL_HAND_CHECK_CLOSING,
 ]),
 },
 {
 titleRe: /\bthe green kingdom\b/i,
 authorRe: /funke|hartung|cornelia/i,
 tier: "parked",
 detail: bookNote("The Green Kingdom (Cornelia Funke & Tammi Hartung)", [
 PARTIAL_HAND_CHECK_LEAD,
 "Plant folklore and myths with blood/death beats; a chapter touches enslavement history.",
 "A close female friend gets repeated, fairly obvious hints that she is more interested in girls than boys—LGBTQ thread in what was read; owner did not read far enough to see where it goes.",
 "Protagonist’s crush builds in what was read—light romance; owner did not see where it leads.",
 "In letters the protagonist reads: a mother who died early and a sister who seems chronically ill and had to stay home.",
 PARTIAL_HAND_CHECK_CLOSING,
 ]),
 },
 {
 titleRe: /\bdreadwillow carse\b|\bsecret of dreadwillow\b/i,
 authorRe: /farrey|brian/i,
 tier: "parked",
 detail: bookNote("The Secret of Dreadwillow Carse (Brian Farrey)", [
 PARTIAL_HAND_CHECK_LEAD,
 "Same-sex romance reference in what the owner read—LGBTQ content to weigh.",
 PARTIAL_HAND_CHECK_CLOSING,
 ]),
 },
 {
 titleRe: /\bthe chosen\b|\bcontender\b/i,
 authorRe: /matharu|taran\s*matharu/i,
 tier: "flag_review",
 detail: bookNote("The Chosen / Contender (Taran Matharu)", [
 "Harsh crude profanity in dialogue—not Halalit's all-ages shelf.",
 "Brief mild immodesty beat (skinny-dip scene reported).",
 "YA gladiatorial sci-fi with intense arena violence.",
 "No on-page LGBTQ; age-appropriate crush subplot only."
 ]),
 },
 {
 titleRe: /\bmornings in jenin\b/i,
 authorRe: /abulhawa|susan/i,
 tier: "flag_review",
 detail: bookNote("Mornings in Jenin (Susan Abulhawa)", [
 "Outside Halalit’s family shelf—owner rejected for sexual content.",
 "Owner also flags cultural misrepresentation in this line."
 ]),
 },
 {
 titleRe: /\bencyclopedia brown\b/i,
 authorRe: /sobol|donald/i,
 tier: "flag_review",
 detail: bookNote("Encyclopedia Brown (Donald J. Sobol)", [
 "Owner parked—was briefly hand-verified clean; back on the parked list until re-checked.",
 "Some minority characters lean on older, culturally insensitive stereotypes (e.g. “Pablo the phony artist,” “Tyrone with multiple girlfriends”)—preview before sharing.",
 "No Book Quest or auto-recommend until the owner clears parked."
 ]),
 },
 {
 titleRe: ENOLA_HOLMES_GRAPHIC_TITLE_RE,
 tier: "flag_review",
 detail: bookNote(
 "Enola Holmes— graphic novel editions",
 [
 "One of them treats cross-dressing as something to approve of.",
 "Crossdressing is an active, supported practice here—not the Springer prose novels.",
 "See the prose Enola entry for the original novels, which stay parent discretion."
 ]
 ),
 },
 {
 titleRe: ENOLA_HOLMES_NOVEL_TITLE_RE,
 authorRe: /springer|nancy\s*springer/i,
 tier: "user_discretion",
 detail: ENOLA_HOLMES_NOVEL_DETAIL,
 },
 {
 titleRe: /\benola holmes\b/i,
 authorRe: /springer|nancy\s*springer/i,
 tier: "user_discretion",
 detail: ENOLA_HOLMES_NOVEL_DETAIL,
 },
 {
 titleRe: PHOEBE_AND_HER_UNICORN_SERIES_TITLE_RE,
 authorRe: /simpson|dana\s*simpson/i,
 tier: "flag_review",
 detail: bookNote(
 "Phoebe and Her Unicorn (Dana Simpson, graphic novels)",
 [
 "Early books milder; later volumes leave Halalit’s all-ages shelf.",
 "LGBTQ representation builds (two-mom family, they/them unicorn crush on Phoebe, and related threads).",
 "Narcissism humor escalates (including a unicorn marrying herself).",
 "Little sexual content, but tone and representation build over the series."
 ],
 "Outside Halalit recommendations and Book Quest."
 ),
 },
 {
 titleRe: /\bmy aunt is a monster\b/i,
 authorRe: /yee|reimena\s*yee/i,
 tier: "flag_review",
 detail: bookNote(
 "My Aunt Is a Monster (Reimena Yee, graphic novel)",
 [
 "Hand-checked—supporting-cast LGBTQ: Professor Doctor Cecilia Choi (Pineapple Tart) is non-binary (author-confirmed).",
 "Not plot-centered LGBTQ advocacy—the adventure stands alone—but the rep is on the page.",
 "Middle-grade graphic novel; blind heroine Safia is capable—preview Aunt Whimsy’s early deception about Safia’s curse.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ],
 "Outside Halalit recommendations and Book Quest."
 ),
 },
 {
 titleRe: /\btwins\b/i,
 authorRe: /varian\s*johnson|johnson\s*&\s*shannon|shannon\s*wright/i,
 tier: "flag_review",
 agentFlag: true,
 detail: bookNote("Twins (Varian Johnson & Shannon Wright, graphic novel)", [
 "Middle-school twin-sister story—sister rivalry, crushes, and friendship tension (not adult romance).",
 "Explicit in-story LGBTQ beat: stepbrother Curtis tells Maureen it would not matter if she were attracted to her female friend Amber—don’t assume straight.",
 "Catalog/AI scans often miss that line while only flagging mild romance.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Outside Halalit recommendations and Book Quest."),
 },
 {
 titleRe:
 /\bwereworld\b|war of the werelords|rise of the wolf|rage of lions|shadow of the hawk|nest of serpents|storm of sharks/i,
 authorRe: /jobling/i,
 tier: "flag_review",
 detail: bookNote("Wereworld", [
 "Halalit won’t recommend the series.",
 "Adult romance at different points in the line.",
 "Nudity at different points.",
 "Teen/YA fantasy—ongoing romantic tension, crushes, and betrothal even when war is the plot.",
 "Fantasy violence; catalogs often omit relationship themes."
 ]),
 },
 {
 titleRe:
 /\bthe dragonet prophecy\b|\bthe lost heir\b|\bthe hidden kingdom\b|\bthe dark secret\b|\bthe brightest night\b/i,
 authorRe: /sutherland|tui/i,
 magicPresent: "present",
 detail: bookNote("Wings of Fire— first arc (Tui T. Sutherland)", [
 "Hand-verified clean—books 1–5 only.",
 "Halalit’s public affiliate links cover this first arc only.",
 "Books 6 onward are not on Halalit’s recommend list.",
 "The wider series includes LGBTQ themes from about book 10 onward.",
 "The end of the second arc includes a brief reference to a lesbian major side character.",
 "Book Quest includes these when otherwise clean—exclude magic in Advanced recommendations settings on the play page if needed."
 ]),
 },
 {
 titleRe:
 /\bwings of fire\b|\bmoon rising\b|\bwinter turning\b|\bescaping peril\b|\btalons of power\b|\bdarkness of dragons\b|\bpoison jungle\b|\bhive queen\b/i,
 authorRe: /sutherland|tui/i,
 tier: "flag_review",
 detail: bookNote("Wings of Fire (Tui T. Sutherland)", [
 "Not on Halalit’s recommend list beyond the hand-vetted first arc (books 1–5).",
 "Later volumes include LGBTQ themes from about book 10 onward.",
 "The end of the second arc includes a brief reference to a lesbian major side character.",
 "Halalit won’t recommend these books through Book Quest."
 ]),
 },
 {
 titleRe: /\bskandar\b|\bunicorn thief\b/i,
 authorRe: /steadman|a\.?\s*f\.?/i,
 tier: "flag_review",
 detail: bookNote("Skandar and the Unicorn Thief (A. F. Steadman)", [
 "Not owner-hand-vetted—catalog/reports suggest LGBTQ content in a later volume.",
 "Halalit won’t recommend the series per shelf rules until owner reads it."
 ]),
 },
 {
 titleRe:
 /\bkane chronicles\b|\bred pyramid\b|\bthrone of fire\b|\bserpent'?s shadow\b|\bson of sobek\b|\bcrown of ptolemy\b/i,
 authorRe: /riordan/i,
 tier: "flag_review",
 detail: bookNote("The Kane Chronicles (Rick Riordan)", [
 "Dating and romance threads; LGBTQ content.",
 "Egyptian gods and magic treated as real—deity/mythology comfort note.",
 "Gods sometimes appear as both siblings and parent/child to the leads—preview if that bothers you.",
 "Halalit won’t recommend the series."
 ]),
 },
 {
 titleRe: /\bfive nights at freddy\b|\bfazbear\b|\bfreddy fazbear\b/i,
 tier: "flag_review",
 detail: bookNote("Five Nights at Freddy’s books", [
 "Firm no for now—Halalit won’t recommend.",
 "Brief adult-content mentions—enough to keep it off Halalit’s recommend list.",
 "Preview if kids pick it up from the game tie-in."
 ]),
 },
 {
 titleRe: /\brainbow magic\b/i,
 tier: "flag_review",
 detail: bookNote("Rainbow Magic", [
 "Plot reads clean; one source checked had no LGBTQ lines—re-check your edition if that matters.",
 "Some books include Christian holiday content—comfort note for readers who skip religious holidays.",
 "Cover art can show short tutus or similar—not bikini level, but preview covers if modesty matters."
 ], "Halalit won’t auto-recommend; not inappropriate—parents can decide."),
 },
 {
 titleRe: /\bdrama\b/i,
 authorRe: /telgemeier|raina/i,
 tier: "user_discretion",
 detail: bookNote("Drama (Raina Telgemeier)", [
 "Romance is the main plot driver—crushes and a love triangle; nothing explicit.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bguts\b/i,
 authorRe: /telgemeier|raina/i,
 tier: "flag_review",
 detail: bookNote("Guts (Raina Telgemeier)", [
 "Plot reads clean—centers on anxiety and stress.",
 "Halalit won’t recommend mental-health-centered titles until more reader feedback—parents can still choose it.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t recommend from Halalit picks—not calling it inappropriate."),
 },
 {
 titleRe:
 /\bpercy jackson\b|olympians|the lightning thief|sea of monsters|titan'?s curse|battle of the labyrinth|last olympian/i,
 authorRe: /riordan|rick/i,
 tier: "user_discretion",
 detail: bookNote("Percy Jackson & the Olympians", [
 "Centers on demigod children of gods and mortals—children born outside marriage.",
 "Halalit flags stories centered on illegitimate children even with kids’ catalog tags—",
 "Not on Book Quest; Halalit won’t auto-recommend."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\bheroes of olympus\b|house of hades|the mark of athena|blood of olympus|the lost hero|son of neptune|trials of apollo/i,
 authorRe: /riordan/i,
 tier: "flag_review",
 detail: bookNote("Heroes of Olympus", [
 "Prominent LGBTQ character storylines.",
 "Continues the demigod / out-of-wedlock parent premise."
 ]),
 },
 {
 titleRe: /\bestranged\b|\bchangeling king\b/i,
 authorRe: /aldridge/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Estranged (Ethan M. Aldridge)", [
 "clear LGBTQ content.",
 "Book 1: LGBTQ references as jokes; a dating pair; alcohol references.",
 "Book 2, The Changeling King: a direct LGBTQ relationship.",
 "Harsh family conflict toward the fae parents."
 ]),
 },
 {
 titleRe: /\bpizza face\b/i,
 authorRe: /ogle|rex\s*ogle/i,
 tier: "flag_review",
 detail: bookNote("Pizza Face (Rex Ogle)", [
 "Halalit won’t recommend this title or the Rex Ogle line when the same flags apply.",
 "Sexism and early dating tone normalized (some behavior criticized).",
 "Smoking/weed-like behavior not clearly called out.",
 "Strong family-bashing toward the mother and around the bully's father.",
 "Bullying and heavy body-image anxiety around zits."
 ]),
 },
 {
 titleRe: /\bfour eyes\b|\bfree lunch\b|\bfree soccer\b|\bfree verse\b/i,
 authorRe: /ogle|rex\s*ogle/i,
 tier: "flag_review",
 detail: bookNote("Rex Ogle (Four Eyes / Free Lunch line and related)", [
 "Same owner reject lane as Pizza Face—Halalit won’t recommend.",
 "Sexism and early dating tone normalized (some behavior criticized).",
 "Smoking/weed-like behavior not clearly called out.",
 "Strong family-bashing; bullying and body-image anxiety threads in the line.",
 "Look up Pizza Face for the full hand note; this entry catches other Rex Ogle searches in the same lane."
 ]),
 },
 {
 titleRe: /\bin real life\b/i,
 authorRe: /doctorow|wang/i,
 tier: "flag_review",
 detail: bookNote("In Real Life (Doctorow/Wang)", [
 "Immodesty fanservice on cover art.",
 "Normalizes attachment to virtual strangers.",
 "Theft treated as morally nuanced outside survival poverty.",
 "Labor-strike beat can read as blame toward the girl lead."
 ]),
 },
 {
 titleRe: /\blibrary of unruly treasures\b/i,
 tier: "user_discretion",
 detail: bookNote("The Library of Unruly Treasures", [
 "Family negativity flags: sustained parent-neglect tone—not the uncle figure.",
 "Ending: parents comfortable giving up custody; relief at being cared for elsewhere.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bsquished\b/i,
 authorRe: /lloyd|wagner/i,
 tier: "flag_review",
 detail: bookNote("Squished (Megan Wagner Lloyd)", [
 "Owner reject—not verified clean; Halalit won’t recommend.",
 "Sibling stress and moving.",
 "Nursing-mother modesty beat is only one panel—easy to miss if you don’t read the whole book; still flagged."
 ]),
 },
 {
 titleRe: /\bdiary of a wimpy kid\b|\bwimpy kid\b/i,
 authorRe: /kinney|jeff/i,
 tier: "user_discretion",
 detail: bookNote("Diary of a Wimpy Kid (Jeff Kinney)", [
 "Parent discretion—not fully hand-checked cover to cover; not a hardest auto-reject.",
 "Series gets grosser and weirder over time—flag for parents.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\bhow to train your dragon\b|\bhow to be a pirate\b|\bhow to speak dragonese\b|\bhow to cheat a dragon\b|\bhow to twist a dragon\b|\ba hero'?s guide to deadly dragons\b|\bhow to ride a dragon\b|\bhow to break a dragon\b|\bhow to steal a dragon\b|\bhow to seize a dragon\b|\bhow to fight a dragon\b/i,
 authorRe: /cowell|cressida/i,
 tier: "user_discretion",
 detail: bookNote("How to Train Your Dragon (Cressida Cowell)", [
 "Major side character tied to illegitimate-child premise.",
 "Brief alcohol mentions.",
 "Serious crude humor—including a character known as Big Boobied Bertha.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\beragon\b|\beldest\b|\bbrisingr\b|\binheritance\b|\binheritance cycle\b/i,
 authorRe: /paolini|christopher/i,
 tier: "flag_review",
 detail: bookNote("Eragon / Inheritance Cycle (Christopher Paolini)", [
 "Halalit won’t recommend this series or any volume.",
 "Book 1 (Eragon): male lead treats injuries on a less- or unclothed female character—preview that opening."
 ]),
 },
 {
 titleRe: /\ball four stars\b|\bstars of summer\b|\bstars so sweet\b/i,
 authorRe: /dairman|tara\s*dairman/i,
 tier: "flag_review",
 detail: bookNote("All Four Stars (Tara Dairman)", [
 "Mostly clean.",
 "Books 2–3: middle-grade romance throughout—not LGBTQ romance; not family-unfriendly on romance alone.",
 "Book 3 (series finale): a girl is portrayed as LGBTQ toward the end."
 ]),
 },
 {
 titleRe: /\bgrace needs space\b/i,
 authorRe: /wilgus|benjamin\s*a\.?\s*wilgus|alison\s*wilgus|abrego|rii\s*abrego/i,
 tier: "flag_review",
 detail: bookNote("Grace Needs Space! (Benjamin A. Wilgus, Rii Abrego)", [
 "Jacket/blurb presents the main character with two moms—visible before opening the book.",
 "Graphic novel—Halalit won’t recommend this title."
 ]),
 },
 {
 titleRe: /\bnell of gumbling\b|\bextremely normal fairy-?tale life\b/i,
 authorRe: /steinkellner|emma\s*steinkellner/i,
 tier: "flag_review",
 detail: bookNote("Nell of Gumbling (Emma Steinkellner)", [
 "Jacket/blurb presents the main character with two dads—visible before opening the book.",
 "Graphic novel series—Halalit won’t recommend this line."
 ]),
 },
 {
 titleRe: /\bsol goes for (the )?goal\b/i,
 authorRe: /anta|julio\s*anta|mendez|gabi\s*mendez/i,
 tier: "flag_review",
 detail: bookNote("Sol Goes for Goal! (Julio Anta, Gabi Mendez)", [
 "Jacket/blurb presents the main character in love with another girl—visible before opening the book.",
 "Graphic novel—Halalit won’t recommend this title."
 ]),
 },
 {
 titleRe: /\bblood city rollers\b|\bmove it or bruise it\b/i,
 authorRe: /v\.?\s*p\.?\s*anderson|veronica\s*park|park\s*anderson|tatiana\s*hill/i,
 tier: "flag_review",
 detail: bookNote("Blood City Rollers (V.P. Anderson, Tatiana Hill)", [
 "Series includes girls falling in love with each other.",
 "Vampire roller-derby graphic novels—Halalit won’t recommend this line."
 ]),
 },
 {
 titleRe: /\bbatcat\b/i,
 authorRe: /ramm|meggie\s*(the\s*)?ramm|marguerite\s*ramm/i,
 tier: "flag_review",
 detail: bookNote("Batcat (Meggie Ramm)", [
 "Main character uses they/them pronouns.",
 "Graphic novel series—Halalit won’t recommend this line."
 ]),
 },
 {
 titleRe: /\bhalfway to somewhere\b/i,
 authorRe: /pimienta|jose\s*pimienta|jo\s*pi|joe\s*pi/i,
 tier: "flag_review",
 detail: bookNote("Halfway to Somewhere (Jose Pimienta)", [
 "Main character uses they/them pronouns.",
 "Graphic novel—Halalit won’t recommend this title."
 ]),
 },
 {
 titleRe: /\blook on the bright side\b/i,
 authorRe: /lily\s*williams|schneemann|schneeman|karen\s*schneemann/i,
 tier: "flag_review",
 detail: bookNote("Look on the Bright Side (Lily Williams, Karen Schneemann)", [
 "One best-friend girl crushes on another girl.",
 "Graphic novel—Halalit won’t recommend this title."
 ]),
 },
 {
 titleRe:
 /\bvenom of the serpent'?s crown\b|\bsoul of the deep\b|\bway of the owls\b/i,
 authorRe: /pau\s*preto|nicki\s*pau/i,
 tier: "flag_review",
 detail: bookNote("Wingbearer series (Nicki Pau Preto, books 2+)", [
 "Prose middle-grade series—not Marjorie M. Liu's graphic novel Wingbearer (hand-verified clean separately).",
 "Later volumes not owner-vetted here—preview before sharing."
 ]),
 },
 {
 titleRe:
 /\bwundersmith\b|\bthe calling of morrigan crow\b|\bhollowpox\b|\bthe hunt for morrigan crow\b|\bsilverborn\b|\bgingerbread\b.*\bmorrigan crow\b/i,
 authorRe: /townsend|jessica/i,
 tier: "flag_review",
 detail: bookNote("Nevermoor (Jessica Townsend, books 2+)", [
 "Book 1 (The Trials of Morrigan Crow) is hand-verified clean separately.",
 "Book 2 onward: LGBTQ representation begins and increases through the rest of the series.",
 "Israfel angel beat—misrepresentation of Muslim beliefs; see cultural-misrepresentation note."
 ]),
 },
 {
 titleRe:
 /\bescape from mr\.?\s*lemoncello\b|\bmr\.?\s*lemoncello'?s library\b|\blemoncello'?s library olympics\b|\blemoncello'?s great library race\b|\blemoncello and the titanium ticket\b|\bsuper library showdown\b|\bfantastic library race\b/i,
 authorRe: /grabenstein|chris/i,
 tier: "flag_review",
 detail: bookNote("Mr. Lemoncello’s Library (Chris Grabenstein)", [
 "Book 1 reads cleaner; later volumes in the series add LGBTQ storylines.",
 "Halalit won’t recommend the series."
 ]),
 },
 {
 titleRe: /\bboy who harnessed the wind\b/i,
 authorRe: /kamkwamba|mealer|william|bryan/i,
 tier: "user_discretion",
 detail: bookNote("The Boy Who Harnessed the Wind— Young Readers Edition (William Kamkwamba and Bryan Mealer)", [
 "Parent discretion—not hand-vetted cover to cover by the owner; not a hardest auto-reject.",
 "True-story beat where the protagonist’s sister elopes with their teacher—flag for parents.",
 "Preview the full memoir or film if your family wants the invention story without that subplot.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\bkeeper of the lost cities\b|\bkeepers of the lost cities\b|\beverblaze\b|\bneverseen\b|\blodestar\b|\bnightfall\b|\bstellarlune\b|\bunraveling\b|\bflashback\b/i,
 authorRe: /messenger|shannon/i,
 tier: "flag_review",
 detail: bookNote("Keeper of the Lost Cities (Shannon Messenger)", [
 "Book Quest will not suggest this series.",
 "Lots of cheesy middle-grade romance throughout; up through book 9 is otherwise clean.",
 "Book 9.5 (Unlocking) adds LGBTQ storylines—Halalit won’t recommend the series.",
 "Owner is still re-checking books 1–9 cover to cover—preview any volume before you share."
 ]),
 },
 {
 titleRe:
 /\bschool for good and evil\b|\ba school for good and evil\b|\bworld without princes\b|\blast ever after\b|\bever never handbook\b|\bquests for glory\b|\bcrystal of time\b|\bone true king\b|\brise of the school for good and evil\b|\bfall of the school for good and evil\b/i,
 authorRe: /chainani|soman\s*chainani/i,
 tier: "flag_review",
 detail: bookNote("The School for Good and Evil (Soman Chainani)", [
 "Halalit won’t recommend this series or any volume in Book Quest.",
 "Adult-toned references appear in the line—not only book 1.",
 "Later book: a girl is turned into a boy and kisses a male character—LGBTQ beat; Halalit’s hardest never-recommend line for that kind of plot.",
 "Fantasy magic is everywhere in the series—shows as a magic theme if you use exclude-magic settings, but magic is not why this is a firm no.",
 "Book 1 alone is enough to hold the whole series until owner says otherwise."
 ]),
 },
 {
 titleRe:
 /\bland of stories\b|\bwishing spell\b|\benchantress returns\b|\bgrimm warning\b|\bworlds collide\b|\ban author'?s odyssey\b|\bbeyond the kingdoms\b/i,
 authorRe: /colfer|chris/i,
 tier: "user_discretion",
 detail: bookNote("The Land of Stories (Chris Colfer)", [
 "Parent discretion leaning reject—not a hardest auto-reject.",
 "Core plot reads largely clean in scope reviewed.",
 "Between-the-lines hint of illegitimate birth—not the main focus; Halalit can’t call this fully clean for shelf rules.",
 "Major side character with alcohol problems.",
 "Light dating and lighter romance.",
 "Not on Book Quest; read the flags and decide for your home."
 ], "Parent discretion leaning reject—Halalit won’t Book Quest; preview the flags."),
 },
 {
 titleRe: /\barabian nights\b|\bthousand and one nights\b|\bone thousand and one nights\b|\b1001 nights\b|\bbook of the thousand nights\b/i,
 tier: "flag_review",
 detail: bookNote("Arabian Nights / One Thousand and One Nights", [
 "Halalit won’t recommend this collection or suggest it in Book Quest.",
 "Mostly clean, but the frame story opens with the king executing his wife for adultery / romantic relations outside marriage."
 ]),
 },
 {
 titleRe: /\banimorphs\b/i,
 authorRe: /applegate|k\.?\s*a\.?\s*applegate|katherine/i,
 tier: "flag_review",
 detail: bookNote("Animorphs (K.A. Applegate)", [
 "Owner parked— re-checking whole series; might be ok after a full read.",
 "Book 3: male teenager stuck in bird morph feels attracted to a female real bird of the same species—preview that beat.",
 "Separate note: author comments suggest LGBTQ subtext—nothing reads that way on the page.",
 "Dark war and mental-strain tone still worth previewing."
 ]),
 },
 {
 titleRe: /\bhunger games\b|\bcatching fire\b|\bmockingjay\b|\bballad of songbirds and snakes\b/i,
 authorRe: /collins|suzanne/i,
 tier: "flag_review",
 detail: bookNote("The Hunger Games (Suzanne Collins)", [
 "Serious adult-romance references and dark mental/war tone.",
 "Halalit won’t recommend the series."
 ]),
 },
 {
 titleRe: /\bcaptain underpants\b|\badventures of captain underpants\b/i,
 authorRe: /pilkey|dav/i,
 tier: "user_discretion",
 detail: bookNote("Captain Underpants (Dav Pilkey)", [
 "Parent discretion—not fully hand-checked cover to cover; not a hardest auto-reject.",
 "Crude humor—flag for parents.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bjulie of the wolves\b/i,
 authorRe: /george|jean\s*craighead/i,
 tier: "flag_review",
 detail: bookNote("Julie of the Wolves (Jean Craighead George)", [
 "Owner still reviewing this title—if approved would be a strong Earth Week wild-nature pick.",
 "Brief weird beat tied to marriage—preview if that matters.",
 "Deity and mythology treated as real (Inuit spiritual world)—comfort note."
 ]),
 },
 {
 titleRe: /\bmadeline\b|\bmadeline'?s rescue\b|\bmadeline and the bad hat\b|\bmadeline and the gypsies\b|\bmadeline in london\b/i,
 authorRe: /bemelmans|ludwig/i,
 tier: "user_discretion",
 detail: bookNote("Madeline (Ludwig Bemelmans)", [
 "Series includes negative, derogatory “Gypsy” portrayal of Romani people.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bhorton hatches the egg\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 tier: "user_discretion",
 detail: bookNote("Horton Hatches the Egg (Dr. Seuss)", [
 "Plot reads clean overall.",
 "Flag: Horton sits on and hatches another bird’s egg—reads like taking someone else’s child.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\ba series of unfortunate events\b|\bbad beginning\b|\breptile room\b|\bwide window\b|\bmiserable mill\b|\bvile village\b|\bersatz elevator\b|\bhostile hospital\b|\bcarnivorous carnival\b|\bslippery slope\b|\bgrim grotto\b|\bpenultimate peril\b|\bend\b/i,
 authorRe: /snicket|handler|lemony/i,
 tier: "flag_review",
 detail: bookNote("A Series of Unfortunate Events (Lemony Snicket)", [
 "Firm no for now—Halalit won’t recommend;",
 "Adult-toned and inappropriate-for-young-children references appear alongside heavy death, tragedy, and scary tone.",
 "If you decide to read: keep that in mind—owner discretion, not a hand-vetted clean call on the site."
 ]),
 },
 {
 titleRe: /\bthe last unicorn\b|\blast unicorn\b|\btwo hearts\b/i,
 authorRe: /beagle|peter\s*s\.?\s*beagle|peter\s*beagle/i,
 tier: "flag_review",
 detail: BEAGLE_UNICORN_REJECT,
 },
 {
 titleRe: /\bthe way home\b|\bsooz\b/i,
 authorRe: /beagle|peter\s*s\.?\s*beagle|peter\s*beagle/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Way Home (Peter S. Beagle)", [
 "Not hand-read. Several readers reported a medieval-style gang sexual assault.",
 "The collection includes the novellas Two Hearts and Sooz."
 ]),
 },
 {
 titleRe: /\bhouse of many ways\b/i,
 authorRe: /wynne jones|diana wynne|\bwynne\b/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The House of Many Ways (Diana Wynne Jones)", [
 "A dog changes gender to be a girl like his owner.",
 "Sentient beings discuss laying their eggs in people.",
 "Only this book, not her other titles."
 ]),
 },
 {
 titleRe: /\benchanter'?s child\b|\btwilight hauntings\b/i,
 authorRe: /angie\s*sage|\bsage\b/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Enchanter’s Child (Angie Sage)", [
 "Near the end of book 2, the father had cheated on his wife and had his first child with another woman, before book 1.",
 "Only this duology, not her other series."
 ]),
 },
 {
 titleRe: /\bvladimir tod\b|\beighth grade bites\b|\bninth grade slays\b|\btenth grade bleeds\b|\beleventh grade burns\b|\btwelfth grade kills\b/i,
 authorRe: /heather\s*brewer|zac\s*brewer|\bbrewer\b/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Chronicles of Vladimir Tod (Heather Brewer / Zac Brewer)", [
 "In the first book, the main character’s parents were not married when he was born.",
 "The second book casually refers to 14-year-olds having sex.",
 "Only this series. Lookups under Heather Brewer or Zac Brewer should hit the same note."
 ]),
 },
 {
 titleRe: /\bfruits basket\b/i,
 authorRe: /takaya|hatake|natsuki/i,
 requireAuthor: true,
 tier: "flag_review",
 immodestyPresent: "nudity_fanservice",
 detail: bookNote("Fruits Basket (Natsuki Takaya)", [
 "Many immodest scenes. Many side characters turn back into people with no clothes on.",
 "Several characters are in adult relationships.",
 "The name on the books is Natsuki Takaya. Her other name is Nana Hatake.",
 "Only this series."
 ]),
 },
 {
 titleRe: /\bskyborn\b|\bsparrow rising\b|\bcall of the crow\b|\bphoenix flight\b/i,
 authorRe: /khoury/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Skyborn (Jessica Khoury)", [
 "clear LGBTQ content.",
 "The books are Sparrow Rising, Call of the Crow, and Phoenix Flight.",
 "Only this series, not her other books."
 ]),
 },
 {
 titleRe: /\bdear student\b/i,
 authorRe: /swartz/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Dear Student (Elly Swartz)", [
 "It is anti-Palestinian in the way it treats Israel as a normal place to visit.",
 "Only this book, not her other titles."
 ]),
 },
 {
 titleRe: /\bcrown duel\b|\bcourt duel\b|\bstranger to command\b|\bremalna'?s children\b/i,
 authorRe: /sherwood/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Crown and Court (Sherwood Smith)", [
 "The focus is romance, and it is unclear how adult that gets.",
 "The series is Crown Duel, Court Duel, A Stranger to Command, and Remalna’s Children.",
 "Only these books."
 ]),
 },
 {
 titleRe: /\bunadoptables\b/i,
 authorRe: /tooke|hana/i,
 tier: "flag_review",
 detail: bookNote("The Unadoptables (Hana Tooke)", [
 "The main character’s parents were apparently never married."
 ]),
 },
 {
 titleRe: /\bsecret starling\b/i,
 tier: "flag_review",
 detail: bookNote("The Secret Starling (Judith Eagle)", [
 "The main character’s parents were apparently never married.",
 "This book is by Judith Eagle."
 ]),
 },
 {
 titleRe: /\bwitch boy\b|\bhidden witch\b|\bmidwinter witch\b/i,
 authorRe: /ostertag|knox/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Witch Boy (Lee Knox Ostertag)", [
 "the series is openly LGBTQ.",
 "The books are The Witch Boy, The Hidden Witch, and The Midwinter Witch.",
 "They were published under Molly Knox Ostertag as well as Lee Knox Ostertag.",
 "Only this series."
 ]),
 },
 {
 titleRe: /\brosewood chronicles\b|\bundercover princess\b|\bprincess in practice\b/i,
 authorRe: /glynn|connie/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Rosewood Chronicles (Connie Glynn)", [
 "the series is openly LGBTQ.",
 "Only this series."
 ]),
 },
 {
 titleRe: /\badventurers guild\b|\btwilight of the elves\b|\bnight of dangers\b/i,
 authorRe: /eliopulos|loran/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Adventurers Guild (Zack Loran Clark and Nick Eliopulos)", [
 "The main character ends up firmly gay.",
 "Includes Twilight of the Elves and Night of Dangers.",
 "Only this series. A lookup under either author should hit the same note."
 ]),
 },
 {
 titleRe:
 /\bsisters grimm\b|\bfairy[- ]tale detectives\b|\bonce upon a crime\b|\bmagic and other misdemeanors\b|\beverafter war\b|\bespecially peculiar\b|\bcouncil of mirrors\b/i,
 authorRe: /buckley/i,
 tier: "flag_review",
 detail: bookNote("The Sisters Grimm (Michael Buckley)", [
 "The plot is mostly clean. Books 3 and 6, The Problem Child and Tales from the Hood, have some mental-health themes.",
 "The Everafter Miss Muffet marries the spider from the nursery rhyme and has a child with him. That relationship with a sentient animal is why the series is a reject.",
 "Some books carry a darker mentality—preview for sensitive readers.",
 "Parent-bashing tone in places—not only imperfect-family friction.",
 "Only this series."
 ]),
 },
 {
 titleRe: /\bproblem child\b|\bunusual suspects\b|\btales from the hood\b|\binside the story\b|\bbe grimm\b/i,
 authorRe: /buckley/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Sisters Grimm (Michael Buckley)", [
 "This volume is part of The Sisters Grimm.",
 "The Everafter Miss Muffet marries the spider from the nursery rhyme and has a child with him.",
 "Books 3 and 6 have some mental-health themes. Some books are darker, and some have harsh family conflict."
 ]),
 },
 {
 titleRe: /\bheartseeker\b|\briverbound\b/i,
 authorRe: /beatty|melinda/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Heartseeker (Melinda Beatty)", [
 "casual LGBTQ content.",
 "The books are Heartseeker and Riverbound."
 ]),
 },
 {
 titleRe: /\bwilderlore\b|\baccidental apprentice\b|\bweeping tide\b|\bever storms\b|\btraitor'?s gambit\b/i,
 authorRe: /foody|amanda/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Wilderlore (Amanda Foody)", [
 "casual LGBTQ content.",
 "Only this series."
 ]),
 },
 {
 titleRe:
 /\bvampirates\b|\bdemons of the ocean\b|\btide of terror\b|\bblood captain\b/i,
 authorRe: /somper/i,
 tier: "flag_review",
 detail: bookNote("Vampirates (Justin Somper)", [
 "an unmarried man and woman share a bed, and the series reads as partly adult romance.",
 "The line includes Demons of the Ocean, Tide of Terror, Blood Captain, Black Heart, Empire of Night, Immortal War, and the short Dead Deep."
 ]),
 },
 {
 titleRe: /\bblack heart\b|\bempire of night\b|\bimmortal war\b|\bdead deep\b/i,
 authorRe: /somper/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Vampirates (Justin Somper)", [
 "an unmarried man and woman share a bed, and the series reads as partly adult romance.",
 "The line includes Demons of the Ocean, Tide of Terror, Blood Captain, Black Heart, Empire of Night, Immortal War, and the short Dead Deep."
 ]),
 },
 {
 titleRe: /\bvanished kingdom\b|\bsophie quire\b|\blast storyguard\b/i,
 authorRe: /auxier/i,
 tier: "flag_review",
 detail: bookNote("The Vanished Kingdom (Jonathan Auxier)", [
 "Book 1, Peter Nimble and His Fantastic Eyes, is hand-verified clean.",
 "Book 2, Sophie Quire and the Last Storyguard, is a hard reject: a female villain is dressed suggestively as a helpless-victim disguise.",
 "A series check covers both of those calls. Book 3, The War of the Maps, is not covered here."
 ]),
 },
 {
 titleRe: /\bas you wake,?\s*break the shell\b/i,
 authorRe: /chambers/i,
 tier: "flag_review",
 detail: bookNote("As You Wake, Break the Shell (Becky Chambers)", [
 "adult novel with LGBT pride themes.",
 "This is book 1 of a duology. The reject is this title only—not her other series."
 ]),
 },
 {
 titleRe: /\bthe dragon has some complaints\b|\bdragon has some complaints\b/i,
 authorRe: /wiswell/i,
 tier: "flag_review",
 detail: bookNote("The Dragon Has Some Complaints (John Wiswell)", [
 "adult novel with LGBT pride themes.",
 "This title only—not his other novels."
 ]),
 },
 {
 titleRe: /\bevery bird a prince\b/i,
 authorRe: /reese|coleman[-\s]?reese/i,
 tier: "flag_review",
 detail: bookNote("Every Bird a Prince (Jenn Reese)", [
 "LGBTQ themes. Not an adult book, but still off Halalit's family shelf.",
 "Jenn Coleman-Reese is another name for this author; a lookup under either name hits this note."
 ]),
 },
 {
 titleRe: /\bsaved by the spell\b/i,
 authorRe: /huff|t\.?\s*s\.?\s*huff/i,
 tier: "flag_review",
 detail: bookNote("Saved by the Spell (Tanya Huff)", [
 "reportedly LGBTQ inclusive.",
 "Not personally hand-checked. The reject is from that report, not a full owner read.",
 "T. S. Huff is another name for this author; a lookup under either name hits this note."
 ]),
 },
 {
 titleRe:
 /\bemmie\s*(?:&|and)\s*friends\b|\binvisible emmie\b|\bpositively izzy\b|\bbecoming brianna\b|\bremarkably ruby\b|\bentirely emmie\b|\bseriously,?\s*celia\b/i,
 authorRe: /libenson/i,
 tier: "flag_review",
 detail: bookNote("Emmie & Friends (Terri Libenson)", [
 "Book 1, Invisible Emmie, has a blunt explicit reference to two students having a sexual relationship.",
 "The other volumes were not each hand-checked. Book 1 is enough to hold the series, because book 1 tends to reflect on the rest.",
 "Not a claim that every volume repeats that scene, and not her newspaper strip The Pajama Diaries."
 ]),
 },
 {
 titleRe: /\bjust jaime\b|\btruly tyler\b|\bsurprisingly sarah\b|\balways anthony\b/i,
 authorRe: /libenson/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("Emmie & Friends (Terri Libenson)", [
 "Book 1, Invisible Emmie, has a blunt explicit reference to two students having a sexual relationship.",
 "The other volumes were not each hand-checked. Book 1 is enough to hold the series, because book 1 tends to reflect on the rest.",
 "Not a claim that every volume repeats that scene, and not her newspaper strip The Pajama Diaries."
 ]),
 },
 {
 titleRe: /\bjust a pinch of magic\b/i,
 authorRe: /\bdow\b|alechia/i,
 tier: "flag_review",
 detail: bookNote("Just a Pinch of Magic (Alechia Dow)", [
 "LGBTQ themes.",
 "This title only—not her other books."
 ]),
 },
 {
 titleRe: /\ba little bit super\b|\bsmall powers come big problems\b/i,
 authorRe: /schmidt|henderson|krosoczka|cartaya|grimes|mu[nñ]oz|perkins|lukoff|zoboi|linda sue|nayeri|\blai\b|medina/i,
 tier: "flag_review",
 detail: bookNote("A Little Bit Super (Gary D. Schmidt and Leah Henderson, editors)", [
 "Hard reject for the whole story collection—LGBTQ theme.",
 "One story has the main character setting up a same-gender romantic couple.",
 "This is the collection only—not Schmidt's other novels, and not the other writers' own books."
 ]),
 },
 {
 titleRe: /\bhow it all ends\b/i,
 authorRe: /hunsinger/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("How It All Ends (Emma Hunsinger)", [
 "an explicit reference to high-school or older students having a sexual relationship.",
 "This note matches Emma Hunsinger's graphic novel, not every book with this title."
 ]),
 },
 {
 titleRe:
 /\bprosper redding\b|\bdreadful tale of prosper\b|\blast life of prince alastor\b|\bprince alastor\b/i,
 authorRe: /bracken/i,
 tier: "flag_review",
 detail: bookNote("Prosper Redding (Alexandra Bracken)", [
 "Hard reject for the duology—",
 "A scene mentions a main side character's deceased lesbian mom. LGBTQ theme.",
 "Books: The Dreadful Tale of Prosper Redding and The Last Life of Prince Alastor.",
 "Not Alexandra Bracken's other series."
 ]),
 },
 {
 titleRe: /\bthe feral child\b/i,
 authorRe: /golden/i,
 tier: "user_discretion",
 detail: bookNote("The Feral Child (Che Golden)", [
 "The plot has not been hand-checked.",
 "The cover focuses on a humanoid figure, and it is unclear whether they are wearing clothes.",
 "Book 1 only. The Unicorn Hunter and The Raven Queen are not covered here."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bthe girl who sailed the stars\b|\bgirl who sailed the stars\b/i,
 authorRe: /woods/i,
 tier: "user_discretion",
 detail: bookNote("The Girl Who Sailed the Stars (Matilda Woods)", [
 "Tagged as Christmas-themed.",
 "This title only—not The Boy, the Bird and the Coffin Maker."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bamina'?s voice\b|\bamina'?s song\b|\bamina'?s picture\b/i,
 authorRe: /khan|hena\s*khan/i,
 tier: "user_discretion",
 detail: bookNote("Amina's Voice / Amina's Song (Hena Khan)", [
 "Plot reads largely clean—not verified clean for Halalit recommendations or Book Quest.",
 "Book 2 (Amina's Song): older brother's smoking addiction—preview substance beats.",
 "Negative family portrayal—parents clash with other parents over families framed as too religiously strict (hostile/unfair community friction, not only everyday arguments).",
 "Partial culture misrepresentation on that beat.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bsecret world of briar rose\b/i,
 authorRe: /pham|cindy\s*pham/i,
 tier: "flag_review",
 detail: bookNote("The Secret World of Briar Rose (Cindy Pham)", [
 "Halalit won’t recommend this title or suggest it in Book Quest.",
 "Queer retelling of Sleeping Beauty—LGBTQ-centered plot in owner and publisher scope; outside Halalit’s family shelf.",
 "Young-adult / teen audience (14+) in catalog—not all-ages; preview only if you read outside Halalit’s rules."
 ]),
 },
 {
 titleRe:
 /\bether witch\b|\bconfronting the crafty concubine\b|\bcrafty concubine\b|\bdivining of a devil\b/i,
 authorRe: /delemhach|emilie\s*nikota/i,
 tier: "flag_review",
 detail: bookNote("The Ether Witch (Delemhach, trilogy)", [
 "Halalit won’t recommend this series or any volume in Book Quest.",
 "A concubine is one of the main villains—outside Halalit’s family shelf.",
 "Fantasy magic throughout—Book Quest and family shelf stay off regardless of magic settings.",
 "Volumes include The Casting Call, Confronting the Crafty Concubine, and The Divining of a Devil—any match holds the line."
 ]),
 },
 {
 titleRe: /\bcruel is the light\b/i,
 authorRe: /clark|sophie\s*clark/i,
 tier: "flag_review",
 detail: bookNote("Cruel is the Light (Sophie Clark)", [
 "Halalit won’t recommend this title or suggest it in Book Quest.",
 "Adult romance as the main story plus heavier content—outside Halalit’s family shelf."
 ]),
 },
 {
 titleRe: /\bshadow magic\b|\bdream magic\b|\bburning magic\b/i,
 authorRe: /khan|joshua\s*khan|chadda|sarwat\s*chadda/i,
 tier: "flag_review",
 detail: bookNote("Shadow Magic (Joshua Khan / Sarwat Chadda, trilogy)", [
 "Joshua Khan is the only known pen name for Sarwat Chadda (Shadow Magic trilogy); his other books use Sarwat Chadda—look up either name for this flag.",
 "Halalit won’t recommend this series or any volume in Book Quest.",
 "Fantasy shadow magic throughout the line—not a comfort opt-in title; it stays off the family shelf.",
 "A later book centers plot on a child born out of wedlock—Halalit’s hardest never-recommend line for story focus.",
 "The protagonist’s father is named from the Arabic word for Devil—owner vet: harmful misrepresentation of Arabic culture, not a neutral fantasy name.",
 "Trilogy: Shadow Magic, Dream Magic, Burning Magic—book 1 is enough to hold the whole series."
 ]),
 },
 {
 titleRe: /\bthe jungle book\b|\bjungle book\b|\bmowgli\b/i,
 authorRe: /kipling|rudyard/i,
 tier: "flag_review",
 immodestyPresent: "nudity_fanservice",
 detail: bookNote("The Jungle Book (Rudyard Kipling)", [
 "Halalit won’t recommend this book.",
 "Mowgli is described without clothing in the jungle—serious immodesty / nudity concern."
 ]),
 },
 {
 titleRe: /\bthe marvelous land of oz\b|\bthe marvellous land of oz\b|\bmarvelous land of oz\b|\bmarvellous land of oz\b/i,
 authorRe: /baum|l\.?\s*frank/i,
 tier: "flag_review",
 detail: bookNote("The Marvelous Land of Oz (L. Frank Baum, Oz book 2)", [
 "Book Quest will not suggest this volume.",
 "Owner still re-checking this volume cover to cover—Halalit won’t auto-recommend it until cleared.",
 "A boy character is transformed back into a girl (Tip becomes Princess Ozma)—preview if gender-transformation beats matter for your family.",
 "Sexist tone: homemaking and “women’s place at home” are framed as where women do their only real work—not a critique of stay-at-home wives, but the book’s tone treats domestic life as women’s sole sphere; General Jinjur’s army satire is layered on that.",
 "Rest of the Oz series is treated as clean in owner vet—see Wonderful Wizard and other Oz volume notes."
 ]),
 },
 {
 titleRe: /\bamazing adventures of kavalier\b|\bkavalier (&|and) clay\b/i,
 authorRe: /chabon|michael/i,
 tier: "flag_review",
 detail: bookNote("The Amazing Adventures of Kavalier & Clay (Michael Chabon)", [
 "Adult literary fiction—not all-ages.",
 "LGBTQ storylines, mature romance, and adult language.",
 "Halalit won’t recommend this title."
 ]),
 },
 {
 titleRe: /\bcruel prince\b|\bfolk of the air\b|\bqueen of nothing\b|\bwicked king\b/i,
 authorRe: /black|holly/i,
 tier: "flag_review",
 detail: bookNote("The Folk of the Air / The Cruel Prince (Holly Black)", [
 "Confirmed LGBTQ content in the series—owner certainty.",
 "Teen/YA dark romance with sexual relationship beats later in the trilogy—not all-ages.",
 "Halalit won’t recommend the series."
 ]),
 },
 {
 titleRe: /\bpatrik the vampire\b|\bpatrik\b.*\bvampire\b/i,
 authorRe: /bree|paulsen/i,
 tier: "flag_review",
 detail: bookNote("Patrik the Vampire (Bree Paulsen)", [
 "Adult webcomic / graphic-novel line—not middle grade.",
 "Vampire and adult-humor tone; not Halalit’s family shelf.",
 "Halalit won’t recommend this title.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 /* Owner shelf vet— Personal Library paste items 117+ (May 2026) */
 {
 titleRe: /\bmiss peregrine\b/i,
 authorRe: /riggs|ransom/i,
 tier: "user_discretion",
 detail: bookNote("Miss Peregrine's Peculiar Children (Ransom Riggs)", [
 "Drug references.",
 "Nudity beats—including an invisible boy who must stay unclothed, and a de-transformation scene.",
 "Romance threads though not adult.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bmrs\. smith'?s spy school|spy school for girls\b/i,
 authorRe: /mcmullen|beth/i,
 tier: "flag_review",
 detail: bookNote("Mrs. Smith's Spy School for Girls", [
 "Hand-verified clean.",
 "Some side-character parent-bashing—not the lead’s parents throughout."
 ], "Halalit won’t auto-recommend—parents can decide."),
 },
 {
 titleRe: /\bnat enough\b/i,
 authorRe: /scrivan|maria/i,
 tier: "flag_review",
 detail: bookNote("Nat Enough (Maria Scrivan, graphic novels)", [
 "Hand-verified clean across the series.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Halalit may auto-recommend after graphic hand-check."),
 },
 {
 titleRe: /\bnever after\b|\bthirteenth fairy\b/i,
 authorRe: /de la cruz|melissa/i,
 tier: "flag_review",
 detail: bookNote("Never After (Melissa de la Cruz)", [
 "Books 1–2 read largely clean with some dark-mentality beats.",
 "Rest of series not owner-vetted—Halalit won’t auto-recommend."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bonyeka\b/i,
 authorRe: /okogwu|tola/i,
 tier: "flag_review",
 detail: bookNote("Onyeka (Tọlá Okogwu)", [
 "Owner has not finished vetting this line yet.",
 "Early books read clean with adoptive-family bashing and light crush beats."
 ]),
 },
 {
 titleRe: /\bshadow of the dragon\b.*\belspeth\b|\bshadow of the dragon:\s*elspeth/i,
 authorRe: /o'hearn|hearn|kate/i,
 tier: "flag_review",
 detail: bookNote("Shadow of the Dragon: Elspeth (Kate O'Hearn, book 2)", [
 "Book 1 (Kira) hand-verified clean—this sequel not owner-vetted yet.",
 "Halalit won’t recommend book 2 until you’ve read it or we get a vet call."
 ]),
 },
 {
 titleRe: /\bpegasus\b|\bflame of olympus\b|\bolympus at war\b|\bnew olympians\b|\borigins of olympus\b|\brise of the titans\b|\bend of olympus\b/i,
 authorRe: /o'?hearn|kate\s*o'?hearn/i,
 tier: "user_discretion",
 detail: bookNote("Pegasus (Kate O'Hearn)", [
 "Dating romance—nothing beyond hugging.",
 "Greek-style deity/mythology treated as real.",
 "Book 1: normalization of child sacrifice—flag for parents.",
 "Sequel line not owner-vetted here—preview before sharing.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\boutlaws\b.*royal academy rebels/i,
 authorRe: /calonita|jen/i,
 tier: "flag_review",
 detail: bookNote("Royal Academy Rebels— Outlaws (Jen Calonita)", [
 "Reads clean—owner may recheck the series."
 ], "Halalit won’t auto-recommend until rechecked."),
 },
 {
 titleRe: /\bsamurai kids|owl ninja|shaolin tiger/i,
 authorRe: /fussell|sandy/i,
 tier: "user_discretion",
 detail: bookNote("Samurai Kids (Sandy Fussell)", [
 "The plot is otherwise clean.",
 "This note is for books 1–3 only: White Crane, Owl Ninja, and Shaolin Tiger. The rest of the series has not been hand-vetted.",
 "These books keep mentioning seppuku (ritual suicide).",
 "Serious dark parts in places—preview intensity.",
 "Other-religion representation—flag for parents.",
 "Scene helping an elderly naked man out of a shower/bath—preview modesty.",
 "Text calls out a sexism beat within the story.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bwhite crane\b/i,
 authorRe: /fussell|sandy/i,
 requireAuthor: true,
 tier: "user_discretion",
 detail: bookNote("Samurai Kids (Sandy Fussell)", [
 "The plot is otherwise clean.",
 "This note is for books 1–3 only: White Crane, Owl Ninja, and Shaolin Tiger. The rest of the series has not been hand-vetted.",
 "These books keep mentioning seppuku (ritual suicide).",
 "Serious dark parts in places—preview intensity.",
 "Other-religion representation—flag for parents.",
 "Scene helping an elderly naked man out of a shower/bath—preview modesty.",
 "Text calls out a sexism beat within the story.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bsci-fi junior high\b/i,
 authorRe: /martin|john/i,
 tier: "flag_review",
 detail: bookNote("Sci-Fi Junior High", [
 "Book 1 hand-verified clean—rest of series not owner-vetted here."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bstudy hall of justice|secret hero society|fort solitude\b/i,
 authorRe: /fridolfs|derek/i,
 tier: "flag_review",
 detail: bookNote("Secret Hero Society (Derek Fridolfs, graphic novels)", [
 "Fort Solitude (book 2): Harley Quinn says winning does not matter when her partner went missing—on-page hint at canonical Ivy/Harley LGBTQ relationship.",
 "Plot otherwise reads clean in owner recall."
 ]),
 },
 {
 titleRe: /\bsheets\b/i,
 authorRe: /thummler|brenna/i,
 tier: "flag_review",
 detail: bookNote("Sheets (Brenna Thummler, graphic novels)", [
 "Book 1 reads clean.",
 "Book 2 leans into mental-health themes—series not fully owner-vetted.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bsimon thorn\b/i,
 authorRe: /carter|aimee/i,
 tier: "flag_review",
 detail: bookNote("Simon Thorn (Aimee Carter)", [
 "Halalit won’t recommend the series.",
 "Book 1 fine.",
 "Book 3 jokes about potential half-sibling romance—rest unavailable in English.",
 "The series never finished being published in English.",
 "Family-bashing beats."
 ]),
 },
 {
 titleRe: /\bthunder of monsters|songs of magic\b/i,
 authorRe: /patrick|s\.?\s*a/i,
 tier: "flag_review",
 detail: bookNote("Songs of Magic (S.A. Patrick)", [
 "Hand-verified largely clean.",
 "Dark magic and deity/mythology; passing-wind jokes—not adult.",
 "Halalit may auto-recommend with comfort notes."
 ], "Won’t Book Quest—not inappropriate."),
 },
 /* Owner shelf vet— Personal Library 169+ batch (May 2026) */
 {
 titleRe: /\bstorm keeper\b/i,
 authorRe: /doyle|catherine/i,
 tier: "flag_review",
 detail: bookNote("Storm Keeper (Catherine Doyle)", [
 "Brief dark-magic beats.",
 "Otherwise clean—Halalit may auto-recommend with that note."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bsweet valley twins\b|\bsweet valley\b.*\btwins\b|\btwins\b.*\bsweet valley\b/i,
 authorRe: /pascal|francine|sweet\s*valley/i,
 tier: "user_discretion",
 detail: bookNote("Sweet Valley Twins (prose and graphic novel adaptations)", [
 "Flag for both prose and graphic adaptations—preview before you share.",
 "Later volume includes an illegitimate-child storyline—flag for parents.",
 "Protagonists lie and join in cruel behavior.",
 "Graphic novels: fanservice and panel modesty issues.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bbliss bakery\b|\bbliss\b.*littlewood|\bdash of magic\b|\bbite-sized magic\b/i,
 authorRe: /littlewood|kathryn/i,
 tier: "flag_review",
 detail: bookNote("The Bliss Bakery (Kathryn Littlewood)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bcandy shop war\b/i,
 authorRe: /mull|brandon/i,
 tier: "flag_review",
 detail: bookNote("The Candy Shop War (Brandon Mull)", [
 "Hand-verified clean.",
 "Theme that parents can’t be trusted with big secrets—flag for parents."
 ], "Halalit may auto-recommend with that note."),
 },
 {
 titleRe: /\bshrunken head\b|\bcuriosity house\b/i,
 authorRe: /oliver|lauren/i,
 tier: "flag_review",
 detail: bookNote("The Curiosity House (Lauren Oliver)", [
 "Brief dark-mindset beat (reads as a villain’s lie) in book 1.",
 "Rest of series not owner-vetted—Halalit won’t auto-recommend yet."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bhaunted high\b|\bthe haunted\b|\bwolf within me\b|\bghost files\b/i,
 authorRe: /alsop|cheree/i,
 tier: "flag_review",
 detail: bookNote("The Haunted High (Cheree Alsop)", [
 "book 1 includes adult crude accusations aimed at the protagonist.",
 "The Haunted High line only—not her other series unless separately vetted."
 ]),
 },
 {
 titleRe: /\bhouse with chicken legs\b/i,
 authorRe: /anderson|sophie/i,
 tier: "flag_review",
 detail: bookNote("The House with Chicken Legs (Sophie Anderson)", [
 "Hand-verified clean with one brief dark-mindset moment."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\blast bear\b/i,
 authorRe: /gold|hannah/i,
 tier: "flag_review",
 detail: bookNote("The Last Bear (Hannah Gold)", [
 "The Last Bear is verified clean on Halalit’s main hand list—pro-nature climate stewardship.",
 "The Lost Whale, Finding Bear, and later Hannah Gold titles not owner-vetted here."
 ], "Halalit may auto-recommend for vetted volumes."),
 },
 {
 titleRe: /\bhero'?s guide\b|\bleague of princes\b/i,
 authorRe: /healy|christopher/i,
 tier: "flag_review",
 detail: bookNote("The League of Princes / Hero’s Guide (Christopher Healy)", [
 "Hand-verified clean: gross humor and a rumor about underwear on a flagpole—nothing adult.",
 "Quite a bit of family negativity—advisory, not a ban."
 ], "Halalit may auto-recommend with family-tone note."),
 },
 {
 titleRe: /\blost rainforest\b|\bmez'?s magic\b/i,
 authorRe: /schrefer|eliot/i,
 tier: "flag_review",
 detail: bookNote("The Lost Rainforest (Eliot Schrefer)", [
 "Book 1 verified clean on Halalit’s main hand list—owner unsure pro-environmental message strength for Earth Week.",
 "Volumes after book 1 not owner-vetted yet."
 ], "Halalit may auto-recommend book 1 only."),
 },
 {
 titleRe: /\bmagic misfits\b/i,
 authorRe: /harris|neil patrick/i,
 tier: "flag_review",
 detail: bookNote("The Magic Misfits (Neil Patrick Harris)", [
 "Major side character has two dads—Halalit won’t recommend the series."
 ]),
 },
 {
 titleRe: /\bpumpkin princess\b/i,
 authorRe: /banbury|steven/i,
 tier: "user_discretion",
 detail: bookNote("The Pumpkin Princess (Steven Banbury)", [
 "The plot is clean.",
 "It is a Halloween story, and the main character celebrates Christmas in both books.",
 "Flag Christian holiday references and family negativity.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\braven crown\b|\braven heir\b/i,
 authorRe: /burgis|stephanie/i,
 tier: "flag_review",
 detail: bookNote("The Raven Crown (Stephanie Burgis)", [
 "Hand-verified clean with some family negativity."
 ], "Halalit may auto-recommend with family-tone note."),
 },
 {
 titleRe: /\brevenge of magic\b|\btimeless one\b/i,
 authorRe: /riley|james/i,
 tier: "flag_review",
 detail: bookNote("The Revenge of Magic (James Riley)", [
 "Books 1–4 clean with family negativity.",
 "Book 5 not owner-vetted—recheck before recommending the full set."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\btwistrose key\b/i,
 authorRe: /almhjell|tone/i,
 tier: "flag_review",
 detail: bookNote("The Twistrose Key (Tone Almhjell)", [
 "Book 1 clean—book 2 got scary; may suit older children, not mature/R-rated.",
 "Book 2 not fully owner-vetted—Halalit won’t auto-recommend the series yet."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\btwo princesses of bamarre\b/i,
 authorRe: /levine|gail/i,
 tier: "flag_review",
 detail: bookNote("The Two Princesses of Bamarre (Gail Carson Levine)", [
 "Clean with light romance—no kissing until after marriage.",
 "Flag possible Stockholm-style attachment toward a dragon captor—parent preview."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bwizards of once\b|\btwice magic\b/i,
 authorRe: /cowell|cressida/i,
 tier: "flag_review",
 detail: bookNote("The Wizards of Once (Cressida Cowell)", [
 "Clean with brief romance, a dark-mindset moment, and family negativity."
 ], "Halalit may auto-recommend with notes."),
 },
 {
 titleRe: /\bzee files\b/i,
 authorRe: /wells|tina/i,
 tier: "user_discretion",
 detail: bookNote("The Zee Files (Tina Wells)", [
 "Strong parent discretion—not a hardest auto-reject.",
 "Generally clean but protagonist keeps noticing boys more than some parents want—stays at dating level.",
 "Brief dark-mindset moment.",
 "Not on Book Quest; Halalit won’t auto-recommend—preview carefully and decide for your home."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\btheodore boono\b|\btheodore boone\b/i,
 authorRe: /grisham|john/i,
 tier: "flag_review",
 detail: bookNote("Theodore Boone (John Grisham)", [
 "Hand-verified clean but serious legal tone—better for teens."
 ], "Halalit may auto-recommend for teen shelf context."),
 },
 {
 titleRe: /\bdragon of trelian\b|\btrelian\b/i,
 authorRe: /knudsen|michelle/i,
 tier: "flag_review",
 detail: bookNote("Trelian (Michelle Knudsen)", [
 "Book 1 likely fine—rest not owner-vetted."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bunseen magic\b|\bunspoken magic\b/i,
 authorRe: /lloyd-jones|emily/i,
 tier: "user_discretion",
 detail: bookNote("Unseen Magic (Emily Lloyd-Jones, duology)", [
 "Book 1 reads clean.",
 "Book 2 (Unspoken Magic): the protagonist briefly wonders whether her mother’s new love interest is another woman—the mother is not in a same-sex relationship on the page.",
 "That beat still suggests the series could lean into LGBTQ themes if more books follow—preview before continuing the line.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bkindred dragons\b/i,
 authorRe: /mensinga|sarah/i,
 tier: "user_discretion",
 detail: bookNote("Kindred Dragons (Sarah Mensinga, graphic novels)", [
 "Mostly clean.",
 "Mentions secret children; might read as a nod to illegitimate or out-of-wedlock children—preview if that topic bothers you.",
 "Rest of series not owner-vetted yet.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\bwild rescuers\b|\bguardians of the taiga\b|\bescape to the mesa\b|\bexpedition on the tundra\b|\bsentinels in the deep ocean\b/i,
 authorRe: /stacyplays|stacy/i,
 tier: "flag_review",
 detail: bookNote("Wild Rescuers (StacyPlays)", [
 "Verified clean on Halalit’s main hand list—whole series.",
 "Fantasy magic comfort note—exclude magic in Advanced recommendations settings if needed."
 ], "Halalit may auto-recommend when magic is allowed."),
 },
 {
 titleRe:
 /\bwing & claw\b|\bwing and claw\b|\bforest of wonders\b|\bcavern of secrets\b|\bbeast of stone\b/i,
 authorRe: /park|linda sue/i,
 tier: "flag_review",
 detail: bookNote("Wing & Claw (Linda Sue Park, trilogy)", [
 "Verified clean on Halalit’s main hand list—whole trilogy.",
 "Botanical/animal fantasy—magic comfort note; owner unsure Earth Week stewardship fit."
 ], "Halalit may auto-recommend when magic is allowed."),
 },
 {
 titleRe: /\bwolven\b/i,
 authorRe: /toft|di/i,
 tier: "flag_review",
 detail: bookNote("Wolven (Di Toft)", [
 "Brief dark-mindset moment—otherwise fine."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bsecrets of the crown\b|\bthe familiars\b|\bcircle of heroes\b|\bpalace of dreams\b/i,
 authorRe: /epstein|adam jay/i,
 tier: "flag_review",
 detail: bookNote("The Familiars (Adam Jay Epstein)", [
 "Hand-verified clean across the line."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\banimal farm\b/i,
 authorRe: /orwell|george/i,
 tier: "flag_review",
 detail: bookNote("Animal Farm (George Orwell)", [
 "Hand-verified clean but gets intense—better for teens."
 ], "Halalit may auto-recommend for teen readers."),
 },
 {
 titleRe: /\bpersuasion\b/i,
 authorRe: /austen|jane/i,
 tier: "flag_review",
 detail: bookNote("Persuasion (Jane Austen)", [
 "Clean romance—flag for parents who preview dating threads."
 ], "Halalit may auto-recommend with romance note."),
 },
 {
 titleRe: /\bgreen eggs and ham\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 tier: "flag_review",
 detail: bookNote("Green Eggs and Ham (Dr. Seuss)", [
 "Human-worship framing, alcohol, and racism beats.",
 "Halalit won’t auto-recommend."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\boh, the places you'?ll go\b/i,
 authorRe: /seuss|dr\.?\s*seuss|geisel/i,
 tier: "flag_review",
 detail: bookNote("Oh, the Places You'll Go! (Dr. Seuss)", [
 "Human-worship framing, alcohol, and racism beats.",
 "Halalit won’t auto-recommend."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bfloors\b/i,
 authorRe: /carman|patrick/i,
 tier: "flag_review",
 detail: bookNote("Floors (Patrick Carman)", [
 "Books 1–2 fine—rest not owner-vetted."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bice dragon\b/i,
 authorRe: /martin|george|g\.?\s*r\.?\s*r/i,
 tier: "flag_review",
 detail: bookNote("The Ice Dragon (George R.R. Martin)", [
 "Hand-verified fine."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bminecraft:\s*adventure school\b/i,
 authorRe: /sanz|monica/i,
 tier: "flag_review",
 detail: bookNote("Minecraft: Adventure School (Monica Sanz)", [
 "Clean with some family negativity."
 ], "Halalit may auto-recommend with family-tone note."),
 },
 {
 titleRe: /\bmidwatch institute\b/i,
 authorRe: /rossell|judith/i,
 tier: "flag_review",
 detail: bookNote("The Midwatch Institute for Wayward Girls (Judith Rossell)", [
 "Plot clean.",
 "Cover art: cartoon girls in dresses with bare knees—preview covers.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bstitched up\b/i,
 authorRe: /o'connell|joanne/i,
 tier: "flag_review",
 detail: bookNote("Stitched Up (Joanne O'Connell)", [
 "Fine aside from one page asking what’s wrong with “putting skin on show” and family negativity."
 ], "Halalit may auto-recommend with notes."),
 },
 {
 titleRe: /\bhexbridge castle\b/i,
 authorRe: /kent|gabrielle/i,
 tier: "flag_review",
 detail: bookNote("The Secrets of Hexbridge Castle (Gabrielle Kent)", [
 "Book 1 clean—rest not owner-vetted."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bto kill a mockingbird\b/i,
 authorRe: /lee|harper/i,
 tier: "flag_review",
 detail: bookNote("To Kill a Mockingbird (Harper Lee)", [
 "Racism and drugs shown; story condemns them.",
 "Morphine-for-the-dying beat—parent discretion; Halalit won’t auto-recommend."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\boperation sisterhood\b/i,
 authorRe: /rhuday|olugbemisola/i,
 tier: "flag_review",
 detail: bookNote("Operation Sisterhood (Olugbemisola Rhuday-Perkovich)", [
 "Book 1 fine—rest not owner-vetted."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bsecret of honeycake\b/i,
 authorRe: /fusco|kimberly/i,
 tier: "flag_review",
 detail: bookNote("The Secret of Honeycake (Kimberly Newton Fusco)", [
 "Hand-verified fine."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bfrozen 2\b.*\bmanga\b/i,
 authorRe: /tanemura|arina/i,
 tier: "flag_review",
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Frozen 2: The Manga (Arina Tanemura)", [
 "Clean Disney plot with brief romantic beats.",
 "Flag comic format and Elsa in tight outfits—Halalit won’t auto-recommend.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\blittle snow fairy sugar\b/i,
 authorRe: /aoi|haruka/i,
 tier: "flag_review",
 detail: bookNote("A Little Snow Fairy Sugar (Haruka Aoi)", [
 "Plot clean—owner still checking outfit art in panels.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bdanny phantom\b/i,
 tier: "user_discretion",
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Danny Phantom (graphic novel)", [
 "Not official fanservice, but immodesty runs throughout the graphic series—preview panels.",
 "Clean plot with some boyfriend/girlfriend beats.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bbotticelli'?s apprentice\b/i,
 authorRe: /husted|ursula/i,
 tier: "flag_review",
 detail: bookNote("Botticelli's Apprentice (Ursula Murray Husted)", [
 "Hand-verified fine.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Halalit may auto-recommend after graphic hand-check."),
 },
 {
 titleRe: /\bwhen dinosaurs came with everything\b/i,
 authorRe: /broach|elise/i,
 tier: "flag_review",
 detail: bookNote("When Dinosaurs Came with Everything (Elise Broach)", [
 "Hand-verified fine."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bpromised neverland\b/i,
 authorRe: /shirai|demizu|kaiu|posuka/i,
 tier: "flag_review",
 detail: bookNote("The Promised Neverland (manga)", [
 "mental-health themes and fanservice in at least one volume.",
 "Parent negativity and very dark tone.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe:
 /\bweirn books\b|\bbe wary of the silent woods\b|\bghost and the stolen dragon\b|\bstolen dragon\b.*\bweirn\b|\bweirn\b.*\bstolen dragon\b/i,
 authorRe: /chmakova|svetlana/i,
 tier: "flag_review",
 detail: bookNote("The Weirn Books (Svetlana Chmakova, graphic novels)", [
 "a dragon character uses they/them pronouns.",
 "Volumes include Be Wary of the Silent Woods and The Ghost and the Stolen Dragon—book 2 is enough to hold the line.",
 "This series only—not Awkward, Berrybrook, or Nightschool unless separately vetted.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bchi'?s sweet home\b|\bchi'?s sweet adventures\b/i,
 authorRe: /konami|kanata|natsume|kinoko/i,
 tier: "flag_review",
 detail: bookNote("Chi's Sweet Home / Chi's Sweet Adventures (manga)", [
 "Hand-verified clean.",
 "May be the same franchise in different editions—treat as one cozy cat line.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Halalit may auto-recommend after graphic hand-check."),
 },
 {
 titleRe: /\bhappy happy clover\b/i,
 authorRe: /tatsuyama|sayuri/i,
 tier: "flag_review",
 detail: bookNote("Happy Happy Clover (Sayuri Tatsuyama)", [
 "Hand-verified clean; brief deity-style mythology in a later volume—comfort note.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bstrange academy\b/i,
 authorRe: /young|skottie/i,
 tier: "flag_review",
 detail: bookNote("Strange Academy (Skottie Young)", [
 "Book 1 plot okay—full series and comic fanservice not vetted.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bnever cry wolf\b/i,
 authorRe: /mowat|farley/i,
 tier: "flag_review",
 detail: bookNote("Never Cry Wolf (Farley Mowat)", [
 "The plot is mostly clean.",
 "It refers to the main character’s adult relationship or relationships outside marriage."
 ]),
 },
 {
 titleRe: /\bglister\b/i,
 authorRe: /watson|andi/i,
 tier: "flag_review",
 detail: bookNote("Glister (Andi Watson)", [
 "Hand-verified clean with extended-family negativity.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Halalit may auto-recommend after graphic hand-check."),
 },
 {
 titleRe: /\bsummer vamp\b/i,
 authorRe: /karim|violet/i,
 tier: "flag_review",
 detail: bookNote("Summer Vamp (Violet Chan Karim)", [
 "Fine—graphic novel; preview panels.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bglobal\b/i,
 authorRe: /colfer|eoin/i,
 tier: "flag_review",
 detail: bookNote("Global (Eoin Colfer)", [
 "Some parent negativity."
 ], "Halalit may auto-recommend with family-tone note."),
 },
 {
 titleRe: /\bsisterhood of sleuths\b/i,
 authorRe: /bertman|jennifer chambliss/i,
 tier: "flag_review",
 detail: bookNote("Sisterhood of Sleuths (Jennifer Chambliss Bertman)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bmanatee summer\b/i,
 authorRe: /griffith|evan/i,
 tier: "flag_review",
 detail: bookNote("Manatee Summer (Evan Griffith)", [
 "Verified clean on Halalit’s main hand list—manatee rescue and wild-water summer care.",
 "Parent negativity around a divorced absent father—family-tone note."
 ], "Halalit may auto-recommend with family-tone note when allowed."),
 },
 {
 titleRe: /\bcastle of tangled magic\b/i,
 authorRe: /anderson|sophie/i,
 tier: "flag_review",
 detail: bookNote("The Castle of Tangled Magic (Sophie Anderson)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bhappily for now\b/i,
 authorRe: /jones|kelly/i,
 tier: "flag_review",
 detail: bookNote("Happily for Now (Kelly Jones)", [
 "Family negativity and addiction/rehab themes for a parent character."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bbad kitty\b/i,
 authorRe: /bruel|nick/i,
 tier: "flag_review",
 detail: bookNote("Bad Kitty (Nick Bruel)", [
 "Series reads clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bjust pretend\b/i,
 authorRe: /sharp|tori/i,
 tier: "flag_review",
 detail: bookNote("Just Pretend (Tori Sharp, graphic novels)", [
 "Owner hasn't finished vet—graphic novel; preview panels for fanservice risk.",
 "Serious family negativity and brief deity-mythology mentions.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bdiscovery of dragons\b/i,
 authorRe: /galvin|lindsay/i,
 tier: "flag_review",
 detail: bookNote("A Discovery of Dragons (Lindsay Galvin)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bone kid'?s trash\b/i,
 authorRe: /sumner|jamie/i,
 tier: "flag_review",
 detail: bookNote("One Kid's Trash (Jamie Sumner)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bnot if i can help it\b/i,
 authorRe: /mackler|carolyn/i,
 tier: "flag_review",
 detail: bookNote("Not If I Can Help It (Carolyn Mackler)", [
 "A major side character is a gay man.",
 "Also: harsh family conflict."
 ]),
 },
 {
 titleRe: /\bcurse of the phoenix\b/i,
 authorRe: /carter|aimee/i,
 tier: "flag_review",
 detail: bookNote("Curse of the Phoenix (Aimee Carter)", [
 "Dark curse premise but clean plot."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bellie makes her move\b/i,
 authorRe: /kaye|marilyn/i,
 tier: "flag_review",
 detail: bookNote("Ellie Makes Her Move (Marilyn Kaye)", [
 "Book 1 clean—rest not owner-vetted."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bschool between winter and fairyland\b/i,
 authorRe: /fawcett|heather/i,
 tier: "flag_review",
 detail: bookNote("The School Between Winter and Fairyland (Heather Fawcett)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\blast rabbit\b/i,
 authorRe: /thomas|shelley moore/i,
 tier: "flag_review",
 detail: bookNote("The Last Rabbit (Shelley Moore Thomas)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\brez dogs\b/i,
 authorRe: /bruchac|joseph/i,
 tier: "flag_review",
 detail: bookNote("Rez Dogs (Joseph Bruchac)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bfrankenstein\b/i,
 authorRe: /shelley|wollstonecraft|mary/i,
 tier: "user_discretion",
 detail: bookNote("Frankenstein (Mary Shelley)", [
 "Dark classic—not dirty, but teen-level darkness—flag for parents.",
 "Also keep in mind colonial-era themes and framing in the classic text.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\brival magic\b/i,
 authorRe: /fagan|deva/i,
 tier: "flag_review",
 detail: bookNote("Rival Magic (Deva Fagan)", [
 "Hand-verified clean with some parent negativity."
 ], "Halalit may auto-recommend with family-tone note."),
 },
 {
 titleRe: /\bdragon egg princess\b/i,
 authorRe: /oh|ellen/i,
 tier: "flag_review",
 detail: bookNote("The Dragon Egg Princess (Ellen Oh)", [
 "Hand-verified clean with some parent negativity."
 ], "Halalit may auto-recommend with family-tone note."),
 },
 {
 titleRe: /\bgirl who speaks bear\b/i,
 authorRe: /anderson|sophie/i,
 tier: "flag_review",
 detail: bookNote("The Girl Who Speaks Bear (Sophie Anderson)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bdark lord clementine\b/i,
 authorRe: /horwitz|sarah jean/i,
 tier: "flag_review",
 detail: bookNote("The Dark Lord Clementine (Sarah Jean Horwitz)", [
 "it is heavily implied that a character had an adult romantic relationship outside marriage.",
 "This title only—not her other books."
 ]),
 },
 {
 titleRe: /\bdragonfell\b/i,
 authorRe: /prineas|sarah/i,
 tier: "flag_review",
 detail: bookNote("Dragonfell (Sarah Prineas)", [
 "Some parent negativity—plot clean."
 ], "Halalit may auto-recommend with family-tone note."),
 },
 {
 titleRe: /\bmiss ellicott\b/i,
 authorRe: /blackwood|sage/i,
 tier: "flag_review",
 detail: bookNote("Miss Ellicott's School for the Magically Minded (Sage Blackwood)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\blosers club\b/i,
 authorRe: /clements|andrew/i,
 tier: "flag_review",
 detail: bookNote("The Losers Club (Andrew Clements)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\boddity\b/i,
 authorRe: /cannon|sarah/i,
 tier: "flag_review",
 detail: bookNote("Oddity (Sarah Cannon)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bsave me a seat\b/i,
 authorRe: /weeks|sarah/i,
 tier: "flag_review",
 detail: bookNote("Save Me a Seat (Sarah Weeks)", [
 "Clean but bullying not always called out—parent preview."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bcastle behind thorns\b/i,
 authorRe: /haskell|merrie/i,
 tier: "flag_review",
 detail: bookNote("The Castle Behind Thorns (Merrie Haskell)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bsparkers\b/i,
 authorRe: /glewwe|eleanor/i,
 tier: "flag_review",
 detail: bookNote("Sparkers (Eleanor Glewwe)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bsartor\b/i,
 authorRe: /smith|sherwood/i,
 tier: "flag_review",
 detail: bookNote("Sartor (Sherwood Smith)", [
 "Brief dark-mindset moment and light romantic hints—nothing adult."
 ], "Halalit may auto-recommend with notes."),
 },
 {
 titleRe: /\bwhizz pop chocolate shop\b/i,
 authorRe: /saunders|kate/i,
 tier: "flag_review",
 detail: bookNote("The Whizz Pop Chocolate Shop (Kate Saunders)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bpower of poppy pendle\b/i,
 authorRe: /lowe|natasha/i,
 tier: "flag_review",
 detail: bookNote("The Power of Poppy Pendle (Natasha Lowe)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bprincess curse\b/i,
 authorRe: /haskell|merrie/i,
 tier: "user_discretion",
 detail: bookNote("The Princess Curse (Merrie Haskell)", [
 "Illegitimate-child references—flag for parents.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bbreadcrumbs\b/i,
 authorRe: /ursu|anne/i,
 tier: "flag_review",
 detail: bookNote("Breadcrumbs (Anne Ursu)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bdragon'?s egg\b/i,
 authorRe: /thomson|sarah/i,
 tier: "flag_review",
 detail: bookNote("Dragon's Egg (Sarah L. Thomson)", [
 "Hand-verified clean."
 ], "Halalit may auto-recommend."),
 },
 {
 titleRe: /\bmother[- ]daughter book club\b/i,
 authorRe: /frederick|vogel/i,
 tier: "user_discretion",
 detail: bookNote("The Mother-Daughter Book Club (Heather Vogel Frederick)", [
 "Clean but heavier character negativity, gossip, and dating romance—flag for parents.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bida b\b/i,
 authorRe: /hannigan|katherine/i,
 tier: "flag_review",
 detail: bookNote("Ida B . . . and Her Plans to Maximize Fun (Katherine Hannigan)", [
 "Likely clean—owner wants author name kept with title in lists."
 ], "Halalit may auto-recommend after confirm."),
 },
 {
 titleRe: /\bnausicaa\b|\bnausicaä\b|\bvalley of the wind\b/i,
 authorRe: /miyazaki|hayao/i,
 tier: "flag_review",
 detail: bookNote("Nausicaä of the Valley of the Wind (Hayao Miyazaki)", [
 "Halalit won’t recommend.",
 "Fanservice and teen-level darkness.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bjekyll\b|\bmr\.?\s*hyde\b|\bstrange case of\b.*\bjekyll\b|\bjekyll and\b.*\bhyde\b/i,
 authorRe: /stevenson|robert\s*louis/i,
 tier: "user_discretion",
 detail: bookNote("Dr. Jekyll and Mr. Hyde (Robert Louis Stevenson)", [
 "Dark themes—ends quite dark; teen-level tone—flag for parents.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bfires of calderon\b|\bbalance keepers\b/i,
 authorRe: /cummings|lindsay/i,
 tier: "flag_review",
 detail: bookNote("The Balance Keepers (Lindsay Cummings)", [
 "On shelf but owner has not read—no vet call yet.",
 "Halalit won’t recommend until owner reads or removes from shelf list."
 ]),
 },
 {
 titleRe: /\bsalted caramel dreams\b|\bapple pie promises\b|\bswirl\b/i,
 authorRe: /bardenwerper|homzie|jackie|hillary/i,
 tier: "flag_review",
 detail: bookNote("Swirl novels (Jackie Nastri Bardenwerper / Hillary Homzie)", [
 "Hand-verified largely clean.",
 "Some light romance beats at times—flag for parents."
 ], "Halalit may auto-recommend with romance note."),
 },
 {
 titleRe: /\bstory thieves\b|\bsecret origins\b|\bstolen prince\b|\bsecret of the story\b/i,
 authorRe: /riley|james/i,
 tier: "flag_review",
 detail: bookNote("Story Thieves (James Riley)", [
 "Book 3 (Secret Origins on your shelf): dark beats.",
 "Author notes LGBTQ content later in the series—Halalit won’t recommend the line."
 ]),
 },
 {
 titleRe: /\bcall of the wild\b/i,
 authorRe: /london|jack/i,
 tier: "flag_review",
 detail: bookNote("The Call of the Wild (Jack London)", [
 "Owner shelf vet (May 2026)—already ruled; coded so it stays off the ask list.",
 "Classic survival tale—preview intensity for younger readers."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bwhite fang\b/i,
 authorRe: /london|jack/i,
 tier: "flag_review",
 detail: bookNote("White Fang (Jack London)", [
 "Owner shelf vet (May 2026)—already ruled; coded so it stays off the ask list.",
 "Classic survival tale—preview intensity for younger readers."
 ], "Won’t Book Quest—not inappropriate."),
 },
 /* Owner shelf vet— Personal Library paste items 1–116 (May 2026) */
 {
 titleRe: /\bamelia bedelia sets sail\b/i,
 authorRe: /parish|herman|lynne/i,
 tier: "user_discretion",
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Amelia Bedelia Sets Sail (Herman Parish — chapter book)", [
 "Hand-vetted for modesty—swimsuit/revealing-outfit beats in owner recall.",
 "This volume only; other chapter books are separate lookups."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bamelia bedelia dances off\b/i,
 authorRe: /parish|herman|lynne/i,
 tier: "user_discretion",
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Amelia Bedelia Dances Off (Herman Parish — chapter book)", [
 "Hand-vetted for modesty—swimsuit/revealing-outfit beats in owner recall.",
 "This volume only; other chapter books are separate lookups."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bamelia bedelia\b/i,
 authorRe: /parish|herman|lynne/i,
 tier: "user_discretion",
 detail: bookNote("Amelia Bedelia Chapter Books (Herman Parish)", [
 "Generally fine—no immodesty flag on the series line except Sets Sail and Dances Off (separate entries).",
 "Book 7 hints that a cousin may be an illegitimate child—preview if that topic bothers you."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\bamulet\b|\bstonekeeper\b|\bstonekeeper'?s curse\b|\bcloud searchers\b|\blast council\b|\bprince of the elves\b|\bsword of ages\b|\bescape from lucien\b|\bfirelight\b|\bsupernova\b/i,
 authorRe: /kibuishi|kazu/i,
 tier: "flag_review",
 detail: bookNote("Amulet (Kazu Kibuishi, graphic novels)", [
 "Owner-vetted overall clean; brief mental-health representation in some volumes.",
 "Father read as possessed/corpse—strained parent beats, not sustained villain-parent framing.",
 "Halalit won’t auto-recommend; not a hard content ban.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\barchibald finch\b/i,
 authorRe: /guyon|michel/i,
 tier: "flag_review",
 detail: bookNote("Archibald Finch (Michel Guyon)", [
 "Light romance—not adult.",
 "Book 1: serious grandma-bashing; rest of series not owner-vetted."
 ]),
 },
 {
 titleRe: /\bwolf brother\b|\bspirit walker\b|\bsoul eater\b|\boutcast\b|\boath breaker\b/i,
 authorRe: /paver|michelle/i,
 tier: "flag_review",
 detail: bookNote("Chronicles of Ancient Darkness (Michelle Paver)", [
 "Owner can't vet this series yet.",
 "Gets dark in places; book 1 largely clean."
 ]),
 },
 {
 titleRe: /\bcordelia hatmaker\b|\bhatmakers\b|\bmapmakers\b|\btroublemakers\b|\bmythmakers\b/i,
 authorRe: /merchant|tamzin/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Hatmakers (Tamzin Merchant)", [
 "clear LGBTQ content.",
 "Book 1 has a major LGBTQ moment. The reject covers the whole series, including The Mapmakers, The Troublemakers, and The Mythmakers."
 ]),
 },
 {
 titleRe: /\bclick\b/i,
 authorRe: /miller|kayla/i,
 tier: "flag_review",
 detail: bookNote("Click (Kayla Miller, graphic novels)", [
 "Plot reads clean but mentions LGBTQ threads.",
 "Halalit won’t recommend the series.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bcupcake diaries\b/i,
 authorRe: /simon|coco/i,
 tier: "user_discretion",
 detail: bookNote("Cupcake Diaries (Coco Simon)", [
 "Plot reads clean—not “dirty,” but heavy **romance / boy-obsessed** focus between books.",
 "Too much romance emphasis for younger audiences—flag for parents.",
 "Not on Book Quest; Halalit won’t auto-recommend—"
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bdead city\b|\bblue moon\b|\bdark days\b/i,
 authorRe: /ponti|james/i,
 tier: "flag_review",
 detail: bookNote("Dead City (James Ponti)", [
 "glorifies a martial-arts form tied to the IDF (Israeli military).",
 "Line includes Dead City, Blue Moon, and Dark Days—this series only, not Framed! or City Spies unless separately vetted."
 ]),
 },
 {
 titleRe: /\bdefender of the realm\b/i,
 authorRe: /huckerby|ostler|nick\s*ostler/i,
 tier: "flag_review",
 detail: bookNote("Defender of the Realm (Mark Huckerby and Nick Ostler)", [
 "The story is mostly clean. The main villains are described as naked after a magical change.",
 "Also: intense parent-bashing and an evil brother."
 ]),
 },
 {
 titleRe:
 /\benchanted forest chronicles\b|\bdealing with dragons\b|\bsearching for dragons\b|\bcalling on dragons\b|\btalking to dragons\b/i,
 authorRe: /wrede|patricia/i,
 tier: "flag_review",
 detail: bookNote("Enchanted Forest Chronicles (Patricia C. Wrede)", [
 "pride themes without an explicit scene. LGBTQ.",
 "Dragons decide their gender later in life."
 ]),
 },
 {
 titleRe: /\btale of two castles\b/i,
 authorRe: /levine|carson levine|gail carson/i,
 tier: "flag_review",
 detail: bookNote("The Tale of Two Castles (Gail Carson Levine)", [
 "pride themes without an explicit scene. LGBTQ.",
 "Dragons are the only beings who know their own gender.",
 "Includes Stolen Magic. Not Ella Enchanted or The Two Princesses of Bamarre."
 ]),
 },
 {
 titleRe: /\bstolen magic\b/i,
 authorRe: /levine|carson levine|gail carson/i,
 requireAuthor: true,
 tier: "flag_review",
 detail: bookNote("The Tale of Two Castles (Gail Carson Levine)", [
 "pride themes without an explicit scene. LGBTQ.",
 "Dragons are the only beings who know their own gender.",
 "Includes Stolen Magic. Not Ella Enchanted or The Two Princesses of Bamarre."
 ]),
 },
 {
 titleRe:
 /\bmy little pony\b\s*(?::\s*)?(?:comics?|friendship is magic|friends forever|legends of magic|nightmare knights|generations|the manga)\b|\bmlp comics?\b|\bnightmare knights\b/i,
 tier: "user_discretion",
 detail: bookNote("My Little Pony comics", [
 "Not every comic was checked. LGBTQ representation shows up in enough of them, especially later issues, that some of those comics are on Halalit's reject list.",
 "This note is for the comics, not the show or the chapter books."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\bmarvel comics\b|\bmarvel universe\b|\bmarvel adventures\b|\bdc comics\b|\bdc universe\b|\bdetective comics\b|\bspider-?man\b|\bbatman\b|\bsuperman\b|\bwonder woman\b|\bjustice league\b|\bteen titans\b|\bx-men\b|\bavengers\b|\biron man\b|\bcaptain america\b|\bblack panther\b|\bguardians of the galaxy\b|\bdeadpool\b|\bwolverine\b|\bfantastic four\b|\bdaredevil\b|\bdoctor strange\b|\bdr\.?\s*strange\b|\bscarlet witch\b|\bblack widow\b|\bhawkeye\b|\bant-?man\b|\bcaptain marvel\b|\bms\.?\s*marvel\b|\bmoon girl\b|\bmiles morales\b|\bgwen stacy\b|\bghost-?spider\b|\bharley quinn\b|\bbatgirl\b|\bnightwing\b|\bcatwoman\b|\bgreen lantern\b|\baquaman\b|\bsuicide squad\b|\byoung justice\b/i,
 tier: "flag_review",
 detail: bookNote("Marvel and DC comics", [
 "Hard reject by default—",
 "A specific book with modest imagery can still be hand-cleared later.",
 "This matches the comic lines, not the words marvel or dc by themselves."
 ]),
 },
 {
 titleRe: /\bbutterfly meadow\b/i,
 authorRe: /moss/i,
 tier: "user_discretion",
 detail: bookNote("Butterfly Meadow (Olivia Moss)", [
 "Plot reads clean."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe:
 /\bdazzle'?s first day\b|\btwinkle dives in\b|\bthree cheers for mallow\b|\bmallow'?s top team\b|\bskipper to the rescue\b|\bdazzle'?s new friend\b|\bdazzle'?s prickly problem\b|\btwinkle and the busy bee\b|\bskipper gets spooked\b|\bzippy'?s tall tale\b/i,
 authorRe: /moss/i,
 requireAuthor: true,
 tier: "user_discretion",
 detail: bookNote("Butterfly Meadow (Olivia Moss)", [
 "Plot reads clean."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bvampire plagues?\b|\bvampire dusk\b/i,
 authorRe: /rook|jeapes|hart/i,
 tier: "user_discretion",
 detail: bookNote("Vampire Plagues (Sebastian Rook)", [
 "Only book 1, London, 1850, is hand-checked.",
 "The rest of the series is not checked yet.",
 "Books 4–6 were written by Helen Hart under the same pen name and are not part of the book 1 pass."
 ], USER_DISCRETION_PREVIEW_CLOSING),
 },
 {
 titleRe: /\bflunked\b|\bfairy tale reform school\b|\bcharmed\b|\btricked\b|\bspellbound\b|\bwished\b/i,
 authorRe: /calonita|jen/i,
 tier: "flag_review",
 detail: bookNote("Fairy Tale Reform School (Jen Calonita)", [
 "Reads clean with light/dating romance mentions.",
 "Series ends on a cliffhanger—note for parents finishing the arc."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bfoxcraft\b|\bthe elders\b|\bthe taken\b|\bthe return\b/i,
 authorRe: /iserles|inbali/i,
 tier: "flag_review",
 detail: bookNote("Foxcraft (Inbali Iserles)", [
 "Includes dark-magic tone.",
 "Halalit won’t auto-recommend the series."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bframed\b|\bvanished(?!\s+kingdom)\b|\btrapped\b/i,
 authorRe: /ponti|james/i,
 tier: "flag_review",
 detail: bookNote("Framed! (James Ponti)", [
 "Mostly clean.",
 "Book 3: parent-bashing beats—preview that volume."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bfunjungle\b|\bbelly up\b|\bpoached\b|\bbig game\b|\bpanda-monium\b|\bkiller species\b|\bbear bottom\b/i,
 authorRe: /gibbs|stuart/i,
 tier: "flag_review",
 detail: bookNote("FunJungle (Stuart Gibbs)", [
 "Early books: light dating romance.",
 "Book 7 reveals LGBTQ threads—Halalit won’t recommend the series."
 ]),
 },
 {
 titleRe: /\brebel genius\b|\bwarrior genius\b|\bgeniuses\b/i,
 authorRe: /dimartino|michael/i,
 tier: "flag_review",
 detail: bookNote("Geniuses (Michael Dante DiMartino)", [
 "Darker tone—Halalit won’t auto-recommend.",
 "Books 1–2 read cleaner—preview the rest."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bgreenwild\b|\bforest in the sky\b|\bworld behind the door\b|\bcity beyond the sea\b/i,
 authorRe: /thomson|thompson|pari/i,
 tier: "flag_review",
 detail: bookNote("Greenwild (Pari Thomson)", [
 "A side character has two dads, and later in the series there is a married couple of two women.",
 "Harsh family conflict."
 ]),
 },
 {
 titleRe: /\bgreystone secrets\b|\bstrangers\b|\bdeceivers\b|\brememberers\b/i,
 authorRe: /haddix|margaret/i,
 tier: "flag_review",
 detail: bookNote("Greystone Secrets (Margaret Peterson Haddix)", [
 "Book 1 reads clean with parent-bashing beats.",
 "Rest of series not owner-vetted."
 ]),
 },
 {
 titleRe: /\bhatter m\b|\blooking glass wars\b|\bghost in the hatbox\b|\bhatter madigan\b/i,
 authorRe: /beddor|frank/i,
 tier: "flag_review",
 detail: bookNote("Hatter M / Looking Glass Wars tie-ins (Frank Beddor)", [
 "Reads largely clean.",
 "Romance mentions and brief dark-mentality beats—Halalit won’t auto-recommend.",
 "Parent-bashing toward the queen."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bimpossible creatures\b/i,
 authorRe: /rundell|katherine/i,
 tier: "flag_review",
 detail: bookNote("Impossible Creatures (Katherine Rundell)", [
 "No LGBTQ main plot; end matter briefly mentions related themes.",
 "They/them framing for a creature race—parent discretion.",
 "Halalit won’t auto-recommend; not a hard ban."
 ], "Won’t Book Quest—parent discretion."),
 },
 {
 titleRe: /\bjack blank\b|\baccidental hero\b|\bsecret war\b|\bend of infinity\b/i,
 authorRe: /myklusch|matt/i,
 tier: "flag_review",
 detail: bookNote("Jack Blank (Matt Myklusch)", [
 "Generally clean.",
 "One volume turns dark; possible illegitimate-child beat—Halalit won’t auto-recommend."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe:
 /\bjedi academy\b|\bstar wars:\s*jedi academy\b|\breturn of the padawan\b|\bphantom bully\b|\bnew class\b|\bforce oversleeps\b|\bprincipal strikes back\b|\battack of the furball\b|\bat last,?\s*jedi\b|\battack of the journal\b/i,
 authorRe: /brown|jeffrey|krosoczka|jarrett|ignatow|amy/i,
 tier: "flag_review",
 detail: bookNote("Star Wars: Jedi Academy (graphic novels)", [
 "Mostly clean.",
 "Sequel beats: parent-bashing and a younger boy’s crush on a girl normalized in ways that felt odd.",
 "Halalit won’t auto-recommend the series.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bkat,?\s*incorrigible\b|\brenegade magic\b|\bstolen magic\b/i,
 authorRe: /burgis|stephanie/i,
 tier: "flag_review",
 detail: bookNote("Kat, Incorrigible (Stephanie Burgis)", [
 "Reject because of a later book—Halalit won’t recommend the series.",
 "Books 1–3 mostly parent-discretion territory: family-bashing and odd marriage-plot beats; book 3 illegitimate-child beat.",
 "Book 4: hard reject—immodest cover and jokes."
 ]),
 },
 {
 titleRe: /\bkatie the catsitter\b/i,
 authorRe: /venable|colleen/i,
 tier: "flag_review",
 detail: bookNote("Katie the Catsitter (Colleen A.F. Venable, graphic novels)", [
 "LGBTQ representation.",
 "Characters in tights—preview modesty in panels.",
 "Halalit won’t recommend the series.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\blightfall\b|\bgirl and the galdurian\b/i,
 authorRe: /probert|tim/i,
 tier: "flag_review",
 detail: bookNote("Lightfall (Tim Probert, graphic novels)", [
 "Plot reads clean.",
 "Brief immodest outfit image—not worn by a character, but preview panels.",
 "Halalit won’t auto-recommend.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bmagisterium\b|\biron trial\b|\bcopper gauntlet\b|\bbronze key\b|\bsilver mask\b|\bgolden boy\b/i,
 authorRe: /black|holly|clare|cassandra/i,
 tier: "flag_review",
 detail: bookNote("Magisterium (Holly Black & Cassandra Clare)", [
 "Reads largely clean but dark with okayed manipulation.",
 "Parent discretion—Halalit won’t auto-recommend."
 ], "Won’t Book Quest—parent discretion."),
 },
 {
 titleRe: /\bmarch:\s*book\b|\bmarch\b.*\bthree crowns\b/i,
 authorRe: /lewis|john/i,
 tier: "flag_review",
 detail: bookNote("March (John Lewis, graphic memoir)", [
 "Includes nakedness and adult scenes (drawn as mice)—not Halalit’s all-ages shelf.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bmary poppins\b/i,
 authorRe: /travers|p\.?\s*l/i,
 tier: "flag_review",
 detail: bookNote("Mary Poppins (P.L. Travers)", [
 "Book 1 largely clean; brief see-through child-clothing moment.",
 "Book 2: mythology about Prophet Nuh (a) and his daughters—deity/religious comfort note.",
 "Rest of series not owner-vetted—Halalit won’t auto-recommend."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: /\bmaus\b/i,
 authorRe: /spiegelman|art/i,
 tier: "flag_review",
 detail: bookNote("Maus (Art Spiegelman)", [
 "Firm no for now—Halalit won’t recommend.",
 "Holocaust memoir—dark throughout.",
 "Nudity and adult scenes even in animal metaphor art.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 },
 {
 titleRe: /\bqueenie peavy\b/i,
 authorRe: /burch|robert/i,
 tier: "flag_review",
 detail: bookNote("Queenie Peavy (Robert Burch)", [
 "Mostly fine—the protagonist and best friend smoke at one point and it isn’t called out.",
 "Halalit can’t call this fully clean—parents should decide."
 ], "Won’t Book Quest—not inappropriate."),
 },
 {
 titleRe: HUDA_F_GRAPHIC_TITLE_RE,
 authorRe: /fahmy|huda\s*fahmy/i,
 tier: "flag_review",
 detail: HUDA_F_GRAPHIC_DETAIL,
 },
 /* Owner reject reviews— Nov 2026 */
 {
 titleRe: /\bcarousel summer\b/i,
 authorRe: /gros/i,
 tier: "flag_review",
 detail: bookNote("Carousel Summer (Kathleen Gros)", [
 "LGBTQ themes.",
 "This title only—not her other books."
 ]),
 },
 {
 titleRe: /\bsmall town pride\b/i,
 authorRe: /stamper/i,
 tier: "flag_review",
 detail: bookNote("Small Town Pride (Phil Stamper)", [
 "LGBTQ themes.",
 "This title only—not his other books."
 ]),
 },
 {
 titleRe: /\bqueen bees of tybee(?: county)?\b/i,
 authorRe: /casey\s*chu|\bchu\b|panda\s*dulce/i,
 tier: "flag_review",
 detail: bookNote("The Queen Bees of Tybee County (Kyle Casey Chu)", [
 "LGBTQ themes.",
 "Panda Dulce is another name for this author; a lookup under either name hits this note.",
 "This title only."
 ]),
 },
 {
 titleRe: /\bnoah frye gets crushed\b/i,
 authorRe: /horne/i,
 tier: "flag_review",
 detail: bookNote("Noah Frye Gets Crushed (Maggie Horne)", [
 "LGBTQ themes.",
 "This title only—not her other books."
 ]),
 },
 {
 titleRe: /\btegan\s*(?:&|and)\s*sara\b/i,
 authorRe: /quin|walden|\btegan\b/i,
 tier: "flag_review",
 detail: bookNote("Tegan and Sara: Junior High (Tegan Quin, Sara Quin, Tillie Walden)", [
 "LGBTQ themes.",
 "Written by Tegan Quin and Sara Quin, drawn by Tillie Walden.",
 "This book only—not Tillie Walden's other books."
 ]),
 },
 {
 titleRe: /\bbeetle\s*(?:&|and)\s*the hollowbones\b/i,
 authorRe: /layne|aliza/i,
 tier: "flag_review",
 detail: bookNote("Beetle & the Hollowbones (Aliza Layne)", [
 "LGBTQ themes.",
 "This title only—not her other books."
 ]),
 },
 {
 titleRe: /\breal riley mayes\b/i,
 authorRe: /elliott/i,
 tier: "flag_review",
 detail: bookNote("The Real Riley Mayes (Rachel Elliott)", [
 "LGBTQ themes.",
 "This title only."
 ]),
 },
 {
 titleRe: /\bwords apart\b/i,
 authorRe: /lucido/i,
 tier: "flag_review",
 detail: bookNote("Words Apart (Aimee Lucido)", [
 "one parent is cheating on the other.",
 "This title only—not her other books."
 ]),
 },
 {
 titleRe: /\bnox winters\b|\bmidnight wolf\b|\bnox winters chronicles\b/i,
 authorRe: /hassan|rochelle/i,
 tier: "flag_review",
 detail: bookNote("Nox Winters and the Midnight Wolf (Rochelle Hassan)", [
 "the story repeatedly references the boys' mother as a young teen when she had them and their births outside marriage.",
 "Book 1 holds the series; not The Prince of Nowhere (hand-vetted separately)."
 ]),
 },
 {
 titleRe: /\bdefanged\b/i,
 authorRe: /edgmon|h\.?\s*e\.?\s*edgmon/i,
 tier: "flag_review",
 detail: bookNote("Defanged (H.E. Edgmon)", [
 "a female vampire ally is a lesbian wife.",
 "This title only—not the author's other books."
 ]),
 },
 {
 titleRe: /\blu and ren\b|\bgeozoology\b|\blirrin\b/i,
 authorRe: /hsieh|angela/i,
 tier: "flag_review",
 detail: bookNote("Lu and Ren's Guide to Geozoology (Angela Hsieh)", [
 "it is heavily implied that the grandmother had a past lesbian relationship.",
 "This graphic novel only—not the author's other books."
 ]),
 },
 {
 titleRe: /\bfresh start\b/i,
 authorRe: /galligan|gale/i,
 tier: "flag_review",
 immodestyPresent: "swimsuits_revealing",
 detail: bookNote("Fresh Start (Gale Galligan)", [
 "immodest outfits in dance scenes.",
 "Flag: discussion of women's menstrual cycles.",
 "Parents and siblings often hostile or emotionally unsafe—family-tone note.",
 "This title only—not other Babysitters Club graphic adaptations unless separately vetted.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE
 ]),
 }
 ];

 /** Advisory only— does not block the family shelf (unlike flag_review entries above). */
 var FAMILY_PORTRAYAL_NOTES = [
 {
 titleRe: /\bsmile\b/i,
 authorRe: /telgemeier|raina/i,
 detail: bookNote("Smile (Raina Telgemeier)", [
 "Schoolyard pantsing played for laughs—the victim is wearing pants under the skirt, but still preview.",
 GRAPHIC_PHYSICAL_IMMODESTY_NOTE,
 "Advisory only—Halalit still requires a graphic-novel hand-check before auto-recommend."
 ]),
 },
 {
 titleRe: GRACE_LIN_FOLKLORE_TRILOGY_TITLE_RE,
 detail: bookNote("Grace Lin folklore trilogy— family tone", [
 "Parents and relatives often unfair, cold, or emotionally unsafe—not only imperfect-family friction.",
 "No physical abuse; main plot is otherwise clean middle-grade fantasy.",
 "Preview if sustained family-as-wound bothers you."
 ]),
 },
 {
 titleRe: /\bwonder\s*light\b|\bunicorns of the mist\b/i,
 authorRe: /russell|r\.?\s*r/i,
 detail: bookNote("Wonder Light / Unicorns of the Mist (R.R. Russell)", [
 "Owner Dec 11—complex but not cold-by-default family; mother in jail (book 1), stepmother blamed Twig wrongly, warmer ties after her name is cleared.",
 "Ben’s parents: deceased herder father (book 1, off-page); queen mother polite but tyrannical in book 2.",
 "Preview negative family portrayal comfort settings—not sustained parent-bashing only."
 ]),
 },
 {
 titleRe: /\bcity of fire\b|\bcity of ice\b|\bcity of death\b|\bcity trilogy\b/i,
 authorRe: /yep|laurence/i,
 detail: bookNote("City Trilogy (Laurence Yep)— family tone", [
 "Parent negativity toward mostly absent biological family—not only imperfect-family friction.",
 "Otherwise largely clean middle-grade fantasy.",
 "Preview if sustained family-as-wound bothers you."
 ]),
 },
 {
 titleRe: /\brose legacy\b|\bqueen'?s secret\b|\brider'?s reign\b/i,
 authorRe: /george|jessica/i,
 detail: bookNote("The Rose Legacy (Jessica Day George)— family tone", [
 "Mixed—not uniform anti-family: father’s brother’s family loves her and her cousin.",
 "Maternal uncles and aunts keep rejecting her; mother is villainous and not interested in parenting.",
 "Captors include her own mother in the plot—advisory for readers who avoid harsh parent villains."
 ]),
 },
 {
 titleRe: /\btrials of morrigan crow\b|\bnevermoor:\s*the trials of morrigan crow\b/i,
 authorRe: /townsend|jessica/i,
 detail: bookNote("Nevermoor: The Trials of Morrigan Crow (Jessica Townsend, book 1)— family tone", [
 "Very negative family portrayal—not merely annoying family friction.",
 "Otherwise hand-verified clean—book 1 only; rest of series flagged separately."
 ]),
 },
 {
 titleRe: /\bamina'?s voice\b|\bamina'?s song\b|\bamina'?s picture\b/i,
 authorRe: /khan|hena\s*khan/i,
 detail: bookNote("Amina's Voice / Amina's Song (Hena Khan)— family tone", [
 "Negative family portrayal—parents clash with other parents over religious strictness; other families read as hostile or unfair toward stricter Muslim homes—not only everyday friction.",
 "Book 2 (Amina's Song): older brother's smoking addiction.",
 "Plot largely clean otherwise—Halalit won't Book Quest this line; preview before you share."
 ]),
 },
 {
 titleRe: /\bgirl and the witch'?s garden\b/i,
 authorRe: /bowman|erin/i,
 detail: bookNote("The Girl and the Witch's Garden (Erin Bowman)— family tone", [
 "Grandmother: villain seeking immortality—controls and possesses her daughter (the mother); treats the children as expendable.",
 "Mother: emotionally distant under grandmother’s influence—not the primary villain.",
 "Father: remembered as a good parent; dies in hospital from asbestos-related cancer tied to demolition work—not graphic.",
 "Advisory—not uniformly anti-family; trust and grief themes outweigh a “parents are evil” message."
 ]),
 }
 ];

 var FAMILY_PORTRAYAL_LABEL = "Family is portrayed negatively";

 /** Advisory only— stereotyping/shallow representation, not group demonization (see shelf-themes cultural_stereotype). */
 var CULTURAL_REPRESENTATION_NOTES = [
 {
 titleRe: /\bsatoko and nada\b|\bsatoko to nada\b|\bsatoko & nada\b/i,
 authorRe: /yupechika/i,
 detail: bookNote("Satoko and Nada (Yupechika)— cultural representation", [
 "Cross-cultural college roommates (Japan / Saudi Muslim)— flags shallow or inaccurate beats at times.",
 "Faith and cultural customs deserve a parent preview—not group demonization, but cultural misrepresentation notes still apply.",
 "Parent-discretion series—exclude cultural misrepresentation in Advanced recommendations settings if needed."
 ]),
 },
 {
 titleRe: /\bamina'?s voice\b|\bamina'?s song\b|\bamina'?s picture\b/i,
 authorRe: /khan|hena\s*khan/i,
 detail: bookNote("Amina's Voice / Amina's Song (Hena Khan)— cultural representation", [
 "Muslim-American community story—plot largely clean, but not a Halalit verified-clean or Book Quest pick.",
 "Parents vs parents clash over families being too religiously strict—reads as partial culture misrepresentation.",
 "Halalit won't suggest this line in Book Quest; preview before you share."
 ]),
 },
 {
 titleRe:
 /\branger'?s apprentice\b|\bruins of gorlan\b|\bburning bridge\b|\bicebound land\b|\bbattle for skandia\b|\bsorcerer in the north\b|\bsiege of macindaw\b|\berak'?s ransom\b|\bkings of clonmel\b|\bhalt'?s peril\b|\bempire of nihon-ja\b|\bthe emperor of nihon-ja\b|\blost stories\b|\broyal ranger\b/i,
 authorRe: /flanagan|john/i,
 detail: bookNote("Ranger's Apprentice (John Flanagan)— cultural misrepresentation", [
 "Some cultural misrepresentation or shallow portrayals of some peoples.",
 "Does not demonize an entire race, religion, or ethnicity, and does not portray anyone as less intelligent for having a different culture.",
 "Preview if those portrayals matter to your readers—not a blanket family-shelf ban."
 ]),
 },
 {
 titleRe:
 /\bwundersmith\b|\bthe calling of morrigan crow\b|\bhollowpox\b|\bthe hunt for morrigan crow\b|\bsilverborn\b|\bgingerbread\b.*\bmorrigan crow\b/i,
 authorRe: /townsend|jessica/i,
 detail: bookNote("Nevermoor (Jessica Townsend, books 2+)— cultural misrepresentation", [
 "Israfel angel beat—misrepresentation of Muslim beliefs.",
 "Books 2+ also add LGBTQ storylines that increase through the rest of the series.",
 "Book 1 (The Trials of Morrigan Crow) is hand-verified clean separately—preview these volumes before sharing."
 ]),
 }
 ];

 var CULTURAL_REPRESENTATION_LABEL = "Cultural misrepresentation";

 /**
 * Hand-verified clean but pro-colonial / dated portrayals—Bookcheck caution; not the won't-recommend list.
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, detail: string}>}
 */
 var PRO_COLONIAL_CAUTION_NOTES = [
 {
 titleRe: LITTLE_HOUSE_SERIES_TITLE_RE,
 authorRe: /wilder|laura\s*ingalls/i,
 detail: bookNote("Little House books (Laura Ingalls Wilder)", [
 "Hand-verified clean on Halalit's core content rules.",
 "If reading this series, keep in mind the pro-colonial narrative—especially portrayals of Native Americans, with scattered dated portrayals of African Americans.",
 "Halalit won't suggest it in Book Quest; you can still look it up here before you share."
 ]),
 },
 {
 titleRe: /\ba little princess\b|\blittle princess\b/i,
 authorRe: /burnett/i,
 detail: bookNote("A Little Princess (Frances Hodgson Burnett)", [
 "Parent discretion—pro-colonial narrative flag still applies.",
 "Imperial or colonial framing treated as natural or good—preview before you share."
 ]),
 },
 {
 titleRe: /\bthe secret garden\b|\bsecret garden\b/i,
 authorRe: /burnett/i,
 detail: bookNote("The Secret Garden (Frances Hodgson Burnett)", [
 "Parent discretion—pro-colonial narrative flag still applies.",
 "Imperial or colonial framing treated as natural or good—preview before you share."
 ]),
 }
 ];

 var PRO_COLONIAL_CAUTION_LABEL = "Pro-colonial narrative (read with care)";

 /**
 * Advisory only— on-page Christian faith or gratitude in realistic classics; not fantasy deity/mythology.
 * Suppresses generic catalog deity-comfort on the same hand-checked title.
 */
 var FAITH_IN_STORY_NOTES = [
 {
 titleRe: /\bheidi\b/i,
 authorRe: /spyri|johanna/i,
 detail: bookNote("Heidi (Johanna Spyri)— faith in the story", [
 "Main and side characters read as Christian; gratitude, prayer, and church life appear in the classic text (Alm-Uncle’s return to faith, Clara’s household, and similar beats).",
 "The plot is not centered on Bible study or preaching—it is not fantasy gods, mythology treated as real, or a worship-Jesus deity plot.",
 "Halalit still recommends; preview if your family skips on-page Christian faith in otherwise clean stories."
 ]),
 },
 {
 titleRe: /\becho mountain\b/i,
 authorRe: /wolk|lauren/i,
 detail: bookNote("Echo Mountain (Lauren Wolk)— faith in the story", [
 "Characters read as Christian; church attendance appears.",
 "The novel is not centered on Bible study, preaching, or fantasy gods—it is realistic historical fiction, not deity/mythology fantasy."
 ]),
 }
 ];

 var FAITH_IN_STORY_LABEL = "Christian faith in the story (not deity/mythology)";

 /**
 * Advisory only— kid-facing books with a beat parents may want to preview first (not a hard ban).
 * @type {Array<{titleRe: RegExp, authorRe?: RegExp, detail: string}>}
 */
 var PARENT_NOTES = [
 {
 titleRe: /\bwonder\b/i,
 authorRe: /palacio|r\.?\s*j\.?\s*palacio/i,
 detail: bookNote("Wonder (R.J. Palacio)— notes for parents", [
 "Passing mention or two: the father was married to his first wife, had a relationship with another unmarried woman, and when her baby was on the way was about to marry her.",
 "Owner unsure how much younger kids will catch the meaning—preview that beat if your readers are young.",
 "This family-situation beat is why Halalit parks it off Book Quest—not the gross humor or jokey “boyfriend” insult (those are flagged separately in the hand note).",
 "Hand-verified mostly clean otherwise—not a won’t-recommend flag."
 ]),
 },
 {
 titleRe: /\bgrace of wild things\b/i,
 authorRe: /fawcett|heather/i,
 detail: bookNote("The Grace of Wild Things (Heather Fawcett)— notes for parents", [
 "A married side character dates the witch—no adult content implied on the page.",
 "Otherwise clean middle-grade fantasy."
 ]),
 }
 ];

 var PARENT_NOTE_LABEL = "Notes for parents";

 /**
 * Owner handwritten category notes. The boxes always show on Bookcheck.
 * Add sentences under a title when you have them. Empty boxes stay up until then.
 * The scan does not write Positive representation.
 * Keys: positiveRepresentation, language (foul/harsh), violence, romance— each a list of sentences.
 */
 var CATEGORY_CLARIFYING_LABELS = {
 positiveRepresentation: "Positive representation",
 language: "Foul and harsh language",
 violence: "Violence and scariness",
 romance: "Romance",
 familyNegativity: "Family and parents",
 };

 var CATEGORY_CLARIFYING_ORDER = [
 "positiveRepresentation",
 "language",
 "violence",
 "romance",
 "familyNegativity"
 ];

 var CATEGORY_CLARIFYING_NOTES = [
 {
 titleRe: /\ba big guy took my ball\b/i,
 authorRe: /willems|mo/i,
 positiveRepresentation: [
 "A misunderstanding is solved peacefully; Gerald and Piggie learn not to judge by appearances alone."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "No scary violence—a whale is mistaken for a ball thief; Gerald briefly plans to stand up for Piggie, but there is no fight.",
 "Brief worry for an innocent whale; everything resolves calmly."
 ],
 romance: ["No romantic storyline."],
 familyNegativity: [
 "Family and parents are not on the page.",
 " Gerald and Piggie’s friendship stays positive and supportive throughout."
 ],
 },
 {
 titleRe: /\bdon'?t let the pigeon drive the bus\b|\bpigeon drive the bus\b/i,
 authorRe: /willems|mo/i,
 positiveRepresentation: [
 "Breaks the fourth wall—readers are asked to help the bus driver by telling the pigeon “no,” which models listening and playful boundaries."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary peril—the pigeon pleads and wheedles; nothing graphic."],
 romance: ["No romantic storyline."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No anti-family message in the bus-driver framing."
 ],
 },
 {
 titleRe: /\bshould i share my ice cream\b/i,
 authorRe: /willems|mo/i,
 positiveRepresentation: [
 "Gerald wrestles with whether to share his ice cream before it melts—models deciding in time and choosing generosity with a friend."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary content."],
 romance: ["No romantic storyline."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "Gerald and Piggie’s friendship stays positive; sharing lands as kindness, not guilt."
 ],
 },
 {
 titleRe: /\brunny babbit\b/i,
 authorRe: /silverstein|shel/i,
 positiveRepresentation: [
 "Funny, clean spoonerism poetry—often slice-of-life beats that emphasize friendship and warm family moments.",
 "No immodest dress in the Runny Babbit series."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Whimsical scariness only—Runny Babbit sometimes worries someone might eat him; played for laughs, not graphic peril."
 ],
 romance: [
 "No human-style dating.",
 "Silly food gags only—e.g. he “marries” buttery noodles and kisses them, and one poem mentions going dancing with another rabbit; no kissing, hugging, or romance beats with a real interest."
 ],
 familyNegativity: [
 "Slice-of-life family moments; nothing negative about family or parents."
 ],
 },
 {
 titleRe: /\bput me in the zoo\b/i,
 authorRe: /lopshire|robert/i,
 positiveRepresentation: [
 "Two children try to help the big spotted creature learn where he can belong—the arc ends with him finding a circus home that fits him."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary content."],
 romance: [
 "No romantic storyline.",
 "Circus ending—the creature joins the circus by the close; no human immodesty on the page; preview if your family skips circus settings."
 ],
 familyNegativity: [
 "Family and parents are not a focus.",
 "No negative family message—the kids are friendly helpers."
 ],
 },
 {
 titleRe: /\bbrown bear,?\s*brown bear\b|\bbrown bear\b.*\bwhat do you see\b/i,
 authorRe: /martin|carle|bill|eric/i,
 positiveRepresentation: [
 "Very young children's book—bold visuals and real-life animal names in a simple repeating pattern.",
 "Good for toddlers and early preschoolers learning colors and animals."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary content."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—call-and-response between animals and the teacher only."
 ],
 },
 {
 titleRe: /\bdiary of a worm\b/i,
 authorRe: /cronin|doreen/i,
 positiveRepresentation: [
 "Humorous school-and-home diary voice—a kid-worm’s everyday worries and jokes, not a moral lecture."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions."],
 violence: [
 "No scary violence or peril—gentle picture-book humor only.",
 "No fantasy magic or religious-belief focus in owner recall."
 ],
 romance: [
 "No romantic storyline or immodesty on the page in owner recall."
 ],
 familyNegativity: [
 "Family representation reads good—worm’s family is present and not written as a negative portrayal."
 ],
 },
 {
 titleRe: /\bthe giving tree\b|\bgiving tree\b/i,
 authorRe: /silverstein|shel/i,
 positiveRepresentation: [
 "Promotes sacrificing for someone you love and a kind of unconditional love—not without sympathy for what the tree gives up.",
 "Readers who dislike one-sided sacrifice tales may still want to preview the fable’s moral."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary content."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "The boy eventually wants tree wood for a home for his own family—that reads as some positive family motivation.",
 "Parents and wider family ties are not developed on the page beyond that home beat—no anti-family message."
 ],
 },
 {
 titleRe: /\bgoodnight moon\b/i,
 authorRe: /brown|margaret\s*wise/i,
 positiveRepresentation: [
 "Sweet bedtime picture book—a calm good-night routine, saying good night to things around the room."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary content."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family and parents are not a focus on the page.",
 "No negative family message—the tone is gentle bedtime comfort."
 ],
 },
 {
 titleRe: /\brunaway bunny\b/i,
 authorRe: /brown|margaret\s*wise/i,
 positiveRepresentation: [
 "Sweet picture-book fable—the child imagines running away in playful forms; the tone stays gentle and comforting."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary content."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Mother and child are the whole story—the mother promises to find and care for him wherever he goes.",
 "Always-there parental love is the moral; no cruel, distant, or anti-family parenting."
 ],
 },
 {
 titleRe: /\blove you forever\b/i,
 authorRe: /munsch|robert/i,
 positiveRepresentation: [
 "Warm picture book—no matter how old the child grows, the parent–child bond still matters.",
 "The tone is loving promise, not pity or treating grown children as babies to belittle."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary content."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Mother and son through life stages—the refrain is steady love as he grows.",
 "Always your parents’ child is framed as enduring care, not a deprecatory “you’ll always be a baby in my eyes” joke."
 ],
 },
 {
 titleRe: /\bwhere the wild things are\b/i,
 authorRe: /sendak|maurice/i,
 positiveRepresentation: [
 "After roaring through his anger, the boy misses home and his mother and sails back—cooling down matters more than staying wild."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Fantasy scariness: large wild creatures look monstrous and the boy is their king—some young readers may flinch at the faces.",
 "No real violence or threats—the creatures do not hurt or hunt him; tone is dreamlike, not horror."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "He gets upset with his mother at the start—the story treats his misbehavior as the problem, not parenting as bad.",
 "He returns hungry for supper still loved—no anti-mother or anti-family message."
 ],
 },
 {
 titleRe: /\bthe lorax\b|\blorax\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Fantastical children’s fable urging care for the environment—greed and ruin are warned against; stewardship and hope still land.",
  "The moral is pro-environment, not grim nihilism—even when the landscape looks bleak, a seed of renewal remains."
 ],
 language: [
  "No foul or harsh language in owner recall.",
  "Owner Dec 11 pass—no racist terms and no alcohol or drug focus."
 ],
 violence: [
  "Emotional scariness: polluted skies, chopped Truffula trees, and a lonely wasteland—environmental loss, not gory violence.",
  "No graphic death or bodily harm on the page—sadness and empty land may worry sensitive young readers."
 ],
 romance: ["No romantic storyline or immodesty in owner Dec 11 pass."],
 familyNegativity: [
 "Family and parents are not a focus.",
 "No negative family message—the conflict is industry versus nature, not anti-family."
 ],
 },
 {
 titleRe: /\byertle the turtle\b|\byertle the turtle and other stories\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Dr. Seuss story collection with playful morals—stacking turtles, fairness gags, and other classic beats."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: [
  "Cartoon scariness at most—a rabbit faces a bear who wants to eat him and tricks his way free; not graphic predator horror.",
  "Other stories use silly peril and comeuppance—preview very sensitive readers if needed."
 ],
 romance: ["No romantic storyline or immodesty in owner recall."],
 familyNegativity: [
  "Not an anti-parent book in owner recall.",
  "Parents and family are not framed as villains."
 ],
 },
 {
 titleRe: /\bdr\.?\s*seuss'?s sleep book\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Soothing bedtime picture book—cheers children settling down and sleeping at a healthy pace.",
  "Gentle, drowsy rhythm meant to calm, not frighten."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: ["No violence or scary peril in owner recall—quiet yawns and sleepiness only."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Not an anti-parent book in owner recall.",
  "No negative family or parenting message."
 ],
 },
 {
 titleRe: /\bgreat day for up\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Upbeat morning energy—getting up, moving, and being productive in a playful Dr. Seuss way.",
  "Similar soothing-to-active tone as other Seuss read-alouds, but focused on rising and going."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: ["No violence or scary peril in owner recall."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "No anti-parent or anti-family message in owner recall.",
  "Parents are not portrayed as villains."
 ],
 },
 {
 titleRe: /\bbartholomew and the oobleck\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Cautionary fable—meddling with nature backfires; the king admits wrong and seeks a fix.",
  "Can read as pro-stewardship or light environmentalism—don’t conjure what the sky was never meant to hold."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: [
  "Cartoon disaster stakes—green oobleck falls like super-sticky glue rain; people and things get stuck.",
  "Someone tries eating oobleck and his mouth glues shut—he can still breathe; not body-horror gore in owner recall."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "No anti-parent message—the king’s folly is the problem, not family as a theme.",
  "Bartholomew is a brave child voice; not an anti-family story."
 ],
 },
 {
 titleRe: /\bmarvin k\.?\s*mooney\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Silly rhyming momentum—playful urgency to get Marvin moving without a grim lesson."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: ["No violence or scary peril—just comic repetition."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Marvin is told to go somewhere not spelled out—not a “leave your family forever” vibe in owner recall.",
  "No anti-family or anti-parent message."
 ],
 },
 {
 titleRe: /\bin a people house\b/i,
 authorRe: /seuss|geisel|eastman/i,
 positiveRepresentation: [
  "Cat and mouse friends name household objects—a cheerful early-reader tour of everyday stuff."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: [
  "Mild cartoon chase when the people come home—the bird and mouse guests are shooed out of the house.",
  "Not animal-abuse horror in owner recall—more slapstick escape than hurt."
 ],
 romance: ["No romantic storyline or immodesty in owner recall."],
 familyNegativity: [
  "Human family returns to their house—the moment is not an anti-parent sermon.",
  "No negative family message in owner recall."
 ],
 },
 {
 titleRe: /\bchicka chicka boom boom\b/i,
 authorRe: /martin|archambault|ehlert/i,
 positiveRepresentation: [
  "Alphabet letters race up a coconut tree—silly, catchy early-literacy fun for toddlers and preschoolers."
 ],
 language: ["No foul or harsh language or insults in owner Dec 10 pass."],
 violence: [
  "Letters tumble in a cartoon bump—“boom boom” is playful, not injury horror.",
  "No scary violence or peril beyond slapstick alphabet chaos."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Family and parents are not on the page.",
  "No anti-family message."
 ],
 },
 {
 titleRe: /\bthe sneetches\b|\bsneetches and other stories\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "The Sneetches learn star-bellied snobbery was pointless—acceptance beats cliques.",
  "Classic Seuss moral fables in one collection—see individual stories for tiny preview beats."
 ],
 language: [
  "No foul or harsh language or insults in owner recall.",
  "Owner Dec 11 pass—no racist terms and no alcohol or drug focus."
 ],
 violence: [
  "Mild cartoon menace in companion stories (e.g. Sylvester McMonkey McBean’s machine)—silly peril, not gore.",
  "Preview very sensitive readers if a story beat feels too dark."
 ],
 romance: ["No romantic storyline or immodesty in owner Dec 11 pass."],
 familyNegativity: [
  "Not an anti-parent book in owner recall.",
  "No negative family or parenting message."
 ],
 },
 {
 titleRe: /\bthe king'?s stilts\b|\bking'?s stilts\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "A busy king needs play and stilts to stay kind—joy and balance matter.",
  "When the stilts are stolen he grows stern; getting them back restores warmth."
 ],
 language: [
  "No foul or harsh language or insults in owner Dec 10 pass.",
  "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ],
 violence: [
  "Low stakes—no battles; the king’s gloom is emotional, not violent.",
  "A young hero helps recover the stilts—gentle adventure tone."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Not an anti-parent story—adults can be wrongheaded but are not bashed as a theme.",
  "No negative family message in owner recall."
 ],
 },
 {
 titleRe: /\bfox in socks\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: ["Tongue-twister teamwork—rhyme speed-run fun for read-aloud practice."],
 language: [
  "No foul or harsh language or insults in owner Dec 10 pass.",
  "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ],
 violence: ["No violence or scary peril—just comic pacing."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Not an anti-parent book in owner recall.",
  "No negative family message."
 ],
 },
 {
 titleRe: /\bhorton hears a who\b|\bhorton hears a who!\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Horton protects tiny Whos—patience, loyalty, and “a person’s a person no matter how small.”"
 ],
 language: [
  "No foul or harsh language or insults in owner Dec 10 pass.",
  "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ],
 violence: [
  "Mild peril—monkeys and kangaroos harass Horton and threaten the clover; no graphic harm.",
  "Boiling the speck is talked about but averted—preview if cruelty-to-Horton tone worries you."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Not an anti-parent book—community adults include bullies, not family villains.",
  "No anti-family message in owner recall."
 ],
 },
 {
 titleRe: /\bi can read with my eyes shut\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Cheerful nudge that reading opens worlds—playful hype for new readers."
 ],
 language: [
  "No foul or harsh language or insults in owner Dec 10 pass.",
  "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ],
 violence: ["No violence or scary peril in owner recall."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Not an anti-parent book in owner recall.",
  "No negative family message."
 ],
 },
 {
 titleRe: /\boh, the places you'?ll go\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Encouragement to step out, try, and keep moving through life’s ups and downs.",
  "Graduation-gift tone—hope-forward, not grim."
 ],
 language: [
  "No foul or harsh language or insults in owner Dec 10 pass.",
  "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ],
 violence: [
  "Emotional slumps and “waiting” stretches—life feels hard sometimes, not violent.",
  "No scary violence or bodily harm in owner recall."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Not an anti-family book—the journey is solo-adventure framed, not parent-bashing.",
  "No negative family message in owner recall."
 ],
 },
 {
 titleRe: /\bone fish two fish red fish blue fish\b|\bone fish, two fish\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: ["Silly creature parade—early-reader rhyme and imagination sparks."],
 language: [
  "No foul or harsh language in owner recall.",
  "Owner Dec 11 pass—no racist terms and no alcohol or drug focus."
 ],
 violence: [
  "Cartoon bullying—a vignette has two fish picking on a third; playful meanness, not gory harm.",
  "Other spreads are absurd creature gags without scary violence."
 ],
 romance: [
  "No romantic storyline in owner Dec 11 pass.",
  "Modest cartoon art—a little boy stands in the shower with only the upper half shown.",
  "A little boy in boxing shorts does friendly boxing with a fantastical creature—not romance."
 ],
 familyNegativity: [
  "Family and parents are not a focus.",
  "No anti-family message."
 ],
 },
 {
 titleRe: /\bthe cat in the hat comes back\b|\bcat in the hat comes back\b/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Mess gets undone before Mother returns—responsibility and cleanup win."
 ],
 language: [
  "No foul or harsh language or insults in owner Dec 10 pass.",
  "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ],
 violence: [
  "Comic chaos—pink snow spreads; cleanup escalates but stays cartoon.",
  "No scary violence in owner recall."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Mother is away, not mocked—the kids worry about the mess, not hating parents.",
  "No anti-family message."
 ],
 },
 {
 titleRe: /\bthe cat in the hat\b(?!\s+comes back)|\bcat in the hat\b(?!\s+comes back)/i,
 authorRe: /seuss|geisel/i,
 positiveRepresentation: [
  "Wild visitor on a rainy day—mischief, then cleanup before Mother gets home."
 ],
 language: [
  "No foul or harsh language or insults in owner Dec 10 pass.",
  "Owner is still spot-checking Dr. Seuss for outdated racist terms catalog-wide; none flagged in this book yet."
 ],
 violence: [
  "Cartoon mischief—balancing stunts and mess; Thing One and Thing Two run wild but do not hurt the kids.",
  "Not horror—preview if chaos overload bothers very young readers."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
  "Mother is trusted authority—the story ends with hiding evidence of mess, but not anti-parent preaching.",
  "No sustained family-bashing in owner recall."
 ],
 },
 {
 titleRe: /\bbook scavenger\b|\bunbreakable code\b|\balcatraz escape\b/i,
 authorRe: /bertman|chambliss/i,
 positiveRepresentation: [
  "Puzzle-hunt mysteries—bookish adventure, friendship, and clever ciphers across San Francisco and beyond."
 ],
 language: ["No foul or harsh language or insults in owner Dec 10 pass."],
 violence: [
  "Mystery-adventure peril—chases, puzzles, and tension; not graphic gore in owner recall.",
  "Preview if your reader dislikes kidnapping-adjacent stakes."
 ],
 romance: ["No romantic storyline in owner Dec 10 pass."],
 familyNegativity: [
  "Light friction about moving and parents’ choices—not sustained parent-bashing.",
  "Families are present; see hand note for tone."
 ],
 },
 {
 titleRe: /\bunicorn quest\b|\bsecret in the stone\b|\bfire in the star\b/i,
 authorRe: /benko|kamilla/i,
 positiveRepresentation: [
  "Sister heroines in a magical artisan world—courage, craft, and loyalty across three books."
 ],
 language: ["No foul or harsh language or insults in owner Dec 10 pass."],
 violence: [
  "Fantasy adventure stakes—magical threats and battles; preview intensity for younger readers.",
  "Unicorn-and-spell fantasy throughout—Book Quest includes when magic is allowed."
 ],
 romance: ["No romantic storyline in owner Dec 10 pass."],
 familyNegativity: [
  "Family bonds drive the plot—not an anti-parent series in owner recall.",
  "See hand note for sister and parent relationships."
 ],
 },
 {
 titleRe:
 /\bedgar\b.*\ballen\b.*\bpoe\b|\bedgar and allen poe\b|\bthe tell-tale start\b|\bthe pet and the pendulum\b|\bonce upon a midnight eerie\b/i,
 authorRe: /mcalpine|gordon/i,
 positiveRepresentation: [
  "Twin-boy mystery adventures with macabre-humor nods to Poe—clever puzzles and sibling teamwork."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug focus in owner recall."],
 violence: [
  "Spooky-funny stakes—not graphic gore in owner recall; preview if your reader dislikes creepy mystery tone."
 ],
 romance: [
  "No immodesty in owner recall.",
  "Owner is unsure whether a fictional Poe twin has a crush on Emily Dickinson—if present, it reads as light kid mystery, not a romance arc."
 ],
 familyNegativity: [
  "Family and parents are not an anti-family focus in owner recall.",
  "No sustained parent-bashing tone flagged."
 ],
 },
 {
 titleRe: /\btwo bad ants\b/i,
 authorRe: /van allsburg|chris/i,
 positiveRepresentation: [
 "After house misadventures, the ants choose to return home to their colony and queen—home still matters."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Mild peril, not graphic—two ants explore a human house by mistake.",
 "Near-drowning scare in a cup of hot tea or coffee.",
 "They enter an electric outlet’s holes—shock peril, not gory harm on the page."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Colony and queen read as home—the story ends with longing to return, not rejecting family.",
 "The art anthropomorphizes worker ants as boys; real ant biology differs—that is illustrative whimsy, not a science lesson."
 ],
 },
 {
 titleRe: /\bthe giraffe and the pelly and me\b|\bgiraffe and the pelly and me\b/i,
 authorRe: /dahl|roald/i,
 positiveRepresentation: [
 "Friendship and working hard together—the giraffe, pelican, and monkey build a window-washing team and stick with it.",
 "Substance use is not promoted—the benefactor smokes; see hand-check note."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Mild peril, not super graphic—a robber is caught in the pelican’s beak and shoots a bullet through it.",
 "Whimsical animal magic on the page—talking giraffe, pelican, and monkey; stretch-neck and endless-beak gifts; not real-world religion or belief."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family and parents are not a focus.",
 "No negative family message in owner recall."
 ],
 },
 {
 titleRe: /\bjinx\b|\bjinx'?s magic\b|\bjinx'?s fire\b/i,
 authorRe: /blackwood|sage/i,
 positiveRepresentation: [
 "Friendship and loyalty carry the trilogy—Jinx and his allies stand by one another through curses and war.",
 "Fantastical pro-environment thread—his tree-speaking gift ties him to the Urwald; the forest and its people matter.",
 "Substance use is not promoted in owner recall."
 ],
 language: [
 "Swearing may be implied in tone at times—no specific harsh words linger on the page in owner recall."
 ],
 violence: [
 "Preview: fantasy peril across three books—sensitive readers may want an adult alongside; not mature-rated gore.",
 "Parental loss: Jinx’s parents die; a stepfather abandons him in the woods believing he is cursed.",
 "Death and return: in book 1 Jinx sort of dies twice—not graphic; he revives when his drained empathy gift is restored.",
 "Dark magic: “bottled deaths” and death-implied power—vague, not spelled out as graphic killing on the page.",
 "Villain peril: Jinx stops the main antagonist through confusing magic; he turns another attacker into a tree mid-attack.",
 "Past massacre: the chief villain killed many people off-page; a man cries “Rattling bones” when a companion is reduced to bones that may chase him—not a long gore scene.",
 "Werewolf beat: a werewolf ally is on a clock, resisting the urge to eat people.",
 "Forest war: trees summon an ogre or troll horde against would-be loggers; book 3 leans into war tone with rooted trees fighting back—not framed as mature war crimes.",
 "Body horror lite: Jinx must rescue his teacher’s eyeball; the teacher later reforms around it—confusing and odd, not super graphic; reforms naked but no detail, and Jinx gives him a blanket.",
 "Curse peril: a girl must answer every question; a friend’s people dine with a corpse almost like worship—preview squeamish readers."
 ],
 romance: [
 "Not the main plot, but present—crushes, someone called out on a crush, and one moment that implies kissing.",
 "Nothing beyond that in owner recall—no adult romance or immodesty."
 ],
 familyNegativity: [
 "Heavy family strain—Jinx loses his parents; a stepfather abandons him; the girl lead’s mother clashes with her and her father is absent; her grandmother’s curse shapes her life.",
 "Mixed: not uniformly anti-family—bonds and allies matter—but biological and stepfamily hurt is central; preview before sharing with children who fixate on parent cruelty or abandonment."
 ],
 },
 {
 titleRe: /\becho mountain\b/i,
 authorRe: /wolk|lauren/i,
 positiveRepresentation: [
 "Heavily family-positive—the plot turns on keeping the family together on the mountain.",
 "Great Depression aftermath shapes their homestead—real economic hardship as lived history, not a sudden scary set piece."
 ],
 language: ["No foul or harsh language in owner recall."],
 violence: [
 "Preview: emotional and medical peril—weave through the story; sensitive readers may want an adult alongside.",
 "Father’s injury: a felled tree strikes him while he shields his daughter; he falls into a coma.",
 "Recovery dread: for a time it is unclear whether he will wake.",
 "Daughter’s distress: she pranks her sister with a snake and later uses bees near her father—desperate attempts to stir him, not plotted to permanently harm anyone.",
 "Medical crisis: she considers using a hot chisel to help a woman who seems infested with maggots—a frightened improvisation in an emergency; the book does not treat her as cruel or mentally unhinged."
 ],
 romance: [
 "A hint of an age-peer crush may land for some readers—no kissing, hugging, or physical romance on the page in owner recall."
 ],
 familyNegativity: [
 "The story centers on her family and her comatose father in particular.",
 "Mother and daughter clash at times; mother apologizes for not always understanding.",
 "The protagonist answers with empathy—even when parents are imperfect, the book does not use that to portray mothers or fathers as bad."
 ],
 },
 {
 titleRe: /\bheidi\b/i,
 authorRe: /spyri|johanna/i,
 positiveRepresentation: [
 "Celebrates life in nature, mountain community, deep friendship, and family love.",
 "Wheelchair use and blindness appear among people who are cared for and valued—not pity plots."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Mild scariness—Peter is rude to goats; Heidi sleepwalks and neighbors mistake her for a ghost.",
 "No graphic violence."
 ],
 romance: [
 "No romantic storyline.",
 "Heidi is a young child, not a teen; she runs on the mountain in a dress without trousers in the period setting—not played as immodesty or romance."
 ],
 familyNegativity: [
 "Mixed opening—Heidi is an orphan; her aunt resents caring for her and sends her to her grandfather; aunt and grandfather dislike each other.",
 "Grandfather is seen as rough at first but treats Heidi with steady kindness; Clara’s household and Heidi’s mountain ties read warmly overall."
 ],
 },
 {
 titleRe: /\bthe last bear\b|\blast bear\b/i,
 authorRe: /gold|hannah/i,
 positiveRepresentation: [
 "Models empathy for wild animals and Arctic conservation—a girl bonds with the last polar bear she meets on her father’s research island."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Serious scariness, not graphic—the girl is in real danger while traveling with a polar bear.",
 "Preview for readers anxious about animal peril or cold-climate survival stakes."
 ],
 romance: ["No romantic storyline."],
 familyNegativity: [
 "The girl secretly tries to transport the bear by boat without telling anyone, including her father—brief trust tension, not a negative family portrait.",
 "Father and daughter are otherwise caring; the conflict is the secret choice, not neglect or cruelty."
 ],
 },
 {
 titleRe: /\ba wolf called wander\b|\bwolf called wander\b/i,
 authorRe: /parry|rosanne/i,
 positiveRepresentation: [
 "Told from a wolf’s point of view—gives readers insight into wild-wolf life, migration, and the natural world."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Serious wild peril, not super graphic—a human pursues the pack with a gun; they are driven off their land.",
 "The father is killed by a rival pack; the mother’s fate is unknown—preview for readers upset by animal death or separation."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "The wolf family loves and protects one another on the page.",
 "Separation is permanent and sad—siblings scatter rather than a negative portrayal of family bonds."
 ],
 },
 {
 titleRe: /\ba whale of the wild\b|\bwhale of the wild\b/i,
 authorRe: /parry|rosanne/i,
 positiveRepresentation: [
 "Told from an orca’s point of view; the pod faces environmental disaster and human harm with empathy for wild animals."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Emotional scariness, not graphic violence—a stillborn orca calf, separation from the pod, and peril tied to boats and human activity.",
 "No physical fights or gory harm on the page; preview for readers upset by animal loss or eco peril."
 ],
 romance: ["No romantic storyline."],
 familyNegativity: [
 "Centered on an orca family group that cares for one another.",
 "No anti-family message; bond and reunion themes outweigh the separations."
 ],
 },
 {
 titleRe: /\brainbow fish\b(?!\s+(?:to|and)\b)/i,
 authorRe: /pfister|marcus/i,
 positiveRepresentation: [
 "Sharing what you have can help you feel more content—the Rainbow Fish gives away his shiny scales and finds peace with his school."
 ],
 language: ["No foul or harsh language."],
 violence: ["No scary violence or peril—the conflict is loneliness and vanity, resolved through generosity."],
 romance: [
 "No romantic storyline, dating, or immodesty.",
 "No LGBTQ themes on the page—the word “rainbow” names the fish’s colorful scales only, not pride or identity symbolism; the title alone sometimes gets misunderstood."
 ],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—fish friends and sharing, not parent conflict."
 ],
 },
 {
 titleRe: /\bthe very busy spider\b|\bvery busy spider\b/i,
 authorRe: /carle|eric/i,
 positiveRepresentation: [
 "Persistence and hard work—the spider keeps building its web until the job is done, even when others invite it to play.",
 "Touch-and-feel board book—tactile web on the page rewards little hands while the story repeats the busy-spider refrain."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "No scary violence—nothing frightening, threatening, or perilous for little listeners.",
 "Gentle farm-animal invitations to play while the spider keeps working; no chases, bites, predators, or injury in owner recall."
 ],
 romance: ["No romantic storyline or immodesty—animal characters only."],
 familyNegativity: [
 "Human family and parents are not on the page.",
 "No negative family message—barnyard animals only, not an anti-family story."
 ],
 },
 {
 titleRe: /\bspark\b/i,
 authorRe: /baron|chris/i,
 positiveRepresentation: [
 "Pro-environment middle-grade story—family and community navigate living with the land after disaster.",
 "Stewardship and resilience after wildfire loss frame the verse novel."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Emotional scariness, not gory—a wildfire hits their forest home and they lose the house for a time.",
 "Natural-disaster peril without graphic harm on the page—preview anxious readers."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Father is imperfect under financial stress—he fears losing his job and ability to support the family.",
 "Not an anti-parent message in owner recall—worry and strain, not cruelty or villain parents."
 ],
 },
 {
 titleRe: /\bseekers of the (?:wild )?realm\b|\blegend of the realm\b/i,
 authorRe: /ott|alexandra/i,
 positiveRepresentation: [
 "Book 1: the heroine becomes the first girl Seeker in a field men have treated as theirs—gatekeeping is “this isn’t women’s work,” not cruelty toward women as people.",
 "Book 2: most male Seekers (not her father or her partner) learn to admit they misjudged her; perseverance and earned trust carry the arc."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Adventure peril without graphic gore—invasion, enslaved animals, and magical fights across both books.",
 "Book 1: rocks thrown through a window—people unharmed; younger sister has asthma-like breathing trouble treated with flower-medicine paste instead of an inhaler.",
 "Book 2: magical illness parallels COVID-style spread; the author notes coronavirus at the end—preview readers still raw from pandemic years.",
 "Main villain dies toward the end of book 2—not described as graphic violence on the page."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Pro-parent tone in owner recall—Mama and Papa are not cruel villains.",
 "Book 1: parents do not grasp the full crisis partly because the heroine keeps secrets; strain without “enemy parent” framing.",
 "Book 2: her father and Seeker partner trust her; other male Seekers’ distrust is workplace sexism, not family rejection."
 ],
 },
 {
 titleRe: /\blittle engine that could\b|\bthe little engine that could\b/i,
 authorRe: /piper|watty/i,
 positiveRepresentation: [
 "Believing in yourself—“I think I can” carries a small engine up a hill when bigger engines refuse."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "No scary violence or peril—gentle picture-book stakes only.",
 "Anthropomorphic talking trains imply light fantasy; magic is not named outright on the page."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—encouragement and teamwork among engines."
 ],
 },
 {
 titleRe: /\bspark\b/i,
 authorRe: /durst|sarah\s*beth/i,
 positiveRepresentation: [
 "Standing up for the land and for people hurt by power—the heroine challenges a corrupt politician who won’t admit an environmentally destructive, inhumane practice.",
 "Caring families still matter, even when they fumble—friendship and storm-beast bond courage carry the story."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Serious scariness, not gory on the page—the lightning-relay tradition triggers environmental disasters (tornadoes and more).",
 "An underclass population dies in large numbers about every year because of the relay—preview sensitive readers.",
 "Lightning harvest and political danger raise stakes; not mature-rated gore in owner recall."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Protagonist’s parents are loving but often misunderstand her and have a hard time siding with her against the main villain.",
 "Best friend’s parents are cold toward the friend—not only everyday friction.",
 "Advisory family strain—caring but failing to show up when it counts; preview in Book Quest if you exclude negative family portrayal."
 ],
 },
 {
 titleRe: /\bharold and the purple crayon\b|\bharold\b.*\bpurple crayon\b/i,
 authorRe: /johnson|crockett/i,
 positiveRepresentation: [
 "Whimsical imagination—a boy draws his adventure with a magic purple crayon and always finds his way back home.",
 "Home still matters at the end of the journey."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "No scary violence or mature peril—mild picture-book adventure only.",
 "What he draws with the crayon reads as light fantasy magic, not real-world religion or belief."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—Harold’s arc ends safely at home."
 ],
 },
 {
 titleRe: /\bthe going to bed book\b|\bgoing to bed book\b/i,
 authorRe: /boynton|sandra/i,
 positiveRepresentation: [
 "Bedtime routines can feel fun—brushing teeth, pajamas, and rocking to sleep on the boat are gentle, silly wind-down beats."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary peril—cozy bedtime aboard a ship."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family and parents are not a focus; animals go through bedtime together.",
 "No negative family message—calm good-night tone only."
 ],
 },
 {
 titleRe: /\bgreen deen\b/i,
 authorRe: /abdul-?matin|ibrahim/i,
 positiveRepresentation: [
 "Islamic faith frames the whole book—Muslim beliefs and practice guide how we treat the planet.",
 "Stewardship theme: caring for water, land, waste, energy, and food as part of living your deen."
 ],
 language: ["No foul or harsh language."],
 violence: ["No scary violence or peril—nonfiction essays and guidance, not thriller stakes."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family is not a negative-theme focus.",
 "No anti-family message in owner recall—household and community choices are discussed positively."
 ],
 },
 {
 titleRe:
 /\bwild rescuers\b|\bguardians of the taiga\b|\bescape to the mesa\b|\bexpedition on the tundra\b|\bsentinels in the deep ocean\b/i,
 authorRe: /stacyplays|stacy/i,
 positiveRepresentation: [
 "Wildlife rescue and environmental care—Stacy and her team pull animals out of danger in taiga, desert, tundra, and ocean habitats.",
 "Wolf-pack family models loyalty and teamwork even though she is human among wolves."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Serious adventure peril, not graphic—Stacy faces dangerous terrain, predators, and human threats while rescuing animals.",
 "Past loss: her parents died in a helicopter crash before the story; more detail emerges toward the end of the series—not gory on the page.",
 "Enhanced or magical wolf abilities and rescue gear read as fantasy/sci-fi adventure stakes, not horror."
 ],
 romance: [
 "No romantic storyline or immodesty in owner recall.",
 "Stacy’s wolf adoptive family is close and loving; she still dresses modestly."
 ],
 familyNegativity: [
 "Human parents are absent—orphan backstory; she learns about them late in the series after they died.",
 "Not an anti-family message—the wolf pack raises her with care; absence is backstory, not cruelty toward family as a theme."
 ],
 },
 {
 titleRe: /\bberenstain bears\b|\bthe berenstain bears\b|\bbears'? picnic\b|\binside outside upside down\b|\bmessy room\b/i,
 authorRe: /berenstain/i,
 positiveRepresentation: [
 "Loving Bear Country family—Mama, Papa, Brother, and Sister learn chores, sharing, and kindness together.",
 "Parents are imperfect but good-hearted; corrections teach behavior without tearing down family.",
 "Substance use is not promoted—some books show smoking; see hand-check substance note."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Mostly gentle—mild spooky or monster-story books; worry and messes; not mature-rated violence.",
 "Toughest beat in owner recall: Brother (and Sister), friends, Too-Tall, and his gang are caught by police while investigating a forged document—the kids were right, no jail time, but the police scene may worry anxious readers.",
 "Halloween volume: Papa’s pirate costume with fake impalement and fake blood—costume play, not real injury.",
 "The Bears’ Picnic: lightning nearly hits Papa’s rear—cartoon slapstick; he is fine right away.",
 "Nothing scarier than those beats in owner recall for this series.",
 "No fantasy magic—some volumes center Christian holidays; preview if your family skips religious holiday stories."
 ],
 romance: [
 "No adult romance or immodesty for this age band.",
 "Kid-level crush beats in some books—Valentine’s Day stories and Too-Tall’s interest in Sister Bear; preview if you skip even tame child crushes."
 ],
 familyNegativity: [
 "Not an anti-family series—Mama and Papa care for the cubs and guide them with warmth.",
 "Imperfect parents are still portrayed as good people learning alongside their children."
 ],
 },
 {
 titleRe: /\bblue hat,?\s*green hat\b|\bblue hat green hat\b/i,
 authorRe: /boynton|sandra/i,
 positiveRepresentation: [
 "Gentle humor about dressing right—hats, shirts, coats, and pants on the proper way, not backwards or swapped.",
 "The mix-ups are silly, not shame-heavy—good for toddlers learning routines."
 ],
 language: ["No foul or harsh language."],
 violence: ["No violence or scary peril—board-book silliness only."],
 romance: [
 "No romantic storyline.",
 "Animal characters drawn as cartoon animals—no human immodesty on the page."
 ],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—dressing-game humor only."
 ],
 },
 {
 titleRe: /\bmedusa\b/i,
 authorRe: /marsh|katherine/i,
 positiveRepresentation: [
 "Anti-sexism and pro-women angle—girls and “monster” descendants push back on lies the powerful tell.",
 "History is written by biased victors—the plot warns against blind belief in official stories; seek the fuller truth.",
 "Mixed family portrait—loving present-day family still matters even when some ancestors were corrupt.",
 "Prophecies and oracle pressure are central—the cast questions fixed “fate” stories the powerful sell."
 ],
 language: [
 "No foul or harsh language in owner recall.",
 "Alcohol is not glamorized as a lifestyle—one strategic beat has Hestia (hearth goddess) pour Dionysus too much wine so he cannot permanently vote against the heroes."
 ],
 violence: [
 "Opens on the mythical Medusa held in an insane asylum—institution and captivity imagery; preview if that is a trigger.",
 "Myth adventure peril—not mature gore—Olympian gods and monsters attempt to kill the heroes.",
 "Protagonist’s power can freeze people (opens on a classmate)—scary but reversible in owner recall; not permanent and not life-threatening.",
 "School bullies; oppressors punish students who speak out—a friend temporarily loses powers and voice.",
 "Multi-generational trauma implied when victims are silenced—not sexual violence in owner recall.",
 "Heroes nearly drown in the underworld; some underworld deities side with them and stop permanent death—it is not entirely clear how final that would have been.",
 "A part-hydra classmate loses an arm in a workshop saw accident—he does not bleed much or panic; the arm regrows from hydra heritage (body-horror lite).",
 "Protagonist is dying from a bite at one point; her brother saves her with blood magic—preview squeamish or medical-anxiety readers."
 ],
 romance: [
 "No crush emphasis on the page in owner recall—not an adult romance plot.",
 "Greek myth references include gods’ affairs (Zeus in particular) without graphic scenes; canonical god marriages can be ugly in myth—may not be spelled out beat by beat."
 ],
 familyNegativity: [
 "Mixed—not uniformly anti-family. Ava loves her parents and brother; some bloodline ancestors were evil.",
 "Shows that families can include both people in your corner and corrupt figures in the past—diverse family truth, not “family is bad.”"
 ],
 },
 {
 titleRe: /\bmayhem at misfit mansion\b|\bmisfit mansion\b/i,
 authorRe: /davault|kay/i,
 positiveRepresentation: [
 "Acceptance of others’ differences and of your own nature—monsters and humans learn to see past labels.",
 "Pro–found-family message—chosen household matters even when outsiders mock it.",
 "Book 2: aunt shields her nephew from debris and asks her love interest to look after him—family loyalty amid disagreement."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions."],
 violence: [
 "Spooky middle-grade peril—not mature gore—across both graphic novels.",
 "Book 1: aunt tries to hurt or kill horrors; an arrow meant for a horror slices a human protector’s shoulder.",
 "Book 1: heroes nearly fall to their deaths; innocent creatures imprisoned; silver burns horrors; protagonist kidnapped; scary transformation (not gory); human bullying; past killed horrors referenced without graphic detail.",
 "Book 2: travel through nightmares—unsettling more than graphic; a bird’s wing shot; humans briefly trapped in a crumbling building then rescued; referenced destruction; temporary captures; scary transformation beats."
 ],
 romance: [
 "Referenced romance or one-sided feelings between two human characters—unclear if dating or mutual; not an adult romance arc.",
 "No kissing or hugging mentioned in owner recall—light romance comfort may still apply.",
 "Some sleeveless dress in panels—no bikinis or fanservice in owner recall; graphic novel—preview art."
 ],
 familyNegativity: [
 "Mixed—not anti-family overall. Found family is celebrated; some rude characters mock found family as lesser.",
 "Aunt/nephew biological tie is strained—she neglected him to hunt horrors (unclear if she ever killed any); he cannot support her hatred of horrors but cannot let go of their past.",
 "Nephew’s parents are absent—dead, missing, or gave him up is not specified in owner recall.",
 "Shows complicated relatives and chosen family together—not a uniform “parents are bad” message."
 ],
 },
 {
 titleRe: /\bsquire\s*&\s*knight\b|\bsquire and knight\b/i,
 authorRe: /chantler|scott/i,
 positiveRepresentation: [
 "Young protagonist investigates instead of trusting rumors—solves the mystery and speaks up for a child whose magic went wrong.",
 "Village mixes human and non-human sentient neighbors—not everyone looks the same, and cooperation matters.",
 "When a mother is upset about her child’s errant magic, the hero defends the child—family strain without an anti-family sermon."
 ],
 language: [
 "No foul or harsh language in owner recall.",
 "Tavern stay—other patrons drink alcohol; the young protagonist appears not to drink—not glamorized bar culture."
 ],
 violence: [
 "No gore—fantasy peril: a dragon threatens to eat townspeople; a dog dies and returns as a friendly skeleton dog after a botched spell.",
 "Wrongful blame early on—a dragon is accused of bridge destruction and a house fire before the truth comes out.",
 "Town believes in a curse—superstition/fear, not a religious doctrine in owner recall.",
 "Magical mishaps from a well-meaning child caster—unintended destruction, not villain gore."
 ],
 romance: [
 "No romantic storyline or crush focus in owner recall.",
 "Panel art: one deeper neckline on a dress (not anime fanservice); another dress sits below the shoulders on top without bare chest—graphic novel—preview outfit art."
 ],
 familyNegativity: [
 "Neutral-to-warm family tone—not anti-family. A mother is understandably upset when her child’s magic causes harm; the hero advocates for the child.",
 "Parental correction reads as realistic worry, not cruelty or “families are bad.”"
 ],
 },
 {
 titleRe: /\beasy guide to american sign language\b/i,
 authorRe: /heller|lora/i,
 positiveRepresentation: [
 "Educational ASL guide—learning signs is a way to connect with people who communicate without spoken voice.",
 "Disability-aware in a practical, respectful way: communication access, not a joke or pity story."
 ],
 language: ["No foul or harsh language."],
 violence: ["No scary violence or peril—how-to reference only."],
 romance: ["No romantic storyline or immodesty—nonfiction instruction."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—textbook tone."
 ],
 },
 {
 titleRe: /\bbioluminescence\b/i,
 authorRe: /zimmer|marc/i,
 positiveRepresentation: [
 "Kids’ nonfiction that teaches how and why animals and other living things glow—a nature and science window, not a story plot."
 ],
 language: ["No foul or harsh language."],
 violence: ["No scary violence or peril—factual photos and explanations only."],
 romance: ["No romantic storyline or immodesty—nonfiction animals only on the page."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—reference book tone."
 ],
 },
 {
 titleRe: /\bare you my mother\b/i,
 authorRe: /eastman|p\.?\s*d\.?\s*eastman/i,
 positiveRepresentation: [
 "A little bird looks for his mother and learns to recognize her—family reunion lands warmly."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Mild worry for very young readers—the mechanical Snort picks up the hatchling, then puts him back in his nest.",
 "He meets a cat or kitten that only stares—brief unease, not attack or injury."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Centered on a child wanting his mother—not an anti-family story.",
 "Separation anxiety resolves with reunion; Mama returns as his safe home."
 ],
 },
 {
 titleRe: /\bfive little monkeys\b.*\bjumping on the bed\b/i,
 authorRe: /christelow|eileen/i,
 positiveRepresentation: [
 "Cautionary humor—jumping on the bed leads to bumped heads until the doctor says no more monkeys jumping on the bed."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Silly scariness only—each monkey falls and bumps his or her head; bandages afterward.",
 "Played for laughs and safety, not graphic harm—preview very young kids who fixate on bumps."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Mama and doctor care for the monkeys—rules and bandages, not cruelty.",
 "No negative family message—listen to safety warnings."
 ],
 },
 {
 titleRe: /\bameena'?s ramadan diary\b/i,
 authorRe: /kabil|sara/i,
 positiveRepresentation: [
 "Muslim faith in daily life—preparing for and fasting during Ramadan, and why that relationship with Allah matters to Ameena.",
 "Slice-of-life warmth around community, mosque, and family traditions—not a theology textbook, but practice is on the page."
 ],
 language: ["No foul or harsh language."],
 violence: ["No scary violence or peril—realistic school and home life."],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Slice-of-life family and friends—she gets upset with people sometimes, but not an anti-family book.",
 "Parents and community read as caring; conflict is ordinary kid friction, not villain parents."
 ],
 },
 {
 titleRe: /\brose legacy\b|\bqueen'?s secret\b|\brider'?s reign\b/i,
 authorRe: /george|jessica/i,
 positiveRepresentation: [
 "Horse stewardship and courage—the heroine protects animals and allies when a corrupt party lies about disease.",
 "Father’s early test raising girl and horse together reads as building the Way’s bond, not sadistic experimentation in owner recall.",
 "Political marriage in book 3 is efficiency between villains—not held up as romantic love."
 ],
 language: ["No foul or harsh language in owner recall."],
 violence: [
 "Fear and peril without gore focus—a false contagion scare turns people against horses.",
 "She nearly comes to harm rescuing a small owl from an angry horse; she is shot and rides hard to escape a captor who is her mother.",
 "A friend badly injures his leg; book 2—horses and a princess stolen overseas; book 3—heroes captured on a rescue mission.",
 "Not mature-rated graphic violence in owner recall—preview anxious readers."
 ],
 romance: [
 "Light crush mentions—not the main plot and not adult.",
 "No immodesty focus; heroine has no adult romance arc.",
 "Book 3: her mother and the evil emperor plan marriage as business partners—political, not dreamy romance."
 ],
 familyNegativity: [
 "Mixed family portrait—her uncle’s household on her father’s side cares for her and her cousin.",
 "Maternal-side uncles and aunts keep pushing her away; her mother is a neglectful villain tied to the corrupt faction.",
 "Advisory—not “all families are evil,” but maternal-line rejection and villain mother are central; preview negative-family settings on Book Quest."
 ],
 },
 {
 titleRe: /\bhorrible harry\b/i,
 authorRe: /kline|suzy/i,
 positiveRepresentation: [
 "Friendship and classroom kindness run through the series—each book leans into its own small lesson.",
 "Harry gives up a prize for someone else and agrees to bury the hatchet with a classmate he usually clashes with—sacrifice and peacemaking land as positives.",
 "Anti-smoking theme in owner recall—substance use is not promoted."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Very mild scariness for young readers—kids mistake a friendly person as scary; Miss Mackle falls ill; a steep drop amusement ride in Drop of Doom.",
 "No real violence or gore—silly scares and school mischief, not thriller stakes.",
 "Christian holiday stories may appear—not real-world religion as a focus beyond seasonal school life; no fantasy magic."
 ],
 romance: [
 "Kid-level only—Harry crushes on Song Lee; a pretend wedding between them in class play.",
 "One Georgie Porgie game beat: Harry kisses Song Lee as part of the rhyme and gets in trouble—aside from that, no kissing or hugging in owner recall.",
 "No adult romance or immodesty."
 ],
 familyNegativity: [
 "Family and parents are mostly in the background—school and friends carry the plots.",
 "No anti-family series message in owner recall."
 ],
 },
 {
 titleRe: /\bgirl and the witch'?s garden\b/i,
 authorRe: /bowman|erin/i,
 positiveRepresentation: [
 "Warning against chasing immortality—lust for an endless life corrupts; the garden magic serves that moral, not a glamorized “live forever” wish."
 ],
 language: ["No foul or harsh language."],
 violence: [
 "Psychological scariness more than gore—grandmother manipulates and possesses her daughter (the protagonist’s mother); the heroine cannot trust family power.",
 "Grandmother treats the children as expendable; tension is deceit and control, not blood-and-gore horror.",
 "Good father dies in hospital from asbestos-related cancer after demolition oversight work—sad, not graphically described; no other deaths in owner recall.",
 "Herbal witch-garden magic and an immortality potion raise fantasy stakes—not real-world religion."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Grandmother is the villain—power-hungry and controlling toward her daughter and grandchildren.",
 "Mother is distant and not fully herself under grandmother’s grip—not framed as a cruel parent by choice.",
 "Beloved father was a good parent before illness; grief and mistrust weigh on the home.",
 "Advisory family strain—preview in Book Quest if you exclude negative family portrayal."
 ],
 },
 {
 titleRe: /\bgirl who drank the moon\b/i,
 authorRe: /barnhill|kelly/i,
 positiveRepresentation: [
 "A birth mother keeps searching for her daughter even while trauma and grief still weigh on her—love does not give up.",
 "The story does not force an either/or between biological and adoptive family—both kinds of bond can matter; not a “only found family counts” message."
 ],
 romance: [
 "No romantic storyline.",
 "No immodest dress or physical romance on the page."
 ],
 language: ["No foul or harsh language."],
 familyNegativity: [
 "Family and parents: mixed—preview before sharing with sensitive readers.",
 "Negative: Each year the Protectorate surrenders a child to a witch they believe threatens the village.",
 "Negative: A father sets out to kill that witch (who is innocent), believing the only alternative is sacrificing his own child.",
 "Negative: An uncle is willing to sacrifice his nephew’s life for political power if he deems it necessary.",
 "Positive: A mother whose infant was taken for the sacrifice resists and keeps searching for her child, even as grief fractures her mind.",
 "Positive: Adoptive families take in children willingly and with care."
 ],
 violence: [
 "Preview: scariness and peril are woven through the plot—sensitive readers may want an adult alongside.",
 "Sacrifice dread: villagers believe children are surrendered yearly to a witch.",
 "Witch-hunt violence: a father attempts to kill the witch (who is innocent).",
 "Sorrow-Eater: a being feeds on terror and deepens fear to nourish itself.",
 "Origami assault: enchanted paper birds attack a man; his face is left heavily scarred (earlier timeline).",
 "Volcano peril: eruptions and risk of catastrophe; past deaths when people once stopped a volcano.",
 "Fighting: characters physically attack one another—tense conflict, not mature-rated gore.",
 "Death: past deaths referenced; a present elderly character dies naturally, not in battle."
 ],
 },
 {
 titleRe: /fortunately,?\s*the milk/i,
 authorRe: /gaiman|neil/i,
 positiveRepresentation: [
 "The father is the hero of the quest—he goes out for milk and comes home with a tall tale his children believe, modeling present, playful dad energy on a simple family errand."
 ],
 romance: [
 "No romantic storyline.",
 "No immodest dress or physical romance on the page—the plot stays adventure and family storytelling."
 ],
 language: [
 "No foul or harsh language."
 ],
 violence: [
 "Tone is whimsical rather than grim, but the father’s tall tale includes repeated escapes from pirates, dinosaurs, and other pursuers.",
 "A time-travel beat raises stakes if two cartons of milk from different timelines meet—that end-of-reality idea is played for adventure, not horror."
 ],
 familyNegativity: [
 "No anti-family message; the mother is briefly away, not portrayed as distant or dismissed.",
 "The father’s relationship with his son and daughter is warm, attentive, and good-humored throughout.",
 "Shared storytelling between parent and child is framed positively—present fatherhood rather than neglect or family conflict."
 ],
 },
 {
 titleRe: /\bto kill a mockingbird\b/i,
 authorRe: /lee|harper/i,
 positiveRepresentation: [
 "Atticus models standing up for justice even when the town turns cruel—fatherhood and moral courage are central.",
 "The story condemns racism and mob injustice; compassion is held up over prejudice."
 ],
 language: [
 "Period-appropriate racist language appears and is framed as wrong—preview with sensitive readers.",
 "Mrs. Dubose is dying and fights to break free from morphine (opium-related medicine)—struggle shown, not glamorized.",
 "Dolphus Raymond lets Maycomb think he drinks liquor from a paper bag in public; he is actually drinking soda—illusion only, not drunkard culture."
 ],
 violence: [
 "Racist violence and trial injustice are central themes—not graphic splatter in owner recall, but serious and scary for younger readers.",
 "Preview court, jail, and attack beats with age and sensitivity in mind."
 ],
 romance: ["No romantic storyline for the child protagonists.", "No immodesty focus in owner recall."],
 familyNegativity: [
 "Atticus is a devoted single father—Scout and Jem are loved and guided, not dismissed.",
 "Some townspeople and relatives carry prejudice; that is social cruelty, not an anti-family series message.",
 "Mrs. Dubose is harsh on the surface but her private morphine battle complicates the portrait."
 ],
 },
 {
 titleRe: /\bhappily for now\b/i,
 authorRe: /jones|kelly/i,
 positiveRepresentation: [
  "Slice-of-life warmth with a great-aunt household while the heroine waits out a hard season at home.",
  "Hope that families can heal when a parent seeks help."
 ],
 language: [
  "No foul or harsh language in owner recall.",
  "Parent addiction and rehab are on the page—mother is away getting treatment; substance use is not glamorized."
 ],
 violence: ["No scary violence or gore in owner recall."],
 romance: ["No romantic storyline or immodesty in owner recall."],
 familyNegativity: [
  "Mother is absent in rehab; the heroine lives with her great-aunt for a while—strain and worry, not “family is bad.”",
  "Great-aunt care is the safe landing in owner recall; preview if you avoid negative family portrayal or substance themes."
 ],
 },
 {
 titleRe: /\bpay attention carter jones\b|\bcarter jones\b/i,
 authorRe: /schmidt|gary\s*d\.?\s*schmidt/i,
 positiveRepresentation: [
  "Supportive family anchors the story—mother and sisters stay caring while Carter faces a hard year.",
  "Carter grows into a gentleman through the butler’s guidance—and becomes more supportive of his own family as he does.",
  "He learns to accept survival, move on, and heal—to a real extent—from his father’s distance and other grief."
 ],
 language: [
  "Owner Dec 11 pass—no alcohol or drug focus.",
  "One use of “crap”; the phrase “pain in the glutes” repeats often as humor/complaint.",
  "Other kids call Carter “Tory” / “Tory traitor” as a political insult—see family/community tone.",
  "“Benedict Arnold” is named about twice without the history lesson spelled out."
 ],
 violence: [
  "Grief beat—a younger brother died as a small child after a bad fever (past loss, not on-page graphic death).",
  "Father serves in the military in Germany; past Afghanistan and Iraq postings are mentioned as work, without battle violence.",
  "Father nearly gets bitten by a snake and shoots it—brief scary beat, not prolonged gore."
 ],
 romance: [
  "No romantic storyline in owner Dec 11 pass.",
  "No immodest pictures—Carter takes off his shirt for a victory cheer after cricket success."
 ],
 familyNegativity: [
  "Mixed in owner recall—mother and sisters are supportive and loving.",
  "Carter learns his father, stationed in Germany, has been spending time with another family there—another mother and her son—while leaving his own family behind emotionally; not explicit adult affair scenes.",
  "He works toward healing and acceptance by the end, but preview if you avoid complicated fathers or negative family portrayal toggles."
 ],
 },
 {
 titleRe: /\bthe enormous crocodile\b|\benormous crocodile\b/i,
 authorRe: /dahl|roald/i,
 positiveRepresentation: [
 "Roald Dahl humor—the crocodile’s greedy schemes are thwarted; the tone is playful menace, not nihilism."
 ],
 language: ["No foul or harsh language.", "No alcohol or drug mentions."],
 violence: [
 "Cartoon scariness—a crocodile plots to eat children; tricks and chomping are played for laughs more than gore.",
 "Preview very young readers who are sensitive to “eat you” villainy."
 ],
 romance: ["No romantic storyline."],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No anti-family message."
 ],
 },
 {
 titleRe: /\bprince of nowhere\b/i,
 authorRe: /hassan|rochelle/i,
 positiveRepresentation: [
 "Friendship, letters, and patience—a heroine chases belonging and finds allies in unexpected places."
 ],
 language: ["No foul or harsh language.", "No alcohol or drug mentions."],
 violence: [
 "Middle-grade fantasy peril in owner recall—not mature gore.",
 "Enchanted mist, magic letters, and a shape-shifting friend imply fantasy magic throughout."
 ],
 romance: ["No romantic storyline or immodesty in owner recall."],
 familyNegativity: [
 "Family and parents are not the main focus in owner recall.",
 "No anti-family sermon—strain may appear, but the arc is adventure and connection."
 ],
 },
 {
 titleRe: /\bmoo,?\s*baa,?\s*la la la\b|\bmoo baa la la la\b/i,
 authorRe: /boynton|sandra/i,
 positiveRepresentation: [
 "Toddler-friendly animal sounds and silliness—each creature says its natural noise until the silly “La la la” punchline."
 ],
 language: ["No foul or harsh language.", "No alcohol or drug mentions."],
 violence: ["No violence or scary peril—board-book play only."],
 romance: [
 "No romantic storyline.",
 "Cartoon animals only—no human immodesty on the page."
 ],
 familyNegativity: [
 "Family and parents are not on the page.",
 "No negative family message—pure read-aloud fun."
 ],
 },
 {
 titleRe: /\bguess how much i love you\b/i,
 authorRe: /mcbratney|sam/i,
 positiveRepresentation: [
 "Two rabbits—a child and a parent—playfully compete over who loves whom more, stretching arms wide and hopping high.",
 "Cheerful, humorous tone; affection is the whole point, not a lecture."
 ],
 language: ["No foul or harsh language.", "No alcohol or drug mentions."],
 violence: ["No violence or scary peril—gentle bedtime picture book."],
 romance: [
 "No romantic storyline.",
 "Parent-and-child love only—not dating or immodesty."
 ],
 familyNegativity: [
 "Centered on warm parent-and-child bond—the game ends with reassurance, not mockery or shame.",
 "Not an anti-family story; the larger rabbit’s “I love you to the moon and back” lands as safe, present care."
 ],
 },
 {
 titleRe: /\bbrown girl dreaming\b/i,
 authorRe: /woodson|jacqueline/i,
 positiveRepresentation: [
 "Memoir in verse about growing up Black in the 1960s–70s—family, place, and finding a writer’s voice.",
 "Faith and community are part of how she remembers childhood—not a fantasy story."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: [
 "Real-history hardship and racism appear—not graphic splatter, but emotional weight for younger readers.",
 "No fantasy magic—nonfiction poetry throughout.",
 "Religious life is on the page: she is raised as one of Jehovah’s Witnesses; meetings and belief are woven into the memoir.",
 "Her mother’s brother becomes Muslim while in jail—a family member’s faith change, described in real life, not make-believe."
 ],
 romance: ["Owner pass: no romantic storyline and no immodesty."],
 familyNegativity: [
  "Family and community are complicated but formative—not an anti-family polemic.",
  "Preview age and sensitivity for memoir themes."
 ],
 },
 {
 titleRe: /half moon investigations/i,
 authorRe: /eoin\s*colfer/i,
 positiveRepresentation: [
 "Kid-run detective agency—clever problem-solving with humorous voice."
 ],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: [
 "Mystery peril at middle-grade level—not mature gore in owner recall.",
 "No fantasy magic or religious-belief focus in owner recall."
 ],
 romance: ["No romantic storyline or immodesty in owner recall."],
 familyNegativity: [
 "Family is not the main negative theme in owner recall.",
 "Preview sharper humor and heavier beats for the youngest readers."
 ],
 },
 {
 titleRe: /\bopposites\b/i,
 authorRe: /boynton|sandra/i,
 positiveRepresentation: [
 "Simple opposite pairs—in and out, light and dark—for toddlers learning concepts."
 ],
 language: ["No foul or harsh language.", "No alcohol or drug mentions."],
 violence: ["No violence or scary peril—board-book play only."],
 romance: ["Owner pass: no romantic storyline and no immodesty."],
 familyNegativity: [
  "Family and parents are not on the page.",
  "No negative family message."
 ],
 },
 {
 titleRe: /\bnate the great\b/i,
 authorRe: /sharmat|weinman|marjorie/i,
 positiveRepresentation: [
 "Young detective solves small mysteries with calm logic—good for early independent readers."
 ],
 language: ["No foul or harsh language.", "No alcohol or drug mentions."],
 violence: [
 "No scary violence—cozy mystery stakes only.",
 "No fantasy magic or religious-belief focus in owner recall."
 ],
 romance: ["No romantic storyline or immodesty."],
 familyNegativity: [
 "Family and parents are mostly in the background in owner recall.",
 "No anti-family message."
 ],
 },
 {
 titleRe: /\bthe twits\b|\btwits\b/i,
 authorRe: /dahl|roald/i,
 positiveRepresentation: [
 "Cruel villains get their comeuppance—the Muggle-Wumps and animal allies are sympathetic."
 ],
 language: ["No foul or harsh language.", "No alcohol or drug mentions in owner recall."],
 violence: [
 "Gross-out and mean pranks—cartoon cruelty, not realistic gore.",
 "Talking animals and the Roly-Poly Bird are storybook fantasy; no spellcraft or named real-world religion in owner recall."
 ],
 romance: ["No romantic storyline."],
 familyNegativity: [
 "The Twits are a villain couple—marriage shown as mean-spirited, not as a model for readers.",
 "Not a general ‘families are bad’ message—their awfulness is the joke."
 ],
 },
 {
 titleRe:
 /\bwing & claw\b|\bwing and claw\b|\bforest of wonders\b|\bcavern of secrets\b|\bbeast of stone\b/i,
 authorRe: /park|linda sue/i,
 positiveRepresentation: ["Botanical/animal fantasy adventure—friendship and courage in a magical world."],
 language: ["No foul or harsh language in owner recall.", "No alcohol or drug mentions in owner recall."],
 violence: [
 "Fantasy magic and creature peril are central—not real-world religion.",
 "Book Quest respects magic comfort settings."
 ],
 romance: ["Owner pass: no romantic storyline and no immodesty."],
 familyNegativity: ["Family may be strained in places—preview if you avoid negative family portrayal."]
 },
 {
 titleRe:
 /\bthe unwanteds\b(?!\s*quests)|\bisland of silence\b|\bisland of fire\b|\bisland of legends\b|\bisland of shipwrecks\b|\bisland of graves\b|\bisland of dragons\b/i,
 authorRe: /mcmann|lisa/i,
 positiveRepresentation: [
  "Creative “Unwanted” kids build a haven when Quill would discard them for imagination.",
  "Alex and friends grow into leaders as war pressure mounts—belonging and courage matter."
 ],
 language: [
  "Owner Dec 11 pass—no foul or harsh language.",
  "Drugs are not a focus; a seaweed rumored to make people immortal is fantasy lore, not glamorized substance use."
 ],
 violence: [
  "Fantasy magic and art-magic war—not real-world religion.",
  "Opens with Alex marked for supposed execution; mid-series turns into war—scary and violent but not gory in owner recall.",
  "Alex’s brother kills an elderly leader using three magical items that cause “heart attacks.”",
  "Some magical creatures die; some of those deaths are reversed when creatures return to life."
 ],
 romance: [
  "Romantic feelings between Alex and a girl he meets—high-school level at most in owner recall, not adult.",
  "No immodesty in owner Dec 11 pass."
 ],
 familyNegativity: [
  "Series starts strongly anti-family in tone: parents surrender Alex because creativity marks him an outcast destined for death.",
  "His brother becomes a tyrant’s minion at first; redemption comes later, but early books feel harsh toward family.",
  "Preview negative family portrayal comfort settings—arc softens but the opening is stark."
 ],
 },
 {
 titleRe: /\bdragons in a bag\b|\bthe dragon thief\b|\bdragon thief\b|\benchanted bridge\b|\bwar of the witches\b/i,
 authorRe: /elliott|zetta/i,
 positiveRepresentation: [
  "Kids fight for what matters—family and saving the world—even when they are young.",
  "Dragon-keeping and urban fantasy adventure stress responsibility, courage, and loyalty."
 ],
 language: [
  "Owner Dec 11 pass—no foul or harsh language.",
  "Drugs are neither a focus nor something the story treats positively."
 ],
 violence: [
  "Fantasy magic and witchcraft—not real-world religious practice.",
  "Lots of fighting, but not graphic gore in owner recall.",
  "Late arc is a battle for reality—at least one death and sustained peril; preview sensitive readers."
 ],
 romance: ["No romantic storyline or immodesty in owner Dec 11 pass."],
 familyNegativity: [
  "Family relationships are complicated in places, but the series reads basically pro-family in owner recall.",
  "Not a sustained parent-bashing line—strain serves the adventure, not “family is bad.”"
 ],
 },
 {
 titleRe: /\bthe gilded girl\b|\btarnished garden\b|\bgilded magic\b/i,
 authorRe: /colman|alyssa/i,
 positiveRepresentation: [
  "Magical-realism take on <em>A Little Princess</em> (book 1) and <em>The Secret Garden</em> (book 2)—hope, friendship, and healing.",
  "Speaks against classism and for equality; owner recall—not a racist series."
 ],
 language: [
  "Owner Dec 11 pass—no foul or harsh language.",
  "Drugs are mentioned in book 1 but are not the story’s focus—one father died after addiction (and may have been incarcerated); not glamorized."
 ],
 violence: [
  "School-for-magic and garden enchantment—not real-world religious practice.",
  "Fantasy peril at boarding-school stakes—preview if magical realism feels intense; not gory in owner recall."
 ],
 romance: [
  "No human romance or immodesty in owner Dec 11 pass.",
  "Book 2—a cat/house dragon may have a crush on another cat at most if present."
 ],
 familyNegativity: [
  "Mixed in owner recall—one heroine lost her father to addiction before the book; sisters stay deeply bonded and reunite by book 1’s end, together in book 2.",
  "The other heroine’s father is loving and caring throughout.",
  "Sad backstory, but not an anti-family series—reunion and warmth land in owner recall."
 ],
 },
 {
 titleRe: /\bsnow and rose\b|\bsnow & rose\b/i,
 authorRe: /winfield\s*martin|emily\s*winfield/i,
 positiveRepresentation: [
  "Sisters and mother pull together after losing their home and when their father is missing in the woods.",
  "They bond over shared loss—family dependence reads warmly, not bleak.",
  "Loyalty and bravery carry the fairy-tale retelling."
 ],
 language: [
  "Owner Dec 11 pass—no foul or harsh language.",
  "Drugs are neither a focus nor something the story promotes."
 ],
 violence: [
  "Fairy-tale enchanted-wood magic—not real-world religion.",
  "A hunter takes animal heads as trophies and pursues quarry that includes a human cursed into a bear form—the hunter does not know.",
  "Bandits target the protagonists; a bear scares them off—no drawn-out fight violence in owner recall.",
  "Main villain (fantastical humanoid) dies buried beneath gold—not slain on-page by the heroes."
 ],
 romance: ["No romantic storyline or immodesty in owner Dec 11 pass."],
 familyNegativity: [
  "Missing father and lost home are sad beats, but the family unit is portrayed as loving and mutually supportive in owner recall.",
  "Not an anti-family book—grief draws them closer."
 ],
 },
 {
 titleRe:
 /\bgirl who could fly\b|\bboy who knew everything\b|\bgirl who fell out of the sky\b|\bpiper mccloud\b/i,
 authorRe: /forester|victoria/i,
 positiveRepresentation: [
  "Celebrate natural talents—gifted kids learn to accept who they are instead of hiding.",
  "Book 3 argues powers are not all a person is valuable for—character and choice matter too."
 ],
 language: [
  "Owner Dec 11 pass—no foul or harsh language.",
  "A glass of wine or similar may be mentioned once, barely—not a substance-focus story."
 ],
 violence: [
  "Fantasy gift-magic and mind control—not real-world religion.",
  "Book 1—“help” institute is a cover to strip kids of magic; dark tone without body horror in owner recall.",
  "Book 2—grandfather seizes Conrad’s mind; Conrad struggles until the book 2 epilogue.",
  "Book 3—series-level peril; some characters temporarily lose their gifts."
 ],
 romance: [
  "Book 3—romantic feelings between two leads, high-school level; they dance.",
  "Care is clear; no hugging or kissing in owner Dec 11 recall.",
  "No immodesty in owner recall."
 ],
 familyNegativity: [
  "Piper’s parents are fully supportive of her flying.",
  "Conrad’s father seemed evil in book 1; book 2 reveals mind-wipe and control—not willing harm.",
  "Grandfather remains the main villain—anti-family strain on that line.",
  "Preview negative family portrayal comfort settings."
 ],
 },
 {
 titleRe: /\bthe magic finger\b|\bmagic finger\b/i,
 authorRe: /dahl|roald/i,
 positiveRepresentation: [
  "Anti sport-hunting message—the reformed neighbors feed birds and stop shooting them.",
  "The girl’s magic finger teaches empathy; the hunting family changes course."
 ],
 language: [
  "Owner Dec 11 pass—no foul or harsh language.",
  "No alcohol or drug focus."
 ],
 violence: [
  "Fantasy magic—girl’s finger turns duck hunters into ducks; not real-world religion.",
  "Hunters return carrying dead ducks at the start; six ducks were killed.",
  "Transformed family survives in the wilderness; they learn they swapped places with the ducks.",
  "Angry ducks (including a parent of the slain birds) threaten them with guns for revenge until the humans swear off bird hunting—scary but no further enacted violence in owner recall."
 ],
 romance: ["No romantic storyline or immodesty in owner Dec 11 pass."],
 familyNegativity: [
  "Opens with the Gregg family as keen bird hunters—not warm protagonists at first.",
  "They pull together while living as ducks and again after changing back—reads pro-family and reformed by the end in owner recall.",
  "Not an anti-family sermon—the arc is lesson and turnaround."
 ],
 },
 {
 titleRe: /\bcoraline\b/i,
 authorRe: /gaiman/i,
 positiveRepresentation: ["Brave child rescues her real parents and learns to appreciate ordinary love."],
 language: ["No foul or harsh language in owner recall."],
 violence: [
  "Psychological horror and an Other World—fantasy magic, very scary for younger readers.",
  "Not real-world religion; preview scariness for younger readers."
 ],
 romance: ["Owner pass: no romantic storyline and no immodesty."],
 familyNegativity: [
  "Coraline’s real parents love her; the Other Mother is a monstrous fake.",
  "Not an anti-family book—the arc values real family."
 ],
 },
 {
 titleRe: /\bwonder\s*light\b|\bunicorns of the mist\b|^(?:the\s+)?unicorn\s+thief\s*$/i,
 authorRe: /russell|r\.?\s*r/i,
 positiveRepresentation: [
  "Unicorn herding is framed as serious responsibility—Twig and Ben must care for omnivorous unicorns and keep them from turning evil.",
  "Book 2—they try to stop a war and the forced drafting of humans and unicorns alike.",
  "Family strain is complicated, not cartoon cruelty—relationships improve once Twig is cleared in book 1."
 ],
 language: [
  "Owner Dec 11 pass—no foul or harsh language and no alcohol or drug focus."
 ],
 violence: [
  "Fantasy unicorns and mist magic—not real-world religion.",
  "Book 1: omnivorous unicorns eat small animals; dead prey (e.g. raccoon); Twig trains with bow and sword; evil unicorn stabbed to save Ben; unicorn deaths.",
  "Flashback—stepsister’s bad bike accident (head bump; she recovered).",
  "Book 2: bodyguard breaks Twig’s hand/wrist when she lashes out at Ben’s mother (Twig not physically violent); Ben’s brother’s unicorn dies in a swamp and he nearly dies; planned death duel does not happen.",
  "Book 2 war stakes—forced drafting of humans and unicorns into battle; Twig and Ben work to stop the war (see positive note too).",
  "Preview sensitive readers for animal death, injury, and war-pressure beats."
 ],
 romance: [
  "No immodesty in owner Dec 11 pass.",
  "Minor crush notes in book 1—not a full romance arc in owner recall."
 ],
 familyNegativity: [
  "Book 1—Twig’s mother is in jail for an unspecified crime (thievery implied); not framed as unloving.",
  "Father is military overseas; stepmother and stepsister blame Twig for an accident she did not cause; Twig is sent to a ranch for troubled girls.",
  "None of the family reads as uncaring or cold by default—ties look better in book 2 after her name is cleared.",
  "Book 2—Ben is son of a queen and a unicorn herder; father died off-page in book 1, separated but not divorced from his mother.",
  "Ben’s mother cares for family but is polite, cold, and tyrannical; his brother has a complex but loving bond with him."
 ],
 },
 {
 titleRe: /\bairman\b/i,
 authorRe: /eoin\s*colfer|colfer/i,
 positiveRepresentation: [
  "Pro-invention adventure—Conor builds, flies, and thinks his way through impossible odds.",
  "He escapes false imprisonment, clears his name, and reunites with family—arc reads pro-family once the deception is exposed."
 ],
 language: [
  "Owner pass—no foul-language focus.",
  "Alcohol is woven into island culture—bar and tavern scenes; not glamorized addiction but present throughout.",
  "Poison and wine are plot devices—the main villain tricks people with poisoned wine (they do not drink); a secondary villain tests poison in a smaller dose and survives."
 ],
 violence: [
  "Historical-style adventure thriller—not real-world religion.",
  "Repeated near-death stakes—lab fire with children narrowly escaping; hot-air balloon shot down; passengers nearly killed.",
  "Conor’s teacher and his best friend’s father are shot and killed in front of him; he is strangled, later falsely imprisoned and branded.",
  "Knocked unconscious by a bully; dislocates his arm in an accident; a character is threatened with having his tongue cut out.",
  "Antagonist attacks a blind man and leaves him injured; two fights where henchmen die; innocents threatened in a later fight.",
  "Main villain takes a sword through the body and vanishes before an on-page death; kills another villain.",
  "Preview sensitive readers—sustained peril above light middle grade."
 ],
 romance: [
  "Crush feelings grow through the book—no dating, hugging, or kissing until one kiss between protagonist and a side character near the end.",
  "Romance is not the main focus; no dating relationship at the end in owner recall.",
  "No immodest scenes in owner pass."
 ],
 familyNegativity: [
  "Conor and his family love each other—warm bonds outside the central tragedy.",
  "Father is tricked into believing his captive son (in disguise) murdered his real son; he attacks Conor and calls him a murderer while Conor does not know he is unrecognized.",
  "Villain’s deception lasts a long time—not a default “parents are villains” message; preview negative family portrayal comfort settings."
 ],
 },
 {
 titleRe: /\bhow to change everything\b/i,
 authorRe: /klein|naomi|stefoff/i,
 positiveRepresentation: [
  "Young-reader climate and justice nonfiction—the “young human’s guide” to making a difference on a warming planet.",
  "Stewardship and speaking up for people hurt by pollution and policy—not a single fictional plot, but pro-care themes throughout."
 ],
 language: [
  "Owner hand-vet—no foul-language focus.",
  "Discusses natural disasters and encounters with environmental racism—serious real-world topics, not sensationalized gore."
 ],
 violence: [
  "Nonfiction—disaster and injustice described without graphic violence on the page in owner recall.",
  "Emotional weight from real events may still feel heavy for sensitive readers—preview scariness for younger teens."
 ],
 romance: ["No romantic storyline or immodesty—nonfiction essays and reporting."],
 familyNegativity: [
  "Family and parents are not a story focus—reference tone.",
  "No anti-family message in owner recall."
 ],
 },
 {
 titleRe: /\btreasure island\b/i,
 authorRe: /stevenson|robert\s*louis/i,
 positiveRepresentation: [
  "Loyalty to crew and friends matters through the adventure—Jim’s side earns trust amid chaos.",
  "No single moral sermon, but steadfastness under pressure reads as a positive thread."
 ],
 language: [
  "Owner pass—no foul-language focus.",
  "Jim and his mother work at an inn—alcohol is part of that setting; tavern/inn culture without glamorized addiction in owner recall."
 ],
 violence: [
  "Historical adventure—not real-world religion.",
  "Lots of peril, not gory in owner pass—pirates fight Jim’s allies; shooting deaths occur.",
  "A pirate captain dies from a stroke; the main antagonist kills at least one character on the page.",
  "Jim is knife-pinned to the mast by the skin of his shoulder; he fires in shock and accidentally kills the pirate attacking him.",
  "Pirates shoot at an escaping ship; Jim is captured and threatened by the crew."
 ],
 romance: ["No romantic storyline or immodesty in owner pass."],
 familyNegativity: [
  "Family is only lightly touched at the opening—not strongly positive or negative on the page.",
  "Mother and inn work are setup, not an anti-family arc."
 ],
 },
 {
 titleRe: /\bella enchanted\b/i,
 authorRe: /levine|gail/i,
 positiveRepresentation: [
  "Ella fights to break the obedience curse and keep her own will—agency and perseverance carry the fairy-tale arc.",
  "Her love interest’s parents are very loving—a warm family counterpoint on the page."
 ],
 language: [
  "Owner pass—no foul or harsh language.",
  "Wine in glasses may be mentioned—not a drinking-culture focus."
 ],
 violence: [
  "Fantasy fairy-tale magic—the obedience curse is not real-world religion.",
  "Ogres order Ella around and want to eat her at one point—scary beat without enacted gore in owner recall.",
  "She fears becoming queen because orders could compel her to betray her kingdom—the curse’s stakes, not battlefield violence."
 ],
 romance: [
  "Cinderella-style fairy-tale romance—below high-school intensity but central to the retelling.",
  "No immodesty—no illustrated pages, prose only."
 ],
 familyNegativity: [
  "Mixed at best—father reads materialistic; stepmother and stepsisters are cruel fairy-tale villains.",
  "Loving mother died early; grief threads through the opening.",
  "Love interest’s parents are very loving—preview negative family portrayal comfort settings for Ella’s home line."
 ],
 },
 {
 titleRe: /\bsave me a seat\b/i,
 authorRe: /weeks|sarah/i,
 positiveRepresentation: [
  "Ravi and Joe learn not to judge each other by appearances—friendship and teamwork across differences.",
  "Family reads warmly and supportive in owner recall."
 ],
 language: ["Owner pass—no foul or harsh language."],
 violence: [
  "Realistic school fiction—not real-world religion.",
  "A leech-handling job is mentioned; a kid sticks a jar of leeches in his pants—gross-out beat, not life-threatening in owner recall.",
  "Bullying at school—not bloody and not physically violent in owner pass."
 ],
 romance: ["No romantic storyline or immodesty in owner pass."],
 familyNegativity: [
  "Positive family representation in owner recall—parents and home support the boys.",
  "Not an anti-family book."
 ],
 },
 {
 titleRe:
 /\bvampire plagues?\b.*\blondon\b|\blondon\b.*\bvampire plagues?\b|\blondon,?\s*1850\b/i,
 authorRe: /rook|jeapes|sebastian/i,
 positiveRepresentation: [
  "Orphan friends try to save London and lean on each other’s strengths—teamwork carries the mission.",
  "No single moral sermon beyond that adventure bond in owner recall."
 ],
 language: [
  "Owner pass—no foul or harsh language.",
  "A tavern scene includes alcohol—not the focus of the book in owner recall."
 ],
 violence: [
  "Paranormal vampire fiction—the vampire ruler is treated like a god; undeath and body takeover are central.",
  "Heroes must defeat him with a potion after he takes over a victim’s body—fantasy horror, not real-world religion; preview deity/mythology comfort settings.",
  "Quite a bit of vampire peril—not super gory or adult, but sustained scary beats in owner pass.",
  "Flashback-weight material—one character recalls watching others succumb to vampire attack."
 ],
 romance: ["No romantic storyline or immodesty in owner pass."],
 familyNegativity: [
  "Found-family among orphan friends—not a strong parent-family arc on the page.",
  "No anti-family message in owner recall."
 ],
 },
 {
 titleRe:
 /\bartemis fowl\b|\barctic incident\b|\beternity code\b|\bopal deception\b|\blost colony\b|\btime paradox\b|\batlantis complex\b|\blast guardian\b/i,
 authorRe: /colfer|eoin/i,
 positiveRepresentation: [
  "Friendship and saving the world together carry the line—no single moral sermon beyond teamwork in owner recall.",
  "Family representation reads positive across the series in owner pass."
 ],
 language: [
  "Made-up fairy swears and insults more than explicit foul language in owner recall.",
  "Substances appear (wine, drunk fairy in book 1; protagonist drinks a glass of wine in book 1)—not glamorized addiction culture but recurring mentions."
 ],
 violence: [
  "Sci-fi fantasy with advanced fairy tech and magic—healing, resurrection, time travel, teleportation, possession, stone-trapped prisoners, undead warriors—not real-world religion.",
  "Christmas is mentioned in book 1 only as a holiday beat—not a religion-focus series.",
  "Not blood-and-gore or adult, but lots of fighting across eight books—intensity climbs in later volumes.",
  "Book 1: kidnapped fairy; restaurant troll attack; time-sickle “bomb” attempt (fails to kill people); rabbit death.",
  "Book 2: finger loss; shooting and arctic fall (character loses a leg, not life); mafia dealings; antagonist dies.",
  "Book 3: temporary death after shooting; child kidnapping; mind-wiping.",
  "Book 4: major permanent death; accidental innocent-on-innocent killing; imprisonment.",
  "Book 5: several temporary deaths; people locked in stone; possession; time travel; antagonist killed; past death references; magical powers gained.",
  "Book 6: more time travel; extinction references; magical illness and possession beats.",
  "Book 7: split personality; kingdom flood stakes; blood-magic possession and forced romantic feelings; two sacrifice themselves.",
  "Book 8: temporary death; three villains and some innocents die; undead warriors battle; kiss (see romance note)."
 ],
 romance: [
  "Kiss in book 8 in owner recall—not a dating-series focus.",
  "Book 7—blood magic forces romantic feelings toward someone; preview light romance / comfort settings.",
  "Brief outfit mentions in books 1 and 7—prose only, not illustrated, not a focus."
 ],
 familyNegativity: [
  "Positive family representation in owner series pass—loyalty and home matter.",
  "Not an anti-family line in owner recall."
 ],
 },
 {
 titleRe: /\bat first bite\b/i,
 authorRe: /ames|friedman|aimee|ruth/i,
 positiveRepresentation: [
  "Former bully Ashlee becomes a new vampire, accepts her nature, and helps save the day—the evil vampire is arrested.",
  "Redemption arc—she grows into someone who protects others, not just herself."
 ],
 language: [
  "Owner pass—no foul or harsh language.",
  "No alcohol or drug focus."
 ],
 violence: [
  "Paranormal vampire fiction—not real-world religion.",
  "An evil vampire bites people without turning them—they are hospitalized.",
  "Hero vampires drink a blood substitute, not human blood.",
  "Ashlee confronts the evil vampire when he nearly bites a second student—no fistfight; he surrenders when authorities arrive."
 ],
 romance: [
  "Crush feelings and blushing—nothing beyond that in owner pass.",
  "No immodest content."
 ],
 familyNegativity: [
  "Family is not the main focus every scene.",
  "A side character is very close with parents and a sister.",
  "Ashlee’s parents are not cast as villains—not an anti-family book in owner recall."
 ],
 },
 {
 titleRe: /\bgirl with the silver eyes\b|\bthe girl with the silver eyes\b/i,
 authorRe: /willo\s*davis\s*roberts|w\.?\s*d\.?\s*roberts/i,
 positiveRepresentation: [
  "People band together to support Katie through the story.",
  "She seeks out other silver-eyed children to find kindred spirits—not alone by the end."
 ],
 language: [
  "Owner pass—no foul or harsh language.",
  "No addiction themes.",
  "Brief alcohol mention—someone drinks a glass of wine.",
  "Silver-eyed powers trace to a specific medication their mothers took while pregnant; the drug was later discontinued because of side effects—not glamorized drug use."
 ],
 violence: [
  "Telekinetic “gift” powers—fantasy-science fiction, not real-world religion.",
  "A student hidden behind Katie tries to poke her with a Swiss Army knife; she uses her power to force it away and he is injured—not fatal or crippling in owner recall.",
  "Grandmother dies after falling down the stairs—accidental; no one else caused it.",
  "A government man visits because of rumors; adults find him suspicious and intimidating—he turns out to recruit for a gifted school, and people are unsure what to make of him."
 ],
 romance: [
  "No romantic storyline in owner pass.",
  "Brief immodesty beat—a swimming pool has people in typical immodest swimsuits; prose only, not illustrated (not a picture book)."
 ],
 familyNegativity: [
  "Katie’s parents are divorced but both care for her—no toxic co-parenting; they simply could not stay together.",
  "Her mother cares deeply; Katie keeps her powers secret from family.",
  "Grandmother seemed a little wary of her—not an anti-family book in owner recall."
 ],
 },
];

 function categoryNoteLines(value) {
 if (!value) return [];
 if (typeof value === "string") {
 var one = String(value).trim();
 return one ? [one] : [];
 }
 var out = [];
 for (var n = 0; n < value.length; n++) {
 var line = String(value[n] || "").trim();
 if (line) out.push(line);
 }
 return out;
 }

 function categoryClarifyingMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < CATEGORY_CLARIFYING_NOTES.length; i++) {
 var w = CATEGORY_CLARIFYING_NOTES[i];
 if (!w.titleRe || !w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 var boxes = [];
 for (var k = 0; k < CATEGORY_CLARIFYING_ORDER.length; k++) {
 var key = CATEGORY_CLARIFYING_ORDER[k];
 var lines = categoryNoteLines(w[key]);
 if (!lines.length) continue;
 boxes.push({ id: key, label: CATEGORY_CLARIFYING_LABELS[key], lines: lines });
 }
 if (!boxes.length) continue;
 return { boxes: boxes };
 }
 return null;
 }

 /**
 * Book Quest— prose originals you’ve hand-vetted that also have graphic novel remakes.
 * Site line means the original book; remakes aren’t always as modest (outfit panels, etc.).
 * Skip when the looked-up / recommended title is already a graphic/comic edition.
 */
 var PROSE_GRAPHIC_ADAPTATION_SITE_LINE =
 "This pick is the original book. A graphic novel remake of the same story isn’t always as modest— preview that edition separately if that’s what you’re getting.";

 var PROSE_WITH_GRAPHIC_ADAPTATION = [
 { titleRe: /\banne of green gables\b/i },
 { titleRe: /\bto kill a mockingbird\b/i },
 { titleRe: /\benola holmes\b/i },
 { titleRe: /\bcupcake diaries\b/i },
 { titleRe: /\bsweet valley twins\b/i },
 { titleRe: /\bbaby[- ]?sitters? club\b/i },
 { titleRe: /\bcharlotte'?s web\b/i },
 { titleRe: /\ba wrinkle in time\b/i },
 { titleRe: /\bthe hobbit\b/i }
 ];

 var GRAPHIC_EDITION_TITLE_RE = /\bgraphic\b|\bcomic\b|\bmanga\b/i;

 /**
 * @param {string} title
 * @param {string} [author]
 * @returns {{ label: string, detail: string, siteLine: string }|null}
 */
 function proseGraphicAdaptationMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 if (GRAPHIC_EDITION_TITLE_RE.test(tl)) return null;
 for (var i = 0; i < PROSE_WITH_GRAPHIC_ADAPTATION.length; i++) {
 var w = PROSE_WITH_GRAPHIC_ADAPTATION[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return {
 label: "Original book vs graphic remake",
 detail: PROSE_GRAPHIC_ADAPTATION_SITE_LINE,
 siteLine: PROSE_GRAPHIC_ADAPTATION_SITE_LINE,
 };
 }
 return null;
 }

 /**
 * Advisory only— this title is clean; same author’s other books may not be (shown as WARNING in Bookcheck).
 */
 var AUTHOR_OTHER_WORKS_NOTES = [
 {
 titleRe: /\bthe dragon'?s eye\b/i,
 authorRe: /chadda|sarwat\s*chadda|khan|joshua\s*khan/i,
 detail: bookNote("WARNING: Sarwat Chadda (pen name Joshua Khan)", [
 "This Spirit Animals volume is hand-verified clean; many of this author's other books are not family-friendly on Halalit.",
 "Shadow Magic trilogy (Joshua Khan pen)—firm no: fantasy magic, illegitimacy-centered plot in a later book, and harmful misrepresentation in naming (Arabic Devil word used for a character).",
 "Devil's Kiss / Dark Goddess—active culture misrepresentation in the title and framing.",
 "Ash Mistry, City of the Plague God, Spiritstone Saga, and related lines—preview each title separately; no blanket clean call."
 ]),
 }
 ];

 var AUTHOR_OTHER_WORKS_LABEL = "WARNING:";

 function foldAccents(s) {
 return String(s || "")
 .normalize("NFD")
 .replace(/[\u0300-\u036f]/g, "");
 }

 function norm(s) {
 return foldAccents(String(s || ""))
 .toLowerCase()
 .replace(/\s+/g, " ")
 .trim();
 }

 /**
 * @param {string} title
 * @param {string} author
 * @returns {{ tier: string, detail: string }|null}
 */
 function userDiscretionParkedMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 var authorWideHit = null;
 for (var i = 0; i < USER_DISCRETION_PARKED.length; i++) {
 var e = USER_DISCRETION_PARKED[i];
 if (e.authorWide) {
 if (!authorWideHit && al && e.authorRe && e.authorRe.test(al)) {
 if (!(e.exceptTitleRe && e.exceptTitleRe.test(tl))) authorWideHit = e;
 }
 continue;
 }
 if (!e.titleRe || !e.titleRe.test(tl)) continue;
 if (e.requireAuthor && !al) continue;
 if (e.authorRe && al && !e.authorRe.test(al)) continue;
 var immodestyPresent =
  e.immodestyPresent === "none" ||
  e.immodestyPresent === "swimsuits_revealing" ||
  e.immodestyPresent === "nudity_fanservice"
   ? e.immodestyPresent
   : null;
 return {
 tier: "user_discretion",
 detail: e.detail,
 immodestyPresent: immodestyPresent,
 requiresMentalHealthComfortOptIn: !!e.requiresMentalHealthComfortOptIn,
 requiresCulturalMisrepresentationOptIn: !!e.requiresCulturalMisrepresentationOptIn,
 };
 }
 if (!authorWideHit) return null;
 return {
 tier: "user_discretion",
 detail: authorWideHit.detail,
 requiresMentalHealthComfortOptIn: !!authorWideHit.requiresMentalHealthComfortOptIn,
 requiresCulturalMisrepresentationOptIn: !!authorWideHit.requiresCulturalMisrepresentationOptIn,
 };
 }

 function noRecommendKnownFanserviceMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < NO_RECOMMEND_KNOWN_FANSERVICE.length; i++) {
 var e = NO_RECOMMEND_KNOWN_FANSERVICE[i];
 if (!e.titleRe.test(tl)) continue;
 if (e.authorRe && al && !e.authorRe.test(al)) continue;
 return { tier: "flag_review", detail: e.detail };
 }
 return null;
 }

 function graphicFanserviceCautionMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < FANSERVICE_CAUTION_GRAPHIC.length; i++) {
 var e = FANSERVICE_CAUTION_GRAPHIC[i];
 if (!e.titleRe.test(tl)) continue;
 if (e.authorRe && al && !e.authorRe.test(al)) continue;
 return { tier: "fanservice_caution", detail: e.detail };
 }
 return null;
 }

 /** Shelf titles/authors that show the reader already seeks Islamic literature. */
 var ISLAMIC_LITERATURE_INTEREST_TITLE_RE =
 /\b(green deen|that can be arranged|ameena'?s ramadan|ramadan diary|muslim love story|islamic literature|islamic fiction|islamic |muslim |ramadan |eid al|eid mubarak|hijab|hijabi|mosque|quran|inshallah|salaam|prophet muhammad|life of muhammad|\bdeen\b)/i;

 var ISLAMIC_LITERATURE_INTEREST_AUTHOR_RE =
 /abdul-?matin|ibrahim abdul|fahmy|huda\s*f|kabil|sara\s*kabil|faruqi|reem\s*faruqi|saadia|asma\s*hussein|ruqaya|s\.?\s*k\.?\s*ali|aisha\s*saeed/i;

 /**
 * @param {string} title
 * @param {string} author
 * @returns {boolean}
 */
 function readerTitleSignalsIslamicLiteratureInterest(title, author) {
 var tl = norm(title);
 var al = norm(author);
 var blob = (tl + " " + al).trim();
 if (!blob) return false;
 if (ISLAMIC_LITERATURE_INTEREST_TITLE_RE.test(blob)) return true;
 if (al && ISLAMIC_LITERATURE_INTEREST_AUTHOR_RE.test(al)) return true;
 return false;
 }

 function implicitHandVetAuthor(title) {
 var Data = global.HalalitSuggestsData;
 if (Data && typeof Data.uniqueAuthorForHandVettedTitle === "function") {
 return Data.uniqueAuthorForHandVettedTitle(title) || "";
 }
 return "";
 }

 function verifiedCleanMatch(title, author) {
 if (noRecommendKnownFanserviceMatch(title, author)) return null;
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 if (!al) {
 var imp = implicitHandVetAuthor(title);
 if (imp) al = norm(imp);
 }
 if (/\bbabymouse\b/i.test(tl) && /\bbeach babe\b/i.test(tl)) return null;
 for (var i = 0; i < VERIFIED_CLEAN.length; i++) {
 var e = VERIFIED_CLEAN[i];
 if (!e.titleRe.test(tl)) continue;
 if (e.requireAuthor && !al) continue;
 if (e.authorRe && al && !e.authorRe.test(al)) continue;
 var romancePresent =
 e.romancePresent === "innocent" ||
 e.romancePresent === "none" ||
 e.romancePresent === "high_school"
 ? e.romancePresent
 : null;
 var lightRomanceOptIn =
 romancePresent === "innocent" ||
 romancePresent === "high_school" ||
 (!romancePresent && !!e.requiresLightRomanceOptIn);
 var magicPresent = e.magicPresent === "present" ? "present" : null;
 var magicOptIn =
 magicPresent === "present" || (!magicPresent && !!e.requiresMagicOptIn);
 var immodestyPresent =
 e.immodestyPresent === "none" ||
 e.immodestyPresent === "swimsuits_revealing" ||
 e.immodestyPresent === "nudity_fanservice"
  ? e.immodestyPresent
  : null;
 return {
 tier: "verified_clean",
 detail: e.detail,
 romancePresent: romancePresent,
 magicPresent: magicPresent,
 immodestyPresent: immodestyPresent,
 requiresIslamicLiteratureInterest: !!e.requiresIslamicLiteratureInterest,
 requiresLightRomanceOptIn: lightRomanceOptIn,
 requiresDeityMythologyOptIn: !!e.requiresDeityMythologyOptIn,
 requiresMagicOptIn: magicOptIn,
 requiresSubstanceOptIn: !!e.requiresSubstanceOptIn,
 requiresCulturalMisrepresentationOptIn: !!e.requiresCulturalMisrepresentationOptIn,
 requiresMentalHealthComfortOptIn: !!e.requiresMentalHealthComfortOptIn,
 negativeFamilyPortrayal: !!e.negativeFamilyPortrayal,
 excludesBookQuest: !!e.excludesBookQuest,
 ownerAiThemeAbsent: e.ownerAiThemeAbsent || null,
 };
 }
 return null;
 }

 function proColonialCautionMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < PRO_COLONIAL_CAUTION_NOTES.length; i++) {
 var w = PRO_COLONIAL_CAUTION_NOTES[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return { label: PRO_COLONIAL_CAUTION_LABEL, detail: w.detail };
 }
 return null;
 }

 function proColonialNoRecommendMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < PRO_COLONIAL_NO_RECOMMEND.length; i++) {
 var e = PRO_COLONIAL_NO_RECOMMEND[i];
 if (!e.titleRe.test(tl)) continue;
 if (e.authorRe && al && !e.authorRe.test(al)) continue;
 return { tier: "flag_review", detail: e.detail, proColonial: true };
 }
 return null;
 }

 function proColonialNoRecommendList() {
 var out = [];
 for (var i = 0; i < PRO_COLONIAL_NO_RECOMMEND.length; i++) {
 out.push({
 title: PRO_COLONIAL_NO_RECOMMEND[i].displayTitle,
 author: PRO_COLONIAL_NO_RECOMMEND[i].displayAuthor,
 });
 }
 return out;
 }

 function match(title, author) {
 var parked = userDiscretionParkedMatch(title, author);
 if (parked) return parked;
 var fanservice = noRecommendKnownFanserviceMatch(title, author);
 if (fanservice) return fanservice;
 var proColonial = proColonialNoRecommendMatch(title, author);
 if (proColonial) return proColonial;
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < WARNINGS.length; i++) {
 var w = WARNINGS[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.requireAuthor && !al) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return { tier: w.tier, detail: w.detail, agentFlag: !!w.agentFlag };
 }
 return null;
 }

 /**
 * @param {string} title
 * @param {string} author
 * @returns {{ tier: string, detail: string }|null}
 */
 function deityComfortMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < DEITY_COMFORT.length; i++) {
 var e = DEITY_COMFORT[i];
 if (!e.titleRe.test(tl)) continue;
 if (e.authorRe && al && !e.authorRe.test(al)) continue;
 return { tier: "deity_comfort", detail: e.detail || DEITY_COMFORT_DETAIL };
 }
 return null;
 }

 /**
 * @param {string} title
 * @param {string} author
 * @returns {{ label: string, detail: string }|null}
 */
 function familyPortrayalMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < FAMILY_PORTRAYAL_NOTES.length; i++) {
 var w = FAMILY_PORTRAYAL_NOTES[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return { label: FAMILY_PORTRAYAL_LABEL, detail: w.detail };
 }
 return null;
 }

 function culturalRepresentationMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < CULTURAL_REPRESENTATION_NOTES.length; i++) {
 var w = CULTURAL_REPRESENTATION_NOTES[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return { label: CULTURAL_REPRESENTATION_LABEL, detail: w.detail };
 }
 return null;
 }

 function faithInStoryMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < FAITH_IN_STORY_NOTES.length; i++) {
 var w = FAITH_IN_STORY_NOTES[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return { label: FAITH_IN_STORY_LABEL, detail: w.detail };
 }
 return null;
 }

 function parentNoteMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < PARENT_NOTES.length; i++) {
 var w = PARENT_NOTES[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return { label: PARENT_NOTE_LABEL, detail: w.detail };
 }
 return null;
 }

 function authorOtherWorksMatch(title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl) return null;
 for (var i = 0; i < AUTHOR_OTHER_WORKS_NOTES.length; i++) {
 var w = AUTHOR_OTHER_WORKS_NOTES[i];
 if (!w.titleRe.test(tl)) continue;
 if (w.authorRe && al && !w.authorRe.test(al)) continue;
 return { label: AUTHOR_OTHER_WORKS_LABEL, detail: w.detail };
 }
 return null;
 }

 /** Bullets/closings that mean family or community strain—not a hard shelf ban on its own. */
 var FAMILY_COMMUNITY_TONE_SIGNAL_RE =
 /family negativity|parent negativity|extended-family negativity|family-bash|community-bash|family-as-wound|imperfect-family|family tone|family-or-community|mosque\/social crowd|extended-family|divorced absent father|family is portrayed negatively/i;

 /** Other concerns in the same note—family opt-in must not override these. */
 var FAMILY_COMMUNITY_TONE_HARD_BLOCK_RE =
 /\blgbtq\b|two dads|same[- ]sex|illegitim|born out of wedlock|explicit insult|crude insult|fanservice|not owner-vetted|rest not owner|series not owner|christian holiday|christian christmas|deity or folklore|deity or mythology|deity-mythology|deity\/mythology|addiction|rehab|stockholm|won't recommend the series|won't recommend the line|won't recommend book|magic misfits|legal tone|underwear on a flagpole|dark classic|plot turns dark|bully uses|book \d+ not|book \d+ got|book \d+:|author notes lgbtq|wine in all three|graphic novels and comics often|jealous-girl dating|starclan|hindu mythology|individual books not owner|scary for sensitive/i;

 /** Book Quest pick titles that imply fantasy magic in the name. */
 var FANTASY_MAGIC_TITLE_RE =
 /\bmagic\b|\bwizard|\bwitch|\bspell|\bsorcery|\benchant|\bfablehaven|\bhobbit|\blord of the rings\b|\bfellowship of the ring\b|\bthe two towers\b|\breturn of the king\b|\bwardrobe|\boverlander|\bdrank the moon|\bprince of nowhere|\bpoison apple|\btuck everlasting|\bwrinkle in time|\bvampire|\beragon|\bunicorn chronicles|\bunicorn quest|\bunicorn school\b|\bspirit animals|\bprydain|\bharry potter|\bnevermoor|\bgregor the\b|\bschool for good and evil\b/i;

 /**
 * @param {string} title
 * @returns {boolean}
 */
 function titleSuggestsFantasyMagic(title) {
 var tl = norm(title);
 if (!tl) return false;
 return FANTASY_MAGIC_TITLE_RE.test(tl);
 }

 /** Bullets that mean fantasy magic—not a hard Book Quest ban when the reader opts in. */
 var MAGIC_SIGNAL_RE =
 /fantasy magic|\bmagic\b|\bwizard|\bwitch|\bspell|\bsorcery|\benchant|\bdark-magic|\bfantasy\b.*\bclean|\bhand-checked clean.*\bfantasy/i;

 /** Magic opt-in must not override these. */
 var MAGIC_HARD_BLOCK_RE =
 /\blgbtq\b|won't recommend|not owner-vetted|illegitim|born out of wedlock|fanservice|dark classic|plot turns dark|explicit insult|addiction|rehab|stockholm|book \d+ not|major side character tied to illegitimate/i;

 /** Light alcohol/drug/smoking beats—Starry River / Ranger's Apprentice / Hobbit level, not Haymitch. */
 var SUBSTANCE_LIGHT_SIGNAL_RE =
 /brief alcohol|alcohol mentions|wine mention|feast wine|butterbeer|inn alcohol|drink mentions|old-world feast|legal minor drinking|light dinner wine|frobscottle|currant wine|smoking mention|alcohol normalized|wine in all three|light drug|drug-related mentions|drug beats are called out|about hobbit-level/i;

 /** Substance opt-in must not override heavier mentions (e.g. Haymitch-level addiction). */
 var SUBSTANCE_HARD_BLOCK_RE =
 /addiction|rehab|drunkard|glamorized|serious positivity toward alcohol|major side character with alcohol problems|gets very drunk|bar scene with drinking|smoking addiction|alcohol addiction|won't recommend|morphine beat|drugs shown|illegitim|born out of wedlock|crude humor/i;

 /**
 * Hand-checked deity-comfort detail with light substance only (e.g. Grace Lin wine).
 * @param {string} title
 * @param {string} author
 * @returns {boolean}
 */
 function curatedDetailSubstanceOptIn(title, author) {
 var dc = deityComfortMatch(title, author);
 if (!dc || !dc.detail) return false;
 var d = String(dc.detail);
 if (!SUBSTANCE_LIGHT_SIGNAL_RE.test(d)) return false;
 if (SUBSTANCE_HARD_BLOCK_RE.test(d)) return false;
 return true;
 }

 /**
 * Book Quest: when the reader has not excluded negative family portrayal, allow curated picks
 * blocked only for sustained parent/guardian negativity—not everyday family arguments.
 * @param {string} _title
 * @param {string} _author
 * @param {{ tier?: string, detail?: string }|null} warning
 * @returns {boolean}
 */
 function bookQuestFamilyCommunityToneUnblocks(_title, _author, warning) {
 if (!warning || !warning.detail) return false;
 var d = String(warning.detail);
 if (/family-tone note/i.test(d)) return true;
 if (!FAMILY_COMMUNITY_TONE_SIGNAL_RE.test(d)) return false;
 if (FAMILY_COMMUNITY_TONE_HARD_BLOCK_RE.test(d)) return false;
 return true;
 }

 var NEGATIVE_FAMILY_PORTRAYAL_DETAIL_RE =
 /hostile|unfair|emotionally unsafe|family-as-wound|family-as-antagonist|sustained family-as-wound|irredeemable villain|cast as (?:an )?(?:irredeemable )?villain|portrayed as (?:an )?(?:irredeemable )?villain|(?:parent|mother|father|guardian).{0,40}(?:villain|antagonist|irredeemable)|(?:villain|antagonist|irredeemable).{0,40}(?:parent|mother|father|guardian)/i;

 /**
 * Book Quest: advisory or verified-clean notes with villainized or unfair parents/guardians.
 * Annoying-family friction alone does not count.
 * @param {string} title
 * @param {string} author
 * @returns {{ label: string, detail: string }|null}
 */
 function bookQuestNegativeFamilyPortrayalMatch(title, author) {
 var vc = verifiedCleanMatch(title, author);
 if (vc && vc.negativeFamilyPortrayal) {
 return { label: FAMILY_PORTRAYAL_LABEL, detail: vc.detail };
 }
 var fp = familyPortrayalMatch(title, author);
 if (fp && fp.detail && NEGATIVE_FAMILY_PORTRAYAL_DETAIL_RE.test(String(fp.detail))) return fp;
 return null;
 }

 /** Light crush / dating / prom beats—not adult, dark, or LGBTQ romance. */
 var LIGHT_ROMANCE_SIGNAL_RE =
 /light romance|light dating|dating romance|romance hints|romance threads|romance beat|crush|crushes|\bprom\b|kissing\/hugging|clean romance/i;

 var LIGHT_ROMANCE_HARD_BLOCK_RE =
 /\blgbtq\b|same[- ]sex|two dads|two moms|adult romance|erotic|dark romance|sexual tension|illegitim|won't recommend|won't auto-recommend|not owner-vetted|rest not owner|series not owner|author notes lgbtq|stockholm|jealous-girl dating gets weird/i;

 /**
 * Book Quest: hand-checked flag_review entries blocked only for light romance—opt-in on play page.
 * @param {string} _title
 * @param {string} _author
 * @param {{ tier?: string, detail?: string }|null} warning
 * @returns {boolean}
 */
 function bookQuestLightRomanceUnblocks(_title, _author, warning) {
 if (!warning || warning.tier !== "flag_review" || !warning.detail) return false;
 var d = String(warning.detail);
 if (/romance note/i.test(d) && /may auto-recommend with romance/i.test(d)) return true;
 if (!LIGHT_ROMANCE_SIGNAL_RE.test(d)) return false;
 if (LIGHT_ROMANCE_HARD_BLOCK_RE.test(d)) return false;
 return true;
 }

 /**
 * Book Quest: when the reader opts in, allow curated picks blocked only for fantasy magic.
 * @param {string} _title
 * @param {string} _author
 * @param {{ tier?: string, detail?: string }|null} warning
 * @returns {boolean}
 */
 function bookQuestMagicUnblocks(_title, _author, warning) {
 if (!warning || !warning.detail) return false;
 var d = String(warning.detail);
 if (/magic note/i.test(d) && /may auto-recommend with magic/i.test(d)) return true;
 if (!MAGIC_SIGNAL_RE.test(d)) return false;
 if (MAGIC_HARD_BLOCK_RE.test(d)) return false;
 return true;
 }

 /**
 * Book Quest: light alcohol/drug/smoking—Starry River / Ranger's Apprentice level, not Haymitch.
 * @param {string} _title
 * @param {string} _author
 * @param {{ tier?: string, detail?: string }|null} warning
 * @returns {boolean}
 */
 function bookQuestSubstanceUnblocks(_title, _author, warning) {
 if (!warning || !warning.detail) return false;
 var d = String(warning.detail);
 if (/substance note/i.test(d) && /may auto-recommend with alcohol/i.test(d)) return true;
 if (!SUBSTANCE_LIGHT_SIGNAL_RE.test(d)) return false;
 if (SUBSTANCE_HARD_BLOCK_RE.test(d)) return false;
 return true;
 }

 /** Book Quest: hand-checked deity/mythology—opt-in on play page, not a ban. */
 function bookQuestDeityUnblocks(_title, _author, warning) {
 if (!warning || !warning.detail) return false;
 var d = String(warning.detail);
 if (/deity note/i.test(d) && /may auto-recommend with deity/i.test(d)) return true;
 if (!/book quest includes/i.test(d)) return false;
 if (
 !/deity|mythology|folklore|gods treated|spirit realm|christian allegory|christian christmas|hindu mythology|egyptian gods|shinto-style spirits|yomi treated/i.test(
 d
 )
 ) {
 return false;
 }
 if (LIGHT_ROMANCE_HARD_BLOCK_RE.test(d) || SUBSTANCE_HARD_BLOCK_RE.test(d)) return false;
 return true;
 }

 var MENTAL_HEALTH_COMFORT_LABEL = "Mental-health comfort note";

 var MENTAL_HEALTH_SIGNAL_RE =
 /mental[- ]health|mental illness|mental-health weight|dark-mentality|anxiety and stress|suicide-related|mental-health-centered|centers on anxiety/i;

 /**
 * Hand-checked titles with mental-health weight (older-child / teen+ comfort opt-out).
 * @param {string} title
 * @param {string} author
 * @returns {{ label: string, detail: string, tier?: string }|null}
 */
 function mentalHealthComfortMatch(title, author) {
 var vc = verifiedCleanMatch(title, author);
 if (vc && vc.requiresMentalHealthComfortOptIn) {
 return {
 label: MENTAL_HEALTH_COMFORT_LABEL,
 detail:
 "Hand-checked mental-health weight for Older Child / Young Teen and Older Teen / Adult readers—not a ban. Halalit’s Book Quest includes these by default unless you exclude mental-health weight in Advanced recommendations settings.",
 tier: "verified_clean",
 };
 }
 var parked = userDiscretionParkedMatch(title, author);
 if (parked && parked.requiresMentalHealthComfortOptIn) {
 return {
 label: MENTAL_HEALTH_COMFORT_LABEL,
 detail:
 "Hand-checked mental-health weight for Older Child / Young Teen and Older Teen / Adult readers—not a ban. Exclude mental-health weight in Advanced recommendations settings if needed.",
 tier: "user_discretion",
 };
 }
 return null;
 }

 var ROMANCE_PRESENT_LABELS = {
 innocent: "Romance Present: Innocent",
 none: "Romance Present: None",
 high_school: "Romance Present: High School Level",
 };

 var MAGIC_PRESENT_LABELS = {
 present: "Magic: Present.",
 };

 var IMMODESTY_PRESENT_LABELS = {
 none: "Immodesty: None",
 swimsuits_revealing: "Immodesty: Swimsuits / revealing outfits",
 nudity_fanservice: "Immodesty: Nudity / fanservice",
 };

 function handVetEntryImmodestyMatch(arr, title, author) {
 var tl = norm(title);
 var al = norm(author);
 if (!tl || !arr) return null;
 for (var i = 0; i < arr.length; i++) {
  var e = arr[i];
  if (e.authorWide) continue;
  if (!e.titleRe || !e.titleRe.test(tl)) continue;
  if (e.requireAuthor && !al) continue;
  if (e.authorRe && al && !e.authorRe.test(al)) continue;
  var level =
   e.immodestyPresent === "none" ||
   e.immodestyPresent === "swimsuits_revealing" ||
   e.immodestyPresent === "nudity_fanservice"
    ? e.immodestyPresent
    : null;
  if (!level) continue;
  var label = IMMODESTY_PRESENT_LABELS[level];
  if (!label) continue;
  return { label: label, level: level };
 }
 return null;
 }

 /**
 * Hand-checked immodesty label when owner set immodestyPresent on the vet note.
 * @param {string} title
 * @param {string} author
 * @returns {{ label: string, level: string }|null}
 */
 function immodestyPresentMatch(title, author) {
 var hit =
  handVetEntryImmodestyMatch(NO_RECOMMEND_KNOWN_FANSERVICE, title, author) ||
  handVetEntryImmodestyMatch(USER_DISCRETION_PARKED, title, author) ||
  handVetEntryImmodestyMatch(WARNINGS, title, author) ||
  handVetEntryImmodestyMatch(VERIFIED_CLEAN, title, author);
 return hit;
 }

 /**
 * Hand-checked romance level when owner set romancePresent on the vet note.
 * @param {string} title
 * @param {string} author
 * @returns {{ label: string, level: string }|null}
 */
 function romancePresentMatch(title, author) {
 var vc = verifiedCleanMatch(title, author);
 if (!vc || !vc.romancePresent) return null;
 var label = ROMANCE_PRESENT_LABELS[vc.romancePresent];
 if (!label) return null;
 return { label: label, level: vc.romancePresent };
 }

 /**
 * Hand-checked magic label when owner set magicPresent on the vet note.
 * @param {string} title
 * @param {string} author
 * @returns {{ label: string, level: string }|null}
 */
 function magicPresentMatch(title, author) {
 var vc = verifiedCleanMatch(title, author);
 if (!vc || !vc.magicPresent) return null;
 var label = MAGIC_PRESENT_LABELS[vc.magicPresent];
 if (!label) return null;
 return { label: label, level: vc.magicPresent };
 }

 /** Bookcheck advanced filter: which comfort-note categories a line of text matches. */
 function comfortNoteCategories(text) {
 var d = String(text || "");
 if (!d.trim()) return [];
 var cats = [];
 if (
 /deity|mythology|folklore|starclan|mythological|gods treated|spirit realm|christian christmas|hindu mythology|egyptian gods|shinto-style spirits|yomi treated/i.test(
 d
 )
 ) {
 cats.push("deity");
 }
 if (FAMILY_COMMUNITY_TONE_SIGNAL_RE.test(d) && !FAMILY_COMMUNITY_TONE_HARD_BLOCK_RE.test(d)) cats.push("family");
 if (LIGHT_ROMANCE_SIGNAL_RE.test(d) && !LIGHT_ROMANCE_HARD_BLOCK_RE.test(d)) cats.push("romance");
 if (MAGIC_SIGNAL_RE.test(d) && !MAGIC_HARD_BLOCK_RE.test(d)) cats.push("magic");
 if (SUBSTANCE_LIGHT_SIGNAL_RE.test(d) && !SUBSTANCE_HARD_BLOCK_RE.test(d)) cats.push("substance");
 if (
 /cultural misrepresentation|cultural stereotyp|shallow or false representation|culture misrepresentation|misrepresentation of some peoples|partial culture misrepresentation|other-religion representation/i.test(
 d
 ) &&
 !/\bdemonizes an entire race|group-demonization|won't recommend the series|won't recommend the line/i.test(d)
 ) {
 cats.push("cultural");
 }
 if (MENTAL_HEALTH_SIGNAL_RE.test(d) && !/won't recommend mental-health-centered/i.test(d)) cats.push("mental_health");
 return cats;
 }

 global.HalalitCuratedShelfWarnings = {
 match: match,
 proColonialNoRecommendMatch: proColonialNoRecommendMatch,
 proColonialNoRecommendList: proColonialNoRecommendList,
 proColonialNoRecommend: PRO_COLONIAL_NO_RECOMMEND,
 userDiscretionParkedMatch: userDiscretionParkedMatch,
 userDiscretionParked: USER_DISCRETION_PARKED,
 userDiscretionParentWarningClosing: USER_DISCRETION_PARENT_WARNING_CLOSING,
 noRecommendKnownFanserviceMatch: noRecommendKnownFanserviceMatch,
 graphicFanserviceCautionMatch: graphicFanserviceCautionMatch,
 fanserviceNoRecommendClosing: FANSERVICE_NO_RECOMMEND_CLOSING,
 fanserviceCautionClosing: FANSERVICE_CAUTION_CLOSING,
 noRecommendKnownFanservice: NO_RECOMMEND_KNOWN_FANSERVICE,
 fanserviceCautionGraphic: FANSERVICE_CAUTION_GRAPHIC,
 deityComfortDetail: DEITY_COMFORT_DETAIL,
 deityComfortDetailVerified: DEITY_COMFORT_DETAIL_VERIFIED,
 deityComfortLabel: DEITY_COMFORT_LABEL,
 deityComfortMatch: deityComfortMatch,
 verifiedCleanMatch: verifiedCleanMatch,
 warnings: WARNINGS,
 deityComfort: DEITY_COMFORT,
 verifiedClean: VERIFIED_CLEAN,
 familyPortrayalMatch: familyPortrayalMatch,
 familyPortrayalLabel: FAMILY_PORTRAYAL_LABEL,
 familyPortrayalNotes: FAMILY_PORTRAYAL_NOTES,
 culturalRepresentationMatch: culturalRepresentationMatch,
 culturalRepresentationLabel: CULTURAL_REPRESENTATION_LABEL,
 culturalRepresentationNotes: CULTURAL_REPRESENTATION_NOTES,
 proColonialCautionMatch: proColonialCautionMatch,
 proColonialCautionLabel: PRO_COLONIAL_CAUTION_LABEL,
 proColonialCautionNotes: PRO_COLONIAL_CAUTION_NOTES,
 faithInStoryMatch: faithInStoryMatch,
 faithInStoryLabel: FAITH_IN_STORY_LABEL,
 faithInStoryNotes: FAITH_IN_STORY_NOTES,
 parentNoteMatch: parentNoteMatch,
 parentNoteLabel: PARENT_NOTE_LABEL,
 parentNotes: PARENT_NOTES,
 categoryClarifyingMatch: categoryClarifyingMatch,
 categoryClarifyingNotes: CATEGORY_CLARIFYING_NOTES,
 categoryClarifyingLabels: CATEGORY_CLARIFYING_LABELS,
 categoryClarifyingOrder: CATEGORY_CLARIFYING_ORDER,
 proseGraphicAdaptationMatch: proseGraphicAdaptationMatch,
 proseGraphicAdaptationSiteLine: PROSE_GRAPHIC_ADAPTATION_SITE_LINE,
 proseWithGraphicAdaptation: PROSE_WITH_GRAPHIC_ADAPTATION,
 authorOtherWorksMatch: authorOtherWorksMatch,
 authorOtherWorksLabel: AUTHOR_OTHER_WORKS_LABEL,
 authorOtherWorksNotes: AUTHOR_OTHER_WORKS_NOTES,
 bookQuestFamilyCommunityToneUnblocks: bookQuestFamilyCommunityToneUnblocks,
 bookQuestNegativeFamilyPortrayalMatch: bookQuestNegativeFamilyPortrayalMatch,
 bookQuestLightRomanceUnblocks: bookQuestLightRomanceUnblocks,
 bookQuestMagicUnblocks: bookQuestMagicUnblocks,
 bookQuestDeityUnblocks: bookQuestDeityUnblocks,
 bookQuestSubstanceUnblocks: bookQuestSubstanceUnblocks,
 titleSuggestsFantasyMagic: titleSuggestsFantasyMagic,
 curatedDetailSubstanceOptIn: curatedDetailSubstanceOptIn,
 comfortNoteCategories: comfortNoteCategories,
 romancePresentMatch: romancePresentMatch,
 romancePresentLabels: ROMANCE_PRESENT_LABELS,
 magicPresentMatch: magicPresentMatch,
 magicPresentLabels: MAGIC_PRESENT_LABELS,
 immodestyPresentMatch: immodestyPresentMatch,
 immodestyPresentLabels: IMMODESTY_PRESENT_LABELS,
 mentalHealthComfortLabel: MENTAL_HEALTH_COMFORT_LABEL,
 mentalHealthComfortMatch: mentalHealthComfortMatch,
 readerTitleSignalsIslamicLiteratureInterest: readerTitleSignalsIslamicLiteratureInterest,
 };
})(typeof window !== "undefined" ? window : this);
