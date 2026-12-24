# Thali

A free food and workout diary built around Indian cooking. It runs on an iPhone from the home screen, works offline,
and keeps everything on your phone: no account, no ads, no server.

**[Open Thali](https://san1eev1.github.io/calories-calculator/)**

<p>
  <img src="screenshots/today.png" width="195" alt="Today: calories left, macros, water and activity">
  <img src="screenshots/workout.png" width="195" alt="Workout: sets ticked off with weight, reps and effort">
  <img src="screenshots/foods.png" width="195" alt="Food search showing packaged oats from Indian brands">
  <img src="screenshots/trends.png" width="195" alt="Trends: a week of calories and averages">
</p>

## What it does

**Food**
- 1,355 dishes and ingredients from across the subcontinent and beyond, and about 8,900 packaged products sold in India
- Search that forgives spelling: *bhindi* or *bindi*, *chole* or *chhole*, *daal* or *dal*
- Meals you can rename, minimise and give a time, with a daily alert through your phone's calendar
- Say what you ate, in Hindi, English or a mix, and confirm it before it's saved
- Barcode scanning, favourites, your own foods and recipes, and saved meals you can add in one tap
- 49 nutrients, each with a page on what it does, the signs and causes of too little and too much, five vegetarian and
  five non-vegetarian sources, the recommended amount and the safe upper limit
- A calendar with a green or red box for each day: calories eaten, and how far over or under target. When losing weight, green means at or under
- Two styles for Today, a choice of colours, and four text sizes
- Paste a whole diet plan and get it back as ready-made meals
- Optional AI lookup for foods that aren't listed, and for reading a photo of a label

**Training**
- Your own workouts and a weekly plan, ticked off set by set with weight, reps and effort
- What to lift next, worked out from your last sessions, with a rest timer, plate maths and warm-up sets
- Personal bests and a strength chart for every exercise
- Weekly sets for each muscle, done and planned, against the 10 to 20 that research supports
- Four ready-made plans, from three days at home to six days in the gym
- Programs that build week by week: running, Hyrox (with or without the equipment), calisthenics, swimming, sport, home workouts of 15 to 60 minutes, stretching, most with beginner, moderate and advanced levels, and powerlifting from your own best lifts, and one for
  50+ and sore joints that changes with what you tick
- A way to look up every exercise's form on YouTube
- Healthy recipes with steps in English and Hindi, scaled to the servings you need
- Two years of steps, sleep, weight, heart numbers and more from an Apple Health or Android Health Connect export, read on the phone
- Today’s numbers pasted from Apple Health with a shortcut, or steps typed in on Android
- A 50+ plan built from what someone can do, for how long, and how last week felt
- Rehab plans for everyday aches, with warning signs first and pain setting the pace
- Updates itself when opened, and says what's new
- Calories burned for each set, plus 47 other activities from cricket to surya namaskar

**Health**
- Add a condition or allergy and every food is checked against it, with the reason, a source and a swap that suits you
- A spoken plan, without AI: say what hurts and what you like to eat, and get two days of meals and a home program
- An AI plan: tell it about your day, and it drafts meals and workouts from your targets, conditions and results, citing
  studies from PubMed. You can ask for changes, and nothing is saved until you approve it
- Read a lab report from a photo or PDF. The phone turns it into text and takes out names, numbers and addresses, and only
  that text goes to your own free AI key or an AI app. Nothing is saved until each value is ticked
- Or type results in. Fixed rules mark each one in range, fix yourself, start then retest, or doctor needed
- Trends, and reminders to repeat a test
- A "No lifting until cleared" switch

**Progress**
- Your last two weeks at a glance, with a small trend line for each number
- A weekly check-in on food, weight, training, cardio and sleep, which can adjust your calories in small steps
- Twelve daily targets, from calories to sleep, each with a lock that nothing automatic can override
- Energy used, split into resting, daily movement, digestion and exercise
- Weight trend and the date you're likely to reach your goal
- Water, steps, sleep, fasting, body measurements, notes and a calendar
- A copy of the diary kept every day on the phone, to undo mistakes
- Separate profiles, each with its own photo, that never share data, each with its own export and delete

## Install it on an iPhone

1. Open [the link](https://san1eev1.github.io/calories-calculator/) in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open Thali from the home screen and fill in your details.

Your diary lives only on your phone, so deleting the app deletes it. Use **Health → Save backup** now and then, at the bottom of the page.
To get a new version, tap **Update** when the app tells you, or **Health → Update app**.

## Where the numbers come from

Every food in the app shows where its numbers came from:

- **Lab-measured** (274): raw ingredients from the Indian Food Composition Tables 2017, National Institute of
  Nutrition, Hyderabad, via [`@ifct2017/compositions`](https://www.npmjs.com/package/@ifct2017/compositions) (MIT).
- **Calculated** (944): dishes summed from a typical recipe, with standard vitamin losses for cooking. Ingredients
  the tables lack (sugar, sauces, cheese, pasta and so on) use general reference values.
- **From the label** (8,900 packaged products sold in India): [Open Food Facts](https://world.openfoodfacts.org),
  Open Database License 1.0, from its published data file. `offFood()` in `app.js` checks each one: the label must be
  complete, its calories must agree with its protein, carbs and fat, and the total must be plausible for that kind of
  food. About two thirds of the entries fail, nearly all for having no nutrition typed in. The same checks run on live lookups.
- **Reference** (126): everyday foods the tables lack.

The tables don't measure B12, choline, iodine or creatine, so those are set per food group and are the least certain.

## How the calculations work

- **Calories burned** use Compendium of Physical Activities MET values, minus 1 for the resting burn the daily target
  already contains. A set counts as 3 minutes for a compound lift, 2.5 for isolation and 1.5 for core, rest included.
- **Apple Health** can't be read by a web app. An Apple Shortcut copies the day's active energy and the app pastes it.
  It is added to the day's calories, and workouts are added on top only when they are logged.
  It replaces logged workouts for that day, less the movement the activity level already assumes.
- **Saved meals** are added to a day as their separate foods, grouped, so one can be changed without touching the saved
  meal. Recipes for several servings stay one line.
- **Lab reports** are turned into text on the phone: PDFs with [pdf.js](https://mozilla.github.io/pdf.js/), photos with
  [Tesseract](https://github.com/naptha/tesseract.js) (both Apache 2.0). `cleanReport()` keeps lines that look like results
  and drops everything else. The AI only copies values out of that text; `report.js` decides the test, unit and range, and
  flags any value that isn't in the text. Files are never stored.
- **The AI plan** can only use foods that already pass your food rules, and cite sources it was given. `plan.js` adds up the
  nutrition from the app's own data, fits portions to your targets, drops anything about medicines or a diagnosis, and keeps
  lifting off while the switch is on. Only a topic such as "hypertension" is sent to PubMed.
  From 14 to 17 it never plans well below what the body is estimated to use, and leaves out supplements, caffeine and heavy low-rep lifting. It uses an AI app, not a key.
- **Under 18**, resting calories use Schofield's equations for ages 10 to 18, and losing weight
  is only offered above an approximate overweight line for age and sex (`TEEN_BMI`, not yet checked against the published
  table), at most 200 kcal a day below estimated use. This part is experimental.
- **Speaking**: the phone's own speech service (Google's or Apple's) writes down the words. `voice.js` turns them into foods
  and amounts on the phone. **Hindi** covers everyday screens; longer articles and lab reports are still in English.
- **Health rules** live in `health.js`, in plain code that no AI can change. Each limit links to its source, and
  `tests/health.test.mjs` checks it on both sides. A test with no confirmed general limit uses the range printed on the
  report, and anything abnormal without a rule becomes "Doctor needed". Foods are never called safe for an allergy, or
  "Good fit" in kidney disease, pregnancy or with warfarin.
- **Target date** comes from the last five weeks of weigh-ins (4 or more across 14 days), otherwise from the calorie target.
- **Energy out** is BMR (Mifflin-St Jeor) + NEAT + TEF + exercise. The activity multipliers include about 10% for TEF, so
  NEAT is what is left without it, and TEF is then worked out from the day's food (protein 25%, carbs 8%, fat 2%).
  With 14 logged days and 4 weigh-ins, the app also measures the real figure from intake and weight change.
- **Sets** with weight, reps and effort (1-10) use time under load plus rest, a MET scaled by effort, and the
  mechanical work of the lift at 22% efficiency.
- **AI food search** runs from the phone with each person's own key, with web search on. "From a label" is shown only if
  the search really returned that page. The key is stored apart from the diary and never goes into a backup. Only the
  food's name, or a label photo the user takes, is sent.

Thali gives estimates, not medical advice.

# For developers

## Layout

| Path | What it is |
|---|---|
| `shell.html` `app.css` `app.js` | The app: vanilla JS, one file each, no framework |
| `health.js` | Test limits, food rules, guides and their sources |
| `programs.js` | Running, powerlifting and 50+ programs, worked out one week at a time |
| `voice.js` | Understands spoken food and health problems in Hindi and English |
| `hindi.js` | The Hindi text |
| `recipes.js` | Recipes; the amounts must match `data/` |
| `report.js` | Takes personal details out of a report, then matches results to tests, units and ranges; anything uncertain keeps the lab's own range |
| `plan.js` | What an AI plan may contain, and fitting it to your targets |
| `train.js` | Training rules: what to lift next, muscles, ready-made plans, pace, and their sources |
| `web/` | Service worker, manifest, icons, font, barcode decoder |
| `data/` | Food sources: lab tables, recipes, the original 332 foods |
| `food_db.json` `products.json` | Generated. Don't edit by hand |
| `screenshots/` | Images for this page |
| `docs/` | The built app that GitHub Pages serves. Generated |
| `ios/` `android/` | Capacitor projects wrapping `dist/` |

## Working on it

```bash
npm run foods       # data/ -> food_db.json, with sanity checks
                    # packaged products: see the top of scripts/build_products.mjs
npm run build       # -> dist/
npm run build:web   # -> docs/   run this before committing, or the live app won't change
npm test            # search, data, backups, then every flow in Chromium at five screen sizes
```

### Adding a dish

Add one line to `data/recipes_subcontinent.txt` or `data/recipes_world.txt`, under its region, with raw grams
per serving, then run `npm run foods`:

```
Lemon rasam|nimmakaya charu|dal|1 bowl|200|toor 5,tomato 25,limejuice 8,ghee 2,mas 1,salt 1.2
```

Ingredient names are defined in `scripts/build_foods.py`. The script rejects unknown ingredients, duplicates,
and servings that weigh less than their own protein, carbs and fat.

### Publishing

GitHub Pages serves the `docs/` folder. To run your own copy, fork the repo and choose **Settings → Pages → Deploy from
a branch**, then your branch and `/docs`. Pushing a rebuilt `docs/` publishes it.

The app was once called "Tiffin". Its storage key and app id keep that name so existing diaries carry on.

## Credits

Font: Anek Latin (OFL). Barcode decoding: ZXing (Apache 2.0).
