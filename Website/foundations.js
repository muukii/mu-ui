// The view at #foundations: the values from tokens.js, shown in use, and how a new UI joins them.
(function () {
  "use strict";
  const { h, section, table, wide, tintPicker, lookPicker } = Catalog;
  const kit = DesignPlayground;

  const spec = (name, value, use) => h("div", { className: "spec" }, h("b", {}, name), h("span", {}, value), use && h("small", {}, use));

  function colors() {
    return h("div", { className: "tokens" }, ...Object.entries(Tokens.color).map(([name, [light, dark, use]]) =>
      h("div", {}, h("div", { className: "swatch", "data-corner": String(Tokens.corner.medium[0]), style: `background:linear-gradient(90deg, ${light} 50%, ${dark} 50%)` }), spec(name, `${light} / ${dark}`, use))));
  }

  /** The variable, what follows it, and the choices. */
  function tint() {
    const swatch = (name) => h("div", { className: "swatch", "data-corner": String(Tokens.corner.medium[0]), style: `background:var(--${name})` });
    const own = [["tint-color", "tintColor", "The colour you pick. The rest follow from it"], ...Object.entries(Tokens.derived).map(([name, [, , use]]) => [name, name, use])];
    return [
      h("p", { className: "key" }, "One variable holds the colour that marks what matters. Change it and the colours below, and everything that uses them, change with it. A colour you try here goes back to black and white on reload."),
      tintPicker(),
      h("div", { className: "tokens follow" }, ...own.map(([name, title, use]) => h("div", {}, swatch(name), spec(title, `--${name}`, use)))),
      h("p", { className: "key after" }, "Text, surfaces, dividers and focus rings stay as they are. Set ", h("code", {}, "--tint-color"), " on the web, or ", h("code", {}, ".tintColor(_:)"), " on iOS, on the whole page or on any part of it."),
    ];
  }

  /** The shapes of controls: a circle, a capsule of any length, or rounded. */
  function shapes() {
    return h("div", { className: "tokens wide shapes" }, ...[["Circle", 44], ["Short capsule", 52], ["Capsule", 104], ["Rounded", 104, Tokens.rounded.large]].map(([name, w, radius = Infinity]) => {
      const box = h("div", { className: "sample", "data-corner": String(Tokens.corner.medium[0]) });
      box.innerHTML = `<svg width="${w}" height="44" aria-hidden="true"><path d="${kit.continuousPath(w, 44, radius)}"/></svg>`;
      return h("div", {}, box, spec(name, `${w} × 44pt${radius === Infinity ? "" : `, corner ${radius}`}`));
    }));
  }

  /** Where the foundations stand: under the properties of the components, and those under semantics. */
  function layers() {
    return [
      h("div", { className: "columns" },
        h("div", {}, h("h3", {}, "Foundations"), h("p", {}, "The values on this page. They know nothing about components. tintColor and the reader's settings are variables: set around the parts, they reach everything inside.")),
        h("div", {}, h("h3", {}, "Properties"), h("p", {}, "Each component has its own: kind, size, shape. They choose among the values and control how it looks. When a new UI differs from a part we have in one respect only, that part gets a property.")),
        h("div", {}, h("h3", {}, "Semantics"), h("p", {}, "What a thing means: primary, cancel, in a dialog, text-secondary. Meanings choose the properties and the colours.")),
        h("div", {}, h("h3", {}, "Components"), h("p", {}, "The parts to touch: the system's own where there is one, ours where one is missing. A component is asked for by its meaning.")),
        h("div", {}, h("h3", {}, "Screens"), h("p", {}, "Which structure suits what a person came to do, and which part suits which situation. A screen speaks in meanings only."))),
      h("p", { className: "key" }, "The layers say what a screen is made of. When to think about which one is told in ", h("a", { href: "#making" }, "Making a screen"), "."),
      ActionButton.create({ ...Semantics.button("secondary", "row"), href: "#semantics", label: "Open Semantics" }).element,
    ];
  }

  /** What is left out, and what takes its place. */
  function avoided() {
    return [
      h("p", { className: "key" }, "Left out even when the original has it. The rules on shape are for surfaces and controls, not for lines inside an icon."),
      table(["Not used", "Instead", "Why"], Tokens.avoid.map(({ what, instead, why }) => [what, instead, why]), { quiet: [2] }),
    ];
  }

  // MARK: Platforms

  const AXIS = [
    ["Take the system's", "On iOS and Android, the system's own part comes first. People know it, it speaks to VoiceOver and TalkBack, and its next look arrives by itself."],
    ["Give it our values", "The tint, the label, the size: only what the part offers to set. Nothing is drawn over it, and no background goes behind it."],
    ["Fill the gap", "Make our own only where the system has nothing, or where what was good in the original would be lost."],
    ["In tune with it", "What we add uses the system's text styles, sizes to press, states and settings, and has system parts inside, so that the two stand side by side."],
  ];
  /** Every entry on every platform, read from the entries themselves. */
  function sources() {
    return [
      h("p", { className: "key" }, "This system is for mobile apps first. An app is built from the system's own components, and ours are there for what is missing. The web has no system components, so everything there is ours. It follows UI SDK by Vercel (in beta): UI SDK brings state, keys, focus and events, and we bring the look."),
      h("ol", { className: "steps-list" }, ...AXIS.map(([name, text]) => h("li", {}, h("b", {}, name), h("p", {}, text)))),
      h("div", { className: "after" }, wide("Each entry on each platform", table(["", "iOS", "Android", "Web"],
        Catalog.entries.filter((entry) => entry.kind !== "Page part").map(({ title, platforms: { ios, android, web } }) => [title, ...[ios, android, web].map(([way, name]) => (way === "Custom" ? (name ? `Ours, on ${name}` : "Ours") : `System: ${name}${way === "System" ? "" : ", and ours"}`))]), { strong: (cell) => cell.startsWith("System") }))),
      h("p", { className: "key after" }, "Each entry says what it is built from on each platform, what it sets, and what is ours. The parts of a landing page are for the web only."),
    ];
  }

  // What stays the same wherever this system is drawn, and what it leaves to the platform.
  const SAME = [
    ["Colour", "The neutral colours, one tintColor, and text on a tint that fits it, in light and in dark. System parts take them through their tint or theme."],
    ["Shape", "System parts keep the system's shape. Ours have continuous corners and capsules, concentric when nested, drawn by hand where the platform has no such curve."],
    ["Motion", "System parts keep the system's motion. Ours use the same springs everywhere: quick to answer, a little past the goal when something opens."],
  ];
  const FOLLOWS = [
    ["Goes by", "Human Interface Guidelines", "Material 3", "WCAG 2.2, and the browser's settings"],
    ["Components", "The system's own first", "Material 3's own first", "Ours, on UI SDK"],
    ["Text size", "The system's text styles, through Dynamic Type", "sp, from Material's type scale. Android enlarges up to 200%, large text less than small", "rem, from the browser's own size. text-scale brings in the size set on the phone; Safari on iPhone gets it from the system's body style"],
    ["Reading text", "17 pt, body", "16 sp, bodyLarge", "16 px"],
    ["Heights", "The system's control sizes. Ours grow with the text, through ScaledMetric", "Material's. Ours grow with the text", "Grow with the text"],
    ["Room to press", "44 pt", "48 dp", "44 px for a finger; WCAG asks for 24"],
    ["Light and dark", "Light and Dark Mode", "The system's dark theme. A colour from the wallpaper can be the tintColor", "prefers-color-scheme"],
    ["More contrast", "Increase Contrast", "The contrast setting, from Android 14", "prefers-contrast, and forced colours"],
    ["Less motion", "Reduce Motion", "Remove animations", "prefers-reduced-motion"],
    ["Typeface", "SF Pro", "The system's", "The system's"],
    ["Press", "The system's. Ours shrink to 97%", "Material's ripple. Ours shrink to 97% too", "Shrinks to 97%. Words alone fade instead"],
  ];
  function follows() {
    return [
      h("p", { className: "key" }, "It should be recognised anywhere and still feel at home where it runs."),
      h("div", { className: "columns" }, ...SAME.map(([name, text]) => h("div", {}, h("h3", {}, name), h("p", {}, text)))),
      wide("What follows the platform", table(["Follows the platform", "iOS", "Android", "Web"], FOLLOWS)),
    ];
  }
  function reading() {
    return [
      h("p", { className: "key" }, "The page follows your device. These stand in for its settings, so you can see what they do to everything here."),
      lookPicker(),
      table(["Setting", "What changes"], [
        ["Larger text", "Text, heights and icons grow together, and columns give way. Words wrap and nothing is cut off. On the cards a component is shown whole; choose Actual size to see it as large as it gets."],
        ["Dark", "Every colour has a pair. tintColor has one too, and the text on it is chosen again."],
        ["More contrast", "Secondary text reaches 7 to 1, lines and outlines 3 to 1, and the text on a tint takes black or white by ratio alone, at least 4.5 to 1."],
        ["Normal contrast", "Text on the neutral colours has at least 4.5 to 1. Large text around a highlight has at least 3 to 1. White on a mid-bright tint can be lower, down to 3 to 1 with the tints offered here, because white is seen better there than black."],
      ]),
    ];
  }

  function types() {
    return h("div", { className: "types" }, ...Object.entries(Tokens.type).map(([name, [weight, size, leading, use, ios, android]]) => {
      const points = [size].flat();
      return h("div", {}, h("p", { style: `font:var(--${name})` }, name === "label" || name === "control" ? "Scroll to tab" : "See how it moves"),
        spec(name, `${points.length > 1 ? `${points[0]} to ${points[points.length - 1]}` : points[0]} pt, weight ${weight}, leading ${leading}`, `${use}. iOS ${ios}, Android ${android}`));
    }));
  }

  /** One sentence in ink, and everything around it a clear step back. */
  function highlight() {
    const say = (lead, rest) => h("p", { className: "st-heading" }, h("span", { className: "st-lead" }, lead), " ", h("span", { className: "st-rest" }, rest));
    return [
      h("p", { className: "key" }, "To make words stand out inside a large text, leave them as they are and let the rest step back."),
      h("div", { className: "pair" },
        h("div", { className: "sample tall", "data-corner": String(Tokens.corner.medium[0]) }, h("div", { className: "st size-aside" }, say("Say what matters.", "Let everything around it step back."))),
        h("ol", {},
          h("li", {}, h("b", {}, "Ink and recede"), ". The highlight is ink, the rest is recede. No third tone, and no tintColor in the sentence."),
          h("li", {}, h("b", {}, "Only the colour differs"), ". Size and weight stay the same, so it is still one text."),
          h("li", {}, h("b", {}, "One highlight"), " in a text, a whole phrase or sentence. Read alone, it still makes sense."),
          h("li", {}, h("b", {}, "24 pt and up"), ". recede has at least 3 to 1, which is enough only for large text. Smaller text uses soft."),
          h("li", {}, h("b", {}, "More contrast"), " brings recede up to at least 4.5 to 1."),
          h("li", {}, h("b", {}, "In an app"), ", the system's own pair: .primary and .secondary on iOS, onSurface and onSurfaceVariant on Android."))),
    ];
  }

  function corners() {
    return h("div", { className: "tokens" }, ...Object.entries(Tokens.corner).map(([name, [radius, use]]) =>
      h("div", {}, h("div", { className: "shape", "data-corner": radius === Infinity ? "capsule" : String(radius) }), spec(name, radius === Infinity ? "Half the height" : `${radius} pt`, use))));
  }

  /** A corner inside a corner: the two share a centre. The gap can be changed. */
  function concentric() {
    const W = 260, H = 164, outer = 44; // twice the card's corner, so that the curve is easy to see
    const box = h("div", { className: "sample tall", "data-corner": String(Tokens.corner.medium[0]) });
    const sum = h("p", { className: "sum", role: "status" });
    const draw = (gap) => {
      const inner = Tokens.concentric(outer / 2, gap), g = gap * 2;
      const at = outer; // the shared centre, from the top left
      box.innerHTML = `<svg viewBox="-1 -1 ${W + 2} ${H + 2}" width="${W}" height="${H}" class="nested" aria-hidden="true">
        <path class="outer" d="${kit.continuousPath(W, H, outer)}"/>
        <path class="inner" transform="translate(${g} ${g})" d="${kit.continuousPath(W - 2 * g, H - 2 * g, inner * 2)}"/>
        ${inner === outer / 2 - gap ? `<path class="ray" d="M${at} ${at}L${(at - outer * Math.SQRT1_2).toFixed(2)} ${(at - outer * Math.SQRT1_2).toFixed(2)}M${at} ${at}V0M${at} ${at}H0"/><circle class="centre" cx="${at}" cy="${at}" r="3"/>` : ""}</svg>`;
      sum.textContent = `${outer / 2} \u2212 ${gap} = ${inner} pt`;
    };
    const gaps = [4, 8, 12, 16];
    const pick = SegmentedControl.create({ ...Semantics.choice("setting"), label: "Gap", options: gaps.map((gap) => [String(gap), gap]), value: 8, onChange: draw });
    draw(8);
    return [
      h("p", { className: "key" }, "A shape in another shape's corner turns around the same centre: inner radius = outer radius \u2212 gap."),
      h("div", { className: "pair" },
        h("div", {}, box, h("div", { className: "under" }, h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, "Gap"), pick.element), sum)),
        h("ol", {},
          h("li", {}, h("b", {}, "Same gap on both sides"), " of the corner. If the two differ, or the shape is away from the corner, it takes its own corner from the list above."),
          h("li", {}, h("b", {}, "Outside in"), ": the outer corner is set first. Building outwards, add the gap instead."),
          h("li", {}, h("b", {}, `Never under ${Tokens.corner.mark[0]} pt`), ". When the gap uses up the radius, the inner corner stops there."),
          h("li", {}, h("b", {}, "A capsule in a capsule"), " stays a capsule. The marker of the segmented control sits 4 pt in, the rim of a floating button 1 pt."),
          h("li", {}, h("b", {}, "Both are continuous"), ". Rims and hairlines are insets of the outer curve itself."))),
    ];
  }

  /** Something that shares no centre with what it lies in: blur it, then place what is left. */
  function balance() {
    const W = 200, H = 56, size = 28;
    const bar = (left, blurred) => `<svg viewBox="-1 -1 ${W + 2} ${H + 2}" class="nested balance" aria-hidden="true">
      <filter id="balance-${left}" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="${H / 16}"/></filter>
      <path class="outer" d="${kit.continuousPath(W, H, Infinity)}"/>
      <g${blurred ? ` filter="url(#balance-${left})"` : ""}><path class="inner" transform="translate(${left} ${(H - size) / 2})" d="${kit.continuousPath(size, size, 6.4)}"/>
      <path class="inner" transform="translate(${W - 94 - 10} 10)" d="${kit.continuousPath(94, 36, Infinity)}"/></g></svg>`;
    const rows = [[16, "16 pt: too close"], [22, "22 pt: in balance"]].map(([left, text]) => ({ left, box: h("div", {}), text }));
    const draw = (blurred) => { for (const { left, box } of rows) box.innerHTML = bar(left, blurred); };
    const pick = SegmentedControl.create({ ...Semantics.choice("setting"), label: "View", options: [["Sharp", 0], ["Blurred", 1]], value: 1, onChange: draw });
    draw(1);
    return [
      h("p", { className: "key" }, "A square mark in a capsule has no centre to share with it. Blur it, and place the shape that is left."),
      h("div", { className: "pair" },
        h("div", { className: "balances" }, ...rows.map(({ box, text }) => h("figure", {}, box, h("figcaption", {}, text))), h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, "View"), pick.element)),
        h("ol", {},
          h("li", {}, h("b", {}, "Blur what lies inside"), ", by a sixteenth of the outer height. Its details go and its weight stays."),
          h("li", {}, h("b", {}, "Even out the room"), ": move it until the blur comes as near to the curve as to the straight edge above."),
          h("li", {}, h("b", {}, "By eye or by number"), ". The same blur puts the capsule on the right at 10 pt, exactly where it is concentric, and the mark on the left at 22."),
          h("li", {}, h("b", {}, "Or round it"), ". A mark in a circle or a capsule of its own can be concentric again."),
          h("li", {}, "From Apple's session Design dynamic Live Activities, WWDC23."))),
    ];
  }

  /** A text button: nothing but its words, and the part around them that can be pressed. */
  function wordsAlone() {
    const box = h("div", { className: "sample tall", "data-corner": String(Tokens.corner.medium[0]) }, h("div", { className: "words-alone" },
      h("h3", {}, "Storage"), h("p", {}, "12 of 50 GB used"),
      ActionButton.create({ ...Semantics.button("secondary", "row"), label: "Get more space" }).element,
      h("div", {}, ActionButton.create({ ...Semantics.button("quiet", "row"), label: "Manage storage" }).element)));
    const room = SegmentedControl.create({ ...Semantics.choice("setting"), label: "Room to press", options: [["Hidden", 0], ["Shown", 1]], value: 0, onChange: (shown) => box.classList.toggle("room", Boolean(shown)) });
    return [
      h("p", { className: "key" }, "A text button is its words and nothing else. With no face to keep room for, the words are in line by themselves."),
      h("div", { className: "pair" },
        h("div", {}, box, h("div", { className: "under" }, h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, "Room to press"), room.element))),
        h("ol", {},
          h("li", {}, h("b", {}, "No face, now or later"), ". Under a pointer the words change their shade, while pressed they fade to 20%, as on iOS. Nothing appears around or under them."),
          h("li", {}, h("b", {}, "A step away"), ". A colour gets stronger. Black and white have nowhere to go, so they step back."),
          h("li", {}, h("b", {}, "As large as its words"), ". A button with a face lines up by the face, one without by the words."),
          h("li", {}, h("b", {}, "Room to press"), " is not seen and takes no room: 12 pt past the words, 44 pt high. 24 pt between two of them, and it meets without overlapping."),
          h("li", {}, h("b", {}, "The keyboard's ring stays"), ", drawn around the words."),
          h("li", {}, h("b", {}, "In an app"), ", the system's own: .borderless on iOS, TextButton on Android."))),
    ];
  }

  function spaces() {
    return h("div", { className: "spaces" }, ...Tokens.space.map((points) =>
      h("div", {}, h("i", { style: `width:${points}px` }), h("span", {}, `${points} pt`))));
  }

  /** The controls this page is made of, at their heights. */
  function controls() {
    const button = (kind, label) => ActionButton.create({ kind, label }).element;
    let on = false;
    const stays = ActionButton.create({ label: "Filter", chosen: on, onPress: () => { on = !on; stays.setChosen(on); } });
    const rows = [
      ["filled", button("filled", "Copy"), "The strongest button. One per screen"],
      ["soft", button("soft", "Back"), "A quiet button"],
      ["plain", button("plain", "Close"), "Words alone"],
      ["floating", button("floating", "Add"), "Lies above content"],
      ["Icon only", ActionButton.create({ kind: "soft", label: "Add", icon: "M10 4V16M4 10H16", iconOnly: true }).element, "A circle, for an icon everyone knows"],
      ["Stays on", stays.element, "A button that is on or off. On, it is filled"],
      ["Search field", h("div", { style: "width:200px" }, SearchField.create({ label: "Sample search" }).element), "Finds as you type"],
      ["Segmented control", SegmentedControl.create({ label: "Sample", options: [["Day", 1], ["Week", 2]] }).element, "The choice is a quiet highlight; its label keeps its colour"],
    ];
    return h("div", { className: "tokens wide" }, ...rows.map(([name, node, use]) =>
      h("div", {}, h("div", { className: "sample", "data-corner": String(Tokens.corner.medium[0]) }, node), spec(name, `${Tokens.height.large[0]} pt high`, use))));
  }

  /** What floats above content: four layers from one curve. */
  function floating() {
    const w = 132, high = 44;
    const path = (inset) => kit.continuousPath(w, high, Infinity, { inset });
    const box = h("div", { className: "sample tall", "data-corner": String(Tokens.corner.medium[0]) });
    box.innerHTML = `<svg viewBox="0 0 ${w} ${high}" width="${w * 1.6}" height="${high * 1.6}" class="float" aria-hidden="true"><path d="${path(-0.5)}" fill="var(--edge)"/><path d="${path(0)}" fill="var(--rim)"/><path d="${path(1)}" fill="var(--float)"/></svg>`;
    return h("div", { className: "pair" }, box, h("ol", {},
      h("li", {}, h("b", {}, "Face"), " float"), h("li", {}, h("b", {}, "Lit rim"), " rim, 1 pt inside"),
      h("li", {}, h("b", {}, "Hairline"), " edge, 0.5 pt outside"), h("li", {}, h("b", {}, "Shadow"), " black 8%, 4.5 pt down, 14 pt blur"),
      h("li", {}, "Face, rim and hairline are insets of one continuous curve, never shapes stacked by eye.")));
  }

  /** Each spring as a curve, and a bar that moves with it when pressed. */
  function motions() {
    const plot = ({ duration, bounce, push }) => {
      const spring = new kit.SpringGroup({ p: 0 }, { duration, bounce });
      spring.to({ p: 1 }, { duration, bounce }, { p: push });
      let d = "M0 60";
      for (let ms = 5; ms <= 400; ms += 5) { spring.step(0.005); d += `L${ms / 2} ${(60 - spring.value.p * 50).toFixed(2)}`; }
      return `<svg viewBox="-2 0 204 64" aria-hidden="true"><path class="rule" d="M0 10H200"/><path d="${d}"/></svg>`;
    };
    return h("div", { className: "tokens wide" }, ...["open", "close", "press"].map((name) => {
      const { push, use, ...spring } = Tokens.motion[name];
      const bar = h("i");
      const state = new kit.SpringGroup({ x: 0 }, spring);
      const draw = () => { bar.style.width = `calc(${Tokens.height.compact[0]}px + (100% - ${Tokens.height.compact[0]}px) * ${Math.max(0, state.value.x) * 0.9})`; kit.setCorners(bar, bar.offsetWidth, Tokens.height.compact[0], Infinity); };
      const loop = kit.createLoop((dt) => { state.step(dt); const done = state.settled(0.001); if (done) state.jump(state.target); draw(); return !done; });
      const button = h("button", { type: "button", className: "sample play", "data-corner": String(Tokens.corner.medium[0]), "aria-label": `Move with the ${name} spring` });
      button.innerHTML = plot({ ...spring, push });
      button.append(h("span", { className: "track" }, bar));
      button.addEventListener("click", () => {
        const x = state.target.x > 0.5 ? 0 : 1;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { state.jump({ x }); draw(); return; }
        state.to({ x }, spring, { x: state.velocity.x + push * (x - state.value.x) });
        loop.start();
      });
      requestAnimationFrame(draw);
      return h("div", {}, button, spec(name, `duration ${spring.duration}, bounce ${spring.bounce}, push ${push}`, use));
    }));
  }

  const STEPS = [
    ["Keep", "What it does, the order of its motion and how it answers a touch. That is usually why it was worth keeping, so it carries over as measured."],
    ["Look for the system's", "On iOS and Android, find the system part that does this. If there is one, it is used there, and only the web version is drawn."],
    ["Replace", "Colour, type, corners, spacing, heights, rim, shadow and springs become the nearest foundation value. Logos and pictures of its own become neutral ones."],
    ["Add", "A property on the part we have, when only one thing differs. A new foundation value only when the nearest one loses what was good. No exceptions inside one component."],
    ["Compare", "The original and the adapted version sit side by side on the component's page, with what became what, and with how it is made on each platform."],
  ];

  /** The sections in order: a title, and what makes the rest. The sidebar lists the titles. */
  const SECTIONS = [
    ["Layers", () => [...layers()]],
    ["System first", () => [...sources()]],
    ["Bringing in a new UI", () => [h("ol", { className: "steps-list" }, ...STEPS.map(([name, text]) => h("li", {}, h("b", {}, name), h("p", {}, text))))]],
    ["Not used", () => [...avoided()]],
    ["Text size, light and dark", () => [...reading()]],
    ["iOS, Android and Web", () => [...follows()]],
    ["tintColor", () => [...tint()]],
    ["Colour", () => [h("p", { className: "key" }, "Light on the left, dark on the right."), colors()]],
    ["Type", () => [types()]],
    ["Highlight in text", () => [...highlight()]],
    ["Shapes", () => [h("p", { className: "key" }, "A control is a continuous capsule of any length, or a circle for an icon alone. A button can also be rounded, by its shape property: among other things in a box with corners of its own, such as a dialog."), shapes()]],
    ["Corners", () => [corners()]],
    ["Concentric corners", () => [...concentric()]],
    ["Balance without a shared centre", () => [...balance()]],
    ["Words alone", () => [...wordsAlone()]],
    ["Spacing", () => [spaces()]],
    ["Controls", () => [controls()]],
    ["Floating", () => [floating()]],
    ["Motion", () => [h("p", { className: "key" }, "Press one to see its spring."), motions()]],
    ["iOS values", () => [CodeBlock.create({ note: "The same values for iOS.", text: Tokens.swift() }).element]],
    ["Android values", () => [CodeBlock.create({ note: "The same values for Android, on top of Material 3. Not compiled yet.", text: TokensAndroid.kotlin() }).element]],
  ];

  Catalog.sections = SECTIONS.map(([title]) => title);
  Catalog.foundations = () => h("div", { className: "detail" },
    h("div", { className: "lead" }, h("h1", { tabIndex: -1 }, "Foundations"),
      h("p", {}, "This page and every component on it are built from the values below: quiet surfaces without colour, one colour for what matters, and motion that answers at once.")),
    ...SECTIONS.map(([title, make]) => section(title, ...make())));
})();
