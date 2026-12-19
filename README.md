# The Crown Castle Hotel

A hotel website with an admin page. Visitors choose dates and guests, see which rooms fit and what the stay costs, bookmark rooms, read the blog and sign up for news. Booking itself is not built yet.

## Start

```bash
npm start
```

Needs Node.js 22.12 or newer and a running MySQL 8. On the first run, put your MySQL password in `server/.env`. The page opens at http://localhost:5173.

## Admin page

Open `/admin` (http://localhost:5173/admin). The first visit registers the admin; after that, registration is closed for good. The admin edits:

- **Rooms:** details, price, photo and how many are available. A room type with 0 available is hidden from the website.
- **Services**, **Blog** ("Days to remember"; the newest three are on the front page, all of them at `/blog`) and **Photos** ("Keep in touch").
- **Hotel info:** email, phone number and address. Empty fields are left out of the website.

Going live: the first person to open `/admin` can become the admin. Set `APP_PASSWORD` before the first deployment, register, then remove it.

Forgot the admin password: delete the row in the `users` table, then open `/admin` and register again right away. All content stays.

## Where things are

- Hotel name, currency and the large background photos: `client/src/content.js`
- Sample content, added once to a new database: `server/src/store/sampleData.js`
- Uploaded photos are stored in the database, in the `photos` table

Structure, commands and deployment are described in `infra.md`.
