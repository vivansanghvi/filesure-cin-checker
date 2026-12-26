// Run: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { checkCIN, checkMany } = require("./cin.js");

const YEAR = 2026; // fixed so tests don't age

test("accepts FileSure's own CIN and decodes every part", () => {
  const r = checkCIN("U62013MH2023PTC411571", YEAR);
  assert.equal(r.valid, true);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.equal(r.parts.listing, "Unlisted");
  assert.equal(r.parts.industryCode, "62013");
  assert.equal(r.parts.state, "Maharashtra");
  assert.equal(r.parts.year, 2023);
  assert.equal(r.parts.ownership, "Private Limited Company");
  assert.equal(r.parts.registrationNumber, "411571");
});

test("accepts a listed public company", () => {
  const r = checkCIN("L17110MH1973PLC019786", YEAR);
  assert.equal(r.valid, true);
  assert.equal(r.parts.listing, "Listed");
  assert.equal(r.parts.ownership, "Public Limited Company");
});

test("normalises lowercase, spaces and hyphens", () => {
  const r = checkCIN(" u62013-mh2023 ptc411571 ", YEAR);
  assert.equal(r.normalized, "U62013MH2023PTC411571");
  assert.equal(r.valid, true);
});

test("rejects empty and wrong-length input with a clear message", () => {
  assert.match(checkCIN("", YEAR).errors[0], /empty/);
  const short = checkCIN("U62013MH2023PTC41157", YEAR);
  assert.equal(short.valid, false);
  assert.match(short.errors[0], /21 characters; this one has 20/);
  assert.equal(short.parts, null);
});

test("rejects a bad listing letter", () => {
  const r = checkCIN("X62013MH2023PTC411571", YEAR);
  assert.equal(r.valid, false);
  assert.match(r.errors.join(" "), /listing status.*"L".*"U".*got "X"/);
});

test("rejects letters in the industry code and a 00 NIC division", () => {
  assert.match(checkCIN("U62A13MH2023PTC411571", YEAR).errors.join(" "), /industry\/NIC code/);
  assert.match(checkCIN("U00123MH2023PTC411571", YEAR).errors.join(" "), /not a valid NIC division/);
});

test("rejects future and implausibly old incorporation years", () => {
  assert.match(checkCIN("U62013MH2099PTC411571", YEAR).errors.join(" "), /in the future/);
  assert.match(checkCIN("U62013MH1800PTC411571", YEAR).errors.join(" "), /before 1850/);
});

test("rejects a zero registration number and non-digit registration", () => {
  assert.match(checkCIN("U62013MH2023PTC000000", YEAR).errors.join(" "), /not a real registration/);
  assert.match(checkCIN("U62013MH2023PTC41157A", YEAR).errors.join(" "), /registration number.*6 digits/);
});

test("unknown state/ownership codes warn instead of failing", () => {
  const r = checkCIN("U62013XX2023ZZZ411571", YEAR);
  assert.equal(r.valid, true); // format is structurally sound
  assert.equal(r.warnings.length, 2);
  assert.match(r.warnings.join(" "), /State code "XX"/);
  assert.match(r.warnings.join(" "), /Ownership code "ZZZ"/);
});

test("reports every problem at once, not just the first", () => {
  const r = checkCIN("X62A13M12099PT141157A", YEAR);
  assert.equal(r.valid, false);
  assert.ok(r.errors.length >= 4, r.errors.join(" | "));
});

test("checkMany handles lines, commas and blanks", () => {
  const results = checkMany("U62013MH2023PTC411571\n\nL17110MH1973PLC019786, nope", YEAR);
  assert.equal(results.length, 3);
  assert.deepEqual(results.map((r) => r.valid), [true, true, false]);
});
