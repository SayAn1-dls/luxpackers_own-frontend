# Luxpackers

The Luxpackers travel website: destinations, day-by-day trips, stories, visitor accounts, and an enquiry inbox for the team with WhatsApp alerts.

Next.js 16, React 19 and TypeScript, with Supabase for the database and sign-in.

## Run it

You need Node 22 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run build
npm start                    # http://localhost:3000
```

Use `npm run dev` while changing code.

For a new Supabase project, apply `supabase/migrations` with `supabase db push`, then run `npm run db:seed` to load the destinations and trips. The seed can be run again at any time: it updates what is there.

To give someone the enquiry inbox, have them create an account on the site first, then:

```bash
npm run make-admin -- person@example.com
```

The inbox is at `/admin`.

## How it fits together

| Part | Where |
| --- | --- |
| Pages | `app/(site)` |
| Enquiry, account and saved-trip endpoints | `app/api`, `app/actions.ts` |
| Database rules and tables | `supabase/migrations` |
| Trips, destinations, stories, policies | `content` |
| Photos and their credits | `public/photos`, `content/photos.json` |

- **Public pages are built ahead of time** and refreshed hourly, so ordinary browsing does not touch the database.
- **The browser never talks to Supabase.** All keys stay on the server, and sessions are kept in cookies that page scripts cannot read.
- **The database has its own rules** (row level security). A customer can only read their own enquiries, even with a valid key.
- **The trip questions live in one place.** `lib/trip-brief.ts` holds them, and the WhatsApp message, the inbox and the customer's account all read from it. The form fields are in `components/enquiry-form.tsx` and their rules in `lib/enquiry.ts`.
- **`/api/health` answers 200 when the site can reach its database**, 503 when it cannot. Point an uptime monitor at it.
- **An enquiry is saved first, then WhatsApp is told.** If WhatsApp is down the alert waits and is retried. Pressing Send twice creates one enquiry.

## Connect WhatsApp

Alerts use the WhatsApp Cloud API from Meta. Create a message template called `new_enquiry` in the Utility category with six blanks, for example:

```
New enquiry {{1}}
Name: {{2}}
Email: {{3}}
Phone: {{4}}
Interested in: {{5}}
Message: {{6}}
Open the inbox to reply.
```

Then set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_OWNER_NUMBER`.

While the template waits for approval, `WHATSAPP_PLAIN_TEXT=on` sends ordinary messages instead. WhatsApp delivers those only within 24 hours of the owner's last message to the alert number.

## Connect Google sign-in

1. In Google Cloud, create an OAuth client of type Web application. Add `<SITE_URL>/auth/google` as an authorised redirect address, for example `http://localhost:3000/auth/google`.
2. In Supabase, open Authentication, Sign In / Providers, Google. Switch it on and paste the client ID. Leave the secret empty: the site uses signed ID tokens, which do not need one.
3. Set `GOOGLE_CLIENT_ID` to the same ID.
4. While the Google app is in testing, only its listed test users can sign in. Publish it before launch.

The Google button appears on the sign-in page within a minute or two of switching it on.

## Tests

| Command | What it checks |
| --- | --- |
| `npm test` | Form rules, redirects, content and photo credits |
| `npm run test:db` | Attempts to read or change data with the public key and as another customer |
| `npm run test:flows` | Every page and link, enquiries, WhatsApp delivery and retry, sign-in rules (needs a build) |
| `npm run check:secrets` | That no private value is in the repository or sent to browsers (needs a build) |
| `npm run test:load` | Requests per second on this computer (needs the site running) |

`test:db` and `test:flows` use the database in `.env.local`. They create temporary accounts and enquiries and remove them afterwards. Run them one after the other: they share the alert queue.

## Before going live

- [ ] Connect an email provider in Supabase (Authentication, SMTP), then turn on email confirmation. Until then, password-reset emails will not reach customers.
- [ ] Turn on IP address forwarding in Supabase Auth so sign-in limits apply per visitor.
- [ ] Connect WhatsApp and Google as above.
- [ ] Set every value from `.env.example` in the hosting provider, with `SITE_URL` as the real address, and add that address in Supabase, Authentication, URL Configuration.
- [ ] Check trip prices, policies and testimonials with the team.
- [ ] Move Supabase to a paid plan before real traffic.
