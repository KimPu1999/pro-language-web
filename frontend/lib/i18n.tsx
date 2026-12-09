"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "en" | "my";
type Messages = Record<string, string>;

const messages: Record<Locale, Messages> = {
  en: {
    home: "Home", courses: "Courses", projects: "Projects", challenges: "Challenges", careers: "Careers", tools: "Tools", about: "About", contact: "Contact", dashboard: "Dashboard", profile: "Profile", login: "Log in", joinFree: "Join free", logout: "Log out", search: "Search", learningPaths: "Learning paths", community: "Community", students: "Students", instructors: "Instructors", contentReview: "Content Review", mediaLibrary: "Media Library", mediaAssets: "Assets", mediaLibraryDescription: "Manage validated platform assets and resource links.", analytics: "Analytics", notifications: "Notifications", settings: "Settings", language: "Language", previous: "Previous", next: "Next", bookmark: "Bookmark", bookmarked: "Bookmarked", completed: "Completed", markComplete: "Mark complete", markIncomplete: "Mark incomplete", complete: "complete", lesson: "Lesson", module: "Module", lessons: "lessons", explainedExamples: "Explained examples", readCode: "Read the code and expected behavior before trying it yourself.", example: "Example", signInProgress: "Sign in and enroll to save progress", lessonMarked: "Lesson marked complete.", lessonReopened: "Lesson reopened.", signInBookmark: "Sign in to bookmark this lesson.", myanmarMissing: "Myanmar translation is not available yet. Showing the English lesson.", myanmarPartial: "This Burmese translation is incomplete. The available Burmese text and the full English source are shown so no lesson content is hidden.", backToCourse: "Back to course", course: "Course", lastVisited: "Last visited", lessonContent: "Lesson content", codeExamples: "Code examples", copied: "Copied", copy: "Copy", practice: "Practice", knowledgeCheck: "Knowledge check", submitQuiz: "Submit quiz", submitting: "Submitting…", latestResult: "Latest result", noQuiz: "This lesson has no quiz yet.", learningNavigation: "Learning navigation", chooseModuleOrLesson: "Switch modules or lessons without leaving your learning flow.", searchModules: "Search modules", searchLessons: "Search lessons", clearSearch: "Clear search", noMatchingModules: "No matching modules.", noMatchingLessons: "No matching lessons.", currentSelection: "Current selection", noModule: "No module selected", noLessonsInModule: "No published lessons in this module", adminWorkspace: "Admin workspace", managePlatform: "Manage your learning platform", platformControl: "Platform Control Center", workspace: "Workspace", peopleContent: "People & content", insights: "Insights", operations: "Operations", navigation: "Navigation", needHelp: "Need help?", viewHealth: "View health", translations: "Translations", translationCoverage: "Translation coverage", missing: "Missing", available: "Available", editCurriculum: "Edit curriculum", reviewQueue: "Review queue", noTranslation: "No Burmese translation is stored for this item yet.", save: "Save", cancel: "Cancel", privacy: "Privacy", terms: "Terms", learn: "Learn", library: "Library", sync: "Sync", notConfigured: "Not configured in this repository", uploadStorageUnavailable: "No safe upload storage provider is configured in this repository. Upload controls remain unavailable.", security: "Security", securityCenter: "Security center", securityDescription: "Role and access controls remain server-authorized. This surface does not expose credentials or secrets.", platformSecurityUnavailable: "Platform role assignments, audit history, and security events require the dedicated platform security data source; no fake status is shown.",
  },
  my: {
    home: "ပင်မစာမျက်နှာ", courses: "သင်တန်းများ", projects: "ပရောဂျက်များ", challenges: "စိန်ခေါ်မှုများ", careers: "အလုပ်အကိုင်လမ်းကြောင်းများ", tools: "ကိရိယာများ", about: "အကြောင်း", contact: "ဆက်သွယ်ရန်", dashboard: "ဒက်ရှ်ဘုတ်", profile: "ပရိုဖိုင်", login: "ဝင်ရောက်ရန်", joinFree: "အခမဲ့ စတင်ရန်", logout: "ထွက်ရန်", search: "ရှာဖွေရန်", learningPaths: "လေ့လာရေးလမ်းကြောင်းများ", community: "အသိုင်းအဝိုင်း", students: "Students", instructors: "ဆရာများ", contentReview: "အကြောင်းအရာ စစ်ဆေးမှု", mediaLibrary: "မီဒီယာစာကြည့်တိုက်", mediaAssets: "မီဒီယာပစ္စည်းများ", mediaLibraryDescription: "အတည်ပြုထားသော ပလက်ဖောင်းမီဒီယာပစ္စည်းများနှင့် အရင်းအမြစ်လင့်ခ်များကို စီမံပါ။", analytics: "ခွဲခြမ်းစိတ်ဖြာမှု", notifications: "အသိပေးချက်များ", settings: "ဆက်တင်များ", language: "ဘာသာစကား", previous: "ယခင်", next: "နောက်တစ်ခု", bookmark: "မှတ်သားရန်", bookmarked: "မှတ်သားထားသည်", completed: "ပြီးဆုံးပြီ", markComplete: "ပြီးဆုံးအဖြစ် မှတ်ရန်", markIncomplete: "မပြီးဆုံးသေးအဖြစ် မှတ်ရန်", complete: "ပြီးဆုံး", lesson: "သင်ခန်းစာ", module: "အခန်း", explainedExamples: "ရှင်းလင်းထားသော နမူနာများ", readCode: "ကိုယ်တိုင်မစမ်းမီ ကုဒ်နှင့် မျှော်မှန်းရလဒ်ကို ဖတ်ပါ။", example: "နမူနာ", signInProgress: "တိုးတက်မှုသိမ်းရန် ဝင်ရောက်ပြီး သင်တန်းစာရင်းသွင်းပါ", lessonMarked: "သင်ခန်းစာကို ပြီးဆုံးအဖြစ် မှတ်သားပြီးပါပြီ။", lessonReopened: "သင်ခန်းစာကို ပြန်ဖွင့်ပြီးပါပြီ။", signInBookmark: "ဤသင်ခန်းစာကို မှတ်သားရန် ဝင်ရောက်ပါ။", myanmarMissing: "မြန်မာဘာသာပြန် မရရှိသေးပါ။ ခွင့်ပြုထားသော အင်္ဂလိပ်အကြောင်းအရာကို ပြသနေပါသည်။", backToCourse: "သင်တန်းသို့ ပြန်သွားရန်", course: "သင်တန်း", lastVisited: "နောက်ဆုံးကြည့်ရှုချိန်", lessonContent: "သင်ခန်းစာအကြောင်းအရာ", codeExamples: "ကုဒ်နမူနာများ", copied: "ကူးယူပြီးပါပြီ", copy: "ကူးယူရန်", practice: "လေ့ကျင့်ရန်", knowledgeCheck: "နားလည်မှု စစ်ဆေးရန်", submitQuiz: "မေးခွန်းစာမေးပွဲ ပို့ရန်", submitting: "ပို့နေသည်…", latestResult: "နောက်ဆုံးရလဒ်", noQuiz: "ဤသင်ခန်းစာတွင် မေးခွန်းစာမေးပွဲ မရှိသေးပါ။", adminWorkspace: "စီမံခန့်ခွဲရေး အလုပ်နေရာ", managePlatform: "သင်ယူရေးပလက်ဖောင်းကို စီမံပါ", platformControl: "ပလက်ဖောင်း ထိန်းချုပ်ရေးစင်တာ", workspace: "အလုပ်နေရာ", peopleContent: "လူများနှင့် အကြောင်းအရာ", insights: "အချက်အလက်များ", operations: "လုပ်ငန်းများ", navigation: "လမ်းညွှန်", needHelp: "အကူအညီလိုပါသလား။", viewHealth: "စနစ်အခြေအနေကြည့်ရန်", translations: "ဘာသာပြန်များ", translationCoverage: "ဘာသာပြန် လွှမ်းခြုံမှု", missing: "မရှိသေး", available: "ရရှိနိုင်", editCurriculum: "သင်ရိုးပြင်ရန်", reviewQueue: "စစ်ဆေးရန်စာရင်း", noTranslation: "ဤအကြောင်းအရာအတွက် မြန်မာဘာသာပြန် မသိမ်းထားသေးပါ။", save: "သိမ်းရန်", cancel: "ပယ်ဖျက်ရန်", privacy: "ကိုယ်ရေးအချက်အလက် မူဝါဒ", terms: "ဝန်ဆောင်မှုစည်းမျဉ်းများ", learn: "လေ့လာရန်", library: "စာကြည့်တိုက်", sync: "ချိန်ကိုက်ရန်", notConfigured: "ဤ repository တွင် မသတ်မှတ်ရသေးပါ", uploadStorageUnavailable: "ဤ repository တွင် လုံခြုံစိတ်ချရသော upload storage provider ကို မသတ်မှတ်ရသေးသောကြောင့် upload control များကို လောလောဆယ် အသုံးပြု၍မရသေးပါ။", security: "လုံခြုံရေး", securityCenter: "လုံခြုံရေးစင်တာ", securityDescription: "Role နှင့် access control များကို server authorization ဖြင့်သာ စီမံထားပါသည်။ ဤနေရာတွင် credentials သို့မဟုတ် secrets များကို မပြသပါ။", platformSecurityUnavailable: "Platform role assignment၊ audit history နှင့် security event များအတွက် သီးခြား platform security data source လိုအပ်ပါသည်။ မမှန်ကန်သော status ကို မဖန်တီးပြသပါ။",
  },
};

