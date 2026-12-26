# FileSure CIN Checker — video script (60–90 seconds, phone pe record kar)
Screen pe live page khol ke bolna, face dikhana zaroori nahi jab tak form na mange.

1. "Hi, I'm Vivan Sanghvi. This is my CIN checker, built for the FileSure AI Builder project."
2. FileSure ka CIN paste kar: U62013MH2023PTC411571 → "It validates the 21-character CIN and decodes every segment — listing status, industry code, state, year, ownership type and registration number. This is FileSure's own CIN: unlisted, Maharashtra, 2023, private limited."
3. Ek galat CIN daal (year 1800 ya state XX): "When a CIN is invalid, it doesn't just say invalid — it points to the exact segment that's wrong and explains why."
4. Bulk check dikha 2-3 CIN ek saath: "It also supports bulk checking, and the same logic runs as a CLI with JSON output."
5. "The code has 11 automated tests, all passing, zero dependencies. I used AI tools to build it, as allowed, and verified the CIN format rules and edge cases myself. Thank you."

# Build log / AI chats summary (form me AI chats mange toh ye paste karna)
Project: CIN (Corporate Identification Number) checker — validates format, decodes segments, explains errors segment-by-segment.
Built with AI assistance (allowed in the brief): used an AI assistant to research the CIN segment structure (listing status, NIC industry code, state code, incorporation year, ownership type, registration number), draft the validation logic in dependency-free JavaScript (cin.js), a CLI (cli.js, JSON output, exit codes), a self-contained web page (index.html, bulk check), and a test suite (cin.test.js, 11 tests).
My decisions/checks: format-only validation (no MCA database lookup claimed), error messages must name the wrong segment instead of a generic "invalid", tested against real CINs including FileSure's own U62013MH2023PTC411571, edge cases: wrong length, invalid state codes, future/implausible years, invalid ownership types, lowercase input.
