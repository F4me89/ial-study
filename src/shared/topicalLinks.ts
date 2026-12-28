// Free topical questions on other sites. The app only links to them: it copies none of their
// questions or PDFs, because their terms could not be checked. Each address was found through a
// search index in December 2026.

export interface TopicalLink {
  site: string;
  label: string;
  url: string;
}

const PMT = "https://www.physicsandmathstutor.com";
const SME = "https://www.savemyexams.com";

const pmtBiology = (n: number): TopicalLink => ({ site: "Physics & Maths Tutor", label: `Biology Unit ${n}`, url: `${PMT}/biology-revision/a-level-edexcel-ial/unit-${n}/` });
const mathsGenie: TopicalLink = { site: "Maths Genie", label: "International A level maths worksheets", url: "https://mathsgenie.co.uk/international-a-level/maths/edexcel/worksheets" };
const pmtMaths: TopicalLink = { site: "Physics & Maths Tutor", label: "Maths by unit", url: `${PMT}/maths-revision/` };

const BY_UNIT: Record<string, TopicalLink[]> = {
  WBI11: [pmtBiology(1)],
  WBI12: [pmtBiology(2)],
  WBI13: [pmtBiology(3)],
  WBI14: [pmtBiology(4)],
  WBI15: [pmtBiology(5)],
  WBI16: [pmtBiology(6)],
  WMA11: [mathsGenie, { site: "Save My Exams", label: "Pure 1 topic questions", url: `${SME}/international-a-level/maths/edexcel/20/pure-1/topic-questions/` }],
  WMA12: [mathsGenie],
  WMA13: [mathsGenie],
  WMA14: [mathsGenie],
  WST01: [pmtMaths],
  WST02: [pmtMaths],
  WDM11: [pmtMaths],
  WME01: [{ site: "Physics & Maths Tutor", label: "M1 questions by topic", url: `${PMT}/a-level-maths-papers/m1-by-topic/` }],
  WME02: [{ site: "Physics & Maths Tutor", label: "M2 questions by topic", url: `${PMT}/a-level-maths-papers/m2-by-topic/` }],
  WFM01: [{ site: "Save My Exams", label: "Further Pure 1 topic questions", url: `${SME}/international-a-level/further-maths/edexcel/18/further-pure-1/topic-questions/` }],
  WFM02: [pmtMaths],
  WFM03: [pmtMaths],
};

// Theme 1 of the UK A level has the same topics as Unit 1.
const BUSINESS_1: Record<string, string> = {
  "1.1": "1-1-meeting-customer-needs",
  "1.2": "1-2-market",
  "1.3": "1-3-marketing-mix-and-strategy",
  "1.4": "1-4-managing-people",
  "1.5": "1-5-entrepreneurs-and-leaders",
};

export function topicalLinks(unitId: string, topicCode: string): TopicalLink[] {
  if (unitId === "WBS11") {
    const section = topicCode.split(".").slice(0, 2).join(".");
    const page = BUSINESS_1[section];
    return page ? [{ site: "Save My Exams", label: `UK A level questions on ${section}`, url: `${SME}/a-level/business/edexcel/17/topic-questions/1-marketing-and-people/${page}/exam-questions/` }] : [];
  }
  return BY_UNIT[unitId] ?? [];
}
