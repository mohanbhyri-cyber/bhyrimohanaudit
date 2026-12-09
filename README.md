# Bmohanaudit — Hospital Bill Audit

Browser-only tools for the hospital audit department:

- **bill-audit.html** — CGHS / corporate and insurance / TPA IP bill audit (CGHS rates O.M. 03.10.2025 built in; IRDAI non-payable lists).
- **findings.html** — audit findings tracker (area, risk, ₹ impact, owner, target date, overdue, recovery). Data is kept in a Google Sheet through `apps-script/Code.gs` (deployed as a web app); until connected it is kept in the browser.
- **docket-audit.html** — claim docket audit: documents present / missing, page map, cross-checks with the bill.

PDFs are read in the browser with pdf.js (in `pdfjs/`) and are never uploaded. Excel export uses SheetJS from cdnjs.
