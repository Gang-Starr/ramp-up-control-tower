# Ramp-up Control Tower

Ramp-up Control Tower is a static web app prototype for ramp-up and task force management. It makes readiness, risks, actions and decisions visible in one management-friendly dashboard.

## What the app does

The prototype provides:

- A dashboard with summary cards for total projects, red risks, open actions, overdue actions, open decisions and the next milestone.
- A project / part overview with project name, part name, machine, supplier, traffic-light status, next milestone and comments.
- Readiness gates for each project or part:
  - Technical feasibility confirmed
  - Tool available
  - Machine and periphery ready
  - Process parameters available
  - First samples produced
  - Quality release completed
  - Ramp-up production started
- A risk register with probability, impact, automatic risk score, mitigation, owner, escalation flag and status.
- An action tracker that highlights overdue open actions in red.
- A decision log showing decision owners, need dates, status and impact if delayed.
- Simple add, edit and delete forms.
- CSV export for all dashboard data and readiness gates.
- A reset button that restores demo data after confirmation.

Demo entries are included for Sleeve 30, End Ring Window, Cartridge Holder and Outer Body.

## Technology and storage

This is a frontend-only prototype built with:

- HTML
- CSS
- Vanilla JavaScript
- Browser `localStorage`

There is no backend, database or authentication. Data is stored only in the local browser profile on the device that uses the app. Clearing browser storage or using another browser/device will not retain the same entries unless exported separately.

## How to use it locally

1. Clone or download this repository.
2. Open `index.html` directly in a browser, or serve the folder with a simple static server.
3. Use the tabs to switch between Projects & Parts, Readiness Gates, Risk Register, Action Tracker and Decision Log.
4. Use the Add buttons to create entries.
5. Use Edit or Delete in table rows to maintain entries.
6. Use Export all CSV or Export gates CSV to download data.
7. Use Reset demo data to restore the initial prototype content.

Optional local static server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Publishing with GitHub Pages

1. Commit and push the repository to GitHub.
2. In the GitHub repository, open **Settings**.
3. Select **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the branch that contains `index.html`, usually `main`.
6. Select the root folder `/` and save.
7. GitHub Pages will publish the static app and show the public URL when deployment is complete.

Because the app uses only static files and local browser storage, it works on GitHub Pages without additional configuration.

## Prototype note

Ramp-up Control Tower is intended as a prototype for workshops, ramp-up meetings and task force alignment. It is not a production system. It stores all data locally in the browser using `localStorage` and does not provide shared multi-user data, backups, permissions or server-side validation.
