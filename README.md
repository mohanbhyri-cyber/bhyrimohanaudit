# Bmohanaudit — Hospital Bill Audit

Browser-only tools for the hospital audit department:

- **bill-audit.html** — CGHS / corporate and insurance / TPA IP bill audit (CGHS rates O.M. 03.10.2025 built in; IRDAI non-payable lists).
- **findings.html** — audit findings tracker (area, risk, ₹ impact, owner, target date, overdue, recovery). Data is kept in a Google Sheet through `apps-script/Code.gs` (deployed as a web app); until connected it is kept in the browser.
- **insurance-tariffs.html** — insurer / TPA discount, tariff and MOU validity register with documents and a discount calculator. Built-in data: `insurance-terms.js` (also used by the Insurance / TPA audit) and PDFs in `insurance-docs/`. `insurance-tariffs/ma24.json` and `ui24.json` are the KIMS MA24 and KIMSUI24 item tariffs (code, rate per room category), applied automatically by the Insurance / TPA audit for the payers mapped to them. A terms file loaded on the page overrides the built-in list in that browser.
- **docket-audit.html** — claim docket audit: documents present / missing, page map, cross-checks with the bill.

PDFs are read in the browser with pdf.js (in `pdfjs/`) and are never uploaded. Excel export uses SheetJS from cdnjs.
