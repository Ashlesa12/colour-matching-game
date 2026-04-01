import './index.css';
import React, { useState, useEffect } from 'react';

// — constants outside component so they're stable references —
const COLORS = ["yellow", "orange", "red", "cyan", "blue", "pink", "purple", "green"];
const TOTAL_LIVES = 3;
const TIMER_SECS = 6;

const COLOR_HEX = {
  yellow: "#FBBF24",
  orange: "#F97316",
  red:    "#EF4444",
  cyan:   "#06B6D4",
  blue:   "#3B82F6",
  pink:   "#EC4899",
  purple: "#A855F8",
  green:  "#22C55E",
};

const COLOR_BG = {
  yellow: "bg-yellow-400",
  orange: "bg-orange-500",
  red:    "bg-red-500",
  cyan:   "bg-cyan-400",
  blue:   "bg-blue-500",
  pink:   "bg-pink-500",
  purple: "bg-purple-500",
  green:  "bg-green-500",
};

function randomQ() {
  return {
    word:  COLORS[Math.floor(Math.random() * COLORS.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  };
}

function App() {
  const [score,      setScore]      = useState(0);
  const [bestScore,  setBestScore]  = useState(0);
  const [lives,      setLives]      = useState(TOTAL_LIVES);
  const [streak,     setStreak]     = useState(0);
  const [currQues,   setCurrQues]   = useState(randomQ);
  const [selected,   setSelected]   = useState(null);
  const [feedback,   setFeedback]   = useState(null); // 'correct' | 'wrong' | 'timeout'
  const [answered,   setAnswered]   = useState(false);
  const [timeLeft,   setTimeLeft]   = useState(TIMER_SECS);
  const [gameOver,   setGameOver]   = useState(false);

  // ── countdown tick ──────────────────────────────────────────
  useEffect(() => {
    if (gameOver || answered) return;
    if (timeLeft === 0) {
      setAnswered(true);
      setFeedback('timeout');
      setStreak(0);
      setLives(prev => prev - 1);
      return;
    }
    const id = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, gameOver, answered]);

  // ── move to next question after feedback delay ───────────────
  useEffect(() => {
    if (!feedback) return;
    const delay = feedback === 'correct' ? 650 : 950;
    const id = setTimeout(() => {
      if (feedback !== 'correct' && lives <= 0) {
        setGameOver(true);
        return;
      }
      setCurrQues(randomQ());
      setSelected(null);
      setFeedback(null);
      setAnswered(false);
      setTimeLeft(TIMER_SECS);
    }, delay);
    return () => clearTimeout(id);
  }, [feedback, lives]);

  // ── answer handler ───────────────────────────────────────────
  const handleAnswer = (color) => {
    if (answered) return;
    setAnswered(true);
    setSelected(color);
    if (color === currQues.color) {
      setScore(prev => {
        const next = prev + 1;
        setBestScore(b => Math.max(b, next));
        return next;
      });
      setStreak(prev => prev + 1);
      setFeedback('correct');
    } else {
      setLives(prev => prev - 1);
      setStreak(0);
      setFeedback('wrong');
    }
  };

  const handleNewGame = () => {
    setScore(0);
    setLives(TOTAL_LIVES);
    setStreak(0);
    setCurrQues(randomQ());
    setSelected(null);
    setFeedback(null);
    setAnswered(false);
    setTimeLeft(TIMER_SECS);
    setGameOver(false);
  };

  const timerPct   = (timeLeft / TIMER_SECS) * 100;
  const timerColor = timerPct > 55 ? 'bg-green-400' : timerPct > 28 ? 'bg-yellow-400' : 'bg-red-500';

  // ── GAME OVER SCREEN ─────────────────────────────────────────
  if (gameOver) {
    return (
      <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-6">
        <div className="bg-white border-[3px] border-black shadow-[8px_8px_0_#000] rounded-2xl max-w-xs w-full p-8 text-center">
          <div className="text-6xl mb-4">💀</div>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-1">Game Over</h2>
          <p className="text-gray-400 text-sm mb-7">You ran out of lives!</p>

          <div className="flex gap-3 mb-8">
            <div className="flex-1 bg-gray-50 border-2 border-gray-200 rounded-xl p-4">
              <div className="text-3xl font-black text-indigo-600">{score}</div>
              <div className="text-[10px] font-bold uppercase text-gray-400 mt-1">Score</div>
            </div>
            <div className="flex-1 bg-amber-50 border-2 border-amber-300 rounded-xl p-4">
              <div className="text-3xl font-black text-amber-500">{bestScore}</div>
              <div className="text-[10px] font-bold uppercase text-gray-400 mt-1">Best</div>
            </div>
          </div>

          <button
            onClick={handleNewGame}
            className="w-full py-4 bg-black text-white font-black text-sm uppercase tracking-widest rounded-xl border-[3px] border-black shadow-[4px_4px_0_#7C3AED] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all duration-100"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ── MAIN GAME ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-4 relative overflow-hidden">

      {/* ambient glow — purely decorative */}
      <div className="fixed -top-24 -left-24 w-80 h-80 bg-violet-700 rounded-full opacity-[0.12] blur-[90px] pointer-events-none" />
      <div className="fixed -bottom-20 -right-20 w-72 h-72 bg-pink-600 rounded-full opacity-[0.12] blur-[80px] pointer-events-none" />

      <div className="bg-white border-[3px] border-black shadow-[8px_8px_0_#000] rounded-2xl w-full max-w-sm p-5 sm:p-6">

        {/* lives + best score */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex gap-1">
            {Array.from({ length: TOTAL_LIVES }).map((_, i) => (
              <span
                key={i}
                className={`text-lg transition-all duration-300 ${i < lives ? '' : 'opacity-20 grayscale'}`}
              >❤️</span>
            ))}
          </div>
          <div className="bg-amber-50 border-2 border-amber-400 rounded-lg px-3 py-1 flex items-center gap-1.5">
            <span className="text-sm">🏆</span>
            <span className="font-black text-amber-600 text-sm">{bestScore}</span>
          </div>
        </div>

        {/* title */}
        <div className="mb-5">
          <h1 className="text-[28px] font-black uppercase tracking-tight leading-none">
            Color <span className="text-purple-600">Clash</span>
          </h1>
          <p className="text-gray-400 text-xs mt-1 font-medium">
            Pick the <span className="underline underline-offset-2">ink color</span>, not the word
          </p>
        </div>

        {/* score + streak */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-3 text-center">
            <div className="text-2xl font-black leading-none">{score}</div>
            <div className="text-[10px] font-bold uppercase text-gray-400 mt-1">Score</div>
          </div>
          <div className={`rounded-xl p-3 text-center border-2 transition-colors duration-300 ${streak >= 3 ? 'bg-orange-50 border-orange-400' : 'bg-gray-50 border-gray-200'}`}>
            <div className={`text-2xl font-black leading-none ${streak >= 3 ? 'text-orange-500' : 'text-gray-800'}`}>
              {streak >= 3 ? `🔥 ${streak}` : streak}
            </div>
            <div className="text-[10px] font-bold uppercase text-gray-400 mt-1">Streak</div>
          </div>
        </div>

        {/* timer bar */}
        <div className="h-2 bg-gray-100 rounded-full border border-gray-200 overflow-hidden mb-4">
          <div
            className={`h-full rounded-full transition-[width] duration-[900ms] ease-linear ${timerColor}`}
            style={{ width: `${timerPct}%` }}
          />
        </div>

        {/* word display */}
        <div className="bg-[#0d0d0d] border-[3px] border-black rounded-xl shadow-[4px_4px_0_#000] p-5 mb-4 min-h-[96px] flex items-center justify-center">
          {feedback ? (
            <span className={`text-2xl font-black uppercase tracking-wide ${
              feedback === 'correct' ? 'text-green-400' :
              feedback === 'timeout' ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {feedback === 'correct' ? '✓  Correct!' : feedback === 'timeout' ? '⏰  Too slow!' : '✗  Wrong!'}
            </span>
          ) : (
            <span
              className="text-5xl sm:text-6xl font-black uppercase tracking-widest select-none"
              style={{ color: COLOR_HEX[currQues.color] }}
            >
              {currQues.word}
            </span>
          )}
        </div>

        {/* color buttons */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {COLORS.map((color) => {
            const isCorrectPick = selected === color && color === currQues.color;
            const isWrongPick   = selected === color && color !== currQues.color;
            return (
              <button
                key={color}
                disabled={answered}
                onClick={() => handleAnswer(color)}
                className={[
                  'h-14 rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-wide border-[3px] border-black',
                  'shadow-[3px_3px_0_#000] active:shadow-none active:translate-x-[3px] active:translate-y-[3px]',
                  'transition-all duration-100 disabled:cursor-default text-black',
                  COLOR_BG[color],
                  !answered             ? 'hover:-translate-y-0.5 hover:shadow-[3px_4px_0_#000]' : '',
                  isCorrectPick         ? 'ring-[3px] ring-green-400 ring-offset-1' : '',
                  isWrongPick           ? 'ring-[3px] ring-red-400 ring-offset-1 opacity-40' : '',
                  answered && !selected ? 'opacity-30' : '',
                  answered && selected && !isCorrectPick && !isWrongPick ? 'opacity-30' : '',
                ].join(' ')}
              >
                {color}
              </button>
            );
          })}
        </div>

        {/* new game */}
        <button
          onClick={handleNewGame}
          className="w-full py-3 bg-black text-white font-black text-xs uppercase tracking-widest rounded-xl border-[3px] border-black shadow-[4px_4px_0_#7C3AED] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all duration-100"
        >
          New Game
        </button>

      </div>
    </div>
  );
}

export default App;