/**
 * English and Korean copy. The English text of the static page lives in index.html and is read
 * from the DOM on start, so only the Korean side of it is written here.
 */
export type Lang = "en" | "ko";

const KO_STATIC: Record<string, string> = {
  skip: "데모로 바로 가기",
  "nav.play": "플레이",
  "nav.streak": "연승",
  "nav.app": "앱",
  "nav.rules": "규칙",
  "nav.built": "만든 방법",
  "hud.yesterday": "어제",
  "hud.today": "오늘",
  "hero.eyebrow": "2021년에 만들고 2026년에 다시 만든 안드로이드 앱",
  "hero.lede":
    "하루하루가 어제의 나와 겨루는 3라운드 경기예요. 목표 칼로리에 조금 더 가깝게 먹고, 조금 더 오래 집중하고, 할 일을 하나 더 끝내 보세요.",
  "hero.play": "오늘의 경기 시작",
  "hero.source": "GitHub에서 코드 보기",
  "hero.apk": "APK 내려받기",
  "play.title": "하루 겨뤄 보기",
  "play.lede":
    "두 날의 기록을 넣고 맞붙여 보세요. 아래 점수는 앱과 같은 규칙으로, 같은 테스트 케이스로 검증한 코드가 계산해요.",
  "play.fight": "파이트",
  "play.shuffle": "무작위로",
  "day.yesterday": "어제",
  "day.today": "오늘",
  "day.noMeals": "식사 기록 없음",
  "round.diet": "식단",
  "round.focus": "집중",
  "round.tasks": "할 일",
  "profile.summary": "하루 목표 칼로리",
  "profile.edit": "프로필 바꾸기",
  "profile.sex": "성별",
  "profile.female": "여성",
  "profile.male": "남성",
  "profile.birthYear": "출생 연도",
  "profile.height": "키(cm)",
  "profile.weight": "몸무게(kg)",
  "profile.activity": "활동량",
  "activity.SEDENTARY": "거의 활동하지 않음, 운동을 거의 하지 않아요",
  "activity.LIGHT": "가벼운 활동, 주 1~3일 가볍게 운동해요",
  "activity.MODERATE": "보통 활동, 주 3~5일 적당히 운동해요",
  "activity.ACTIVE": "활발한 활동, 주 6~7일 강도 높게 운동해요",
  "activity.VERY_ACTIVE": "매우 활발한 활동, 매일 강하게 운동하거나 몸을 많이 써요",
  "streak.title": "연승을 이어 가세요",
  "streak.lede": "전날을 이긴 날마다 연승이 하나씩 늘어나요. 아래 마지막 두 칸은 방금 겨룬 어제와 오늘이에요.",
  "streak.note": "오늘은 아직 끝나지 않았으니 연승을 늘릴 수는 있어도 끊지는 않아요. 패배는 자정이 지나야 기록돼요.",
  "app.title": "앱 둘러보기",
  "app.lede":
    "식품안전나라 데이터베이스 검색(선택)으로 식사를 기록하고, 앱을 닫아도 이어지는 집중 타이머를 돌리고, 오늘의 할 일을 체크하세요. 모든 기록은 휴대폰 안에만 저장돼요.",
  "rules.title": "경기 규칙",
  "rules.lede": "하루에 세 라운드를 겨뤄요. 이긴 라운드가 진 라운드보다 많으면 그날은 내 승리예요.",
  "rules.diet":
    "목표 칼로리에 더 가깝게 하루를 마친 날이 이겨요. 적게 먹는다고 무조건 유리하지 않아요. 식사 기록이 없는 날이 있으면 이 라운드는 넘어가요.",
  "rules.focus": "온전한 분 단위로 더 오래 집중한 날이 이겨요. 초는 버리기 때문에 24분 59초는 24분으로 쳐요.",
  "rules.tasks": "끝낸 할 일이 더 많은 날이 이겨요. 다른 라운드처럼 같으면 무승부예요.",
  "rules.targetTitle": "목표 칼로리를 정하는 방법",
  "rules.bmi":
    "몸무게를 키의 제곱으로 나눈 값이에요. 분류에는 세계보건기구 서태평양 지역사무소가 제시하고 국내에서도 쓰는 아시아태평양 기준(18.5, 23, 25)을 써요.",
  "rules.bmr": "Mifflin-St Jeor 공식으로 10 x 몸무게 + 6.25 x 키 - 5 x 나이에 남성은 5를 더하고 여성은 161을 빼요.",
  "rules.tdee": "기초대사량에 활동량 계수를 곱해요. 거의 활동하지 않으면 1.2, 매우 활발하면 1.9예요.",
  "rules.targetLabel": "목표",
  "rules.target":
    "하루 에너지 소비량에서 저체중이면 300kcal를 더하고, 과체중이면 300kcal, 비만이면 500kcal를 빼요. 남성은 1,500kcal, 여성은 1,200kcal 아래로는 내려가지 않아요.",
  "rules.disclaimer": "경기를 공정하게 하려고 쓰는 일반적인 추정치이며, 의학적 조언이 아니에요.",
  "built.title": "규칙서는 하나, 선수는 둘",
  "built.lede":
    "앱은 Kotlin으로, 이 페이지는 TypeScript로 점수를 매겨요. 두 테스트가 같은 규칙 케이스 파일을 읽기 때문에 둘의 계산이 어긋날 수 없어요.",
  "built.spec": "공유 케이스 32개",
  "built.core": "Kotlin 규칙, JUnit",
  "built.site": "TypeScript 이식, Vitest",
  "built.app": "Compose, Room, DataStore",
  "foot.history": "2021년에 처음 만들고 2026년에 처음부터 다시 만들었어요.",
  "foot.source": "소스 코드",
  "foot.license": "MIT 라이선스",
  "foot.fonts": "Galmuri, Pretendard 글꼴은 SIL 오픈 폰트 라이선스를 따라요",
};

