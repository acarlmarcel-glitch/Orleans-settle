# Orléans Settle

An offline-first family move planner. It tracks purchases, budgets, rental comparisons, and lease tasks. All progress stays in the browser unless optional sync is configured.

## Run locally

Install Node.js 20, then run:

```sh
npm install
npm run dev
```

Open the local address printed in the terminal. Run checks with `npm run lint`, `npm test -- --run`, and `npm run build`.

## Publish free with GitHub Pages

Push the repository to GitHub on the `main` branch. In **Settings → Pages**, choose **GitHub Actions** as the source. The included workflow tests, builds, and publishes the app after every push.

## Install on a phone

Open the published site in Safari or Chrome. On iPhone, use **Share → Add to Home Screen**. On Android, use the browser menu and choose **Install app** or **Add to Home screen**. Open it once while online; it will then work offline.

## Back up or move data

On the old device, open **Settings** and choose **Download backup (JSON)**. Send that file to the new device. On the new device, open the app, go to **Settings → Restore from file**, choose the JSON file, review the item and home counts, and confirm. CSV export is provided for spreadsheet use but JSON is the complete restorable backup.

Do not clear browser site data before downloading a backup. No names, addresses, or income are included in the repository.