const supplementalMessages: Record<Locale, Messages> = {
  en: { learnProgramming: "Learn programming from first principles", chooseLanguage: "Choose a language, follow its prerequisites, and learn the theory before you ever need to write or execute code.", myanmarPartial: "This Burmese translation is incomplete.", myanmarIncomplete: "This Burmese translation is incomplete.", readEnglish: "Read in English", learningNavigation: "Learning navigation", lessonNavigation: "Lesson navigation", chooseModuleOrLesson: "Switch modules or lessons without leaving your learning flow.", searchModules: "Search modules", searchLessons: "Search lessons", clearSearch: "Clear search", noMatchingModules: "No matching modules.", noMatchingLessons: "No matching lessons.", currentSelection: "Current selection", noModule: "No module selected", noLessonsInModule: "No published lessons in this module", lessons: "lessons" },
  my: { learnProgramming: "Programming ကို အခြေခံမှ စတင်လေ့လာပါ", chooseLanguage: "ဘာသာစကားတစ်ခုရွေးပြီး လိုအပ်သောအခြေခံများကို လိုက်နာလေ့လာပါ။ ကုဒ်ရေးခြင်းမစမီ သီအိုရီကို နားလည်ပါ။", myanmarPartial: "မြန်မာဘာသာပြန်သည် မပြည့်စုံသေးပါ။", myanmarIncomplete: "ဤသင်ခန်းစာ၏ မြန်မာဘာသာပြန် အပြည့်အစုံ မရရှိသေးပါ။", readEnglish: "အင်္ဂလိပ်ဘာသာဖြင့် ဖတ်ရန်", learningNavigation: "သင်ယူမှု လမ်းညွှန်", lessonNavigation: "သင်ခန်းစာ လမ်းညွှန်", chooseModuleOrLesson: "သင်ယူမှုမထွက်ဘဲ အခန်း သို့မဟုတ် သင်ခန်းစာ ပြောင်းပါ။", searchModules: "အခန်းများ ရှာရန်", searchLessons: "သင်ခန်းစာများ ရှာရန်", clearSearch: "ရှာဖွေမှု ဖျက်ရန်", noMatchingModules: "ကိုက်ညီသော အခန်းမရှိပါ။", noMatchingLessons: "ကိုက်ညီသော သင်ခန်းစာမရှိပါ။", currentSelection: "လက်ရှိရွေးချယ်မှု", noModule: "အခန်း မရွေးရသေးပါ", noLessonsInModule: "ဤအခန်းတွင် ထုတ်ဝေထားသော သင်ခန်းစာမရှိပါ", lessons: "သင်ခန်းစာများ" },
};

