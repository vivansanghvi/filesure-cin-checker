// CIN (Corporate Identification Number) checker
// A CIN is a 21-character code issued by India's Registrar of Companies (RoC).
// Layout:  L/U | industry (5 digits) | state (2 letters) | year (4 digits)
//          | ownership (3 letters) | registration number (6 digits)
// Example: U62013MH2023PTC411571

const STATE_CODES = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CG: "Chhattisgarh",
  CH: "Chandigarh",
  DD: "Daman and Diu",
  DL: "Delhi",
  DN: "Dadra and Nagar Haveli",
  GA: "Goa",
  GJ: "Gujarat",
  HP: "Himachal Pradesh",
  HR: "Haryana",
  JH: "Jharkhand",
  JK: "Jammu and Kashmir",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  LD: "Lakshadweep",
  MH: "Maharashtra",
  ML: "Meghalaya",
  MN: "Manipur",
  MP: "Madhya Pradesh",
  MZ: "Mizoram",
  NL: "Nagaland",
  OD: "Odisha",
  OR: "Odisha (legacy code)",
  PB: "Punjab",
  PY: "Puducherry",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TG: "Telangana",
  TN: "Tamil Nadu",
  TR: "Tripura",
  TS: "Telangana (legacy code)",
  UA: "Uttarakhand (legacy code)",
  UK: "Uttarakhand",
  UP: "Uttar Pradesh",
  WB: "West Bengal",
};

const OWNERSHIP_CODES = {
  PLC: "Public Limited Company",
  PTC: "Private Limited Company",
  OPC: "One Person Company",
  NPL: "Section 8 Company (not for profit)",
  ULL: "Public Company with Unlimited Liability",
  ULT: "Private Company with Unlimited Liability",
  GAP: "Public Company under Guarantee, without share capital",
  GAT: "Private Company under Guarantee, without share capital",
  GOI: "Government of India Company",
  SGC: "State Government Company",
  FLC: "Foreign Company (public)",
  FTC: "Foreign Company (private)",
};

// Checks one CIN. Returns:
// {
//   input, normalized, valid (bool),
//   errors:   [string]  -> structural problems, CIN is invalid
//   warnings: [string]  -> format is fine but a code is not recognised
//   parts: { listing, industryCode, stateCode, state, year,
//            ownershipCode, ownership, registrationNumber } | null
// }
function checkCIN(raw, currentYear = new Date().getFullYear()) {
  const input = String(raw ?? "");
  const normalized = input.trim().toUpperCase().replace(/[\s-]/g, "");
  const errors = [];
  const warnings = [];

  if (!normalized) {
    return { input, normalized, valid: false, errors: ["CIN is empty."], warnings, parts: null };
  }
  if (normalized.length !== 21) {
    errors.push(
      `CIN must be exactly 21 characters; this one has ${normalized.length} ` +
      `after removing spaces and hyphens.`
    );
    // Without the right length the segment positions are meaningless.
    return { input, normalized, valid: false, errors, warnings, parts: null };
  }

  const listing = normalized[0];
  const industryCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const yearText = normalized.slice(8, 12);
  const ownershipCode = normalized.slice(12, 15);
  const registrationNumber = normalized.slice(15, 21);

  if (listing !== "L" && listing !== "U") {
    errors.push(
      `Character 1 (listing status) must be "L" (listed) or "U" (unlisted); got "${listing}".`
    );
  }
  if (!/^\d{5}$/.test(industryCode)) {
    errors.push(
      `Characters 2-6 (industry/NIC code) must be 5 digits; got "${industryCode}".`
    );
  } else if (industryCode.startsWith("00")) {
    errors.push(
      `Industry code "${industryCode}" starts with "00", which is not a valid NIC division.`
    );
  }
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push(
      `Characters 7-8 (state code) must be 2 letters; got "${stateCode}".`
    );
  } else if (!STATE_CODES[stateCode]) {
    warnings.push(
      `State code "${stateCode}" is not a recognised Indian state/UT code. ` +
      `The format is right, but check this segment.`
    );
  }
  let year = null;
  if (!/^\d{4}$/.test(yearText)) {
    errors.push(
      `Characters 9-12 (incorporation year) must be 4 digits; got "${yearText}".`
    );
  } else {
    year = Number(yearText);
    if (year < 1850) {
      errors.push(`Incorporation year ${year} is before 1850, which is not plausible.`);
    } else if (year > currentYear) {
      errors.push(`Incorporation year ${year} is in the future (current year ${currentYear}).`);
    }
  }
  if (!/^[A-Z]{3}$/.test(ownershipCode)) {
    errors.push(
      `Characters 13-15 (ownership type) must be 3 letters; got "${ownershipCode}".`
    );
  } else if (!OWNERSHIP_CODES[ownershipCode]) {
    warnings.push(
      `Ownership code "${ownershipCode}" is not a recognised company type ` +
      `(common ones: PLC, PTC, OPC, NPL). The format is right, but check this segment.`
    );
  }
  if (!/^\d{6}$/.test(registrationNumber)) {
    errors.push(
      `Characters 16-21 (registration number) must be 6 digits; got "${registrationNumber}".`
    );
  } else if (registrationNumber === "000000") {
    errors.push(`Registration number "000000" is not a real registration number.`);
  }

  const parts = {
    listing: listing === "L" ? "Listed" : listing === "U" ? "Unlisted" : listing,
    industryCode,
    stateCode,
    state: STATE_CODES[stateCode] || "Unknown",
    year,
    ownershipCode,
    ownership: OWNERSHIP_CODES[ownershipCode] || "Unknown",
    registrationNumber,
  };

  return { input, normalized, valid: errors.length === 0, errors, warnings, parts };
}

// Checks many CINs (one per line / comma separated). Blank entries are skipped.
function checkMany(text, currentYear) {
  return String(text ?? "")
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => checkCIN(s, currentYear));
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { checkCIN, checkMany, STATE_CODES, OWNERSHIP_CODES };
}
