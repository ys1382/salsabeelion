/**
 * Halalit — owner on-site vet flag checkboxes (shared with Bookcheck / Book Quest).
 */
(function (global) {
  var FLAG_DEFS = [
    { key: "requiresDeityMythologyOptIn", label: "Deity / mythology opt-in" },
    { key: "requiresSubstanceOptIn", label: "Alcohol / drug mentions opt-in" },
    { key: "requiresCulturalMisrepresentationOptIn", label: "Cultural misrepresentation opt-in" },
    { key: "negativeFamilyPortrayal", label: "Negative family portrayal (parent note)" },
    { key: "requiresIslamicLiteratureInterest", label: "Islamic-literature interest shelf" },
    { key: "excludesBookQuest", label: "Off Book Quest (hand-checked but don’t suggest)" },
  ];

  function flagsHtml(idPrefix) {
    var id = idPrefix || "ownerVet";
    var parts = [
      '<p class="owner-vet-flags-lead muted">Same flags as code hand-vets—readers only see them if their settings allow.</p>',
      '<label class="owner-vet-field">Romance present<select id="' +
        id +
        'RomancePresent" data-vet-romance-present>' +
        '<option value="">— not set —</option>' +
        '<option value="innocent">Innocent</option>' +
        '<option value="high_school">High school level</option>' +
        '<option value="none">None</option>' +
        "</select></label>",
      '<label class="owner-vet-field">Magic present<select id="' +
        id +
        'MagicPresent" data-vet-magic-present>' +
        '<option value="">— not set —</option>' +
        '<option value="present">Present</option>' +
        "</select></label>",
      '<label class="owner-vet-field">Immodesty present<select id="' +
        id +
        'ImmodestyPresent" data-vet-immodesty-present>' +
        '<option value="">— not set —</option>' +
        '<option value="none">None</option>' +
        '<option value="swimsuits_revealing">Swimsuits / revealing</option>' +
        '<option value="nudity_fanservice">Nudity / fanservice</option>' +
        "</select></label>",
    ];
    for (var i = 0; i < FLAG_DEFS.length; i++) {
      var f = FLAG_DEFS[i];
      var slug = f.key.replace(/^requires/, "").replace(/OptIn$/, "");
      parts.push(
        '<label><input type="checkbox" id="' +
          id +
          "Flag" +
          slug +
          '" data-vet-flag="' +
          f.key +
          '" /> ' +
          f.label +
          "</label>"
      );
    }
    return parts.join("");
  }

  function readFlags(root, idPrefix) {
    var id = idPrefix || "ownerVet";
    var wrap = root.querySelector("#" + id + "FlagsWrap");
    if (!wrap) return {};
    var out = {};
    var romanceEl = wrap.querySelector("[data-vet-romance-present]");
    if (romanceEl && romanceEl.value) out.romancePresent = romanceEl.value;
    var magicEl = wrap.querySelector("[data-vet-magic-present]");
    if (magicEl && magicEl.value) out.magicPresent = magicEl.value;
    var immodestyEl = wrap.querySelector("[data-vet-immodesty-present]");
    if (immodestyEl && immodestyEl.value) out.immodestyPresent = immodestyEl.value;
    var boxes = wrap.querySelectorAll("[data-vet-flag]");
    for (var i = 0; i < boxes.length; i++) {
      var key = boxes[i].getAttribute("data-vet-flag");
      if (key) out[key] = !!boxes[i].checked;
    }
    return out;
  }

  function writeFlags(root, idPrefix, flags) {
    var id = idPrefix || "ownerVet";
    var wrap = root.querySelector("#" + id + "FlagsWrap");
    if (!wrap || !flags) return;
    var romanceEl = wrap.querySelector("[data-vet-romance-present]");
    if (romanceEl) {
      var rp = flags.romancePresent;
      if (!rp && flags.requiresLightRomanceOptIn) rp = "innocent";
      romanceEl.value =
        rp === "innocent" || rp === "none" || rp === "high_school" ? rp : "";
    }
    var magicEl = wrap.querySelector("[data-vet-magic-present]");
    if (magicEl) {
      var mgp = flags.magicPresent;
      if (!mgp && flags.requiresMagicOptIn) mgp = "present";
      magicEl.value = mgp === "present" ? mgp : "";
    }
    var immodestyEl = wrap.querySelector("[data-vet-immodesty-present]");
    if (immodestyEl) {
      var imp = flags.immodestyPresent;
      immodestyEl.value =
        imp === "none" || imp === "swimsuits_revealing" || imp === "nudity_fanservice"
          ? imp
          : "";
    }
    var boxes = wrap.querySelectorAll("[data-vet-flag]");
    for (var i = 0; i < boxes.length; i++) {
      var key = boxes[i].getAttribute("data-vet-flag");
      boxes[i].checked = !!(key && flags[key]);
    }
  }

  global.HalalitOwnerVetFlags = {
    FLAG_DEFS: FLAG_DEFS,
    flagsHtml: flagsHtml,
    readFlags: readFlags,
    writeFlags: writeFlags,
  };
})(typeof window !== "undefined" ? window : this);