<div align="center">

<a href="https://jumincho.github.io/beating-yesterday/"><img src="docs/banner.svg" width="100%" alt="Beating Yesterday：夜の屋上で、ピクセルの格闘家が色あせた自分自身と向き合うバナー"></a>

[English](README.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-HK.md) | **日本語**

毎日を「昨日の自分」との3ラウンド勝負として採点する、Android の習慣トラッカーです。

[![CI](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/beating-yesterday/actions/workflows/pages.yml/badge.svg)](https://jumincho.github.io/beating-yesterday/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin 2.2](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Jetpack Compose](https://img.shields.io/badge/UI-Jetpack%20Compose-4285F4?logo=jetpackcompose&logoColor=white)

### [ブラウザで1日分の勝負を遊ぶ](https://jumincho.github.io/beating-yesterday/)

</div>

## 概要

多くの習慣アプリは、一度決めたきり忘れてしまう目標とあなたを比べます。Beating Yesterday が比べる相手は、
いつでも公平な一人だけ。1日前のあなた自身です。

食べたもの、集中した時間、終えたタスクを記録します。ホーム画面では今日と昨日が **食事**、**集中**、
**タスク** の3ラウンドで対戦し、どちらが優勢か、連勝が何日続いているか、直近7日間の結果を表示します。

| ホーム | 食事 | 集中 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="250" alt="ホーム：今日が昨日に2対1でリードし、3日連勝中"> | <img src="docs/screenshots/diet.png" width="250" alt="食事：2,099 kcal のうち 2,020 kcal を摂取、朝食と昼食と夕食ごとの一覧"> | <img src="docs/screenshots/focus.png" width="250" alt="集中：残り38分の50分カウントダウンと、それまでの3セッション"> |
| **タスク** | **プロフィール** | **ホーム、ダークテーマ** |
| <img src="docs/screenshots/tasks.png" width="250" alt="タスク：5件中3件完了、1件は昨日からの持ち越し"> | <img src="docs/screenshots/profile.png" width="250" alt="プロフィール：入力フォームの上に BMI、基礎代謝量、1日のエネルギー消費量、目標カロリーを表示"> | <img src="docs/screenshots/home-dark.png" width="250" alt="ダークテーマのホーム画面"> |

サンプルデータを入れた実際の Compose 画面で、GitHub Actions 上の
[Robolectric スクリーンショットテスト](app/src/test/kotlin/com/jumincho/beatingyesterday/ui/ScreenshotTest.kt)
で描画しています。

## Web デモ

[デモ](https://jumincho.github.io/beating-yesterday/)では、アプリのアイデアを小さな 8-bit 格闘ゲームに
しました。2日分の記録を入れて **FIGHT** を押すと、今日のファイターが色あせた昨日のファイターと1ラウンドずつ
戦います。

- **アプリと同じルール。** ページは Kotlin のルールを TypeScript に移植したコードで採点します。どちらの実装も
  共通ファイル [`spec/rule-cases.json`](spec/rule-cases.json) でテストしているので、食い違うことはありません。
- **自分だけの目標。** プロフィールを変えると、1日の目標カロリーと食事ラウンドの結果がすぐに再計算されます。
- **連勝ボード。** 今日の勝ちが連勝をどう伸ばすのか、なぜ負けは深夜0時を過ぎてから記録されるのかを示します。
- **英語と韓国語** に対応し、キーボードだけで操作でき、「視差効果を減らす」設定ではアニメーションが止まります。

デモのデザイン方針は [`site/DESIGN.md`](site/DESIGN.md) にまとめています。

## 機能

- **初期設定とプロフィール。** 名前、性別、生まれ年、身長、体重、活動レベルを入力し、検証します。プロフィール
  画面には BMI、基礎代謝量、1日のエネルギー消費量と、そこから求めた目標カロリーを表示します。
- **食事。** 朝食、昼食、夕食、間食として記録します。編集も、元に戻せる削除もでき、過去の日付も見られます。
  プログレスバーで1日の合計を目標と比べます。
- **任意のカロリー検索。** 韓国食品安全処（Food Safety Korea）の栄養データベース（OpenAPI サービス `I2790`）
  を検索し、結果から食事を入力できます。API キーがない場合はアプリがそう伝え、手入力はそのまま使えます。
- **集中タイマー。** 25分または50分、最長3時間まで自由に決められるカウントダウン、またはストップウォッチを
  プログレスリングで表示します。時間はタイムスタンプから計算し、実行中のセッションを保存するので、アプリを
  再起動しても続きから進みます。アプリを閉じている間に終わったカウントダウンは、次に開いたときに記録されます。
- **タスク。** 今日のタスクを追加、完了、削除（元に戻せます）できます。終わらなかったタスクは翌日に持ち越されます。
- **ホームのスコアボード。** 今日と昨日のラウンドごとの結果、判定、連勝、直近7日間を表示します。日付は現地時刻の
  深夜0時に切り替わります。
- **Material 3。** Android 12 以降のダイナミックカラー、ライトとダークのテーマ、画面端まで使うレイアウト、
  英語と韓国語、スクリーンリーダー向けのラベルと見出しに対応しています。

データはすべて端末に保存され、Android のバックアップに含まれます。アプリが行う通信は、任意の食品検索だけです。

## 採点のしくみ

### 1日の対戦

| ラウンド | 今日が勝つ条件 | 記録がない日 |
| --- | --- | --- |
| 食事 | 1日の摂取量が目標カロリーにより近い | どちらかの日に食事の記録がなければラウンドを飛ばす |
| 集中 | 分単位で数えた集中時間が長い | 集中がなければ0分 |
| タスク | その日に完了したタスクが多い | タスクがなければ0件 |

- 値が同じならそのラウンドは引き分けです。どちらの日も現在の目標カロリーを基準に判定します。
- **判定。** 勝ったラウンドが負けたラウンドより多ければ勝ち、少なければ負け、同じなら引き分けです。
- **連勝。** 前日に勝った日が何日続いているかを数えます。今日はリードした時点で連勝を伸ばしますが、深夜0時
  までは連勝を途切れさせません。
- 集中セッションは開始した日に、タスクは完了した日に数えます。

### 健康の数値

| 項目 | 計算式 |
| --- | --- |
| BMI | 体重（kg）÷ 身長（m）²、小数第1位に丸める |
| 基礎代謝量（Mifflin-St Jeor） | 10 × 体重 + 6.25 × 身長 − 5 × 年齢に、男性は **+ 5**、女性は **− 161** |
| 1日のエネルギー消費量（TDEE） | 基礎代謝量 × 活動係数、1.2（座りがち）から 1.9（非常に活発）まで |
| 1日の目標カロリー | TDEE に下表の調整値を加え、男性は 1,500 kcal、女性は 1,200 kcal を下回らない |

年齢は今年の西暦から生まれ年を引いた値です。BMI の区分は、韓国肥満学会も用いるアジア太平洋基準に従います。

| BMI（kg/m²） | 区分 | 目標の調整 |
| --- | --- | ---: |
| 18.5 未満 | 低体重 | +300 kcal |
| 18.5 以上 23 未満 | 普通体重 | 0 kcal |
| 23 以上 25 未満 | 過体重 | −300 kcal |
| 25 以上 | 肥満 | −500 kcal |

調整値と下限は、このアプリが控えめに決めた値で、臨床上の推奨ではありません。

> [!NOTE]
> 勝負を公平にするための一般的な推定値です。食生活を変える前には専門家に相談してください。

<details>
<summary>出典</summary>

- Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. *A new predictive equation
  for resting energy expenditure in healthy individuals.* American Journal of Clinical Nutrition
  51(2), 241-247 (1990).
- WHO Regional Office for the Western Pacific, IASO and IOTF. *The Asia-Pacific perspective:
  redefining obesity and its treatment.* (2000).
- Korean Society for the Study of Obesity. *Diagnosis of Obesity: 2022 Update of Clinical
  Practice Guidelines for Obesity.* Journal of Obesity and Metabolic Syndrome 32(2), 121-129
  (2023).

</details>

## アーキテクチャ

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

- **`:core`** には、普通の JVM で動くものを機能ごとのパッケージにまとめています。モデルとリポジトリの
  インターフェース、入力検証、健康計算、対戦と連勝のエンジン、集中タイマーの状態機械、`I2790` クライアントです。
  Android への依存はなく、アプリのテストでも再利用するテストフィクスチャ（フェイクと操作できる時計）を提供します。
- **`:app`** には Compose UI、画面ごとに1つあり不変の状態を `StateFlow` で公開する ViewModel、Room と
  DataStore のリポジトリ、型安全な Navigation Compose のルート、手書きの小さな依存コンテナがあります。
- **`site/`** は Web デモです。ルールは `:core` をそのまま移植したもので、同じテストケースを使います。
- 時刻は注入した `java.time.Clock` から取るので、日付の境目は現地時刻になり、テストもできます。

## 技術スタック

| 分野 | 採用技術 |
| --- | --- |
| 言語 | Kotlin 2.2（JVM 17）、コルーチンと Flow |
| UI | Jetpack Compose（BOM 2026.06.01）、Material 3、型安全なルートの Navigation Compose |
| 状態 | AndroidX ViewModel と Lifecycle、`StateFlow` |
| 保存 | 食事、セッション、タスクは Room 2.8（KSP）、プロフィールと実行中のタイマーは DataStore |
| 通信 | OkHttp 5 と kotlinx.serialization |
| ビルド | Gradle 8.14（Kotlin DSL、バージョンカタログ）、Android Gradle Plugin 8.13、SDK 36、最小 SDK 26 |
| テスト | JUnit 6、kotlinx-coroutines-test、MockWebServer、Robolectric、Roborazzi |
| Web デモ | TypeScript、Vite、Canvas 2D、Vitest、Galmuri と Pretendard フォント |
| CI | GitHub Actions：プッシュごとにテスト、Android Lint、デバッグ APK、デモのチェック。`main` から Pages へデプロイ |

正確なバージョンは [`gradle/libs.versions.toml`](gradle/libs.versions.toml) と
[`site/package.json`](site/package.json) にあります。

## プロジェクト構成

```text
beating-yesterday/
├── app/                         Android アプリ：Compose 画面、ViewModel、Room、DataStore
│   ├── schemas/                 書き出した Room スキーマ
│   └── src/test/                ViewModel、永続化、スクリーンショットのテスト
├── core/                        純粋な Kotlin のルール、機能ごとのパッケージ
│   └── src/
│       ├── main/                contest、focus、food、health、meal、profile、todo、time
│       ├── test/                共通ルールケースを含む単体テスト
│       └── testFixtures/        アプリのテストと共有するフェイク
├── site/                        Web デモ（TypeScript、Vite）
│   ├── src/rules/               TypeScript に移植したルール
│   ├── src/game/                スプライト、背景、対戦ステージ
│   ├── src/ui/                  ページの各セクション
│   └── scripts/make-art.ts      README のバナー、リンクプレビュー、ファビコン、アプリアイコンを生成
├── spec/rule-cases.json         2つのルール実装がともに検証される例題
├── docs/                        バナー、スクリーンショット、発表資料
└── .github/workflows/           ci.yml、pages.yml、screenshots.yml
```

## はじめかた

### Android アプリ

JDK 17 以降、Android SDK Platform 36、実機やエミュレーターで動かすための最近の Android Studio が必要です。

```bash
./gradlew assembleDebug                        # app/build/outputs/apk/debug/app-debug.apk
./gradlew :core:test :app:testDebugUnitTest    # 単体テスト
./gradlew :app:lintDebug                       # Android Lint
```

CI はプッシュのたびに同じタスクを実行し、デバッグ APK をワークフローの成果物として残します。

<details>
<summary>任意：食品検索の API キー</summary>

カロリー検索には、[食品安全処のデータポータル](https://www.foodsafetykorea.go.kr/api/main.do)で発行される
`I2790` サービスの個人キーが必要です。git が無視するプロジェクト直下の `local.properties` に書きます。

```properties
FOOD_API_KEY=your-key
```

環境変数 `FOOD_API_KEY` で渡すこともできます。キーがなくてもアプリはビルドでき、動作し、検索欄で検索が
オフであることを案内します。キーは APK に組み込まれるので、クライアントアプリ向けのキーを使ってください。

</details>

<details>
<summary>スクリーンショットの撮り直し</summary>

UI を変えたあと、Actions タブから **Screenshots** ワークフローを実行すると、実行したブランチに新しい画像を
コミットします。ローカルで撮るには次を実行します。

```bash
./gradlew :app:testDebugUnitTest --tests com.jumincho.beatingyesterday.ui.ScreenshotTest --rerun -PrecordScreenshots
```

</details>

### Web デモ

Node.js 22 以降が必要です。

```bash
cd site
npm ci
npm run dev      # ホットリロード付きのローカルサーバー
npm test         # spec/rule-cases.json に対するルールテスト
npm run build    # site/dist に静的サイトを生成
```

`main` にプッシュすると、デモが GitHub Pages にデプロイされます。

## ライセンス

[MIT](LICENSE) © 2021 jumincho。デモで使っている Galmuri と Pretendard のフォントは SIL Open Font License です。

## クレジット

2026 年 12 月のリメイク（デモページとこれらの README を含む）は Claude が Claude Duet で行い、[Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer) を利用しました。
