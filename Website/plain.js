// The view at #llms: the one address to give to an AI. What stands there is plain text, written by
// skill/build.js from this page: the procedure, and a link to every file. It has to be outside claude.ai,
// which answers a plain fetch with an empty shell.
(function () {
  "use strict";
  const { h } = Catalog;
  Catalog.skillLink = "https://raw.githubusercontent.com/muukii/mu-ui/main/plugins/mu-design-system/llms.txt";
  Catalog.skillAddress = () => h("p", { className: "address after" }, h("a", { href: Catalog.skillLink }, Catalog.skillLink));
  Catalog.plain = () => h("div", { className: "detail" }, h("div", { className: "lead" }, h("h1", { tabIndex: -1 }, "For AI"),
    h("p", {}, "This system as plain text. Give an AI this address, and it fetches what it needs.")), Catalog.skillAddress());
})();
