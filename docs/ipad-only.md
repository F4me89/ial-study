# Using IAL Study with only an iPad

This version of the app runs entirely in Safari on your iPad. There is no server and no computer. Your work is stored inside the app on the iPad, and the app talks straight to Anthropic for AI features.

It is published as a website on GitHub Pages, which is free. Publishing only puts the app's code online. Your work, your uploads and your API key never leave the iPad, apart from what the AI features send to Anthropic.

## What is different from the server version

| | Server version | iPad-only version |
|---|---|---|
| Where your work is stored | A database on the server | Inside the app on this iPad only |
| Sign-in | Username and password | None. Whoever has the iPad open has the app |
| API key | In the server's `.env` file | Typed into Settings, stored on the iPad |
| Backups | Automatic, on the server | Made by you, saved to Files |
| Using it on two devices | Yes | No. Each device has its own separate copy |

Everything else (units, topics, notebooks, papers, handwriting, flashcards, progress, the tutor and AI marking) works the same way.

## Before you start

You need:

- an iPad with iPadOS 17 or later and Safari;
- a GitHub account (free) to publish the app;
- an Anthropic API key for the AI features (pay as you go). The app works without one, but the tutor, marking, handwriting reading, lessons and question generation stay off.

## 1. Put the code on GitHub

The code has to be in a GitHub repository that belongs to you. Claude can create the repository and upload the code for you. If you do it yourself:

1. In Safari, sign in at github.com.
2. Create a new repository, for example `ial-study`.
3. Make it **public**. Free GitHub accounts can only publish Pages sites from public repositories. Nothing private is in the code: no key, no work, no personal details.
4. Upload the project files to the `main` branch.

## 2. Turn on GitHub Pages

1. In the repository, open **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab. Choose **Publish the iPad version**, then **Run workflow**.
4. Wait for the green tick (about two minutes). The workflow checks and tests the code, builds the app and publishes it.

The app is now at `https://<your-github-name>.github.io/<repository-name>/`, for example `https://student123.github.io/ial-study/`.

Every later change pushed to `main` publishes a new version. The app updates itself the next time you open it with a connection.

## 3. Add the app to the Home Screen

Do this before you start any work.

1. Open the address from step 2 in Safari.
2. Tap the **Share** button, then **Add to Home Screen**, then **Add**.
3. From now on, always open the app from its Home Screen icon.

This matters for three reasons:

- **The Home Screen app has its own storage.** Work done in a Safari tab is kept separately from work done in the Home Screen app. They do not see each other.
- **Safari is less likely to clear the data.** Safari can delete data for websites you have not used for seven days. A Home Screen app has its own count of days, based on when you use it, so its data is not expected to be deleted while you keep using it.
- **Deleting the Home Screen icon deletes everything in it.** If you remove the app from the Home Screen, iPadOS removes its data too. Save a backup first.

The app works offline once it has been opened once with a connection. AI features need a connection.

## 4. Add your Anthropic API key

1. In Safari, go to console.anthropic.com and sign in or create an account.
2. Add credit, and set a monthly spending limit in the Console's billing and limits settings. Pick an amount you are comfortable losing if the iPad is lost while unlocked.
3. In the API keys section, create a key. Copy it. It starts with `sk-ant-`.
4. In the app, open **Settings**. Under **AI**, paste the key and tap **Save key**.
5. Tap **Check the model now**. It should say the model is available.

The app starts with `claude-sonnet-5-5`. If the check says the model is not available to your key, the AI features stay off and the message says why. **Main model** sets the model for the tutor, reading handwriting, lessons and questions. **Marking model** sets the one that marks your answers, so you can mark with Opus and use Sonnet for the rest. **Model for Re-mark** sets the stronger one behind the "Re-mark" button. Choose **Another model ID** to type one that is not listed. The app uses exactly what you choose. It never switches models without telling you.

How the key is kept:

- It is stored in the app's storage on this iPad and sent only to Anthropic, over HTTPS, with each AI request.
- It is not in the code, not on GitHub and not in backup files. After restoring a backup on a new iPad, add the key again.
- Anyone who can open the app on your unlocked iPad can use the key. Keep a passcode on the iPad and a spending limit on the key.
- To remove it, tap **Remove key**. To stop it working everywhere, delete it in the Anthropic Console.

## 5. Back up every week

Your work exists in one place: inside the app on this iPad. If the iPad is lost, reset or replaced, or the app's data is cleared, the work is gone unless you have a backup file.

To make a backup:

