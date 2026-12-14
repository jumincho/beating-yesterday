<div align="center">

<a href="https://jumincho.github.io/beating-yesterday/"><img src="docs/banner.svg" width="100%" alt="Beating Yesterday：夜晚的屋顶上，一名像素格斗家与褪色的自己对峙"></a>

[English](README.md) | [한국어](README.ko.md) | **简体中文** | [繁體中文](README.zh-HK.md) | [日本語](README.ja.md)

一款 Android 习惯追踪应用，把每一天都记作与昨天的自己进行的三回合比赛。

[![CI](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/beating-yesterday/actions/workflows/pages.yml/badge.svg)](https://jumincho.github.io/beating-yesterday/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin 2.2](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Jetpack Compose](https://img.shields.io/badge/UI-Jetpack%20Compose-4285F4?logo=jetpackcompose&logoColor=white)

### [在浏览器里打一局](https://jumincho.github.io/beating-yesterday/)

</div>

## 概览

大多数习惯应用拿你和一个定下后就被遗忘的目标比较。Beating Yesterday 只拿你和一个永远公平的对手比较：
一天前的你自己。

记录你吃了什么、专注了多久、完成了哪些任务。首页会让今天和昨天进行 **饮食**、**专注**、**任务** 三个回合
的比赛，并显示谁领先、连胜了几天，以及最近七天的战况。

| 首页 | 饮食 | 专注 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="250" alt="首页：今天以 2 比 1 领先昨天，已连胜 3 天"> | <img src="docs/screenshots/diet.png" width="250" alt="饮食：已摄入 2,020 kcal，目标 2,099 kcal，按早餐、午餐和晚餐分组"> | <img src="docs/screenshots/focus.png" width="250" alt="专注：50 分钟倒计时还剩 38 分钟，下方是之前的 3 次专注"> |
| **任务** | **个人资料** | **首页，深色主题** |
| <img src="docs/screenshots/tasks.png" width="250" alt="任务：5 项中完成 3 项，其中 1 项从昨天顺延"> | <img src="docs/screenshots/profile.png" width="250" alt="个人资料：表单上方显示 BMI、基础代谢率、每日能量消耗和卡路里目标"> | <img src="docs/screenshots/home-dark.png" width="250" alt="深色主题下的首页"> |

这些是填入示例数据的真实 Compose 界面，由 GitHub Actions 上的
[Robolectric 截图测试](app/src/test/kotlin/com/jumincho/beatingyesterday/ui/ScreenshotTest.kt)渲染。

## 网页演示

[演示页面](https://jumincho.github.io/beating-yesterday/)把应用的理念做成了一个小小的 8 位格斗游戏。
填入两天的数据，按下 **FIGHT**，看今天的你与褪色的昨天的你逐回合交手。

- **与应用相同的规则。** 页面用 Kotlin 规则的 TypeScript 移植版计分。两套实现都用同一个共享文件
  [`spec/rule-cases.json`](spec/rule-cases.json) 测试，因此不会彼此偏离。
- **你自己的目标。** 修改个人资料后，每日卡路里目标和饮食回合的结果会立即更新。
- **连胜面板** 说明今天的胜利如何延续连胜，以及为什么失败要过了午夜才算数。
- 支持 **英语和韩语**，可完全用键盘操作，开启减少动态效果后动画会停下。

演示的设计说明见 [`site/DESIGN.md`](site/DESIGN.md)。

## 功能

- **引导与个人资料。** 填写姓名、性别、出生年份、身高、体重和活动水平，并校验输入。个人资料页显示 BMI、
  基础代谢率、每日能量消耗以及由此得出的卡路里目标。
- **饮食。** 按早餐、午餐、晚餐或加餐记录饮食，可以编辑、删除（可撤销）并查看之前的日期。进度条把当天
  总摄入与目标进行比较。
- **可选的卡路里查询。** 搜索韩国食品安全处（Food Safety Korea）的营养数据库（OpenAPI 服务 `I2790`），用结果填写一餐。
  没有 API 密钥时应用会说明情况，手动输入照常可用。
- **专注计时器。** 25 或 50 分钟倒计时、最长 3 小时的自定义时长，或正计时秒表，以进度环显示。时间根据
  时间戳计算，运行中的计时会被保存，应用重启后会继续。应用关闭期间结束的倒计时，会在下次打开时记录。
- **任务。** 添加、完成和删除（可撤销）当天的任务。未完成的任务会顺延到第二天。
- **首页记分板。** 按回合显示今天与昨天的比赛、结果、连胜和最近七天。日期在当地午夜切换。
- **Material 3。** Android 12 及以上支持动态取色，浅色和深色主题，全面屏布局，英语和韩语，以及屏幕阅读器
  所用的标签和标题。

所有数据都保存在设备上，并包含在 Android 备份中。应用唯一的网络请求就是可选的食品查询。

## 计分方式

### 每日比赛

| 回合 | 今天获胜的条件 | 某天没有数据时 |
| --- | --- | --- |
| 饮食 | 当天摄入量最终更接近卡路里目标 | 任意一天没有饮食记录则跳过该回合 |
| 专注 | 按整分钟计算的专注时间更多 | 没有专注记为 0 分钟 |
| 任务 | 当天完成的任务更多 | 没有任务记为 0 项 |

- 数值相同则该回合打平。两天都以你当前的卡路里目标为准。
- **结果。** 赢的回合多于输的回合则当天获胜，少于则落败，否则为平局。
- **连胜。** 连续多少天，每一天都赢了前一天。今天一领先就会延续连胜，但在午夜之前不会中断连胜。
- 专注时段计入开始的那一天，任务计入完成的那一天。

### 健康数值

| 数值 | 公式 |
| --- | --- |
| BMI | 体重（kg）÷ 身高（m）²，保留一位小数 |
| 基础代谢率（Mifflin-St Jeor） | 10 × 体重 + 6.25 × 身高 − 5 × 年龄，男性再 **+ 5**，女性再 **− 161** |
| 每日能量消耗（TDEE） | 基础代谢率 × 活动系数，从 1.2（久坐）到 1.9（非常活跃） |
| 每日卡路里目标 | TDEE 加上下表的调整值，男性不低于 1,500 kcal，女性不低于 1,200 kcal |

年龄按当前年份减去出生年份计算。BMI 分类采用亚太标准，韩国肥胖学会同样使用这一标准。

| BMI（kg/m²） | 分类 | 目标调整 |
| --- | --- | ---: |
| 低于 18.5 | 偏瘦 | +300 kcal |
| 18.5 至低于 23 | 正常 | 0 kcal |
| 23 至低于 25 | 超重 | −300 kcal |
| 25 及以上 | 肥胖 | −500 kcal |

调整值和下限是本应用自己选定的保守数值，并非临床建议。

> [!NOTE]
> 这些是为让比赛公平而使用的一般人群估算值。调整饮食前请咨询专业人士。

<details>
<summary>参考文献</summary>

- Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. *A new predictive equation
  for resting energy expenditure in healthy individuals.* American Journal of Clinical Nutrition
  51(2), 241-247 (1990).
- WHO Regional Office for the Western Pacific, IASO and IOTF. *The Asia-Pacific perspective:
  redefining obesity and its treatment.* (2000).
- Korean Society for the Study of Obesity. *Diagnosis of Obesity: 2022 Update of Clinical
  Practice Guidelines for Obesity.* Journal of Obesity and Metabolic Syndrome 32(2), 121-129
  (2023).

</details>

## 架构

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

- **`:core`** 包含所有可以在普通 JVM 上运行的代码，按功能分包：模型和仓库接口、输入校验、健康计算、比赛与
  连胜引擎、专注计时器状态机以及 `I2790` 客户端。它没有 Android 依赖，并提供应用测试复用的测试夹具（假实现
  和可控时钟）。
- **`:app`** 包含 Compose 界面、每个页面一个以 `StateFlow` 暴露不可变状态的 ViewModel、Room 和 DataStore
  仓库、类型安全的 Navigation Compose 路由，以及一个手写的小型依赖容器。
- **`site/`** 是网页演示。它的规则直接移植自 `:core`，并共用同一套测试用例。
- 时间来自注入的 `java.time.Clock`，因此日期边界以当地时间为准，并且可以测试。

## 技术栈

| 领域 | 选择 |
| --- | --- |
| 语言 | Kotlin 2.2（JVM 17），协程与 Flow |
| 界面 | Jetpack Compose（BOM 2026.06.01），Material 3，类型安全路由的 Navigation Compose |
| 状态 | AndroidX ViewModel 与 Lifecycle，`StateFlow` |
| 存储 | 饮食、专注和任务用 Room 2.8（KSP），个人资料和运行中的计时器用 DataStore |
| 网络 | OkHttp 5 与 kotlinx.serialization |
| 构建 | Gradle 8.14（Kotlin DSL，版本目录），Android Gradle Plugin 8.13，SDK 36，最低 SDK 26 |
| 测试 | JUnit 6，kotlinx-coroutines-test，MockWebServer，Robolectric，Roborazzi |
| 网页演示 | TypeScript，Vite，Canvas 2D，Vitest，Galmuri 与 Pretendard 字体 |
| CI | GitHub Actions：每次推送运行测试、Android Lint、调试版 APK 和演示检查，从 `main` 部署 Pages |

具体版本见 [`gradle/libs.versions.toml`](gradle/libs.versions.toml) 和
[`site/package.json`](site/package.json)。

## 项目结构

```text
beating-yesterday/
├── app/                         Android 应用：Compose 界面、ViewModel、Room、DataStore
│   ├── schemas/                 导出的 Room 数据库结构
│   └── src/test/                ViewModel、持久化和截图测试
├── core/                        纯 Kotlin 规则，按功能分包
│   └── src/
│       ├── main/                contest、focus、food、health、meal、profile、todo、time
│       ├── test/                单元测试，包括共享规则用例
│       └── testFixtures/        与应用测试共用的假实现
├── site/                        网页演示（TypeScript，Vite）
│   ├── src/rules/               规则的 TypeScript 移植
│   ├── src/game/                精灵图、场景和对战舞台
│   ├── src/ui/                  页面各部分
│   └── scripts/make-art.ts      生成 README 横幅、链接预览图、网站图标和应用图标
├── spec/rule-cases.json         两套规则共同验证的示例
├── docs/                        横幅、截图和项目幻灯片
└── .github/workflows/           ci.yml、pages.yml、screenshots.yml
```

## 快速开始

### Android 应用

需要 JDK 17 或更高版本、Android SDK Platform 36，以及用于在设备或模拟器上运行的较新版 Android Studio。

```bash
./gradlew assembleDebug                        # app/build/outputs/apk/debug/app-debug.apk
./gradlew :core:test :app:testDebugUnitTest    # 单元测试
./gradlew :app:lintDebug                       # Android Lint
```

CI 在每次推送时运行相同的任务，并把调试版 APK 保存为工作流产物。

<details>
<summary>可选：食品查询密钥</summary>

卡路里查询需要从[韩国食品安全数据门户](https://www.foodsafetykorea.go.kr/api/main.do)申请的
`I2790` 服务个人密钥。把它写入项目根目录下被 git 忽略的 `local.properties`：

```properties
FOOD_API_KEY=your-key
```

也可以把 `FOOD_API_KEY` 设为环境变量。没有密钥时应用照样可以构建和运行，搜索区域会提示查询已关闭。
密钥会被编译进 APK，请使用面向客户端应用的密钥。

</details>

<details>
<summary>重新录制截图</summary>

修改界面后，在 Actions 页运行 **Screenshots** 工作流，它会把新图片提交到运行时所在的分支。也可以在本地
录制：

```bash
./gradlew :app:testDebugUnitTest --tests com.jumincho.beatingyesterday.ui.ScreenshotTest --rerun -PrecordScreenshots
```

</details>

### 网页演示

需要 Node.js 22 或更高版本。

```bash
cd site
npm ci
npm run dev      # 带热更新的本地服务器
npm test         # 按 spec/rule-cases.json 运行规则测试
npm run build    # 在 site/dist 生成静态网站
```

推送到 `main` 后，演示会部署到 GitHub Pages。

## 许可证

[MIT](LICENSE) © 2021 jumincho。演示使用的 Galmuri 和 Pretendard 字体采用 SIL Open Font License。

## 致谢

本项目 2026 年 12 月的重制（包括演示页面和这些 README）由 Claude 在 Claude Duet 中完成，使用了 [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)。
