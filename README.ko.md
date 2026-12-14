<div align="center">

<a href="https://jumincho.github.io/beating-yesterday/"><img src="docs/banner.svg" width="100%" alt="Beating Yesterday: 밤 옥상에서 픽셀 격투가가 빛바랜 자기 자신과 마주 선 배너"></a>

[English](README.md) | **한국어** | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-HK.md) | [日本語](README.ja.md)

하루하루를 어제의 나와 겨루는 3라운드 승부로 채점하는 Android 습관 트래커입니다.

[![CI](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/beating-yesterday/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/beating-yesterday/actions/workflows/pages.yml/badge.svg)](https://jumincho.github.io/beating-yesterday/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin 2.2](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Jetpack Compose](https://img.shields.io/badge/UI-Jetpack%20Compose-4285F4?logo=jetpackcompose&logoColor=white)

### [브라우저에서 하루 대결 해 보기](https://jumincho.github.io/beating-yesterday/)

</div>

## 소개

대부분의 습관 앱은 한 번 정해 두고 잊어버리는 목표와 나를 비교합니다. Beating Yesterday는 언제나 공정한
상대 한 명과 나를 비교합니다. 바로 하루 전의 나입니다.

먹은 음식, 집중한 시간, 끝낸 할 일을 기록하세요. 홈 화면은 오늘과 어제를 **식단**, **집중**, **할 일**
세 라운드로 겨루게 하고, 누가 앞서는지, 연승이 며칠째인지, 지난 7일이 어땠는지 보여 줍니다.

| 홈 | 식단 | 집중 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="250" alt="홈: 오늘이 어제를 라운드 2 대 1로 앞서며 3일 연승 중"> | <img src="docs/screenshots/diet.png" width="250" alt="식단: 2,099 kcal 중 2,020 kcal 섭취, 아침과 점심과 저녁으로 나눈 식사 목록"> | <img src="docs/screenshots/focus.png" width="250" alt="집중: 38분 남은 50분 카운트다운과 앞서 마친 세션 3개"> |
| **할 일** | **프로필** | **홈, 다크 테마** |
| <img src="docs/screenshots/tasks.png" width="250" alt="할 일: 5개 중 3개 완료, 1개는 어제에서 넘어온 일"> | <img src="docs/screenshots/profile.png" width="250" alt="프로필: 입력 양식 위에 BMI, 기초대사량, 하루 에너지 소비량, 목표 칼로리 표시"> | <img src="docs/screenshots/home-dark.png" width="250" alt="다크 테마의 홈 화면"> |

샘플 데이터로 채운 앱의 실제 Compose 화면이며, GitHub Actions에서
[Robolectric 스크린샷 테스트](app/src/test/kotlin/com/jumincho/beatingyesterday/ui/ScreenshotTest.kt)로
렌더링했습니다.

## 웹 데모

[데모](https://jumincho.github.io/beating-yesterday/)는 앱의 아이디어를 작은 8비트 격투 게임으로
옮겼습니다. 이틀치 기록을 넣고 **FIGHT**를 누르면, 오늘의 파이터가 빛바랜 어제의 파이터와 한 라운드씩
맞붙습니다.

- **앱과 같은 규칙.** 페이지는 Kotlin 규칙을 TypeScript로 옮긴 코드로 점수를 매깁니다. 두 구현 모두
  공용 파일 [`spec/rule-cases.json`](spec/rule-cases.json)으로 테스트하므로 서로 어긋날 수 없습니다.
- **나만의 목표.** 프로필을 바꾸면 하루 목표 칼로리와 식단 라운드 결과가 바로 다시 계산됩니다.
- **연승 보드.** 오늘의 승리가 연승을 어떻게 늘리는지, 왜 패배는 자정이 지나야 기록되는지 보여 줍니다.
- **영어와 한국어** 지원, 키보드만으로 조작 가능, 동작 줄이기 설정을 켜면 애니메이션이 멈춥니다.

데모의 디자인 원칙은 [`site/DESIGN.md`](site/DESIGN.md)에 정리했습니다.

## 기능

- **시작 설정과 프로필.** 이름, 성별, 출생 연도, 키, 몸무게, 활동량을 입력하고 검증합니다. 프로필
  화면에서 BMI, 기초대사량, 하루 에너지 소비량과 그에 따른 목표 칼로리를 보여 줍니다.
- **식단.** 아침, 점심, 저녁, 간식으로 식사를 기록합니다. 수정하고, 실행 취소가 되는 삭제를 하고, 지난
  날짜를 둘러볼 수 있습니다. 진행 막대가 하루 섭취량을 목표와 비교합니다.
- **선택 사항인 칼로리 검색.** 식품안전나라 영양성분 데이터베이스(OpenAPI 서비스 `I2790`)를 검색해 결과로
  식사를 채웁니다. API 키가 없으면 앱이 그 사실을 알려 주고, 직접 입력은 그대로 쓸 수 있습니다.
- **집중 타이머.** 25분이나 50분, 최대 3시간까지 직접 정하는 카운트다운, 또는 스톱워치를 진행 링으로
  보여 줍니다. 시간은 타임스탬프로 계산하고 진행 중인 세션을 저장하므로, 앱을 다시 켜도 이어서
  흘러갑니다. 앱이 꺼진 사이 끝난 카운트다운은 다음에 앱을 열 때 기록됩니다.
- **할 일.** 오늘의 할 일을 추가, 완료, 삭제(실행 취소 가능)합니다. 끝내지 못한 일은 다음 날로 넘어갑니다.
- **홈 점수판.** 오늘과 어제의 라운드별 결과, 판정, 연승 기록, 최근 7일 기록을 보여 줍니다. 하루는 현지
  시각 자정에 바뀝니다.
- **Material 3.** Android 12 이상의 다이내믹 컬러, 라이트와 다크 테마, 화면 끝까지 쓰는 레이아웃, 영어와
  한국어, 스크린 리더용 라벨과 제목을 갖췄습니다.

모든 데이터는 기기에 저장되고 Android 백업에 포함됩니다. 앱이 보내는 네트워크 요청은 선택 사항인 식품
검색뿐입니다.

## 점수 규칙

### 하루 대결

| 라운드 | 오늘이 이기는 경우 | 기록이 없는 날 |
| --- | --- | --- |
| 식단 | 하루 섭취량이 목표 칼로리에 더 가깝게 끝날 때 | 어느 하루라도 식사 기록이 없으면 라운드를 건너뜀 |
| 집중 | 집중한 시간을 분 단위로 셌을 때 더 많을 때 | 집중 기록이 없으면 0분 |
| 할 일 | 그날 완료한 할 일이 더 많을 때 | 할 일이 없으면 0개 |

- 값이 같으면 그 라운드는 무승부입니다. 두 날 모두 현재 목표 칼로리를 기준으로 판정합니다.
- **판정.** 이긴 라운드가 진 라운드보다 많으면 승리, 적으면 패배, 같으면 무승부입니다.
- **연승.** 전날을 이긴 날이 며칠 연속 이어졌는지 셉니다. 오늘은 앞서는 순간 연승을 늘리지만, 자정
  전에는 연승을 끊지 않습니다.
- 집중 세션은 시작한 날에, 할 일은 완료한 날에 포함됩니다.

### 건강 수치

| 항목 | 계산식 |
| --- | --- |
| BMI | 몸무게(kg) ÷ 키(m)², 소수점 한 자리로 반올림 |
| 기초대사량 (Mifflin-St Jeor) | 10 × 몸무게 + 6.25 × 키 − 5 × 나이에 남성은 **+ 5**, 여성은 **− 161** |
| 하루 에너지 소비량 (TDEE) | 기초대사량 × 활동 계수, 1.2(거의 앉아서 생활)부터 1.9(매우 활동적)까지 |
| 하루 목표 칼로리 | TDEE에 아래 조정값을 더하고, 남성은 1,500 kcal, 여성은 1,200 kcal 아래로 내려가지 않음 |

나이는 올해 연도에서 출생 연도를 뺀 값입니다. BMI 구간은 대한비만학회도 쓰는 아시아태평양 기준을
따릅니다.

| BMI (kg/m²) | 구분 | 목표 조정 |
| --- | --- | ---: |
| 18.5 미만 | 저체중 | +300 kcal |
| 18.5 이상 23 미만 | 정상 | 0 kcal |
| 23 이상 25 미만 | 과체중 | −300 kcal |
| 25 이상 | 비만 | −500 kcal |

조정값과 최저치는 이 앱이 보수적으로 정한 값이며 임상 권고가 아닙니다.

> [!NOTE]
> 게임을 공정하게 하기 위한 일반 인구 기준의 추정치입니다. 식단을 바꾸기 전에는 전문가와 상담하세요.

<details>
<summary>출처</summary>

- Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. *A new predictive equation
  for resting energy expenditure in healthy individuals.* American Journal of Clinical Nutrition
  51(2), 241-247 (1990).
- WHO Regional Office for the Western Pacific, IASO and IOTF. *The Asia-Pacific perspective:
  redefining obesity and its treatment.* (2000).
- 대한비만학회. *Diagnosis of Obesity: 2022 Update of Clinical Practice Guidelines for Obesity.*
  Journal of Obesity and Metabolic Syndrome 32(2), 121-129 (2023).

</details>

## 구조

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

- **`:core`** 는 일반 JVM에서 돌아가는 모든 것을 기능별 패키지로 담습니다. 모델과 저장소 인터페이스, 입력
  검증, 건강 계산기, 대결과 연승 엔진, 집중 타이머 상태 머신, `I2790` 클라이언트가 여기 있습니다. Android
  의존성이 없고, 앱 테스트가 다시 쓰는 테스트 픽스처(가짜 저장소와 조절 가능한 시계)를 함께 제공합니다.
- **`:app`** 은 Compose UI, 화면마다 하나씩 두고 불변 상태를 `StateFlow`로 내보내는 ViewModel, Room과
  DataStore 저장소, 타입 안전한 Navigation Compose 경로, 직접 작성한 작은 의존성 컨테이너를 담습니다.
- **`site/`** 는 웹 데모입니다. 규칙은 `:core`를 그대로 옮긴 것이고 같은 테스트 케이스를 씁니다.
- 시간은 주입한 `java.time.Clock`에서 가져오므로 날짜 경계가 현지 기준이고 테스트할 수 있습니다.

## 기술 스택

| 영역 | 선택 |
| --- | --- |
| 언어 | Kotlin 2.2 (JVM 17), 코루틴과 Flow |
| UI | Jetpack Compose (BOM 2026.06.01), Material 3, 타입 안전한 경로의 Navigation Compose |
| 상태 | AndroidX ViewModel과 Lifecycle, `StateFlow` |
| 저장소 | 식사, 세션, 할 일은 Room 2.8 (KSP), 프로필과 진행 중인 타이머는 DataStore |
| 네트워크 | OkHttp 5와 kotlinx.serialization |
| 빌드 | Gradle 8.14 (Kotlin DSL, 버전 카탈로그), Android Gradle Plugin 8.13, SDK 36, 최소 SDK 26 |
| 테스트 | JUnit 6, kotlinx-coroutines-test, MockWebServer, Robolectric, Roborazzi |
| 웹 데모 | TypeScript, Vite, Canvas 2D, Vitest, Galmuri와 Pretendard 글꼴 |
| CI | GitHub Actions: 푸시마다 테스트, Android Lint, 디버그 APK, 데모 검사. `main`에서 Pages 배포 |

정확한 버전은 [`gradle/libs.versions.toml`](gradle/libs.versions.toml)과
[`site/package.json`](site/package.json)에 있습니다.

## 프로젝트 구성

```text
beating-yesterday/
├── app/                         Android 앱: Compose 화면, ViewModel, Room, DataStore
│   ├── schemas/                 내보낸 Room 스키마
│   └── src/test/                ViewModel, 저장, 스크린샷 테스트
├── core/                        순수 Kotlin 규칙, 기능별 패키지
│   └── src/
│       ├── main/                contest, focus, food, health, meal, profile, todo, time
│       ├── test/                공용 규칙 케이스를 포함한 단위 테스트
│       └── testFixtures/        앱 테스트와 함께 쓰는 가짜 구현
├── site/                        웹 데모 (TypeScript, Vite)
│   ├── src/rules/               TypeScript로 옮긴 규칙
│   ├── src/game/                스프라이트, 배경, 대결 무대
│   ├── src/ui/                  페이지 섹션
│   └── scripts/make-art.ts      README 배너, 링크 미리보기, 파비콘, 앱 아이콘 생성
├── spec/rule-cases.json         두 규칙 구현이 함께 검증받는 예제
├── docs/                        배너, 스크린샷, 발표 자료
└── .github/workflows/           ci.yml, pages.yml, screenshots.yml
```

## 시작하기

### Android 앱

JDK 17 이상, Android SDK Platform 36, 그리고 기기나 에뮬레이터에서 실행할 최신 Android Studio가 필요합니다.

```bash
./gradlew assembleDebug                        # app/build/outputs/apk/debug/app-debug.apk
./gradlew :core:test :app:testDebugUnitTest    # 단위 테스트
./gradlew :app:lintDebug                       # Android Lint
```

CI가 푸시마다 같은 작업을 실행하고 디버그 APK를 워크플로 아티팩트로 남깁니다.

<details>
<summary>선택 사항: 식품 검색 API 키</summary>

칼로리 검색에는 [식품안전나라 공공데이터](https://www.foodsafetykorea.go.kr/api/main.do)에서 받은
`I2790` 서비스 개인 키가 필요합니다. git이 무시하는 프로젝트 루트의 `local.properties`에 넣으세요.

```properties
FOOD_API_KEY=your-key
```

환경 변수 `FOOD_API_KEY`로 넘겨도 됩니다. 키가 없어도 앱은 빌드되고 실행되며, 검색 영역에 검색이 꺼져
있다고 안내합니다. 키는 APK에 포함되므로 클라이언트 앱용 키를 쓰세요.

</details>

<details>
<summary>스크린샷 다시 찍기</summary>

UI를 바꾼 뒤 Actions 탭에서 **Screenshots** 워크플로를 실행하면, 실행한 브랜치에 새 이미지를 커밋합니다.
로컬에서 찍으려면 다음을 실행하세요.

```bash
./gradlew :app:testDebugUnitTest --tests com.jumincho.beatingyesterday.ui.ScreenshotTest --rerun -PrecordScreenshots
```

</details>

### 웹 데모

Node.js 22 이상이 필요합니다.

```bash
cd site
npm ci
npm run dev      # 핫 리로드 로컬 서버
npm test         # spec/rule-cases.json 기준 규칙 테스트
npm run build    # site/dist에 정적 사이트 생성
```

`main`에 푸시하면 데모가 GitHub Pages로 배포됩니다.

## 라이선스

[MIT](LICENSE) © 2021 jumincho. 데모에 쓴 Galmuri와 Pretendard 글꼴은 SIL Open Font License를 따릅니다.

## 크레딧

이 프로젝트의 2026년 12월 리메이크는 데모 페이지와 README까지 포함해 Claude가 Claude Duet에서
작업했으며, [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)를 사용했습니다.
