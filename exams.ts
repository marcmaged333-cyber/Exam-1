import { mathExam } from "@/data/math-exam";

export type SubjectKey = "english" | "math" | "arabic" | "social";

export type McqQuestion = {
  id: string;
  kind: "mcq";
  prompt: string;
  options: string[];
  answer: number;
  marks: number;
  groupLabel?: string;
};

export type FillQuestion = {
  id: string;
  kind: "fill";
  before: string;
  hint: string;
  after: string;
  answers: string[];
  marks: number;
  groupLabel?: string;
};

export type ClozeQuestion = {
  id: string;
  kind: "cloze";
  /** النص مع أرقام الفراغات [1] [2] ... */
  text: string;
  bank: string[];
  /** لكل فراغ قائمة بالإجابات المقبولة */
  answers: string[][];
  marks: number;
  groupLabel?: string;
};

export type WrittenQuestion = {
  id: string;
  kind: "written";
  prompt: string;
  modelAnswer: string;
  marks: number;
  groupLabel?: string;
};

export type Question = McqQuestion | FillQuestion | ClozeQuestion | WrittenQuestion;

export type Section = {
  id: string;
  title: string;
  titleAr: string;
  marks: number;
  passage?: string;
  questions: Question[];
};

export type Exam = {
  key: string;
  /** عنوان مخصّص للامتحانات اللي مش «نماذج» (زي اختبار الرياضيات) */
  title?: string;
  /** 0 لو الامتحان مش نموذج مرقّم */
  modelNumber: number;
  subject: SubjectKey;
  grade: string;
  month: string;
  academicYear: string;
  directorate: string;
  source: string;
  totalMarks: number;
  sections: Section[];
};

const HEADER = {
  grade: "Primary 4",
  month: "November",
  academicYear: "2026 / 2027",
  directorate: "Rod-El-Farag Directorate",
  source: "Ministry of Education",
};

const MCQ_TITLE = "Choose the correct answer from A, B, C or D:";
const MCQ_TITLE_AR = "اختر الإجابة الصحيحة من A، B، C أو D:";
const FILL_TITLE = "Read and write the correct form of the word(s) between brackets:";
const FILL_TITLE_AR = "اقرأ واكتب الصورة الصحيحة للكلمة بين القوسين:";
const CLOZE_TITLE = "Read and complete the text with the words in the box:";
const CLOZE_TITLE_AR = "اقرأ وأكمل النص بالكلمات الموجودة في الصندوق:";
const READ_TITLE = "Read the text and answer the questions:";
const READ_TITLE_AR = "اقرأ النص وأجب عن الأسئلة:";
const CHOOSE_GROUP = "Choose the correct answer:";
const CHOOSE_GROUP_AR = "اختر الإجابة الصحيحة:";
const ANSWER_GROUP = "Answer the following questions:";
const ANSWER_GROUP_AR = "أجب عن الأسئلة التالية:";

const mcq = (
  id: string,
  prompt: string,
  options: [string, string, string, string],
  answer: number,
  groupLabel?: string,
): McqQuestion => ({ id, kind: "mcq", prompt, options, answer, marks: 1, groupLabel });

const fill = (
  id: string,
  before: string,
  hint: string,
  after: string,
  answers: string[],
  groupLabel?: string,
): FillQuestion => ({ id, kind: "fill", before, hint, after, answers, marks: 1, groupLabel });

const written = (
  id: string,
  prompt: string,
  modelAnswer: string,
  groupLabel?: string,
): WrittenQuestion => ({ id, kind: "written", prompt, modelAnswer, marks: 1, groupLabel });

const passageText = {
  dina:
    "Dina is a tour guide in Egypt. She takes visitors to the Egyptian Museum. They see old treasures and learn about history. The museum is next to a gift shop. Dina enjoys helping visitors. She tells them to keep the museum clean.",
  wild:
    "Some wild animals lose their homes when people build new cities. These animals need safe places to live. Zoo workers give animals food and special care. Visitors must not throw rubbish. Everyone can help animals by being kind and protecting their homes.",
};

/* ------------------------------------------------------------------ */
/* النموذج 2                                                            */
/* ------------------------------------------------------------------ */

