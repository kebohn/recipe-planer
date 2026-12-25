const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const ctx = { structuredClone };
vm.runInNewContext(
  ["recipes.js", "season.js"]
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n") + "\nthis.calendar=windowsCH;",
  ctx,
);
for (let m = 1; m <= 12; m++) {
  const list = ctx.seasonalRecipes(m);
  assert.equal(list.length, 250);
  for (const [id, r] of list.entries()) {
    assert.equal(r.id, id);
    assert.equal(r.steps.length, 3);
    assert.equal(r.items.length, new Set(r.items.map((x) => x.name)).size);
    for (const item of r.items) {
      if (
        id < 43 &&
        item.name in ctx.calendar &&
        !(id === 40 && item.name === "Fenchel")
      )
        assert(ctx.available(item.name, m), [m, id, item.name].join(" "));
      assert(item.q > 0);
    }
    for (const veg of [
      "Broccoli",
      "Spinat",
      "Tomaten",
      "Zucchetti",
      "Peperoni",
      "Kürbis",
      "Gurke",
      "Blumenkohl",
      "Rotkohl",
    ]) {
      if (
        !r.items.some(
          (i) =>
            i.name.includes(veg) ||
            i.name.toLowerCase().includes(veg.toLowerCase()),
        ) &&
        r.steps.join(" ").includes(veg)
      )
        assert.fail([m, id, veg].join(" "));
    }
  }
}
assert.match(ctx.seasonalRecipes(5)[16].title, /Spargel/);
assert.match(ctx.seasonalRecipes(7)[16].title, /Zucchetti/);
assert.match(ctx.seasonalRecipes(10)[16].title, /Kürbis/);
console.log("3000 Kombinationen geprüft");
const seen = new Set();
for (let i = 0; i < 55; i++) {
  const w = Date.UTC(2026, 11, 21) / 86400000 + i * 7;
  const m = new Date((w + 3) * 86400000).getUTCMonth() + 1;
  const ids = ctx.weekDefaults(w);
  assert.equal(new Set(ids).size, 7);
  if (i % 5 === 1) assert.equal(ids[6], ctx.available("Fenchel", m) ? 40 : 14);
  if (i % 5 === 2) assert.equal(ids[6], 42);
  if (i % 5 === 3)
    assert.equal(ids[5], ctx.available("Kürbis (gewürfelt)", m) ? 41 : 29);
  ids.forEach((id) => seen.add(id));
}
assert([40, 41, 42].every((id) => seen.has(id)));
