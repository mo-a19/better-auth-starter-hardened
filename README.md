# Better Auth Starter (hardened)

Sign-up, login and an admin area for managing users. Built with Next.js 16, Better Auth, Drizzle ORM, PostgreSQL and Tailwind CSS.

This version fixes problems found while reviewing [zexahq/better-auth-starter](https://github.com/zexahq/better-auth-starter), and adds tests.

## What was fixed

| Problem | Now |
|---|---|
| The login form went around the limit on login attempts, so passwords could be guessed freely | It uses the normal sign-in route, where the limit applies in production |
| Any invented cookie opened the dashboard | The page checks the session in the database |
| An expired cookie locked people out of the login page | They can sign in again |
| Password rules were checked in the form only | The server applies them to sign-up, reset, change and admin actions |
| There was no way to reset a forgotten password | Added, with links that work once and sign out other devices |
| The last admin could remove their own admin role | Refused |
| There was no way to make the first admin | `pnpm make-admin you@example.com` |
| The user list loaded every session and account in the database | It loads only the people on the page |
| Only one filter worked at a time, and odd values caused errors | Filters work together, and wrong values use a safe default |
| Dialogs closed before the action finished, so the table showed old data | They wait, and stay open if the action fails |
| Failed emails were ignored | They are reported as errors |
| Google and GitHub buttons appeared without being set up | They appear only when configured |
| `lint`, `db:migrate` with `.env.local`, and npm itself did not work | They work |

## Run it

Needs Node.js 20.19 or newer and [pnpm](https://pnpm.io). Docker is not needed.

```bash
pnpm install
cp .env.example .env.local
pnpm db:local
```

`db:local` starts a local PostgreSQL, creates the tables and prints its `DATABASE_URL`. Copy that into `.env.local` and set `BETTER_AUTH_SECRET`. Then, in a second terminal:

```bash
pnpm dev
```

Open http://localhost:3000 and register. Without a Resend key, the confirmation link is printed in the terminal. To open the admin area:

```bash
pnpm make-admin you@example.com
```

With your own PostgreSQL, set `DATABASE_URL` and run `pnpm db:migrate` instead of `db:local`.

## Settings

| Name | Needed | Meaning |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL address |
| `BETTER_AUTH_SECRET` | Yes | A long random text |
| `BETTER_AUTH_URL` | Yes | Public address of the app |
| `RESEND_API_KEY`, `EMAIL_FROM` | In production | Sends the emails through Resend |
| `GOOGLE_*`, `GITHUB_*` | No | Social sign-in |

## Checks

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

The tests run the real sign-in code on a real PostgreSQL engine (PGlite) in memory. Only the email sending is replaced.

## Limits

- Google and GitHub sign-in and real email sending were not tested, because they need private accounts.
- The limit on login attempts is kept in memory, so it is not shared between several servers.
- Two admins who remove each other at the same moment could still leave no admin. `make-admin` repairs that.

## License

[MIT](LICENSE). Based on [better-auth-starter](https://github.com/zexahq/better-auth-starter).
