// Entry: the hover capsule. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const kit = DesignPlayground;
  const LABEL = "Scroll to tab";
  // A plain globe stands in for the site mark in the captures.
  const GLOBE = '<g fill="none" stroke="#141413" stroke-width="1.1"><circle cx="8" cy="8" r="4.7"/><path d="M8 3.3C5.4 6 5.4 10 8 12.7C10.6 10 10.6 6 8 3.3Z"/><path d="M3.3 8H12.7"/></g>';

  // [ms after the first movement, share of the way], from the left edge in each recorded frame.
  const measured = {"open": [[-33, 0.0], [0, 0.0], [17, 0.21], [34, 0.475], [50, 0.675], [67, 0.811], [84, 0.9], [100, 0.961], [125, 1.011], [150, 1.025], [164, 1.025], [184, 1.025], [209, 1.025], [217, 1.024], [239, 1.012], [264, 1.0], [280, 1.0], [297, 1.0], [314, 1.0], [322, 1.0], [339, 1.0]], "close": [[0, 0.0], [11, 0.045], [28, 0.2], [50, 0.375], [66, 0.5], [100, 0.689], [116, 0.751], [133, 0.812], [150, 0.864], [166, 0.891], [183, 0.925], [200, 0.95], [216, 0.964], [250, 0.988], [266, 0.991], [283, 1.0], [300, 1.0], [311, 1.0], [336, 1.0], [366, 1.0]]};

  /** Recorded frames as dots, this component's own spring as the line. */
  function plot(name, title, from, to) {
    const { push, use, ...spring } = RevealCapsule.motion[name];
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `${title}. The width goes from ${from} to ${to} pt.`);
    const draw = () => {
      const width = svg.clientWidth || 320, left = 40, bottom = 200, top = 12, last = 350;
      const x = (ms) => left + (ms / last) * (width - left - 8);
      const y = (points) => bottom - ((points - 44) / 94) * (bottom - top);
      const share = new kit.SpringGroup({ p: 0 }, spring);
      share.to({ p: 1 }, spring, { p: push });
      const line = ["M", x(0), y(from)];
      for (let ms = 6; ms <= last; ms += 2) { // the recording's first frame is 6 ms before the fitted start
        line.push("L", x(ms), y(from + (to - from) * share.value.p));
        share.step(0.002);
      }
      svg.innerHTML = [50, 90, 130].map((v) => `<line x1="${left}" x2="${width}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v) + 4}">${v}pt</text>`).join("")
        + [0, 100, 200, 300].map((v) => `<text x="${x(v)}" y="222" text-anchor="${v ? "middle" : "start"}">${v}${v === 300 ? "ms" : ""}</text>`).join("")
        + `<path d="${line.join(" ")}"/>`
        + measured[name].filter(([ms]) => ms >= 0 && ms <= last).map(([ms, p]) => `<circle cx="${x(ms)}" cy="${y(from + (to - from) * p)}" r="3.5"/>`).join("");
    };
    new ResizeObserver(draw).observe(svg);
    draw();
    return h("div", {}, h("h3", {}, title), svg);
  }

  Catalog.add({
    id: "reveal-capsule",
    component: "RevealCapsule",
    title: "Hover capsule",
    kind: "Component",
    tags: { "Element": ["Button"], "Trigger": ["Hover"], "Motion": ["Expand", "Spring"] },
    words: ["toolbar", "Scroll to tab", "hover", "capsule", "expand", "reveal"],
    extent: [134, 29], // the open capsule at the top of its overshoot, with its hairline
    source: "Two screenshots and a recording",
    added: "2026-12-26",
    lead: "Rest the mouse on it and a label opens between the icon and the arrow. Tab on a keyboard and a press with a finger show the same label.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["Custom", "a system Button", "For a pointer, on iPad and Mac. With a finger, use a Button whose label is always shown", "A system Button inside, so VoiceOver, keyboard and focus work as usual", "The face, the opening width and its spring"],
      android: ["Custom", "", "The nearest part is ExtendedFloatingActionButton, which opens its label with expanded. With a finger, use that", "The button role, and Material's hover and focus events", "The face, the opening width and its spring, for a pointer"],
      web: ["Custom", "UI SDK's definePrimitive", "A primitive of our own, defined with UI SDK's definePrimitive, since it ships nothing like it", "Changes with a reason, as in every UI SDK part: hover, focus or press", "What opens it and when, the face, the width and its spring"],
    },
    live: ({ speed }) => RevealCapsule.create({ label: LABEL, icon: GLOBE, speed }).element,
    adapted: {
      pictures: [
        { label: "Original", size: "As measured from the recording", make: () => RevealCapsule.create({ label: LABEL, icon: GLOBE, still: "open", look: "source" }).element },
        { label: "This system", size: "Foundation values only", make: () => RevealCapsule.create({ label: LABEL, icon: GLOBE, still: "open" }).element },
      ],
      changes: [
        ["Face, rim, hairline", "Brownish black #1e1814, #352f2b, #0f0c0a", "float, rim, edge (shaded by tintColor)"],
        ["Label and arrow", "13 pt Medium, #bcbab9", "label, on-float"],
        ["Height", "27 pt", "compact 28 pt"],
        ["Side padding", "10.5 and 13.2 pt", "12 and 14 pt"],
        ["Corners", "Continuous capsule", "Same"],
        ["Motion", "How it opens and closes in the recording", "Kept, as the foundations' open and close"],
        ["Icon", "A site's mark", "A neutral picture"],
      ],
    },
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "Closed", picture: "closed-light", dark: "closed-dark", on: "phone", size: [200, 146], alt: "A dark capsule with a globe and an arrow down", web: () => RevealCapsule.create({ label: LABEL, icon: GLOBE, still: "closed" }).element },
      { label: "Open", picture: "open-light", dark: "open-dark", on: "phone", size: [200, 146], alt: "The capsule opened, with the words Scroll to tab between the globe and the arrow", note: "While a finger is down", web: () => RevealCapsule.create({ label: LABEL, icon: GLOBE, still: "open" }).element },
    ],
    states: [
      { label: "Closed", size: "52 × 28 pt", make: () => RevealCapsule.create({ label: LABEL, icon: GLOBE, still: "closed" }).element },
      { label: "Open", size: "About 130 × 28 pt", make: () => RevealCapsule.create({ label: LABEL, icon: GLOBE, still: "open" }).element },
    ],
    charts: [() => {
      const key = h("p", { className: "key" });
      key.innerHTML = "<b>Dots</b> are widths measured in each frame of the recording; the <b>line</b> is this system's open and close. Widths are those of the original.";
      return h("section", {}, h("h2", {}, "Width over time"), key,
        h("div", { className: "motion" }, plot("open", "Open: a little too far, then back", 50, 130), plot("close", "Close: stops without overshoot", 130, 50)));
    }],
    notes: [
      ["The centre stays put", "It opens 39 pt to each side at once. The mouse stays inside, and once it leaves, the shrinking shape does not chase it."],
      ["One number moves", "Outline, visible part of the label and position of the arrow all follow from the same width in every frame, so nothing drifts apart when it turns back midway."],
      ["The label appears, never stretches", "It stands 8 pt from the icon and shows once the arrow has passed. The 20 pt next to the arrow are faded, and the fade is gone just before it is fully open."],
      ["Waits to open, not to close", "In the recording it opens about 0.25 s after the mouse arrives and closes as soon as it leaves. Passing over does not open it."],
      ["Fast from the first frame", "It does not ease in: the first frame already covers a good part of the way. The spring starts with a push to match."],
      ["Rims from one curve", "Hairline, rim and face are insets of one continuous curve, so the rim is even around the ends."],
    ],
    values: [
      ["Height", "28 pt (compact)", "Foundations"],
      ["Width", "52 pt → about 130 pt (follows the label)", "From the foundations' spacing"],
      ["Face, rim, hairline", "float, rim 1 pt, edge 0.5 pt", "Foundations"],
      ["Icon", "16 pt, corner mark, 12 pt from the left", "Foundations"],
      ["Label", "label, on-float", "Foundations"],
      ["Open spring", "open", "Foundations (fitted to the recording)"],
      ["Close spring", "close", "Foundations (fitted to the recording)"],
      ["Wait before opening", "0.25 s", "Foundations (fitted to the recording)"],
      ["Turned back midway", "Goes on from its width and speed, no wait", "Chosen"],
      ["Pressed", "Shrinks to 97%, the arrow drops 1 pt", "Chosen"],
      ["With a finger", "Opens on press, closes 1.2 s after release", "Chosen"],
      ["Reduce Motion", "The width changes at once, the label fades in over 0.15 s", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "Custom, for a pointer. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/reveal-capsule/RevealCapsule.swift.txt" },
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The live version on this page works this way.", file: "entries/reveal-capsule/RevealCapsule.web.txt" },
    ],
  });
})();