const localMessages: Record<Locale, Messages> = {
  en: { localProgressSaved: "Saved on this device.", localBookmarkSaved: "Bookmark saved on this device." },
  my: { localProgressSaved: "ဤစက်ပေါ်တွင် သိမ်းဆည်းပြီးပါပြီ။", localBookmarkSaved: "ဤစက်ပေါ်တွင် မှတ်သားပြီးပါပြီ။" },
};

type I18nValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: string) => string; localized: (english?: string | null, burmese?: string | null) => string };
const I18nContext = createContext<I18nValue | null>(null);

function readCookie(name: string) {
  if (typeof document === "undefined") return "";
  return document.cookie.split("; ").find(item => item.startsWith(`${name}=`))?.split("=")[1] ?? "";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cookieLocale = readCookie("cm_locale");
    if (cookieLocale === "en") setLocaleState("en");
    if (cookieLocale === "my" || cookieLocale === "mm") setLocaleState("my");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.cookie = `cm_locale=${locale}; Max-Age=31536000; Path=/; SameSite=Lax`;
    document.documentElement.lang = locale;
  }, [locale, ready]);

  const value = useMemo<I18nValue>(() => ({
    locale,
    setLocale: setLocaleState,
    t: (key) => messages[locale][key] ?? supplementalMessages[locale][key] ?? localMessages[locale][key] ?? messages.en[key] ?? supplementalMessages.en[key] ?? localMessages.en[key] ?? key,
    localized: (english, burmese) => locale === "my" && burmese?.trim() ? burmese : english ?? "",
  }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
