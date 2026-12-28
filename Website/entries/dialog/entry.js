// Entry: a question over the page, from a screenshot. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h, section } = Catalog;
  const MARK = '<svg viewBox="0 0 28 28" aria-hidden="true"><path fill="var(--fill)" d="{outer}"/><path fill="var(--soft)" d="M7 17A7 7 0 0 1 21 17Z"/></svg>';
  const icon = () => { const box = h("span"); box.innerHTML = MARK.replace("{outer}", DesignPlayground.continuousPath(28, 28, Tokens.corner.small[0])); return box.firstChild; };
  const QUESTION = { title: "Quit Loaf?", text: "A timer is still running.", answers: [
    { label: "Always quit", value: "always", meaning: "secondary", aside: true }, { label: "Cancel", value: "", meaning: "cancel" }, { label: "Quit", value: "quit", meaning: "confirm" },
  ] };
  const DELETE = { title: "Delete this recipe?", text: "Your notes on it go too.", answers: [{ label: "Keep", value: "", meaning: "cancel" }, { label: "Delete", value: "delete", meaning: "destructive" }] };
  const still = (options) => { const made = Dialog.panel({ ...QUESTION, icon: icon(), still: true, ...options }); return h("div", { style: "width:26.5rem" }, made.element); };

  /** In place on the card: any answer closes it, and the button that is left asks again. */
  const live = ({ speed }) => {
    const box = h("div", { style: "display:grid;width:26.5rem;align-items:center;justify-items:center" });
    const away = (gone) => {
      made.element.style.setProperty("--dlg-pace", String(1 / speed()));
      made.element.classList.toggle("dlg-away", gone);
      again.element.style.visibility = gone ? "" : "hidden";
      (gone ? again.button : made.buttons.at(-1).button).focus({ preventScroll: true });
    };
    const made = Dialog.panel({ ...QUESTION, icon: icon(), speed, onAnswer: () => away(true) });
    const again = ActionButton.create({ label: "Quit", kind: "soft", speed, onPress: () => away(false) });
    again.element.style.visibility = "hidden";
    for (const { element } of [again, made]) element.style.gridArea = "1 / 1";
    again.element.style.display = "block"; // the wrapper has no box of its own otherwise
    box.append(again.element, made.element);
    box.dialog = made;
    return box;
  };

  /** The dialog in the capture, as measured, with a name and a mark of our own. */
  const original = () => {
    const path = (w, height, r) => DesignPlayground.continuousPath(w, height, r), box = h("div", { style: "line-height:0" });
    const words = (x, y, weight, size, fill, text) => `<text x="${x}" y="${y}" fill="${fill}" font-weight="${weight}" font-size="${size}" font-family="-apple-system, system-ui, sans-serif">${text}</text>`;
    const button = (x, w, fill) => `<path fill="${fill}" transform="translate(${x} 142)" d="${path(w, 34, 11)}"/>`;
    box.innerHTML = `<svg width="425" height="200" viewBox="0 0 425 200" aria-hidden="true"><path fill="#1c1c1c" d="${path(425, 200, 18)}"/>
      <path fill="#f0ece4" transform="translate(26 27)" d="${path(28, 28, 7)}"/><path fill="#a3a39f" d="M33 44A7 7 0 0 1 47 44Z"/>
      ${words(24, 86, 700, 18, "#fff", "Quit Loaf?")}${words(24, 115, 400, 13, "#c9c9c9", "A timer is still running.")}
      ${button(24, 101, "#2e2e2e")}${button(212, 104, "#2e2e2e")}${button(324, 76, "#ce281f")}
      ${words(40, 163.5, 500, 13, "#fff", "Always quit")}${words(226, 163.5, 500, 13, "#fff", "Cancel")}${words(338, 163.5, 500, 13, "#fff", "Quit")}
      <path fill="#5a5a5a" transform="translate(276 151)" d="${path(26, 16, 4)}"/><path fill="#2e2e2e" transform="translate(277 152)" d="${path(24, 14, 3)}"/>${words(280, 162.5, 700, 8.5, "#a3a3a3", "ESC")}
      <path d="M383.5 155V158A2.5 2.5 0 0 1 381 160.5H373.5M376.5 157.5L373.5 160.5L376.5 163.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return box;
  };

  /** The real one, over this page. */
  const over = () => {
    const said = h("span", { role: "status" });
    const says = (names, left) => (value) => { said.textContent = `Answer: ${names[value] ?? left}`; };
    const dialog = Dialog.create({ ...QUESTION, icon: icon(), onAnswer: says({ always: "Always quit", quit: "Quit" }, "Cancel") });
    const removal = Dialog.create({ ...DELETE, onAnswer: says({ delete: "Delete" }, "Keep") });
    const opener = (label, { open }) => ActionButton.create({ ...Semantics.button("secondary"), label, onPress: open }).element;
    return section("Over a page",
      h("p", { className: "key" }, "On the card it is shown in place. These open over the page: they dim what is behind, hold the focus, and Escape leaves. In the first, Return answers Quit. In the second it answers Keep, since a deletion does not come back."),
      h("div", { className: "choice" }, opener("Open it", dialog), opener("Delete a recipe", removal), h("i", { style: "width:var(--s12)" }), said), dialog.element, removal.element);
  };

  Catalog.add({
    id: "dialog",
    component: "Dialog",
    title: "Dialog",
    kind: "Component",
    uses: ["button"],
    tags: { "Element": ["Container"], "Trigger": ["Press"], "Motion": ["Spring"] },
    words: ["dialog", "alert", "confirm", "confirmation", "modal", "question", "quit", "cancel", "popup", "rounded", "shape"],
    extent: [424, 204],
    source: "One screenshot",
    added: "2026-12-27",
    lead: "A question that has to be answered first. Its buttons are the system's own, with shape set to rounded, so they sit quietly inside its corners.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System", "alert", "alert(_:isPresented:actions:message:), with .dialogSuppressionToggle for an answer to keep", "The words, the roles and the default answer. The system chooses the shape and the colour of its buttons", "Nothing"],
      android: ["System", "AlertDialog", "AlertDialog of Material 3, with TextButtons", "The words, an icon, and the colours through the theme", "Nothing"],
      web: ["Custom", "UI SDK's Alert dialog", "Alert dialog of UI SDK, in the browser's top layer", "Focus kept inside and given back, Escape, and a page that holds still come from UI SDK", "The look: surface, corners, the row of answers, opening and closing"],
    },
    live,
    adapted: {
      pictures: [
        { label: "Original", size: "As measured from the screenshot", make: original },
        { label: "This system", size: "Buttons with shape: rounded", make: () => still() },
      ],
      changes: [
        ["Buttons", "34 pt high, corners of about 11 pt", "regular 36 pt, shape: rounded, 11 pt"],
        ["Main answer", "Red #ce281f", "filled, in tintColor"],
        ["Other answers", "Grey #2e2e2e", "soft"],
        ["Keys", "ESC in a frame, a return arrow", "key: esc, return"],
        ["Dialog's corner", "About 18 pt", "card, 22 pt"],
        ["Surface", "#1c1c1c, dark only", "surface, light and dark"],
        ["Title", "About 18 pt, bold", "strong, 16 pt"],
        ["Text", "About 13 pt", "small, 14 pt"],
        ["Margin", "24 pt", "24 pt"],
        ["Between answers", "8 pt", "8 pt"],
        ["Opening and closing", "Not visible in a screenshot", "Grows from 96% on open, leaves faster"],
      ],
    },
    controls: [
      { name: "Shape", options: [["Rounded", "rounded"], ["Capsule", "capsule"]], value: "rounded", apply: (box, shape) => box.dialog.setShape(shape) },
    ],
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "Two answers", picture: "alert-light", dark: "alert-dark", on: "phone", size: [460, 326], alt: "Quit Loaf? A timer is still running. Cancel, and Quit as the answer Return gives", note: "The system's own blue, whatever tintColor is", web: () => still({ icon: null, answers: QUESTION.answers.slice(1) }) },
      { label: "At a large text size", picture: "text-large", on: "phone", size: [402, 364], alt: "The same question in large text, with the two answers side by side" },
    ],
    states: [
      { label: "shape: rounded", size: "The start value here", make: () => still() },
      { label: "shape: capsule", size: "Same dialog, one property changed", make: () => still({ shape: "capsule" }) },
      { label: "Two answers", size: "No aside, no icon", make: () => still({ icon: null, ...DELETE }) },
    ],
    charts: [over],
    notes: [
      ["Answers have a meaning", "An answer is told to be confirm, cancel, destructive or secondary, and that it stands in a box. Its colour, its corners and the key on it follow from that."],
      ["Shape says where a button lives", "Half of 36 pt is 18 pt, nearly the corner of the dialog itself. As capsules the buttons compete with it; at 11 pt they read as things inside it."],
      ["Not concentric, and that is right", "The buttons lie 24 pt in and the dialog's corner is 22 pt, so there is no shared centre. They take their own corner, by their height."],
      ["One group, one shape", "All answers have the same shape. What tells them apart is kind: one filled, the rest soft."],
      ["The aside stands apart", "An answer that changes the future, not only this moment, goes to the other side."],
      ["Return never deletes", "The focus starts on the answer that says yes, so Return gives it. With a destructive answer it starts on the one that leaves everything as it was. Deleting takes a press, or Tab first."],
      ["The keys are shown", "Escape and Return are on the buttons they press, only where there is a mouse, and so most likely a keyboard."],
      ["No red", "tintColor marks the main answer. On iOS an answer with the destructive role is red by the system."],
    ],
    values: [
      ["Width", "424 pt as in the screenshot, less where there is no room", "Measured"],
      ["Corners", "card, 22 pt; buttons rounded, 11 pt", "Foundations"],
      ["Margin", "24 pt", "Foundations"],
      ["Buttons", "regular 36 pt, 8 pt apart", "Foundations"],
      ["Title and text", "strong, then small in soft, 4 pt apart", "Foundations"],
      ["Opening", "From 96%, spring open", "Foundations"],
      ["Closing", "0.15 s, to 96%", "Chosen"],
      ["What is behind", "Black, 40%", "Chosen"],
      ["Reduce Motion", "Only opacity", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's alert, with nothing drawn over it. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/dialog/Dialog.swift.txt" },
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The dialog that opens over this page works this way.", file: "entries/dialog/Dialog.web.txt" },
    ],
  });
})();