type Params = Record<string, string | number>;
type Message = (p: Params) => string;

const MESSAGES = {
  en: {
    "round.DIET": () => "Diet",
    "round.FOCUS": () => "Focus",
    "round.TASKS": () => "Tasks",
    "hud.round": (p) => `ROUND ${p.n}`,
    "hud.DIET": () => "DIET",
    "hud.FOCUS": () => "FOCUS",
    "hud.TASKS": () => "TASKS",
    "outcome.WON": () => "Today",
    "outcome.LOST": () => "Yesterday",
    "outcome.TIED": () => "Tie",
    "outcome.NO_DATA": () => "No data",
    "why.diet.none": () => "One of the days has no meal logged, so this round is skipped.",
    "why.diet": (p) => `Today ended ${p.today} kcal from the target, yesterday ${p.yesterday} kcal.`,
    "why.focus": (p) => `${p.today} against ${p.yesterday} whole minutes of focus.`,
    "why.tasks": (p) => `${p.today} against ${p.yesterday} finished tasks.`,
    "verdict.WIN": (p) => `Today wins, ${p.won} rounds to ${p.lost}.`,
    "verdict.LOSE": (p) => `Yesterday wins, ${p.lost} rounds to ${p.won}.`,
    "verdict.DRAW": (p) => `A draw, ${p.won} rounds each.`,
    "callout.fight": () => "FIGHT!",
    "callout.WIN": () => "TODAY WINS",
    "callout.LOSE": () => "YESTERDAY WINS",
    "callout.DRAW": () => "DRAW",
    "callout.skip": () => "NO CONTEST",
    minutes: (p) => (Number(p.h) > 0 ? `${p.h} h ${p.m} min` : `${p.m} min`),
    "streak.unit": (p) => (Number(p.n) === 1 ? "day in a row" : "days in a row"),
    "week.today": () => "Today",
    "week.live": () => "still in play",
    "verdictShort.WIN": () => "W",
    "verdictShort.LOSE": () => "L",
    "verdictShort.DRAW": () => "D",
    "verdictLong.WIN": () => "Win",
    "verdictLong.LOSE": () => "Loss",
    "verdictLong.DRAW": () => "Draw",
    "metric.bmi": () => "BMI",
    "metric.bmr": () => "Basal metabolic rate",
    "metric.tdee": () => "Daily energy use",
    "metric.target": () => "Daily target",
    "bmi.UNDERWEIGHT": () => "underweight",
    "bmi.NORMAL": () => "normal",
    "bmi.OVERWEIGHT": () => "overweight",
    "bmi.OBESE": () => "obese",
    "error.Required": () => "Required",
    "error.NotANumber": () => "Enter a number",
    "error.TooLong": (p) => `At most ${p.max} characters`,
    "error.OutOfRange": (p) => `Enter a value from ${p.min} to ${p.max}`,
    "field.BIRTH_YEAR": () => "Birth year",
    "field.HEIGHT": () => "Height",
    "field.WEIGHT": () => "Weight",
    "field.SEX": () => "Sex",
    "field.ACTIVITY_LEVEL": () => "Activity",
    "field.NAME": () => "Name",
    "shot.home": () => "Home: today leads yesterday two rounds to one, on a three day streak",
    "shot.diet": () => "Diet: meals grouped by breakfast, lunch and dinner against the daily target",
    "shot.focus": () => "Focus: a 50 minute countdown with earlier sessions below",
    "shot.tasks": () => "Tasks: today's list, with unfinished tasks carried over",
    "shot.profile": () => "Profile: BMI, metabolic rate and the calorie target",
    "shot.home-dark": () => "Home in the dark theme",
    kcal: (p) => `${p.n} kcal`,
  },
  ko: {
    "round.DIET": () => "식단",
    "round.FOCUS": () => "집중",
    "round.TASKS": () => "할 일",
    "hud.round": (p) => `${p.n}라운드`,
    "hud.DIET": () => "식단",
    "hud.FOCUS": () => "집중",
    "hud.TASKS": () => "할 일",
    "outcome.WON": () => "오늘 승",
    "outcome.LOST": () => "어제 승",
    "outcome.TIED": () => "무승부",
    "outcome.NO_DATA": () => "기록 없음",
    "why.diet.none": () => "식사 기록이 없는 날이 있어 이 라운드는 넘어가요.",
    "why.diet": (p) => `목표와의 차이가 오늘은 ${p.today}kcal, 어제는 ${p.yesterday}kcal예요.`,
    "why.focus": (p) => `온전한 분으로 ${p.today}분 대 ${p.yesterday}분 집중했어요.`,
    "why.tasks": (p) => `끝낸 할 일이 ${p.today}개 대 ${p.yesterday}개예요.`,
    "verdict.WIN": (p) => `오늘의 승리예요. ${p.won}대 ${p.lost}로 이겼어요.`,
    "verdict.LOSE": (p) => `어제의 승리예요. ${p.lost}대 ${p.won}로 졌어요.`,
    "verdict.DRAW": (p) => `무승부예요. ${p.won}라운드씩 가져갔어요.`,
    "callout.fight": () => "파이트!",
    "callout.WIN": () => "오늘 승리",
    "callout.LOSE": () => "어제 승리",
    "callout.DRAW": () => "무승부",
    "callout.skip": () => "기록 없음",
    minutes: (p) => (Number(p.h) > 0 ? `${p.h}시간 ${p.m}분` : `${p.m}분`),
    "streak.unit": () => "일 연승",
    "week.today": () => "오늘",
    "week.live": () => "진행 중",
    "verdictShort.WIN": () => "승",
    "verdictShort.LOSE": () => "패",
    "verdictShort.DRAW": () => "무",
    "verdictLong.WIN": () => "승리",
    "verdictLong.LOSE": () => "패배",
    "verdictLong.DRAW": () => "무승부",
    "metric.bmi": () => "BMI",
    "metric.bmr": () => "기초대사량",
    "metric.tdee": () => "하루 에너지 소비량",
    "metric.target": () => "하루 목표 칼로리",
    "bmi.UNDERWEIGHT": () => "저체중",
    "bmi.NORMAL": () => "정상",
    "bmi.OVERWEIGHT": () => "과체중",
    "bmi.OBESE": () => "비만",
    "error.Required": () => "필수 항목이에요",
    "error.NotANumber": () => "숫자를 입력해 주세요",
    "error.TooLong": (p) => `${p.max}자까지 쓸 수 있어요`,
    "error.OutOfRange": (p) => `${p.min}~${p.max} 사이의 값을 입력해 주세요`,
    "field.BIRTH_YEAR": () => "출생 연도",
    "field.HEIGHT": () => "키",
    "field.WEIGHT": () => "몸무게",
    "field.SEX": () => "성별",
    "field.ACTIVITY_LEVEL": () => "활동량",
    "field.NAME": () => "이름",
    "shot.home": () => "홈: 오늘이 어제를 2대 1로 앞서고 3일 연승 중이에요",
    "shot.diet": () => "식단: 아침, 점심, 저녁으로 나눈 식사와 하루 목표",
    "shot.focus": () => "집중: 50분 타이머와 이전 집중 기록",
    "shot.tasks": () => "할 일: 오늘의 목록과 이어진 미완료 할 일",
    "shot.profile": () => "프로필: BMI, 기초대사량, 목표 칼로리",
    "shot.home-dark": () => "다크 테마의 홈 화면",
    kcal: (p) => `${p.n}kcal`,
  },
} satisfies Record<Lang, Record<string, Message>>;

