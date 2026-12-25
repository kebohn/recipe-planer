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
  assert.equal(list.length, 40);
  for (const [id, r] of list.entries()) {
    assert.equal(r.id, id);
    assert.equal(r.steps.length, 3);
    assert.equal(r.items.length, new Set(r.items.map((x) => x.name)).size);
    for (const item of r.items) {
      if (item.name in ctx.calendar)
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
console.log("480 Varianten geprüft");