1. Open **Settings**, then **Backups**.
2. Tap **Make a backup file**, then **Save to Files**.
3. In the share sheet, choose **Save to Files** and pick a folder in **iCloud Drive**. A file named like `IAL-Study-backup-2026-12-17.tar` is saved.

The backup holds the whole database and every file you uploaded. It does not hold the API key, Pearson's papers, MadAsMaths booklets or topical sets: the PDFs download again when you open them. What you wrote on them is in the backup.

Home shows a reminder when you have work and no backup from the last seven days. Settings shows when the last backup was made.

To restore, on this iPad or a new one:

1. Add the app to the Home Screen (step 3) and open it.
2. Open **Settings**, then **Backups**, then **Restore from a backup file**, and pick the file in Files.
3. Tap **Replace and restart**. Everything in the app is replaced by the backup, and the app restarts.
4. Add your API key again (step 4).

If the file is not a backup from this app, or is damaged, the app says so and nothing changes.

## Make Pearson papers and MadAsMaths booklets load by themselves

Safari does not let the app read files straight from Pearson's website. Pearson's replies normally tell browsers that any site may read them, but they leave that out when a request carries a Priority header. Safari adds that header to its requests and an app cannot remove it.

madasmaths.com does not tell browsers that other sites may read its files, so its booklets have the same problem.

The way round it is a relay: a small free program in your own Cloudflare account that asks for the file and passes it to the app. Set it up once. You need a free Cloudflare account and your GitHub account.

1. In the app, open **Settings**, then **Pearson papers**, and tap **Cloudflare setup page**. If sign-in misbehaves there, open the page in Safari itself.
2. Sign in to Cloudflare or make an account, and connect GitHub when it asks. Cloudflare copies the `relay` folder into a new repository of yours.
3. Leave the settings as they are and start the deployment. It takes a minute or two.
4. Copy the relay's address. It ends in `workers.dev`.
5. Paste it into **Relay address** and tap **Check and save**. The app downloads one Pearson file through it before saving. A new relay can take a few minutes to answer, so try again if the first check fails.

The relay fetches only Pearson's public International A Level PDFs and MadAsMaths booklets, answers only this app, and stores nothing. It never receives your work or your API key. Cloudflare's free plan allows 100,000 requests a day, and each paper or booklet is one request. The address is not in backup files, so paste it again after moving to another iPad.

Relays made before booklets were added fetch only Pearson papers. If yours is one, the app says so when you open a booklet. Update the relay in Cloudflare from the `relay` folder on GitHub. If your Cloudflare project is connected to that repository, it updates by itself.

The topical question sets need no relay. Their site lets the app read its files.

Without a relay, a paper that will not load shows **Upload the PDF**: open the paper on Pearson's website, save it to Files, then upload it once.

## Past papers and official questions

Pearson's past papers, mark schemes and examiner reports for every unit are built in, from 2016 to 2025. The first time the app opens, it shows "Adding the Pearson past papers" for a few seconds while it sets them up. It does the same after an update that adds papers. Your work is kept.

- **Papers** lists them by unit, newest first. With the relay set up, each PDF downloads the first time you open it, then stays on the iPad. To use a unit's papers without a connection, tap **Save for offline** on that unit. One unit's papers take about 25 to 140 MB.
- Each topic has a **Questions** tab with the official questions on it. **Save topic for offline** keeps their papers and mark schemes on the iPad. The **Question bank**, linked from Topics, has every question with filters.
- On a question, **Answer by hand** opens the printed question pages with a lined page to write on. **Type an answer** lets you type instead. In the workspace, **Submit** lets you add a typed answer next to your writing. It hands in one question and the paper stays open. **Finish paper** locks the paper, and **Reopen** unlocks it.
- **View the official mark scheme** shows Pearson's mark scheme pages for that question. **View the examiner report** shows what examiners wrote about it.
- AI marking needs your API key. It marks against the official mark scheme pages for the question. **Examiner tips** sums up what the examiner report says about the question. That costs one request per question, the first time. It is AI feedback, not Pearson's marking.
- The topics were matched by a script. If one looks wrong, tap **Edit** on the question and change it.
- Pearson keeps the 2026 papers behind a teachers' login, so the app shows them as locked. If your school gives you a copy, upload it on the Papers page.

## Topical question sets

Physics, Chemistry and Biology topics have sets of Edexcel past paper questions by topic, from physicsandmathstutor.com. They are at the top of a topic's **Questions** tab, under **Topical questions**, and they open in the app. Units 3 and 6 have none.

