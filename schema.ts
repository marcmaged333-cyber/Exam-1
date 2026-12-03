import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * كل محاولة امتحان يحلها الطالب تُسجَّل هنا حتى يستطيع متابعة تقدّمه
 * ومقارنة نتائجه بين النماذج المختلفة.
 */
export const attempts = pgTable(
  "attempts",
  {
    id: serial("id").primaryKey(),
    token: text("token").notNull(),
    studentName: text("student_name").notNull(),
    examKey: text("exam_key").notNull(),
    subject: text("subject").notNull(),
    modelNumber: integer("model_number").notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    score: integer("score").notNull().default(0),
    totalMarks: integer("total_marks").notNull().default(15),
    correctCount: integer("correct_count").notNull().default(0),
    incorrectCount: integer("incorrect_count").notNull().default(0),
    unansweredCount: integer("unanswered_count").notNull().default(0),
    timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
    passed: boolean("passed").notNull().default(false),
    details: jsonb("details"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("attempts_token_idx").on(table.token)],
);

/**
 * مواعيد الامتحانات — الطالب يحدّد أيام الأسبوع والساعات اللي عايز يتذكّر فيها
 * إن عنده امتحان، والموقع بيبلّغه في الميعاد.
 * ownerToken بيُستخدم كمان كرابط مشاركة للجدول.
 */
export const reminders = pgTable(
  "reminders",
  {
    id: serial("id").primaryKey(),
    ownerToken: text("owner_token").notNull(),
    examKey: text("exam_key").notNull(),
    subject: text("subject").notNull(),
    title: text("title").notNull(),
    mode: text("mode").notNull().default("weekly"), // weekly | daily | once
    daysOfWeek: text("days_of_week"), // "0,2,4"
    specificDate: text("specific_date"), // YYYY-MM-DD
    hour: integer("hour").notNull(),
    minute: integer("minute").notNull().default(0),
    durationMinutes: integer("duration_minutes").notNull().default(20),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("reminders_owner_idx").on(table.ownerToken),
    index("reminders_exam_idx").on(table.examKey),
  ],
);

export type Attempt = typeof attempts.$inferSelect;
export type NewAttempt = typeof attempts.$inferInsert;
export type Reminder = typeof reminders.$inferSelect;
export type NewReminder = typeof reminders.$inferInsert;
