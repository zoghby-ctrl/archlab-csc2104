import { createContext, useContext } from "react";
import { cards } from "@/content";
import { topicAids } from "@/content/topics";
import review from "@/content/review-ar.json";
import drawings from "@/content/drawings-ar.json";
import ui from "@/content/ui-ar.json";
import prompts from "@/content/questions-ar.json";

export const Language = createContext(false);
const translations: Record<string, string> = {
  ...prompts,
  ...review,
  ...drawings,
  ...ui,
};
for (const c of cards) {
  const v = topicAids[c.id];
  for (const key of ["title", "front", "back", "detail"] as const)
    translations[c[key]] = v[key];
}

export function arabic(value: string): string {
  if (Object.hasOwn(translations, value)) return translations[value];
  if (!value || !/[A-Za-z]/.test(value)) return value;
  if (value.startsWith("Up next · "))
    return "التالي · " + arabic(value.slice(10));
  return value
    .replace(/^Good morning/, "صباح الخير")
    .replace(/^Good (afternoon|evening)/, "مساء الخير")
    .replace(/^Lectures 5–6/, "المحاضرتان 5 و6")
    .replace(/^Lecture (\d+)/, "المحاضرة $1")
    .replace(/ · pp?\. (\d+(?:–\d+)?)/, " · ص \u2066$1\u2069")
    .replace(/PDF pages/, "صفحة PDF")
    .replace(/(\d+) unread topics/, "$1 موضوعات لم تُقرأ")
    .replace(/(\d+) missed questions?/, "$1 أسئلة خاطئة")
    .replace(/(\d+) difficult cards?/, "$1 بطاقات صعبة")
    .replace(/(\d+) cards due/, "$1 بطاقات للمراجعة")
    .replace(/^(\d+) bits$/, "$1 بت")
    .replace(/^Expected /, "المتوقع ")
    .replace(/(\d+) of (\d+) topics read/, "قرأت $1 من $2 موضوعات")
    .replace(/^(\d+) days left$/, "باقي $1 يوم")
    .replace(/^(\d+) questions$/, "$1 سؤال")
    .replace(/^(\d+) ready$/, "$1 للمراجعة")
    .replace(/^(\d+) results$/, "$1 نتيجة")
    .replace(
      /^(\d+) of 9 lectures complete.*/,
      "أكملت $1 من 9 محاضرات. ابدأ من أي موضوع وأكمل كل موضوعات المحاضرة لتحصل على علامة الإتمام.",
    )
    .replace(
      /Your practice set is saved. Continue at question (\d+) of (\d+)./,
      "تدريبك محفوظ. كمّل من سؤال $1 من $2.",
    )
    .replace(
      /(\d+) correct so far. Ready to keep going\?/,
      "$1 إجابات صحيحة لحد دلوقتي. نكمّل؟",
    )
    .replace(
      /(\d+) questions to revisit. Try the first one now./,
      "عندك $1 سؤال للمراجعة. ابدأ بأول سؤال.",
    )
    .replace(
      /(\d+) unanswered questions will count as incorrect./,
      "عندك $1 سؤال بدون إجابة. ستُحسب كأخطاء.",
    )
    .replace(
      /(\d+) ready · (\d+) ratings this visit/,
      "$1 جاهزة · $2 تقييمات في هذه الجلسة",
    )
    .replace(
      /^(\d+) of (\d+) questions correct · (\d+) to revisit/,
      "$1 من $2 صحيحة · $3 للمراجعة",
    )
    .replace(/^Question (\d+)/, "سؤال $1")
    .replace(/, answered$/, "، تمت الإجابة");
}
const english = (s: string) => s;
export function useText() {
  return useContext(Language) ? arabic : english;
}
