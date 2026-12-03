import type { Exam } from "@/data/exams";

/**
 * ورق الرياضيات (ماس) — شهر نوفمبر
 * القسم الأول: 10 اختيار من متعدد
 * القسم التاني: 5 أسئلة مقالية (إجابة)
 */
export const mathExam: Exam = {
  key: "math-november",
  title: "اختبار الرياضيات",
  modelNumber: 0,
  subject: "math",
  grade: "Primary 4",
  month: "November",
  academicYear: "2026 / 2027",
  directorate: "Cairo Governorate",
  source: "Directorates Exams",
  totalMarks: 15,
  sections: [
    {
      id: "math-s1",
      title: "Choose the correct answer:",
      titleAr: "اختر الإجابة الصحيحة:",
      marks: 10,
      questions: [
        {
          id: "math-q1",
          kind: "mcq",
          prompt: "The number that equals 3 times the number 9 is ............",
          options: ["3", "12", "6", "27"],
          answer: 3,
          marks: 1,
        },
        {
          id: "math-q2",
          kind: "mcq",
          prompt: "A square whose side length 9 cm, its area is ............ cm²",
          options: ["36", "99", "18", "81"],
          answer: 3,
          marks: 1,
        },
        {
          id: "math-q3",
          kind: "mcq",
          prompt: "The place value of the digit 7 in the number 971,305,862 is ............",
          options: ["tens.", "millions.", "ten millions.", "hundred millions."],
          answer: 2,
          marks: 1,
        },
        {
          id: "math-q4",
          kind: "mcq",
          prompt: "The square that its side length is S , its perimeter ............",
          options: ["S × 2", "S × 4", "S + S", "S × S"],
          answer: 1,
          marks: 1,
        },
        {
          id: "math-q5",
          kind: "mcq",
          prompt: "The prime number that the sum of its factors is 30 is ............",
          options: ["31", "23", "13", "29"],
          answer: 3,
          marks: 1,
        },
        {
          id: "math-q6",
          kind: "mcq",
          prompt: "If a × 3 = 18 , then a = ............",
          options: ["6", "7", "5", "4"],
          answer: 0,
          marks: 1,
        },
        {
          id: "math-q7",
          kind: "mcq",
          prompt:
            "If the perimeter of a rectangle is 28 m and its length is 10 m , then its area is ............ m²",
          options: ["280", "18", "38", "40"],
          answer: 3,
          marks: 1,
        },
        {
          id: "math-q8",
          kind: "mcq",
          prompt:
            "The standard form of: one million , six thousands , two hundreds seventy nine is ............",
          options: ["1,600,279", "1,060,279", "1,006,297", "1,006,279"],
          answer: 3,
          marks: 1,
        },
        {
          id: "math-q9",
          kind: "mcq",
          prompt: "30 kg = ............ g",
          options: ["300,000", "30,000", "3,000", "300"],
          answer: 1,
          marks: 1,
        },
        {
          id: "math-q10",
          kind: "mcq",
          prompt: "2 + 4 × 6 = ............",
          options: ["26", "38", "20", "12"],
          answer: 0,
          marks: 1,
        },
      ],
    },
    {
      id: "math-s2",
      title: "Answer the following questions:",
      titleAr: "أجب عن الأسئلة التالية:",
      marks: 5,
      questions: [
        {
          id: "math-q11",
          kind: "written",
          prompt:
            "Sahar bought a 15-meters piece of fabric, she wants to cut it into 5 equal lengths. What should the length of each piece be in meters?",
          modelAnswer: "3 meters",
          marks: 1,
        },
        {
          id: "math-q12",
          kind: "written",
          prompt: "Round the number 39,241 to the nearest thousand.",
          modelAnswer: "39,000",
          marks: 1,
        },
        {
          id: "math-q13",
          kind: "written",
          prompt: "Write the first 6 multiples of the number 6.",
          modelAnswer: "6 , 12 , 18 , 24 , 30 , 36",
          marks: 1,
        },
        {
          id: "math-q14",
          kind: "written",
          prompt:
            "There are 30 thousands ants in a colony, of which 13,150 are females and the rest are males. How many male ants are there in this colony?",
          modelAnswer: "16,850 male ants",
          marks: 1,
        },
        {
          id: "math-q15",
          kind: "written",
          prompt:
            "Find the factors of each number, then write the common factors, then find the greatest common factor [G.C.F] for 14 and 21.",
          modelAnswer: "Factors of 14: 1, 2, 7, 14 — Factors of 21: 1, 3, 7, 21 — Common factors: 1, 7 — G.C.F = 7",
          marks: 1,
        },
      ],
    },
  ],
};
