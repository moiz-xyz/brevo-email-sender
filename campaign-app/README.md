# Campaign Sender — React + TypeScript frontend

A small React + TypeScript (Vite) app that calls your Express/Brevo server's `POST /campaign/send` endpoint.

## What it does

- Form for **Subject**, **HTML content**, and a **Recipients** list (comma or newline separated)
- A **Server URL** field so you can point it at `http://localhost:5000` or wherever your backend is deployed
- Sends a `POST` request to `<server>/campaign/send` with `{ subject, htmlContent, recipients }`
- Shows delivered/failed counts and a expandable list of failures returned by the server

## Setup

1. Make sure your backend server (the one with the `/campaign/send` route) is running, e.g. on `http://localhost:5000`. It already has `cors()` enabled, so browser requests from this app will work.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Open the printed local URL (usually `http://localhost:5173`).

## Usage

1. Confirm the **Server URL** field matches where your backend is running.
2. Enter a subject and HTML body.
3. Paste recipient emails, one per line or comma-separated.
4. Click **Send campaign**. Results (delivered, failed, and any per-recipient errors) appear below the form once the server responds.

## Notes

- The backend validates and dedupes emails server-side, so the count shown next to "Recipients" in the UI is just a rough client-side parse — the server's response is the source of truth.
- For large recipient lists, the backend sends in batches of 50 with a delay between batches, so the request may take a while to resolve — the button shows "Sending…" until it's done.
- If you see a network error, double check the Server URL and that the backend's CORS settings allow your frontend's origin (it currently allows all origins via `cors()`).
