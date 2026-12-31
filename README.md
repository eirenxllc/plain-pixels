# Plain Pixels

Shows your screen resolution, browser window size and pixel ratio. Also has reference pages for common monitor and phone sizes, including foldables.

Live site: https://a-ad06cbfce625cd3769b113d5e0ef71fe.tirlen.app/

It's plain HTML, CSS and JavaScript with no build step. Everything served is in `dist`.

## Deploy

Hosted on [Tirlen](https://tirlen.dev/). You need Node.js 24 or later and a deploy token.

```sh
npm install
npx tirlen init --url https://app.tirlen.dev --ref YOUR_PROJECT_REF
npx tirlen login --token-stdin
npx tirlen app deploy --app YOUR_APP_ID --directory dist --config-version VERSION
```

Pipe the token into `login`; don't type it into a command. Uploads start as private previews. Promote one in the dashboard to make it live.
