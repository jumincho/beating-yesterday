<div align="center">

<a href="https://jumincho.github.io/beating-yesterday/"><img src="docs/banner.svg" width="100%" alt="Beating Yesterday: a pixel fighter faces a faded copy of itself on a night rooftop"></a>

**English** | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-HK.md) | [日本語](README.ja.md)

An Android habit tracker that scores every day as a three round match against yesterday's you.

[![CI](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/beating-yesterday/actions/workflows/pages.yml/badge.svg)](https://jumincho.github.io/beating-yesterday/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin 2.2](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Jetpack Compose](https://img.shields.io/badge/UI-Jetpack%20Compose-4285F4?logo=jetpackcompose&logoColor=white)

### [Play a day in your browser](https://jumincho.github.io/beating-yesterday/)

</div>

## Overview

Most habit apps compare you with a goal you set once and then forget. Beating Yesterday compares
you with the one opponent whose numbers are always fair: yourself, one day ago.

Log what you eat, how long you focus and which tasks you finish. The Home screen plays today
against yesterday in three rounds, **Diet**, **Focus** and **Tasks**, and shows who is ahead, how
long your winning streak is and how the last seven days went.

| Home | Diet | Focus |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="250" alt="Home: today leads yesterday two rounds to one, on a three day winning streak"> | <img src="docs/screenshots/diet.png" width="250" alt="Diet: 2,020 of 2,099 kcal eaten, with meals grouped by breakfast, lunch and dinner"> | <img src="docs/screenshots/focus.png" width="250" alt="Focus: a 50 minute countdown with 38 minutes left and three earlier sessions"> |
| **Tasks** | **Profile** | **Home, dark theme** |
| <img src="docs/screenshots/tasks.png" width="250" alt="Tasks: three of five tasks done, one carried over from yesterday"> | <img src="docs/screenshots/profile.png" width="250" alt="Profile: BMI, basal metabolic rate, daily energy use and calorie target above the profile form"> | <img src="docs/screenshots/home-dark.png" width="250" alt="Home in the dark theme"> |

These are the app's real Compose screens filled with sample data, rendered by
[Robolectric screenshot tests](app/src/test/kotlin/com/jumincho/beatingyesterday/ui/ScreenshotTest.kt)
on GitHub Actions.

## Web demo

The [demo](https://jumincho.github.io/beating-yesterday/) turns the app's idea into a small
8-bit fighting game. Enter two days, press **FIGHT** and watch today's fighter take on a faded
copy of yesterday's, round by round.

- **Same rules as the app.** The page scores days with a TypeScript port of the Kotlin rules. Both
  are tested against one shared file, [`spec/rule-cases.json`](spec/rule-cases.json), so they
  cannot drift apart.
- **Your own target.** Change the profile and the daily calorie target, and with it the Diet
  round, updates live.
- **A streak board** that shows how a win today extends the streak and why a loss only counts
  after midnight.
- **English and Korean**, usable from the keyboard, and calm when reduced motion is on.

Design notes for the demo live in [`site/DESIGN.md`](site/DESIGN.md).

## Features

- **Onboarding and profile.** Name, sex, birth year, height, weight and activity level, with
  validated input. The profile screen shows your BMI, basal metabolic rate, daily energy use and
  the calorie target that follows from them.
- **Diet.** Log meals as breakfast, lunch, dinner or snack. Edit them, delete them with undo and
  browse earlier days. A progress bar compares the day's total with your target.
- **Optional calorie lookup.** Search the Food Safety Korea nutrition database (OpenAPI service
  `I2790`) and fill in a meal from a result. Without an API key the app says so, and manual entry
  keeps working.
- **Focus timer.** A countdown of 25 or 50 minutes, a custom length up to 3 hours, or a
  stopwatch, drawn as a progress ring. Time comes from timestamps and the running session is
  saved, so the timer carries on after the app restarts. A countdown that ends while the app is
  closed is recorded the next time it opens.
- **Tasks.** Add, complete and delete today's tasks, with undo. Unfinished tasks carry over to
  the next day.
- **Home scoreboard.** Today against yesterday, round by round, with a verdict, a winning streak
  and a seven day history. The day rolls over at local midnight.
- **Material 3.** Dynamic colour on Android 12 and later, light and dark themes, edge to edge
  layout, English and Korean, and screen reader labels and headings.

All data stays on the device and is included in Android backups. The only network request the
app makes is the optional food lookup.

## How the scoring works

### The daily contest

| Round | Today wins when | When a day has no data |
| --- | --- | --- |
| Diet | its intake ends closer to the calorie target | the round is skipped if either day has no meal |
| Focus | it has more whole minutes of focus | no focus counts as 0 minutes |
| Tasks | more tasks were completed on it | no tasks count as 0 |

- Equal values tie the round. Both days are judged against your current calorie target.
- **Verdict.** Today wins the day when it wins more rounds than it loses, loses when it wins
  fewer, and draws otherwise.
- **Streak.** The number of days in a row that each beat the day before. Today extends the
  streak as soon as it is ahead, but it cannot break the streak before midnight.
- A focus session counts for the day it started. A task counts for the day it was completed.

### Health numbers

| Value | Formula |
| --- | --- |
| BMI | weight (kg) ÷ height (m)², rounded to one decimal |
| Basal metabolic rate (Mifflin-St Jeor) | 10 × weight + 6.25 × height − 5 × age, then **+ 5** for men or **− 161** for women |
| Daily energy use (TDEE) | BMR × activity factor, from 1.2 (sedentary) to 1.9 (very active) |
| Daily calorie target | TDEE plus the adjustment below, never under 1,500 kcal for men or 1,200 kcal for women |

Age is the current year minus the birth year. BMI categories use the Asia-Pacific cut-offs that
the Korean Society for the Study of Obesity also uses.

| BMI (kg/m²) | Category | Target adjustment |
| --- | --- | ---: |
| under 18.5 | Underweight | +300 kcal |
| 18.5 to under 23 | Normal | 0 kcal |
| 23 to under 25 | Overweight | −300 kcal |
| 25 and over | Obese | −500 kcal |

The adjustments and the floors are this app's own conservative choices, not clinical advice.

> [!NOTE]
> These are general population estimates meant to keep the game fair. Talk to a health
> professional before changing your diet.

<details>
<summary>Sources</summary>

- Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. *A new predictive equation
  for resting energy expenditure in healthy individuals.* American Journal of Clinical Nutrition
  51(2), 241-247 (1990).
- WHO Regional Office for the Western Pacific, IASO and IOTF. *The Asia-Pacific perspective:
  redefining obesity and its treatment.* (2000).
- Korean Society for the Study of Obesity. *Diagnosis of Obesity: 2022 Update of Clinical
  Practice Guidelines for Obesity.* Journal of Obesity and Metabolic Syndrome 32(2), 121-129
  (2023).

</details>

## Architecture

```mermaid
flowchart LR
    subgraph app [":app (Android)"]
        ui["Compose screens"] -- "user events" --> vm["ViewModels"]
        vm -- "StateFlow of UI state" --> ui
        data["Room and DataStore repositories"]
        di["AppContainer"]
    end
    subgraph core [":core (pure Kotlin)"]
        domain["Health math, contest and streak rules, focus timer, validation"]
        contracts["Repository interfaces"]
        food["Food Safety Korea client"]
    end
    subgraph site ["site/ (web demo)"]
        port["TypeScript port of the rules"]
        game["Canvas stage and page"]
    end
    spec[("spec/rule-cases.json")]
    vm --> domain
    vm --> contracts
    vm --> food
    data -. implements .-> contracts
    di -. wires .-> vm
    game --> port
    spec -. tested by .-> domain
    spec -. tested by .-> port
```

- **`:core`** holds everything that runs on a plain JVM, one package per feature: models and
  repository interfaces, validation, the health calculator, the contest and streak engine, the
  focus timer state machine and the `I2790` client. It has no Android dependencies and ships test
  fixtures (fakes and a controllable clock) that the app's tests reuse.
- **`:app`** contains the Compose UI, one ViewModel per screen exposing immutable state as a
  `StateFlow`, the Room and DataStore repositories, type safe Navigation Compose routes and a
  small hand written dependency container.
- **`site/`** is the web demo. Its rules are a direct port of `:core` and share its test cases.
- Time comes from an injected `java.time.Clock`, so day boundaries are local and testable.

## Tech stack

| Area | Choice |
| --- | --- |
| Language | Kotlin 2.2 (JVM 17), coroutines and Flow |
| UI | Jetpack Compose (BOM 2026.06.01), Material 3, Navigation Compose with type safe routes |
| State | AndroidX ViewModel and Lifecycle, `StateFlow` |
| Storage | Room 2.8 (KSP) for meals, sessions and tasks, DataStore for the profile and the running timer |
| Networking | OkHttp 5 and kotlinx.serialization |
| Build | Gradle 8.14 with the Kotlin DSL and a version catalog, Android Gradle Plugin 8.13, SDK 36, min SDK 26 |
| Tests | JUnit 6, kotlinx-coroutines-test, MockWebServer, Robolectric and Roborazzi |
| Web demo | TypeScript, Vite, Canvas 2D, Vitest, Galmuri and Pretendard fonts |
| CI | GitHub Actions: tests, Android Lint, a debug APK and the demo on every push, Pages deploy from `main` |

Exact versions live in [`gradle/libs.versions.toml`](gradle/libs.versions.toml) and
[`site/package.json`](site/package.json).

## Project structure

```text
beating-yesterday/
├── app/                         Android app: Compose screens, ViewModels, Room and DataStore
│   ├── schemas/                 exported Room schema
│   └── src/test/                ViewModel, persistence and screenshot tests
├── core/                        pure Kotlin rules, one package per feature
│   └── src/
│       ├── main/                contest, focus, food, health, meal, profile, todo, time
│       ├── test/                unit tests, including the shared rule cases
│       └── testFixtures/        fakes shared with the app's tests
├── site/                        web demo (TypeScript, Vite)
│   ├── src/rules/               TypeScript port of the rules
│   ├── src/game/                sprites, scene and the match stage
│   ├── src/ui/                  page sections
│   └── scripts/make-art.ts      draws the README banner, link preview, favicon and app icon
├── spec/rule-cases.json         worked examples both rule sets are tested against
├── docs/                        banner, screenshots and project slides
└── .github/workflows/           ci.yml, pages.yml, screenshots.yml
```

## Getting started

### Android app

Requirements: JDK 17 or newer, Android SDK Platform 36, and a recent Android Studio to run it on a
device or emulator.

```bash
./gradlew assembleDebug                        # app/build/outputs/apk/debug/app-debug.apk
./gradlew :core:test :app:testDebugUnitTest    # unit tests
./gradlew :app:lintDebug                       # Android Lint
```

CI runs the same tasks on every push and keeps the debug APK as a workflow artifact.

<details>
<summary>Optional food lookup key</summary>

Calorie lookup needs a personal key for the Food Safety Korea Open API (`I2790` service) from the
[Food Safety Korea data portal](https://www.foodsafetykorea.go.kr/api/main.do). Put it in
`local.properties` at the project root, which git ignores:

```properties
FOOD_API_KEY=your-key
```

You can also export `FOOD_API_KEY` as an environment variable. Without a key the app builds and
runs, and the search section explains that lookup is off. The key is compiled into the APK, so
use one meant for client apps.

</details>

<details>
<summary>Re-recording the screenshots</summary>

After a UI change, run the **Screenshots** workflow from the Actions tab. It commits the new
images to the branch it runs on. To record them locally instead:

```bash
./gradlew :app:testDebugUnitTest --tests com.jumincho.beatingyesterday.ui.ScreenshotTest --rerun -PrecordScreenshots
```

</details>

### Web demo

Requires Node.js 22 or newer.

```bash
cd site
npm ci
npm run dev      # local server with hot reload
npm test         # rule tests against spec/rule-cases.json
npm run build    # static site in site/dist
```

Pushing to `main` deploys the demo to GitHub Pages.

## License

[MIT](LICENSE) © 2021 jumincho. The Galmuri and Pretendard fonts used by the demo are under the
SIL Open Font License.

## Credits

The December 2026 remake of this project, including the demo page and these READMEs, was done
by Claude in Claude Duet, using the [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer).
