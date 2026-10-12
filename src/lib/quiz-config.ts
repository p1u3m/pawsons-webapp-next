/**
 * The quiz, as data. To change it, edit QUIZ_QUESTIONS below: the screens,
 * the progress bar and the scoring all follow the list, so questions can be
 * added, removed or reordered without touching any other file.
 *
 * Each question has two options. Choosing an option casts one vote for its
 * letter (E/I, S/N, T/F, J/P). The four letters with the most votes make the
 * type. Every dimension needs at least one question, or its other letter can
 * never win.
 */

export type Letter = "E" | "I" | "S" | "N" | "T" | "F" | "J" | "P";

export type QuizOption = { label: string; letter: Letter };

export type QuizQuestion = {
  id: string;
  text: string;
  /** Always two: the first votes for the first letter of the pair, the second for the other. */
  options: readonly [QuizOption, QuizOption];
};

/** The four pairs, in the order they appear in a type such as "INFP". */
export const DIMENSIONS = [
  ["E", "I"],
  ["S", "N"],
  ["T", "F"],
  ["J", "P"],
] as const satisfies readonly (readonly [Letter, Letter])[];

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "free-day",
    text: "วันว่างที่ไม่มีแผน คุณอยากใช้เวลายังไง?",
    options: [
      { label: "ออกไปเจอเพื่อน เติมพลังด้วยบทสนทนา", letter: "E" },
      { label: "อยู่ในมุมโปรด เติมพลังให้ตัวเอง", letter: "I" },
    ],
  },
  {
    id: "walk",
    text: "เวลาเดินเล่น คุณมักสะดุดตากับอะไร?",
    options: [
      { label: "รายละเอียดเล็ก ๆ ที่อยู่ตรงหน้า", letter: "S" },
      { label: "จินตนาการว่าเส้นทางนี้จะพาไปไหน", letter: "N" },
    ],
  },
  {
    id: "friend-worry",
    text: "เมื่อเพื่อนมีเรื่องหนักใจ คุณจะ…",
    options: [
      { label: "ช่วยคิดหาวิธีแก้ปัญหาไปด้วยกัน", letter: "T" },
      { label: "ฟังและอยู่ข้าง ๆ ความรู้สึกของเขา", letter: "F" },
    ],
  },
  {
    id: "dream-trip",
    text: "ทริปในฝันของคุณน่าจะเป็นแบบไหน?",
    options: [
      { label: "มีแผนสบาย ๆ รู้ว่าจะไปไหน", letter: "J" },
      { label: "ไปตามใจ แล้วพบอะไรใหม่ระหว่างทาง", letter: "P" },
    ],
  },
  {
    id: "after-long-day",
    text: "หลังจากวันยาว ๆ อะไรช่วยให้คุณรู้สึกดีขึ้น?",
    options: [
      { label: "เล่าเรื่องของวันนี้ให้ใครสักคนฟัง", letter: "E" },
      { label: "ใช้เวลาเงียบ ๆ อยู่กับตัวเอง", letter: "I" },
    ],
  },
  {
    id: "try-new",
    text: "ถ้าจะลองทำอะไรใหม่ คุณชอบเริ่มจาก…",
    options: [
      { label: "ตัวอย่างที่เห็นภาพและลองทำตามได้", letter: "S" },
      { label: "ไอเดียและความเป็นไปได้หลาย ๆ แบบ", letter: "N" },
    ],
  },
  {
    id: "big-choice",
    text: "เวลาต้องเลือกเรื่องสำคัญ คุณให้น้ำหนักกับ…",
    options: [
      { label: "เหตุผลและสิ่งที่น่าจะได้ผล", letter: "T" },
      { label: "ความรู้สึกและผลต่อคนรอบตัว", letter: "F" },
    ],
  },
];

/**
 * The type for a full set of answers (answers[i] is 0 or 1 for question i).
 * In a dimension where the votes tie, the later question decides.
 */
export function scoreQuiz(
  answers: readonly (number | undefined)[],
  questions: readonly QuizQuestion[] = QUIZ_QUESTIONS,
) {
  if (
    answers.length !== questions.length ||
    answers.some((a) => a !== 0 && a !== 1)
  )
    throw new Error("Please answer all questions.");

  return DIMENSIONS.map((pair) => {
    const votes = { [pair[0]]: 0, [pair[1]]: 0 } as Record<string, number>;
    let latest: Letter | null = null;
    questions.forEach((q, i) => {
      const letter = q.options[answers[i] as 0 | 1].letter;
      if (letter in votes) {
        votes[letter]++;
        latest = letter;
      }
    });
    if (latest === null) throw new Error(`No question for ${pair.join("/")}.`);
    if (votes[pair[0]] === votes[pair[1]]) return latest;
    return votes[pair[0]] > votes[pair[1]] ? pair[0] : pair[1];
  }).join("");
}
