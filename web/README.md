This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Going live

Set these for the web app before `pnpm build` (`SITE_URL` also at runtime): `SITE_URL`, `LEGAL_NAME`, `CONTACT_EMAIL`, `LEGAL_JURISDICTION`. Missing legal values show as highlighted placeholders on `/privacy` and `/terms`.

Set these for the API: `COOKIE_SECURE=true`, `ALLOWED_ORIGIN`, `SMTP_*`, and leave `APP_ENV` unset. `GET /healthz` checks the database.

Moderators are granted in SQL only, then use `/admin/reports`:

```sql
update users set is_admin = true where username = 'name';
```

Undo a moderation decision:

```sql
update users set suspended_at = null where username = 'name';
update logs set review_hidden_at = null where id = 123;
```
