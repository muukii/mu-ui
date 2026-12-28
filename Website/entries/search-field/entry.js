// Entry: the search field in this page's bar. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const field = (options) => {
    const made = SearchField.create({ label: "Sample search", ...options });
    const box = h("div", { style: "width:13.75rem" }, made.element);
    box.field = made;
    return box;
  };

  Catalog.add({
    id: "search-field",
    component: "SearchField",
    title: "Search field",
    kind: "Primitive",
    tags: { "Element": ["Input"], "Trigger": ["Type"] },
    words: ["search", "field", "input", "text", "find", "magnifier", "focus", "capsule"],
    extent: [220, 44],
    source: "Made for this page",
    added: "2026-12-26",
    lead: "Finds as you type, with no button to press. The field in the bar is the same component; the / key moves there from anywhere on this page.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System", ".searchable", ".searchable(text:), which the system places by itself", "The prompt, and suggestions where they help", "Nothing. A search inside a sheet or a form uses it too, in a NavigationStack of its own"],
      android: ["System", "SearchBar", "SearchBar of Material 3, or DockedSearchBar on a large screen", "The placeholder and the colours, through the theme", "Nothing"],
      web: ["Custom", "UI SDK's Input", "Input, Input group and Input clear of UI SDK, around a native input", "Clearing, Escape and returning the focus come from UI SDK", "The look, the focus ring inside, and / to get there"],
    },
    onIOS: { size: "Set by the system", disabled: ".disabled", value: "text:", placeholder: "prompt:", label: "The prompt", onInput: ".onChange(of:)" },
    play: {
      extent: [220, 44],
      start: { label: "Sample search" },
      samples: { value: [["Empty", ""], ["Typed", "Capsule"]] },
      make: (properties) => h("div", { style: "width:13.75rem" }, SearchField.create(properties).element),
    },
    live: () => field({}),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "Empty", picture: "bottom-light", dark: "bottom-dark", on: "phone", size: [402, 285], alt: "A capsule with a magnifier and the word Search", note: "The system places it at the bottom", web: () => field({ still: "rest" }) },
      { label: "On iPad it stands at the top, over the list", picture: "ipad-light", dark: "ipad-dark", on: "pad", size: [402, 285], alt: "The search field at the top right of an iPad screen" },
    ],
    states: [
      { label: "Empty", size: "Placeholder in soft", make: () => field({ still: "rest" }) },
      { label: "Focused", size: "The ring is inside the field", make: () => field({ still: "focused" }) },
      { label: "Typed", size: "Text in ink", make: () => field({ still: "focused", value: "Capsule" }) },
      { label: "Disabled", size: "Text and icon in soft", make: () => field({ still: "rest", value: "Capsule", disabled: true }) },
    ],
    notes: [
      ["The whole capsule is the target", "A press anywhere, the magnifier included, puts the cursor in the text."],
      ["Cleared in one press", "Once there is text, a cross stands at the end. It empties the field and leaves the cursor in it."],
      ["The ring lies inside", "The focus ring is ink, 2 pt, drawn inside the edge, so nothing around the field moves or gets cut."],
      ["No tint", "Searching is always possible and nothing is chosen yet, so the field stays quiet and leaves tintColor to the results."],
      ["16 pt text", "On an iPhone, a web page zooms in when the text of a field is smaller."],
    ],
    values: [
      ["Height", "regular 36 pt, large 44 pt", "Foundations"],
      ["Side padding", "12, 16 pt", "Foundations"],
      ["Icon to text", "8 pt", "Foundations"],
      ["Text", "body, 16 pt", "Foundations"],
      ["Corners", "Continuous capsule", "Foundations"],
      ["Colour", "fill, ink, soft", "Foundations"],
      ["Icon", "20 pt, line 1.7 pt", "Chosen"],
      ["Focus ring", "2 pt, 4 pt inside the edge", "Chosen"],
      ["Width in the bar", "At most 340 pt", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's search. There is no field of our own to put anywhere. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/search-field/SearchField.swift.txt" },
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The live version on this page works this way.", file: "entries/search-field/SearchField.web.txt" },
    ],
  });
})();
