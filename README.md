# Thali

A private food diary for the cooking of the Indian subcontinent and beyond. 1,355 foods and dishes, 8,900 packaged products, 49 nutrients,
workouts, water, weight and fasting. No account, no server, works offline. (Formerly "Tiffin"; the storage key and app id keep the old name so
existing diaries and installs carry on.)

## Put it on an iPhone (free, no App Store, no Developer Mode)

1. Once, in the repo on GitHub: **Settings → Pages → Source: Deploy from a branch**, pick the branch and the
   **/docs** folder, **Save**. After a minute or two the app is at `https://<user>.github.io/<repo>/`.
2. On the iPhone, open that address in **Safari**, tap **Share → Add to Home Screen**.
3. Open Thali from the home screen. The installed app has its own diary, separate from the Safari tab.

Data lives only on the phone. Deleting the app deletes the diary, so use **Me → Save backup** now and then.

## Updating the phone

Pushing a new `docs/` publishes it. On the phone, **Me → Update app** fetches it, or it arrives by itself the
second time the app is opened.

## How a few things are worked out

- **Calories burned** use Compendium of Physical Activities MET values, minus 1 for the resting burn the daily target
  already contains. A set counts as 3 minutes for a compound lift, 2.5 for isolation and 1.5 for core, rest included.
- **Apple Health** can't be read by a web app. An Apple Shortcut copies the day's active energy and the app pastes it.
  It replaces logged workouts for that day, less the movement the activity level already assumes.
- **Saved meals** are added to a day as their separate foods, grouped, so one can be changed without touching the saved
  meal. Recipes for several servings stay one line.
- **Target date** comes from the last five weeks of weigh-ins (4 or more across 14 days), otherwise from the calorie target.
- **Energy out** is BMR (Mifflin-St Jeor) + NEAT + TEF + exercise. The activity multipliers include about 10% for TEF, so
  NEAT is what is left without it, and TEF is then worked out from the day's food (protein 25%, carbs 8%, fat 2%).
  With 14 logged days and 4 weigh-ins, the app also measures the real figure from intake and weight change.
- **Sets** with weight, reps and effort (1-10) use time under load plus rest, a MET scaled by effort, and the
  mechanical work of the lift at 22% efficiency.
- **AI food search** calls Gemini or Claude straight from the phone with the user's own key, with web search on. "From a
  label" is shown only if the search returned that page. The key has its own storage slot, outside the diary and its
  backups. The food's name, or a label photo the user takes, is all that is sent.

## Layout

| Path | What it is |
|---|---|
| `shell.html` `app.css` `app.js` | The app: vanilla JS, one file each, no framework |
| `web/` | Service worker, manifest, icons, font, barcode decoder |
| `data/` | Food sources: lab tables, recipes, the original 332 foods |
| `food_db.json` `products.json` | Generated. Don't edit by hand |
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

## Where the numbers come from

Every food in the app shows one of these:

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

Font: Anek Latin (OFL). Barcode decoding: ZXing (Apache 2.0).
