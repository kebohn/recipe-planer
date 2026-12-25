const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const code = fs.readFileSync("sync.js", "utf8");
const ctx = { DAY: 86400000, structuredClone };
vm.runInNewContext(
  fs.readFileSync("recipes.js", "utf8") +
    "\n" +
    fs.readFileSync("season.js", "utf8"),
  ctx,
);
vm.runInNewContext(
  code.slice(code.indexOf("const same"), code.indexOf("let familyKey")) +
    code.slice(
      code.indexOf("function merge"),
      code.indexOf("function refreshFamily"),
    ),
  ctx,
);
const w = Date.UTC(2026, 11, 21) / ctx.DAY;
const record = (ids, checks = {}) => ({ [w]: { plan: ids, checks } });
const mine = record([7, 1, 2, 3, 4, 5, 6], { "0-7-Eier": true });
const theirs = record([0, 8, 2, 3, 4, 5, 6], { "1-8-Käse": true });
const both = ctx.merge({}, mine, theirs);
assert.equal(both[w].plan.join(","), "7,8,2,3,4,5,6");
assert.equal(Object.keys(both[w].checks).length, 2);
assert.equal(ctx.merge({}, mine, record([0, 7, 2, 3, 4, 5, 6])), null);
console.log("OK");
const shared = ctx.merge(
  {},
  { meta: { ratings: { 99: 1 }, stock: { 1: "Reis" } } },
  { meta: { stock: { 2: "Mehl" } } },
);
assert.equal(shared.meta.ratings[99], 1);
assert.equal(Object.values(shared.meta.stock).sort().join(","), "Mehl,Reis");
