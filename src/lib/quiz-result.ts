/**
 * The visitor's last quiz result, kept in this browser so the home page can open on their
 * character's room (guests included). Members also have it in collect_events; the home page
 * takes whichever is newer. Every read and write is guarded: storage can be off or full.
 */

export const QUIZ_RESULT_KEY = "pawsons:quiz-result";

const TYPE = /^[EI][SN][TF][JP]$/;

export type SavedQuizResult = { type: string; at: number };

export function readQuizResult(): SavedQuizResult | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(QUIZ_RESULT_KEY) ?? "null");
    if (value && TYPE.test(value.type) && Number.isFinite(value.at)) {
      return { type: value.type, at: value.at };
    }
  } catch {
    // Storage blocked or the value is not ours: treat it as no result.
  }
  return null;
}

export function saveQuizResult(type: string, at = Date.now()): void {
  if (!TYPE.test(type)) return;
  try {
    window.localStorage.setItem(QUIZ_RESULT_KEY, JSON.stringify({ type, at }));
    // The boot script only runs on a full page load; keep the mark in step for the next visit to
    // the home page within this one.
    document.documentElement.dataset.room = type;
  } catch {
    // The room is a bonus; the quiz result page still works without it.
  }
}

/**
 * Runs before the first paint of any page (an inline script in the root layout's <head>), so a returning player never sees the quiz
 * hero flash before their room: it marks <html data-room> and the CSS in globals.css hides the hero.
 */
export const ROOM_BOOT_SCRIPT = `try{var v=JSON.parse(localStorage.getItem(${JSON.stringify(
  QUIZ_RESULT_KEY,
)})||"null");if(v&&/^[EI][SN][TF][JP]$/.test(v.type))document.documentElement.dataset.room=v.type}catch(e){}`;
