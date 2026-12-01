# ForeTrack

**Plan Your Round. Track Your Game.**

Golf Tee Time & Score Tracker by Yogesh Patel.

## Start the website

Requires Node.js 22.13 or newer (Node.js 24 recommended).

1. Unzip the project and open the `ForeTrack` folder in your editor or terminal.
2. Run `npm ci` to install the locked dependencies.
3. Run `npm run dev`.
4. Open **http://127.0.0.1:5173** and click **Create your account**.

On macOS you can also open `Start ForeTrack.command` after installing Node.js. Keep its terminal window open while using the website.

No ChatGPT account is needed. Register with a name, email, and password. The local SQLite database is created automatically in `data/foretrack.sqlite`. Your records stay saved after refreshing or restarting. The source download contains no existing accounts, passwords, or personal records.

## Features and grading demonstration

| Rubric requirement | Where to demonstrate it |
| --- | --- |
| Protected pages | Open `/dashboard` while logged out. It redirects to `/login`. Both private APIs reject anonymous requests. |
| Create | Add a tee time or log a round. |
| Read | View records on the dashboard, Tee times, or Round history. |
| Update | Click the pencil button, change details, and save. “Log score” also converts a tee time to a completed round. |
| Delete | Click the trash button and confirm deletion. |
| CSS styling | Responsive golf-themed layouts in `app/globals.css`. |
| Logout | The sidebar’s Log out button ends the server session. |

The dashboard shows the user's name, round count, courses played, and best/average score for 18-hole rounds. Nine-hole rounds remain in the history but do not distort those statistics. Tee times are personal reminders, not reservations with a club.

## Course API

The app provides a protected endpoint at `/api/courses?q=Bethpage`.

**OpenGolfAPI.** Course-name search uses `https://api.opengolfapi.org/v1/courses/search?q=...`. Reads require no API key. Results include available city/state and map links. Missing details stay blank; manual course entry remains available if the provider is unavailable. Successful searches are cached for 24 hours in server memory.

Course data is attributed to OpenGolfAPI and OpenStreetMap contributors (ODbL) in the search page. The previous `GOLFCOURSE_API_KEY` setting is no longer used. ForeTrack continues to use its own email/password accounts; no account information is sent to OpenGolfAPI.

## How it works

- `app/page.tsx`: public homepage
- `app/login`, `app/register`, `app/auth-form.tsx`: regular email/password login and registration
- `app/dashboard`: protected dashboard and golf forms
- `app/api/auth`: registration, login, and logout endpoints
- `app/api/records`: create/read/update/delete endpoints
- `app/api/courses`: server-side external course API integration
- `lib/database.ts`: SQLite schema and connection
- `lib/auth.ts`: password hashing and server sessions
- `tests/integration.mjs`: automated local integration tests

Passwords use salted scrypt hashes. Random session tokens use HttpOnly cookies, and the database stores only their hashes. Sessions expire after seven days. Mutations validate the request origin, and all record queries check the signed-in user's ID. Login attempts are rate-limited per email. This course-project version does not include email verification or forgotten-password email delivery.

## Checks

With the local server running, run `npm test` in another terminal. The test creates disposable accounts and checks registration, wrong passwords, private routes, CRUD, date validation, cross-origin rejection, account isolation, and logout. It deletes its own test accounts afterward. Run only against a local development/test database.

`npm run check` checks TypeScript. `npm run build` produces a production build. `npm start` serves the built app locally on port 5173.

## Hosting

This is a standalone Node.js/Next.js application, not the earlier Sites/ChatGPT-login prototype. It has not been published. Use a Node host with persistent writable storage for the SQLite database; a static file host is insufficient. For deployment, set `HOST=0.0.0.0`, `PORT` as required, `APP_ORIGIN` to the exact HTTPS origin, and `FORETRACK_DB_PATH` to a persistent volume path. Keep HTTPS enabled. Production cookies are secure by default. `npm start` relaxes the Secure cookie flag only when it binds to loopback for a local demonstration.

Back up the SQLite database before moving hosts. Never upload `.env.local`, `data/`, or local test accounts to a public source repository.

## Assignment page and session requirements

Seven pages: Home `/`, Login `/login`, Register `/register`, Dashboard `/dashboard`, Find a course `/courses`, Tee times `/tee-times`, and Round history `/rounds`. The last four require authentication, including direct URL visits. Tee times and Round history support creating, reading, updating, and deleting saved records.

Login uses an HttpOnly browser-session cookie without Expires or Max-Age. Logout invalidates the session immediately. Browser session restoration may preserve session cookies when reopening; disable session restoration for a browser-close demonstration. The server also expires sessions after seven days as a safety limit. Existing persistent cookies are replaced on the next login, so log out and sign in after upgrading.

For the submission video: register/log in, show your name and navigate the seven pages, create a round, read it, edit its score, delete it, log out, then visit each protected URL to show the login redirect. The automated integration test also checks that unauthenticated create/update/delete requests are rejected.
