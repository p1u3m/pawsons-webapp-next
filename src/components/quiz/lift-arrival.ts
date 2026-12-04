import { QUIZ_PROGRESS_KEY } from "./use-quiz-progress";

/**
 * The home page's lift hands the visitor to the quiz: it starts a fresh quiz (so the quiz opens on
 * the first question, not on its own start screen) and leaves a note for this tab that the quiz
 * reads once, to play its arrival. Both live in sessionStorage, next to the quiz's progress.
 */

const ARRIVAL_KEY = "pawsons-lift";

export function startQuizByLift() {
  try {
    sessionStorage.setItem(
      QUIZ_PROGRESS_KEY,
      JSON.stringify({ started: true, step: 0, answers: [] }),
    );
    sessionStorage.setItem(ARRIVAL_KEY, "1");
  } catch {}
}

/** True once after the lift brought the visitor here; the note is gone after reading. */
export function takeLiftArrival() {
  try {
    const here = sessionStorage.getItem(ARRIVAL_KEY) === "1";
    sessionStorage.removeItem(ARRIVAL_KEY);
    return here;
  } catch {
    return false;
  }
}
