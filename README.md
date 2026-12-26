# CIN Checker

A small tool that validates an Indian **Corporate Identification Number (CIN)**,
breaks it into its parts, and — when it is invalid — explains exactly which
segment is wrong and why, instead of just saying "invalid".

Built for the FileSure AI Builder Internship project round.
No dependencies. Runs anywhere Node.js runs, and `cin.js` also works in the browser.

## What is a CIN?

A CIN is a 21-character code issued by the Registrar of Companies (RoC) when a
company is incorporated in India. Each segment means something:

```
U 62013 MH 2023 PTC 411571
│ │     │  │    │   └─ Registration number (6 digits)
│ │     │  │    └───── Ownership type (3 letters): PTC = Private Limited Company
│ │     │  └────────── Year of incorporation (4 digits)
│ │     └───────────── State of registration (2 letters): MH = Maharashtra
│ └─────────────────── Industry / NIC code (5 digits)
└───────────────────── Listing status: L = listed, U = unlisted
```

The example above is FileSure's own CIN (`U62013MH2023PTC411571`):
an unlisted private limited company, registered in Maharashtra in 2023.

## How to run

```bash
# Check one or more CINs
node cli.js U62013MH2023PTC411571 L17110MH1973PLC019786

# Machine-readable output
node cli.js --json U62013MH2023PTC411571

# Or pipe them in
echo U62013MH2023PTC411571 | node cli.js

# Run the tests
node --test
```

The CLI exits with code `0` if every CIN is valid and `1` if any is invalid,
so it can be used in scripts.

Example output:

```
U62013MH2023PTC411571
  VALID CIN
  Listing status       : Unlisted
  Industry (NIC) code  : 62013
  State                : Maharashtra (MH)
  Incorporation year   : 2023
  Ownership type       : Private Limited Company (PTC)
  Registration number  : 411571
```

And for a bad one, every problem is reported at once:

```
X62013MH2099PTC411571
  INVALID CIN
  ...
  ERROR: Character 1 (listing status) must be "L" (listed) or "U" (unlisted); got "X".
  ERROR: Incorporation year 2099 is in the future (current year 2026).
```

## What it checks

Structural errors (CIN is **invalid**):

- Exactly 21 characters after removing spaces/hyphens; lowercase is accepted and normalised
- Listing status is `L` or `U`
- Industry code is 5 digits and not a `00` NIC division
- State code is 2 letters
- Incorporation year is 4 digits, not before 1850 and not in the future
- Ownership code is 3 letters
- Registration number is 6 digits and not `000000`

Warnings (format is sound, but worth a second look):

- State code not in the recognised list of Indian state/UT codes
  (legacy codes like `OR`, `UA`, `TS` are recognised and labelled as legacy)
- Ownership code not a recognised company type
  (PLC, PTC, OPC, NPL, ULL, ULT, GAP, GAT, GOI, SGC, FLC, FTC)

I made unrecognised state/ownership codes **warnings, not errors**, on purpose:
the segment shape is correct, and a hard failure would wrongly reject a real
company if my code table is missing an obscure-but-valid code. The user still
sees the flag and can double-check that segment.

## Files

| File          | Purpose                                                        |
|---------------|----------------------------------------------------------------|
| `cin.js`      | Core logic: `checkCIN()` and `checkMany()`, state/ownership tables. No dependencies; works in Node and the browser. |
| `cli.js`      | Command-line interface (human or `--json` output, stdin support). |
| `cin.test.js` | 11 tests using Node's built-in test runner (`node --test`).   |
| `index.html`  | Live web page: paste a CIN, see segments decoded, errors explained, bulk check. Self-contained — open it directly or host the folder (Netlify Drop / GitHub Pages / Vercel). |

## Limitations / next steps

- This validates **format and internal consistency only**. It cannot confirm
  that a company actually exists — that needs a lookup against MCA/RoC data.
- The industry (NIC) code is checked for shape, not decoded to an industry
  name; adding the NIC 2008 table would let it print e.g. "62013 → computer
  programming activities".
- The web UI (`index.html`) highlights each segment; a shareable result link
  (CIN in the URL) would be a natural next step.

## AI tools disclosure

Built with AI assistance, as permitted in the project brief. The validation
rules, segment layout, error/warning split, and test cases were reviewed and
verified by running the test suite (`node --test`, 11/11 passing) and checking
the tool against FileSure's own CIN from the project email.

— Vivan Sanghvi
