#!/usr/bin/env node
// Usage:
//   node cli.js U62013MH2023PTC411571 [more CINs...]
//   node cli.js --json U62013MH2023PTC411571
//   echo U62013MH2023PTC411571 | node cli.js
const { checkCIN } = require("./cin.js");

function printHuman(r) {
  console.log(`\n${r.normalized || r.input}`);
  console.log(
    r.valid
      ? r.warnings.length
        ? "  FORMAT VALID — with warnings"
        : "  VALID CIN"
      : "  INVALID CIN"
  );
  if (r.parts) {
    const p = r.parts;
    console.log(`  Listing status       : ${p.listing}`);
    console.log(`  Industry (NIC) code  : ${p.industryCode}`);
    console.log(`  State                : ${p.state} (${p.stateCode})`);
    console.log(`  Incorporation year   : ${p.year ?? "-"}`);
    console.log(`  Ownership type       : ${p.ownership} (${p.ownershipCode})`);
    console.log(`  Registration number  : ${p.registrationNumber}`);
  }
  for (const e of r.errors) console.log(`  ERROR: ${e}`);
  for (const w of r.warnings) console.log(`  WARNING: ${w}`);
}

async function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  let cins = args.filter((a) => a !== "--json");

  if (cins.length === 0) {
    let data = "";
    for await (const chunk of process.stdin) data += chunk;
    cins = data.split(/[\s,;]+/).filter(Boolean);
  }
  if (cins.length === 0) {
    console.error("Usage: node cli.js [--json] <CIN> [more CINs...]");
    process.exit(2);
  }

  const results = cins.map((c) => checkCIN(c));
  if (asJson) console.log(JSON.stringify(results, null, 2));
  else results.forEach(printHuman);

  // Non-zero exit if any CIN is invalid, so scripts/CI can rely on it.
  process.exit(results.every((r) => r.valid) ? 0 : 1);
}

main();
