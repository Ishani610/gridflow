# GridFlow

A power outage and complaint management system. Consumers report electrical problems and follow them to repair.
Administrators review complaints, assign maintenance teams and see where the network is struggling.

- **frontend/** React, Vite, React Router, Recharts. Deploys to Vercel.
- **backend/** Express REST API with JWT sign-in and bcrypt. Deploys to Render.
- **backend/database/** MySQL schema and setup scripts. Runs on MySQL 8 and TiDB.

## Run it locally

You need Node 20.19 or newer and MySQL 8.

1. Create a database user (in the `mysql` client):

   ```sql
   CREATE USER 'gridflow'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT ALL ON `gridflow%`.* TO 'gridflow'@'localhost';
   ```

2. Set up and start the API:

   ```bash
   cd backend
   npm install
   cp .env.example .env     # fill in JWT_SECRET, DB_PASSWORD, ADMIN_EMAIL and ADMIN_PASSWORD
   npm run db:init          # creates the database and tables
   npm run db:seed          # creates the administrator
   npm run dev              # http://localhost:4000
   ```

3. In a second terminal, start the site:

   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev              # http://localhost:5173
   ```

Administrators sign in at `/admin/login`. There is no public administrator registration.

For sample records during development, run `DEMO_PASSWORD=something npm run db:demo` in `backend`. It only works on a
database with no complaints, and never when `NODE_ENV=production`.

### Tests

The API tests empty the database they run against, so they refuse any name that does not end in `_test`:

```bash
cd backend
DB_NAME=gridflow_test npm run db:init
DB_NAME=gridflow_test npm test
```

## Deploy it

Do these in order. Each service needs its own free account; signing up with GitHub is easiest.

### 1. Database: TiDB Cloud Starter

1. Sign up at https://tidbcloud.com and create a **Starter** instance. Choose **MySQL-compatible**, not PostgreSQL.
2. Open the instance, choose **Connect**, keep the **Public** endpoint, and generate a password. It is shown once.
3. Keep the host, user (it includes a prefix, such as `abc123.root`) and password for the next step.

### 2. API: Render

1. At https://dashboard.render.com choose **New > Blueprint** and pick this repository. Render reads `render.yaml`.
2. Fill in the values it asks for:

   | Variable | Value |
   | --- | --- |
   | `DB_HOST`, `DB_USER`, `DB_PASSWORD` | From TiDB Cloud |
   | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Your administrator sign-in. The password needs 12 or more characters, with a letter and a number |
   | `CORS_ORIGIN` | `https://example.vercel.app` for now. You correct it in step 4 |

3. Deploy. On every start the API creates any missing tables and the administrator, then begins serving.
4. Open `https://YOUR-API.onrender.com/api/ready`. It should show `{"status":"ok","database":"ok"}`.

### 3. Site: Vercel

1. At https://vercel.com/new import this repository.
2. Set **Root Directory** to `frontend`. Vercel detects Vite by itself.
3. Add the environment variable `VITE_API_URL` = `https://YOUR-API.onrender.com/api`.
4. Deploy and copy the production address.

`VITE_API_URL` is built into the site, so redeploy after changing it.

### 4. Connect the two

1. In Render, open the service's **Environment** page and set `CORS_ORIGIN` to the exact Vercel address, for example
   `https://gridflow.vercel.app`, with no trailing slash. Separate several addresses with commas.
2. Save, and let Render redeploy.
3. Open the site, register a consumer, submit a complaint, then sign in at `/admin/login` and add your maintenance teams.

If visitors are asked to log in to Vercel, turn off **Deployment Protection** for production in the Vercel project settings.
Once the administrator exists you can remove `ADMIN_PASSWORD` from Render. To reset a lost administrator password, run
`npm run db:seed -- --reset-password` on your own computer with the production `DB_*`, `ADMIN_*` values in the environment.

## Free plan limits

Checked in December 2026. These change, so confirm them on the linked pages.

| Service | What to expect |
| --- | --- |
| [Render](https://render.com/docs/free) | Sleeps after 15 minutes without traffic and takes about a minute to wake. 750 instance hours a month. No shell access |
| [TiDB Cloud Starter](https://docs.pingcap.com/tidbcloud/select-cluster-tier) | 5 GiB of row storage and 50 million request units a month. New connections are refused once that is used up, until the next month |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) | 100 GB of transfer a month. Check Vercel's terms before any commercial use |

The landing page wakes the API as soon as it opens, and the app explains the wait if a page is slow.

## How it works

### Complaint statuses

| From | An administrator can move it to |
| --- | --- |
| Submitted | Under Review, Assigned, Rejected |
| Under Review | Assigned, Rejected |
| Assigned | In Progress, Under Review, Rejected |
| In Progress | Resolved, Under Review |
| Resolved | In Progress (reopened) |
| Rejected | Under Review |

Assigned is only reached by choosing a team. A rejection needs a reason, which the consumer can read. Every change is
kept in `status_history`.

### API

All paths start with `/api`. Consumer and administrator routes need an `Authorization: Bearer` token.

| Access | Routes |
| --- | --- |
| Public | `GET /health`, `GET /ready`, `POST /auth/register`, `POST /auth/login`, `POST /auth/admin/login`, `POST /contact` |
| Signed in | `GET /auth/me`, `PUT /auth/me`, `PUT /auth/me/password` |
| Consumer | `POST /complaints`, `GET /complaints`, `GET /complaints/:reference` |
| Administrator | `GET /admin/analytics`, `GET /admin/complaints`, `GET /admin/complaints/:id`, `PATCH /admin/complaints/:id/status`, `POST /admin/complaints/:id/assignments`, `GET`, `POST /admin/teams`, `PUT`, `DELETE /admin/teams/:id`, `GET /admin/messages`, `PATCH /admin/messages/:id` |

### Security

- Passwords are hashed with bcrypt at cost 12, and never returned by the API.
- Every request reloads the user, so a password change signs out other sessions at once.
- Consumers get "not found" for complaints that are not theirs, so IDs are never confirmed.
- All input is validated on the server and all SQL is parameterised. Failed sign-ins are rate limited.
- The sign-in token is kept in the browser's localStorage, because the site and API are on different domains. It holds no
  complaint data. Any script running on the page could read it, so be careful about adding third-party scripts.

### Known limits

- GridFlow does not send email. Consumers see updates by signing in, and a forgotten consumer password cannot be reset by the consumer.
- The Instagram and Pinterest links open those sites' home pages until you add your own in `frontend/src/utils/social.js`.
- `TRUST_PROXY=3` for Render comes from a community report, not Render's documentation. If rate limits seem to apply to
  everyone at once, adjust it.

Photograph and font credits are in [CREDITS.md](CREDITS.md).