const model2: Exam = {
  key: "english-model-2",
  modelNumber: 2,
  subject: "english",
  ...HEADER,
  totalMarks: 15,
  sections: [
    {
      id: "m2-s1",
      title: MCQ_TITLE,
      titleAr: MCQ_TITLE_AR,
      marks: 5,
      questions: [
        mcq("m2-q1", "A nurse helps ............", ["pictures", "buildings", "rocks", "patients"], 3),
        mcq(
          "m2-q2",
          "We must protect endangered ............ .",
          ["packages", "helmets", "tables", "animals"],
          3,
        ),
        mcq(
          "m2-q3",
          "The elephant is ............ than the rabbit.",
          ["bigger", "smaller", "small", "biggest"],
          0,
        ),
        mcq(
          "m2-q4",
          "A firefighter wears a ............ to protect the head.",
          ["letter", "helmet", "camera", "puppet"],
          1,
        ),
        mcq(
          "m2-q5",
          "A tour guide helps ............ .",
          ["trees", "claws", "tourists", "uniforms"],
          2,
        ),
      ],
    },
    {
      id: "m2-s2",
      title: READ_TITLE,
      titleAr: READ_TITLE_AR,
      marks: 5,
      passage: passageText.dina,
      questions: [
        mcq(
          "m2-q6",
          "Dina is a ............ .",
          ["nurse", "tour guide", "mentor", "doctor"],
          1,
          CHOOSE_GROUP,
        ),
        mcq(
          "m2-q7",
          "Visitors learn about ............ .",
          ["cooking", "sport", "history", "farming"],
          2,
          CHOOSE_GROUP,
        ),
        written(
          "m2-q8",
          "What do visitors see in the museum?",
          "They see old treasures.",
          ANSWER_GROUP,
        ),
        written(
          "m2-q9",
          "Where is the gift shop?",
          "It is next to the museum.",
          ANSWER_GROUP,
        ),
        written("m2-q10", "What is the text about?", "It is about a tour guide.", ANSWER_GROUP),
      ],
    },
    {
      id: "m2-s3",
      title: FILL_TITLE,
      titleAr: FILL_TITLE_AR,
      marks: 5,
      questions: [
        fill("m2-q11", "Ahmed is ", "fast", " than Omar.", ["faster"]),
        fill("m2-q12", "This is the ", "long", " river in Egypt.", ["longest"]),
        fill("m2-q13", "The elephant is ", "big", " than the monkey.", ["bigger"]),
        fill("m2-q14", "A rabbit is ", "small", " than a dog.", ["smaller"]),
        fill("m2-q15", "The giraffe is ", "tall", " than the bear.", ["taller"]),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* النموذج 3                                                            */
/* ------------------------------------------------------------------ */

const model3: Exam = {
  key: "english-model-3",
  modelNumber: 3,
  subject: "english",
  ...HEADER,
  totalMarks: 15,
  sections: [
    {
      id: "m3-s1",
      title: CLOZE_TITLE,
      titleAr: CLOZE_TITLE_AR,
      marks: 5,
      questions: [
        {
          id: "m3-q1",
          kind: "cloze",
          text:
            "Mona is a tour [1] . She takes tourists to the [2] . They learn about Egyptian [3] . They see old [4] inside. Then they buy [5] for their families.",
          bank: ["treasures", "claws", "guide", "history", "museum", "gifts"],
          answers: [["guide"], ["museum"], ["history"], ["treasures"], ["gifts"]],
          marks: 5,
        },
      ],
    },
    {
      id: "m3-s2",
      title: FILL_TITLE,
      titleAr: FILL_TITLE_AR,
      marks: 5,
      questions: [
        fill("m3-q2", "This is the ", "tall", " tree in the park.", ["tallest"]),
        fill("m3-q3", "The fox is ", "fast", " than the bear.", ["faster"]),
        fill("m3-q4", "The bag is ", "heavy", " than the book.", ["heavier"]),
        fill("m3-q5", "This is the ", "big", " elephant in the zoo.", ["biggest"]),
        fill(
          "m3-q6",
          "The shop is ",
          "between",
          " the school and the library.",
          ["between"],
        ),
      ],
    },
    {
      id: "m3-s3",
      title: MCQ_TITLE,
      titleAr: MCQ_TITLE_AR,
      marks: 5,
      questions: [
        mcq("m3-q7", "A teacher works in a ............ .", ["school", "zoo", "hospital", "park"], 0),
        mcq(
          "m3-q8",
          "A doctor wears a white ............ .",
          ["tree", "coat", "bag", "book"],
          1,
        ),
        mcq(
          "m3-q9",
          "A photographer takes ............ .",
          ["books", "pictures", "trees", "rivers"],
          1,
        ),
        mcq(
          "m3-q10",
          "The giraffe is ............ than the zebra.",
          ["taller", "more tall", "tallest", "tall"],
          0,
        ),
        mcq(
          "m3-q11",
          "A police officer keeps people ............ .",
          ["sad", "hungry", "safe", "cold"],
          2,
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* النموذج 4                                                            */
/* ------------------------------------------------------------------ */

const model4: Exam = {
  key: "english-model-4",
  modelNumber: 4,
  subject: "english",
  ...HEADER,
  totalMarks: 15,
  sections: [
    {
      id: "m4-s1",
      title: MCQ_TITLE,
      titleAr: MCQ_TITLE_AR,
      marks: 5,
      questions: [
        mcq(
          "m4-q1",
          "The Red Sea Dugong eats sea ............ .",
          ["grass", "plastic", "rocks", "oil"],
          0,
        ),
        mcq(
          "m4-q2",
          "The post office sends letters and ............ .",
          ["packages", "claws", "lions", "mountains"],
          0,
        ),
        mcq(
          "m4-q3",
          "A mentor helps young students become ............ .",
          ["salty", "sharp", "brave", "striped"],
          2,
        ),
        mcq(
          "m4-q4",
          "The Arabian Leopard is an ............ animal.",
          ["oldest", "empty", "endangered", "indoor"],
          2,
        ),
        mcq(
          "m4-q5",
          "Siwa Oasis is famous for palm trees and ............ .",
          ["puppets", "dates", "helmets", "snow"],
          1,
        ),
      ],
    },
    {
      id: "m4-s2",
      title: FILL_TITLE,
      titleAr: FILL_TITLE_AR,
      marks: 5,
      questions: [
        fill("m4-q6", "The hospital is next ", "to", " the post office.", ["to"]),
        fill("m4-q7", "This rabbit is ", "healthy", " than that one.", ["healthier"]),
        fill("m4-q8", "The cat is ", "small", " than the lion.", ["smaller"]),
        fill("m4-q9", "This is the ", "safe", " place for the animal.", ["safest"]),
        fill("m4-q10", "The bird is ", "light", " than the bear.", ["lighter"]),
      ],
    },
    {
      id: "m4-s3",
      title: READ_TITLE,
      titleAr: READ_TITLE_AR,
      marks: 5,
      passage: passageText.wild,
      questions: [
        mcq(
          "m4-q11",
          "Animals need ............ places.",
          ["safe", "dirty", "noisy", "crowded"],
          0,
          CHOOSE_GROUP,
        ),
        mcq(
          "m4-q12",
          'The word "homes" means ............ .',
          ["food", "habitats", "claws", "tails"],
          1,
          CHOOSE_GROUP,
        ),
        written(
          "m4-q13",
          "Why do some animals lose their homes?",
          "Because people build new cities.",
          ANSWER_GROUP,
        ),
        written(
          "m4-q14",
          "What do zoo workers give animals?",
          "They give animals food and special care.",
          ANSWER_GROUP,
        ),
        written(
          "m4-q15",
          "What is the main idea?",
          "Helping animals and protecting their homes.",
          ANSWER_GROUP,
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* النموذج 5                                                            */
/* ------------------------------------------------------------------ */

const model5: Exam = {
  key: "english-model-5",
  modelNumber: 5,
  subject: "english",
  ...HEADER,
  totalMarks: 15,
  sections: [
    {
      id: "m5-s1",
      title: MCQ_TITLE,
      titleAr: MCQ_TITLE_AR,
      marks: 5,
      questions: [
        mcq(
          "m5-q1",
          "A voice-over actor makes ............ for cartoons.",
          ["chairs", "voices", "buildings", "nests"],
          1,
        ),
        mcq(
          "m5-q2",
          "The opposite of dangerous is ............ .",
          ["safe", "sharp", "wild", "tall"],
          0,
        ),
        mcq("m5-q3", "A zebra has a ............ coat.", ["tall", "fluffy", "striped", "wooden"], 2),
        mcq(
          "m5-q4",
          "A doctor ............ sick people.",
          ["to help", "helps", "helping", "help"],
          1,
        ),
        mcq(
          "m5-q5",
          "The cat is in front ............ the box.",
          ["at", "to", "of", "from"],
          2,
        ),
      ],
    },
    {
      id: "m5-s2",
      title: CLOZE_TITLE,
      titleAr: CLOZE_TITLE_AR,
      marks: 5,
      questions: [
        {
          id: "m5-q6",
          kind: "cloze",
          text:
            "Noha is a [1] . She helps young [2] learn. Some children are [3] at first. She helps them become [4] . She feels [5] when they do well.",
          bank: ["students", "brave", "trunk", "shy", "mentor", "happy"],
          answers: [["mentor"], ["students"], ["shy"], ["brave"], ["happy"]],
          marks: 5,
        },
      ],
    },
    {
      id: "m5-s3",
      title: FILL_TITLE,
      titleAr: FILL_TITLE_AR,
      marks: 5,
      questions: [
        fill("m5-q7", "The bear is the ", "big", " animal in the forest.", ["biggest"]),
        fill("m5-q8", "Cheetahs are ", "fast", " than lions.", ["faster"]),
        fill("m5-q9", "This is the ", "big", " tree in the garden.", ["biggest"]),
        fill("m5-q10", "The zebra is ", "small", " than the elephant.", ["smaller"]),
        fill("m5-q11", "My cat is ", "lazy", " than my dog.", ["lazier"]),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* النموذج 6                                                            */
/* ------------------------------------------------------------------ */

const model6: Exam = {
  key: "english-model-6",
  modelNumber: 6,
  subject: "english",
  ...HEADER,
  totalMarks: 15,
  sections: [
    {
      id: "m6-s1",
      title: MCQ_TITLE,
      titleAr: MCQ_TITLE_AR,
      marks: 5,
      questions: [
        mcq(
          "m6-q1",
          "A ............ designs new buildings.",
          ["mentor", "nurse", "engineer", "tourist"],
          2,
        ),
        mcq(
          "m6-q2",
          "Cats are usually ............ than elephants.",
          ["biggest", "smaller", "smallest", "tall"],
          1,
        ),
        mcq(
          "m6-q3",
          "A puppet is used to tell ............ .",
          ["footprints", "helmets", "stories", "rocks"],
          2,
        ),
        mcq(
          "m6-q4",
          "We buy ............ at the gift shop.",
          ["habitats", "souvenirs", "patients", "claws"],
          1,
        ),
        mcq(
          "m6-q5",
          "Of these three animals, the elephant is the ............ .",
          ["biggest", "more big", "big", "bigger"],
          0,
        ),
      ],
    },
    {
      id: "m6-s2",
      title: CLOZE_TITLE,
      titleAr: CLOZE_TITLE_AR,
      marks: 5,
      questions: [
        {
          id: "m6-q6",
          kind: "cloze",
          text:
            "Amr is a wildlife [1] . He uses a [2] at work. He watches wild [3] carefully. He waits to take good [4] . Amr enjoys his [5] .",
          bank: ["animals", "job", "nurse", "camera", "photographer", "pictures"],
          answers: [["photographer"], ["camera"], ["animals"], ["pictures"], ["job"]],
          marks: 5,
        },
      ],
    },
    {
      id: "m6-s3",
      title: FILL_TITLE,
      titleAr: FILL_TITLE_AR,
      marks: 5,
      questions: [
        fill("m6-q7", "Ahmed is ", "short", " than Ali.", ["shorter"]),
        fill("m6-q8", "Sally is ", "lazy", " than Rana.", ["lazier"]),
        fill("m6-q9", "Elephants are ", "big", " than cats.", ["bigger"]),
        fill("m6-q10", "Cats are ", "safe", " than lions.", ["safer"]),
        fill("m6-q11", "Today is ", "hot", " than yesterday.", ["hotter"]),
      ],
    },
  ],
};

export const EXAMS: Exam[] = [model2, model3, model4, model5, model6, mathExam];

/** اسم العرض: «نموذج 2» للنماذج المرقّمة، أو العنوان المخصّص لباقي الامتحانات */
export function examLabel(exam: Exam): string {
  if (exam.title && exam.modelNumber === 0) return exam.title;
  return `نموذج ${exam.modelNumber}`;
}

export function subjectName(key: SubjectKey): string {
  return SUBJECTS.find((subject) => subject.key === key)?.name ?? key;
}

export const SUBJECTS: {
  key: SubjectKey;
  name: string;
  nameEn: string;
  tagline: string;
  ready: boolean;
  accent: string;
}[] = [
  {
    key: "english",
    name: "اللغة الإنجليزية",
    nameEn: "English",
    tagline: "نماذج شهر نوفمبر جاهزة الآن",
    ready: true,
    accent: "from-emerald-400/25 to-emerald-500/5",
  },
  {
    key: "math",
    name: "الرياضيات",
    nameEn: "Mathematics",
    tagline: "اختبار شهر نوفمبر جاهز الآن",
    ready: true,
    accent: "from-amber-400/25 to-amber-500/5",
  },
  {
    key: "arabic",
    name: "اللغة العربية",
    nameEn: "Arabic",
    tagline: "المحتوى قيد الإعداد",
    ready: false,
    accent: "from-sky-400/25 to-sky-500/5",
  },
  {
    key: "social",
    name: "الدراسات الاجتماعية",
    nameEn: "Social Studies",
    tagline: "المحتوى قيد الإعداد",
    ready: false,
    accent: "from-rose-400/25 to-rose-500/5",
  },
];

export function getExamByKey(key: string): Exam | undefined {
  return EXAMS.find((exam) => exam.key === key);
}

export function countQuestions(exam: Exam): number {
  return exam.sections.reduce((total, section) => {
    return (
      total +
      section.questions.reduce((sum, question) => {
        if (question.kind === "cloze") return sum + question.answers.length;
        return sum + 1;
      }, 0)
    );
  }, 0);
}

export const GROUP_LABELS_AR: Record<string, string> = {
  [CHOOSE_GROUP]: CHOOSE_GROUP_AR,
  [ANSWER_GROUP]: ANSWER_GROUP_AR,
};
