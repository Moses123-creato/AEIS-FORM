# Student Lead Capture (Stage 1 MVP)

Students fill in an online form. Every submission appears automatically as a new row
in a Google Sheet. The marketer downloads the sheet as `.xlsx` (File > Download > Microsoft Excel).
No manual typing. No database. No Google Cloud credentials.

Architecture: `index.html` --fetch POST (FormData)--> Apps Script Web App --appendRow--> Google Sheet

## Files

- `apps-script/Code.gs` — paste into Apps Script (creates the `Leads` tab + headers, appends rows).
- `index.html` — the public form. Contains `SCRIPT_URL` which must be replaced with the Web App URL.
- `README.md` — this file.

## HUMAN STEPS (about 10 minutes)

1. Go to sheets.new. Name the sheet "Student Leads".
2. Extensions > Apps Script. Delete any existing code. Paste Code.gs. Save.
3. In the function dropdown pick "setup", click Run. Click Review permissions
   > choose your account > Advanced > Go to project (unsafe) > Allow.
   (Normal for your own script. It creates the "Leads" tab and header row.)
4. Deploy > New deployment > gear icon > Web app.
   - Execute as: Me
   - Who has access: Anyone
   Click Deploy. Copy the Web app URL (ends in /exec). Give it to the agent.
5. Test: open the form, submit once, check the "Leads" tab for a new row.
6. Download for the client: File > Download > Microsoft Excel (.xlsx).

IMPORTANT: if you edit Code.gs later, you must redeploy:
Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
Otherwise the live URL keeps running the old code.

## Agent steps

1. Replace `SCRIPT_URL` in `index.html` with the Web App URL (the /exec URL).
2. Confirm the form submits and a row appears in the "Leads" tab.
3. Deploy the repository root as a static site (Netlify Drop / Vercel / Cloudflare Pages) and share the live URL.

## Local preview

    cd web && python3 -m http.server 8080

Then open http://localhost:8080

## Troubleshooting

- Form says "Network error" but rows DO appear in the sheet: CORS response not
  readable. In `index.html` change the fetch to:
  `fetch(SCRIPT_URL, { method:'POST', mode:'no-cors', body:new FormData(form) })`
  and show the success message right after (no `res.json()`).
- No rows and error: re-check the deployment is "Anyone" and the URL ends in /exec.
- Old behaviour after editing Code.gs: redeploy as New version (see HUMAN STEPS).
