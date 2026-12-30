# Zip Build

Describe a website or a little web app in plain English, and Zip builds a working draft you can try right away. A free Mac app from [markadamsaz.com](https://markadamsaz.com/tools/zip-build).

- **Plain English.** Ask for a tip calculator, a bakery page or a focus timer, then ask for changes.
- **Try it as you go.** Desktop and phone previews, saved versions, and a code view.
- **Your AI.** Use your own OpenRouter or OpenAI key, or a model running on your Mac with Ollama or LM Studio.
- **Your files.** Projects stay on your Mac. Export a single HTML file when you're ready.
- **No accounts or tracking.** No analytics, ads or automatic updates.

## What it doesn't do

Zip Build makes self-contained pages (HTML, CSS and JavaScript in one file). It has no backend, database, sign-ins or payments, and it never publishes for you. Saved information inside your app resets when it is reopened.

AI results vary. Free models are often slower, run into usage limits or return broken pages, and some requests need a few tries or a fix by hand. Review any generated code before you share it.

## What you need

A Mac with Apple silicon (M1 or newer) and macOS 13 or newer.

## Install it

Download **ZipBuild.dmg** from [Releases](https://github.com/markadamsaz/zip-build/releases/latest), open it and drag Zip Build to Applications. The app is not notarized by Apple, so your Mac shows a warning the first time.

## Run it from the code

With Node.js installed:

```bash
npx electron@45.5.0 app
```

Tests:

```bash
node --test tests.cjs
```

## Credits and license

Zip Build reuses the file-writing parser and text helpers from [Dyad](https://github.com/dyad-sh/dyad) 1.27.0, copyright Dyad contributors, under the Apache 2.0 license (see [LICENSE](LICENSE) and [NOTICE](NOTICE)). The app around them is new. It contains no Dyad Pro code. It is not made or endorsed by Dyad, Lovable, Base44, Replit or Apple.

It runs on [Electron](https://www.electronjs.org) (MIT). The Zip mascot artwork belongs to Mark Adams and is not covered by the code license.

- [Terms of Service](app/terms.md)
- [Privacy Policy](app/privacy.md)
- [All credits](app/credits.md)
