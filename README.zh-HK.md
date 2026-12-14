<div align="center">

<a href="https://jumincho.github.io/beating-yesterday/"><img src="docs/banner.svg" width="100%" alt="Beating Yesterday：夜晚的屋頂上，一名像素格鬥家與褪色的自己對峙"></a>

[English](README.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | **繁體中文** | [日本語](README.ja.md)

一款 Android 習慣追蹤應用程式，把每一日都記作與昨日的自己進行的三回合比賽。

[![CI](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/beating-yesterday/actions/workflows/pages.yml/badge.svg)](https://jumincho.github.io/beating-yesterday/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin 2.2](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Jetpack Compose](https://img.shields.io/badge/UI-Jetpack%20Compose-4285F4?logo=jetpackcompose&logoColor=white)

### [在瀏覽器裏打一局](https://jumincho.github.io/beating-yesterday/)

</div>

## 概覽

大多數習慣應用程式拿你和一個定下後就被遺忘的目標比較。Beating Yesterday 只拿你和一個永遠公平的對手比較：
一日前的你自己。

記錄你吃了甚麼、專注了多久、完成了哪些任務。首頁會讓今日和昨日進行 **飲食**、**專注**、**任務** 三個回合
的比賽，並顯示誰領先、連勝了幾日，以及最近七日的戰況。

| 首頁 | 飲食 | 專注 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="250" alt="首頁：今日以 2 比 1 領先昨日，已連勝 3 日"> | <img src="docs/screenshots/diet.png" width="250" alt="飲食：已攝入 2,020 kcal，目標 2,099 kcal，按早餐、午餐和晚餐分組"> | <img src="docs/screenshots/focus.png" width="250" alt="專注：50 分鐘倒數計時還剩 38 分鐘，下方是之前的 3 次專注"> |
| **任務** | **個人資料** | **首頁，深色主題** |
| <img src="docs/screenshots/tasks.png" width="250" alt="任務：5 項中完成 3 項，其中 1 項從昨日順延"> | <img src="docs/screenshots/profile.png" width="250" alt="個人資料：表單上方顯示 BMI、基礎代謝率、每日能量消耗和卡路里目標"> | <img src="docs/screenshots/home-dark.png" width="250" alt="深色主題下的首頁"> |

這些是填入範例資料的真實 Compose 介面，由 GitHub Actions 上的
[Robolectric 截圖測試](app/src/test/kotlin/com/jumincho/beatingyesterday/ui/ScreenshotTest.kt)渲染。

## 網頁演示

[演示頁面](https://jumincho.github.io/beating-yesterday/)把應用程式的理念做成了一個小小的 8-bit 格鬥遊戲。
填入兩日的資料，按下 **FIGHT**，看今日的你與褪色的昨日的你逐回合交手。

- **與應用程式相同的規則。** 頁面用 Kotlin 規則的 TypeScript 移植版本計分。兩套實作都用同一個共用檔案
  [`spec/rule-cases.json`](spec/rule-cases.json) 測試，因此不會彼此偏離。
- **你自己的目標。** 修改個人資料後，每日卡路里目標和飲食回合的結果會立即更新。
- **連勝面板** 說明今日的勝利如何延續連勝，以及為甚麼失敗要過了午夜才算數。
- 支援 **英語和韓語**，可完全用鍵盤操作，開啟減少動態效果後動畫會停下。

演示的設計說明見 [`site/DESIGN.md`](site/DESIGN.md)。

## 功能

- **引導與個人資料。** 填寫姓名、性別、出生年份、身高、體重和活動水平，並驗證輸入。個人資料頁顯示 BMI、
  基礎代謝率、每日能量消耗以及由此得出的卡路里目標。
- **飲食。** 按早餐、午餐、晚餐或加餐記錄飲食，可以編輯、刪除（可復原）並查看之前的日期。進度列把當日
  總攝入與目標進行比較。
- **可選的卡路里查詢。** 搜尋韓國食品安全處（Food Safety Korea）的營養資料庫（OpenAPI 服務 `I2790`），用結果填寫一餐。
  沒有 API 金鑰時應用程式會說明情況，手動輸入照常可用。
- **專注計時器。** 25 或 50 分鐘倒數計時、最長 3 小時的自定義時長，或碼錶，以進度環顯示。時間根據
  時間戳計算，執行中的計時會被保存，應用程式重啟後會繼續。應用程式關閉期間結束的倒數計時，會在下次開啟時記錄。
- **任務。** 新增、完成和刪除（可復原）當日的任務。未完成的任務會順延到翌日。
- **首頁記分板。** 按回合顯示今日與昨日的比賽、結果、連勝和最近七日。日期在當地午夜切換。
- **Material 3。** Android 12 及以上支援動態取色，淺色和深色主題，全螢幕佈局，英語和韓語，以及螢幕閱讀器
  所用的標籤和標題。

所有資料都保存在裝置上，並包含在 Android 備份中。應用程式唯一的網絡請求就是可選的食品查詢。

## 計分方式

### 每日比賽

| 回合 | 今日獲勝的條件 | 某日沒有資料時 |
| --- | --- | --- |
| 飲食 | 當日攝入量最終更接近卡路里目標 | 任何一日沒有飲食記錄則跳過該回合 |
| 專注 | 按整分鐘計算的專注時間更多 | 沒有專注記為 0 分鐘 |
| 任務 | 當日完成的任務更多 | 沒有任務記為 0 項 |

- 數值相同則該回合打平。兩日都以你當前的卡路里目標為準。
- **結果。** 贏的回合多於輸的回合則當日獲勝，少於則落敗，否則為平局。
- **連勝。** 連續多少日，每一日都贏了前一日。今日一領先就會延續連勝，但在午夜之前不會中斷連勝。
- 專注時段計入開始的那一日，任務計入完成的那一日。

### 健康數值

| 數值 | 公式 |
| --- | --- |
| BMI | 體重（kg）÷ 身高（m）²，保留一位小數 |
| 基礎代謝率（Mifflin-St Jeor） | 10 × 體重 + 6.25 × 身高 − 5 × 年齡，男性再 **+ 5**，女性再 **− 161** |
| 每日能量消耗（TDEE） | 基礎代謝率 × 活動係數，從 1.2（久坐）到 1.9（非常活躍） |
| 每日卡路里目標 | TDEE 加上下表的調整值，男性不低於 1,500 kcal，女性不低於 1,200 kcal |

年齡按當前年份減去出生年份計算。BMI 分類採用亞太標準，韓國肥胖學會同樣使用這一標準。

| BMI（kg/m²） | 分類 | 目標調整 |
| --- | --- | ---: |
| 低於 18.5 | 偏瘦 | +300 kcal |
| 18.5 至低於 23 | 正常 | 0 kcal |
| 23 至低於 25 | 超重 | −300 kcal |
| 25 及以上 | 肥胖 | −500 kcal |

調整值和下限是本應用程式自己選定的保守數值，並非臨床建議。

> [!NOTE]
> 這些是為讓比賽公平而使用的一般人群估算值。調整飲食前請諮詢專業人士。

<details>
<summary>參考文獻</summary>

- Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. *A new predictive equation
  for resting energy expenditure in healthy individuals.* American Journal of Clinical Nutrition
  51(2), 241-247 (1990).
- WHO Regional Office for the Western Pacific, IASO and IOTF. *The Asia-Pacific perspective:
  redefining obesity and its treatment.* (2000).
- Korean Society for the Study of Obesity. *Diagnosis of Obesity: 2022 Update of Clinical
  Practice Guidelines for Obesity.* Journal of Obesity and Metabolic Syndrome 32(2), 121-129
  (2023).

</details>

## 架構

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

- **`:core`** 包含所有可以在普通 JVM 上執行的程式碼，按功能分包：模型和儲存庫介面、輸入驗證、健康計算、比賽與
  連勝引擎、專注計時器狀態機以及 `I2790` 客戶端。它沒有 Android 依賴，並提供應用程式測試複用的測試夾具（假實作
  和可控時鐘）。
- **`:app`** 包含 Compose 介面、每個頁面一個以 `StateFlow` 暴露不可變狀態的 ViewModel、Room 和 DataStore
  儲存庫、型別安全的 Navigation Compose 路由，以及一個手寫的小型依賴容器。
- **`site/`** 是網頁演示。它的規則直接移植自 `:core`，並共用同一套測試案例。
- 時間來自注入的 `java.time.Clock`，因此日期邊界以當地時間為準，並且可以測試。

## 技術堆疊

| 領域 | 選擇 |
| --- | --- |
| 語言 | Kotlin 2.2（JVM 17），協程與 Flow |
| 介面 | Jetpack Compose（BOM 2026.06.01），Material 3，型別安全路由的 Navigation Compose |
| 狀態 | AndroidX ViewModel 與 Lifecycle，`StateFlow` |
| 儲存 | 飲食、專注和任務用 Room 2.8（KSP），個人資料和執行中的計時器用 DataStore |
| 網絡 | OkHttp 5 與 kotlinx.serialization |
| 建置 | Gradle 8.14（Kotlin DSL，版本目錄），Android Gradle Plugin 8.13，SDK 36，最低 SDK 26 |
| 測試 | JUnit 6，kotlinx-coroutines-test，MockWebServer，Robolectric，Roborazzi |
| 網頁演示 | TypeScript，Vite，Canvas 2D，Vitest，Galmuri 與 Pretendard 字體 |
| CI | GitHub Actions：每次推送執行測試、Android Lint、偵錯版 APK 和演示檢查，從 `main` 部署 Pages |

具體版本見 [`gradle/libs.versions.toml`](gradle/libs.versions.toml) 和
[`site/package.json`](site/package.json)。

## 專案結構

```text
beating-yesterday/
├── app/                         Android 應用程式：Compose 介面、ViewModel、Room、DataStore
│   ├── schemas/                 導出的 Room 資料庫結構
│   └── src/test/                ViewModel、持久化和截圖測試
├── core/                        純 Kotlin 規則，按功能分包
│   └── src/
│       ├── main/                contest、focus、food、health、meal、profile、todo、time
│       ├── test/                單元測試，包括共享規則用例
│       └── testFixtures/        與應用程式測試共用的假實作
├── site/                        網頁演示（TypeScript，Vite）
│   ├── src/rules/               規則的 TypeScript 移植
│   ├── src/game/                精靈圖、場景和對戰舞台
│   ├── src/ui/                  頁面各部分
│   └── scripts/make-art.ts      生成 README 橫幅、連結預覽圖、網站圖示和應用程式圖示
├── spec/rule-cases.json         兩套規則共同驗證的範例
├── docs/                        橫幅、截圖和專案幻燈片
└── .github/workflows/           ci.yml、pages.yml、screenshots.yml
```

## 快速開始

### Android 應用程式

需要 JDK 17 或更高版本、Android SDK Platform 36，以及用於在裝置或模擬器上執行的較新版 Android Studio。

```bash
./gradlew assembleDebug                        # app/build/outputs/apk/debug/app-debug.apk
./gradlew :core:test :app:testDebugUnitTest    # 單元測試
./gradlew :app:lintDebug                       # Android Lint
```

CI 在每次推送時執行相同的任務，並把偵錯版 APK 保存為工作流程產物。

<details>
<summary>可選：食品查詢金鑰</summary>

卡路里查詢需要從[韓國食品安全資料門户](https://www.foodsafetykorea.go.kr/api/main.do)申請的
`I2790` 服務個人金鑰。把它寫入專案根目錄下被 git 忽略的 `local.properties`：

```properties
FOOD_API_KEY=your-key
```

也可以把 `FOOD_API_KEY` 設為環境變數。沒有金鑰時應用程式照樣可以建置和執行，搜尋區域會提示查詢已關閉。
金鑰會被編譯進 APK，請使用面向客戶端應用程式的金鑰。

</details>

<details>
<summary>重新錄製截圖</summary>

修改介面後，在 Actions 頁執行 **Screenshots** 工作流程，它會把新圖片提交到執行時所在的分支。也可以在本地
錄製：

```bash
./gradlew :app:testDebugUnitTest --tests com.jumincho.beatingyesterday.ui.ScreenshotTest --rerun -PrecordScreenshots
```

</details>

### 網頁演示

需要 Node.js 22 或更高版本。

```bash
cd site
npm ci
npm run dev      # 帶熱更新的本地服務器
npm test         # 按 spec/rule-cases.json 執行規則測試
npm run build    # 在 site/dist 生成靜態網站
```

推送到 `main` 後，演示會部署到 GitHub Pages。

## 許可證

[MIT](LICENSE) © 2021 jumincho。演示使用的 Galmuri 和 Pretendard 字體採用 SIL Open Font License。

## 鳴謝

本項目 2026 年 12 月的重製（包括示範頁面和這些 README）由 Claude 在 Claude Duet 中完成，使用了 [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)。
