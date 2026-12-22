# Santa's Hat

A one-page choose-your-own-adventure. Each choice moves you down the Christmas tree, then it zooms out to show the finished tree and the plan.

## Run it

    npm install
    npm run dev

## Change the wording or options

Everything the reader sees is in `content.ts`. To add an option, add a line to that question's `options` with an `icon` name from `components/icons.tsx` (any lucide icon can be added there). Two to six options per question fit comfortably.

## What it's built with

Next.js, Tailwind and shadcn/ui (`components/ui`, themed in `app/globals.css`). `npx shadcn add <name>` works as usual. The artwork is in `public/art`.

## Put it on Vercel

Push this folder to a Git repo and import it at vercel.com/new, or run `npx vercel` here. Vercel detects Next.js, so there is nothing to configure. The site is a static export with no server, database or tracking.