1. Tap a set. The questions and the mark scheme download the first time (0.1 to 8 MB). After that the set opens without internet.
2. The questions on your topic come first, with their marks. Tap one to open the set there.
3. Write under the question. If you need more room, tap the page button beside it.
4. Tap **Mark** beside the question. **Show the mark scheme** puts its part of the mark scheme next to your working.
   - **Mark it yourself:** choose right, partly right or wrong. This is free and works offline.
   - **AI marks it:** the AI reads your writing, asks you if it is unsure of something, then marks it out of the printed marks. It costs a few cents of your API credit.
5. **I tried it again** starts a new try and keeps the old one.

Things to know:

- The sets marked "2008 specification", "set 2" or "set 3" come from older papers. Some of those questions ask for things that your specification no longer has.
- Some questions are in more than one set, or also in a Pearson paper.
- If a download fails, the page says which PDF is missing. Open it on the site, save it to Files, then tap **Upload the PDFs**.
- The sets are for personal use and may not be shared. The app contains none of them. It downloads your own copy to your iPad, and backups leave them out. **Remove the PDFs** on a set's page frees the space and keeps your work.

## MadAsMaths

Maths and further maths topics have free practice booklets by Dr Trifon Madas, from madasmaths.com. They are at the bottom of a topic's **Questions** tab, and they open in the app. Decision Maths has none, because the site does not cover it.

1. Tap a booklet. It downloads from madasmaths.com the first time (1 to 50 MB), then opens without internet. This needs the relay above. Without one, save the PDF from madasmaths.com to Files and tap **Upload the PDF**.
2. The app finds the questions and lists them with their stars. More stars means harder. Tap one to open the booklet there.
3. Write under the question. The printed answers and solutions are covered. If you need more room, tap the page button beside the question.
4. Tap **Mark** beside the question. **Show the solution** puts the booklet's solution next to your working.
   - **Mark it yourself:** choose right, partly right or wrong. This is free and works offline. You can also do it for work on paper.
   - **AI marks it:** the AI reads your writing, asks you if it is unsure of something, then marks it against the booklet's solution and explains. It costs a few cents of your API credit. You can go on to the next question while it works.
   - You can do both. The newer mark counts towards your progress.
5. **I tried it again** starts a new try and keeps the old one.

Things to know:

- The booklets print no marks. When the AI marks a question, it decides how many marks an exam would give it. It is not an official mark.
- A few questions have no printed answer. The AI then works the question out before marking. In "Graph transformations: practice", four of the pages print answers in a way the app cannot cover.
- The app was checked against 110 of the 146 booklets. If a question starts in the wrong place in one of the others, tick **Show the whole page** when you mark.
- The booklets are for personal use and may not be shared. The app contains none of them. It downloads your own copy to your iPad, and backups leave them out. **Remove the PDF** on a booklet's page frees the space and keeps your work.

Each unit page also links to the closest MadAsMaths practice papers. Those open on the website.

## Storage space

The app keeps the database, your uploaded PDFs, and the papers, booklets and topical sets you have opened inside Safari's storage for the app. **Settings**, **This device** shows how much space it uses and how much Safari allows. Safari allows a large share of the iPad's free space, but if the iPad runs very low on space, iPadOS can still clear website data. Keep some space free and keep backups current.

## Limits of this version

- **One device.** There is no syncing between devices. To move to another iPad, restore a backup there.
- **No sign-in.** Anyone using your unlocked iPad can open the app and use the API key.
- **AI requests go from the iPad to Anthropic directly.** This is why the key has to be on the iPad.
- **Not yet tried on a real iPad.** The app has been tested in Chromium at iPad screen sizes, with simulated Apple Pencil input: storing work, reloading, working offline, saving and restoring a backup, the API key form, exporting PDFs and all the shared workflows. It has not yet run in Safari on a physical iPad, and the AI features have not yet run against the live API. Try it with a small amount of work and make a backup before relying on it.

## If something goes wrong

- **"This browser does not allow the app to store data."** You are in a Private tab. Open the app from the Home Screen or in a normal tab.
- **"IAL Study could not open its data"** Tap **Try again**. If it keeps happening, restore your latest backup.
- **The tutor says it needs an API key.** Add the key in Settings, under AI.
- **The model check fails.** Check the key in the Anthropic Console, that it has credit, and that the model ID is right.
- **The app shows an old version.** Close it fully (swipe it away in the app switcher) and open it again with a connection.
