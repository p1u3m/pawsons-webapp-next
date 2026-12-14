/**
 * Switches for parts of the site that are built but not shown yet. Turning one off hides its
 * menus, home blocks and pages; the data and the code stay, so turning it back on is one line.
 *
 * - coins: daily check-in, Coin balance, the room decor shop (/shop/coins) and decor in the room.
 * - missions: the "today's missions" card on the home room.
 * - collectibles: the collection book (/collectibles), its home block and the "new item" toast.
 *   Quiz results and reads are still recorded, so members keep what they earn meanwhile.
 */
export const FEATURES = {
  coins: false,
  missions: false,
  collectibles: false,
} as const;
