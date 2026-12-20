# Nederlands, graag! — English → Dutch flashcards

A small, free static flashcard site built from your uploaded Duolingo vocabulary export (**2,285 unique Dutch entries**). No build step, backend, account, tracker or external library.

## Features

- 46 selectable lessons in Duolingo export order (50 words each; last lesson shorter)
- English prompt → reveal Dutch answer
- Random sessions of 20, 50, 100 or all matching words
- Mark **Got it** or **Need practice**
- Repeat missed words, study unseen words, save favourites
- Search by English or Dutch text
- Dutch text-to-speech (if supported by your browser/device)
- Browser-local progress (`localStorage`)
- Keyboard: **Space** flip, **1** missed, **2** known, **S** sound, **←/→** navigation
- Works on phones and desktops

Lessons begin with `ik`, `man`, `en`, followed by `doei`, `bedankt`, `dag`, as in the source progression. Select **All lessons** to use the whole list. Existing browser progress stays associated with the same word IDs.

## Publish on GitHub Pages

1. Create a new GitHub repository, e.g. `nederlands-flashcards` (choose **Public** for free Pages publishing where required).
2. Upload **all four files** (`index.html`, `styles.css`, `app.js`, `words.json`) to the repository root. You can also upload this README.
3. In the repository open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
5. GitHub will display the published URL under **Settings → Pages** after deployment. It typically follows `https://YOUR-USERNAME.github.io/nederlands-flashcards/`.

## Run locally

Because the app loads `words.json` using `fetch`, start a small local server instead of double-clicking `index.html`:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Vocabulary and progress

The vocabulary is transcribed from the supplied source file, with its original English glosses preserved. Some source glosses contain multiple possible senses or automatically generated fragments; these have **not** been independently verified. You can edit `words.json` directly to refine these.

Review status and stars are stored **only on the current device/browser**, not in GitHub or Duolingo. Clearing site data or switching browsers loses that progress. Rating a word again replaces its previous rating; this is a basic review tool, not a spaced-repetition scheduler. Dutch speech availability depends on your browser's installed voices.