export type MessageKey = keyof (typeof MESSAGES)["en"];

// A language the visitor picked with the toggle. The page starts in English otherwise. Earlier
// versions saved the browser's language under another key, which is no longer read.
const STORAGE_KEY = "beating-yesterday.language";
const englishStatic = new Map<Element, string>();
const listeners = new Set<(lang: Lang) => void>();
let current: Lang = "en";

export function lang(): Lang {
  return current;
}

export function t(key: MessageKey, params: Params = {}): string {
  return MESSAGES[current][key](params);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(current === "ko" ? "ko-KR" : "en-US").format(value);
}

export function onLanguageChange(listener: (lang: Lang) => void): void {
  listeners.add(listener);
}

export function setLanguage(next: Lang, remember = false): void {
  current = next;
  document.documentElement.lang = next;
  for (const [element, english] of englishStatic) {
    const key = element.getAttribute("data-i18n") ?? "";
    element.textContent = next === "ko" ? (KO_STATIC[key] ?? english) : english;
  }
  document.querySelectorAll<HTMLButtonElement>("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === next));
  });
  if (remember) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be off in private windows. The choice then lasts for this visit only.
    }
  }
  listeners.forEach((listener) => listener(next));
}

/** Reads the English copy from the page, wires the toggle and starts in English or the saved pick. */
export function initLanguage(): void {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    englishStatic.set(element, (element.textContent ?? "").replace(/\s+/g, " ").trim());
  });
  document.querySelectorAll<HTMLButtonElement>("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.lang === "ko" ? "ko" : "en", true));
  });
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    saved = null;
  }
  setLanguage(saved === "ko" ? "ko" : "en");
}

/** Every key used by the page has a Korean entry. Exposed for the test. */
export function missingKorean(keys: readonly string[]): string[] {
  return keys.filter((key) => !(key in KO_STATIC));
}
