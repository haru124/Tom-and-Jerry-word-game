// Pure game rules (Tom = right letter, right spot. Jerry = right letter, wrong spot).
// No screen code, no network: reusable on web and Android later.
const Core = (() => {
  const WORD_LENGTH = 4;
  const LIVES = { beginner: 15, intermediate: 10, expert: 5 };
  const normalize = w => String(w || '').trim().toLowerCase();
  const hasUniqueLetters = w => new Set(w).size === w.length;
  const pickWord = (list, rng = Math.random) => list[Math.floor(rng() * list.length)];
  const scoreGuess = (secret, guess) => {
    let tom = 0, jerry = 0;
    for (let i = 0; i < WORD_LENGTH; i++) for (let j = 0; j < WORD_LENGTH; j++)
      if (guess[i] === secret[j]) { if (i === j) tom++; else jerry++; }
    return { tom, jerry };
  };
  const newGame = (list, difficulty = 'intermediate', rng) => ({
    secret: pickWord(list, rng), guesses: [], status: 'playing', difficulty, maxGuesses: LIVES[difficulty] || LIVES.intermediate });
  const checkGuess = (game, raw) => {
    const guess = normalize(raw);
    if (guess.length !== WORD_LENGTH) return { ok: false, reason: 'short' };
    if (!/^[a-z]+$/.test(guess)) return { ok: false, reason: 'letters' };
    if (!hasUniqueLetters(guess)) return { ok: false, reason: 'repeat' };
    if (game.guesses.some(g => g.word === guess)) return { ok: false, reason: 'dupe' };
    return { ok: true, guess };
  };
  const submitGuess = (game, guess) => {
    const { tom, jerry } = scoreGuess(game.secret, guess);
    game.guesses.push({ word: guess, tom, jerry });
    if (tom === WORD_LENGTH) game.status = 'won';
    else if (game.guesses.length >= game.maxGuesses) game.status = 'lost';
    return game;
  };
  const livesLeft = game => game.maxGuesses - game.guesses.length;
  return { WORD_LENGTH, LIVES, normalize, hasUniqueLetters, pickWord, scoreGuess, newGame, checkGuess, submitGuess, livesLeft };
})();
if (typeof module !== 'undefined') module.exports = Core;
