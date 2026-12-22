# Santa's Hat

A one-page choose-your-own-adventure. Each choice moves you down the Christmas tree, then it zooms out to show the finished tree and the plan.

## Run it

    npm install
    npm run dev

## Change the wording or options

Everything the reader sees is in `content.ts`: the questions, what the helpers cook, the elves' shortlists, and the 16 characters he can turn out to be (one for each mix of quest and drink) with a closing line for each mix of meal and where. Icons are listed in `components/icons.tsx`; any lucide icon can be added there.

The scene is drawn on one canvas by `lib/stage.ts`. Keep it that way: moving the tree as page elements crashed iPhones.

## What it's built with

Next.js, Tailwind and shadcn/ui (`components/ui`, themed in `app/globals.css`). `npx shadcn add <name>` works as usual. The artwork is in `public/art`.

## Put it on Vercel

Push this folder to a Git repo and import it at vercel.com/new, or run `npx vercel` here. Vercel detects Next.js, so there is nothing to configure. The site is a static export with no server, database or tracking.
