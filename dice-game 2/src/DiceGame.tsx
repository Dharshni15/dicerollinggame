// DiceGame.js
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Confetti from "react-confetti";
import "./DiceGame.css";

const DiceGame = () => {
  // Game state
  const [gameMode, setGameMode] = useState(null);
  const [scores, setScores] = useState([0, 0]);
  const [current, setCurrent] = useState(0);
  const [activePlayer, setActivePlayer] = useState(0);
  const [winner, setWinner] = useState(null);
  const [diceValue, setDiceValue] = useState(1);
  const [diceRolling, setDiceRolling] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [diceHistory, setDiceHistory] = useState([[/*player 1*/], [/*player 2*/]]);

  // Player names state
  const [playerNames, setPlayerNames] = useState(["Player 1", "Player 2"]);
  const [nameInputs, setNameInputs] = useState(["", ""]);
  const [namesSet, setNamesSet] = useState(false);

  // Refs for audio elements
  const rollSoundRef = useRef(null);
  const holdSoundRef = useRef(null);
  const winSoundRef = useRef(null);

  // Game mode configuration
  const gameModes = {
    classic: { name: 'Classic Mode', target: 100, description: 'Original Pig-style rules' },
    speed: { name: 'Speed Mode', target: 50, description: 'Fast play with lower target score' },
    endless: { name: 'Endless Mode', target: null, description: 'Play until you decide to stop' }
  };

  // Undo state
  const [undoStack, setUndoStack] = useState([]);

  // Custom target score state
  const [customTarget, setCustomTarget] = useState("");
  const [customTargetSet, setCustomTargetSet] = useState(false);

  // Initialize audio elements
  useEffect(() => {
    rollSoundRef.current = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-throw-dice-29.mp3');
    holdSoundRef.current = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3');
    winSoundRef.current = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3');

    // Set volume
    rollSoundRef.current.volume = 0.7;
    holdSoundRef.current.volume = 0.7;
    winSoundRef.current.volume = 0.7;
  }, []);

  // Roll dice function
  const rollDice = () => {
    if (winner !== null || diceRolling) return;

    // Play roll sound
    if (soundOn) rollSoundRef.current.play();

    setDiceRolling(true);

    // Animate dice rolling
    const rolls = [];
    for (let i = 0; i < 5; i++) {
      rolls.push(Math.ceil(Math.random() * 6));
    }

    let rollIndex = 0;
    const rollInterval = setInterval(() => {
      setDiceValue(rolls[rollIndex]);
      rollIndex++;

      if (rollIndex >= rolls.length) {
        clearInterval(rollInterval);
        const finalRoll = Math.ceil(Math.random() * 6);
        setDiceValue(finalRoll);
        setDiceRolling(false);
        // Update dice history
        setDiceHistory(prev => {
          const updated = [...prev];
          updated[activePlayer] = [finalRoll, ...updated[activePlayer]].slice(0, 5);
          return updated;
        });
        processRoll(finalRoll);
      }
    }, 100);

    // Add to undo stack
    setUndoStack(stack => [
      ...stack,
      {
        scores: [...scores],
        current,
        activePlayer,
        diceHistory: JSON.parse(JSON.stringify(diceHistory))
      }
    ]);
  };

  // Process the dice roll result
  const processRoll = (roll) => {
    if (roll === 1) {
      setCurrent(0);
      setActivePlayer((prev) => (prev === 0 ? 1 : 0));
    } else {
      setCurrent((prev) => prev + roll);
    }
  };

  // Hold current score
  const holdScore = () => {
    if (winner !== null) return;

    // Play hold sound
    if (soundOn) holdSoundRef.current.play();

    const newScores = [...scores];
    newScores[activePlayer] += current;
    setScores(newScores);
    setCurrent(0);

    // Check for winner (except in endless mode)
    if (gameMode !== 'endless' && newScores[activePlayer] >= gameModes[gameMode].target) {
      setWinner(activePlayer);
      if (soundOn) winSoundRef.current.play();
    } else {
      setActivePlayer((prev) => (prev === 0 ? 1 : 0));
    }
  };

  // Reset the game
  const resetGame = () => {
    setScores([0, 0]);
    setCurrent(0);
    setActivePlayer(0);
    setWinner(null);
    setDiceValue(1);
    setGameMode(null);
    setUndoStack([]);
  };

  // Select game mode
  const selectGameMode = (mode) => {
    setGameMode(mode);
    setScores([0, 0]);
    setCurrent(0);
    setActivePlayer(0);
    setWinner(null);
    setUndoStack([]);
  };

  // Toggle sound on/off
  const toggleSound = () => {
    setSoundOn(!soundOn);
  };

  // Double or Nothing feature
  const doubleOrNothing = () => {
    if (winner !== null || current === 0) return;
    // 50% chance
    if (Math.random() < 0.5) {
      setCurrent(current * 2);
    } else {
      setCurrent(0);
      setActivePlayer((prev) => (prev === 0 ? 1 : 0));
    }
  };

  // Handle name input change
  const handleNameChange = (idx, value) => {
    setNameInputs(inputs => {
      const updated = [...inputs];
      updated[idx] = value;
      return updated;
    });
  };

  // Handle name submit
  const submitNames = (e) => {
    e.preventDefault();
    setPlayerNames([
      nameInputs[0].trim() ? nameInputs[0].trim() : "Player 1",
      nameInputs[1].trim() ? nameInputs[1].trim() : "Player 2"
    ]);
    setNamesSet(true);
  };

  // Dice face images (public URLs or local assets)
  const diceImages = [
    "https://upload.wikimedia.org/wikipedia/commons/1/1b/Dice-1-b.svg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5f/Dice-2-b.svg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b1/Dice-3-b.svg",
    "https://upload.wikimedia.org/wikipedia/commons/f/fd/Dice-4-b.svg",
    "https://upload.wikimedia.org/wikipedia/commons/0/08/Dice-5-b.svg",
    "https://upload.wikimedia.org/wikipedia/commons/2/26/Dice-6-b.svg"
  ];

  // Undo last move
  const undoLastMove = () => {
    if (undoStack.length === 0 || diceRolling || winner !== null) return;
    const last = undoStack[undoStack.length - 1];
    setScores(last.scores);
    setCurrent(last.current);
    setActivePlayer(last.activePlayer);
    setDiceHistory(last.diceHistory);
    setUndoStack(stack => stack.slice(0, -1));
  };

  return (
    <div className="game-container">
      {winner !== null && <Confetti recycle={false} numberOfPieces={300} />}

      <h1 className="game-title">🎲 Enhanced Dice Game</h1>

      <button className="sound-control" onClick={toggleSound}>
        {soundOn ? '🔊' : '🔇'}
      </button>

      {!namesSet ? (
        <form className="name-input-form name-card" onSubmit={submitNames}>
          <h2 className="name-title">Welcome to Dice Game!</h2>
          <p className="name-desc">Enter player names to begin:</p>
          <div className="name-fields">
            <div className="name-field">
              <span role="img" aria-label="Player 1" className="name-icon">🧑‍🎤</span>
              <input
                type="text"
                placeholder="Player 1 Name"
                value={nameInputs[0]}
                onChange={e => handleNameChange(0, e.target.value)}
                className="name-input"
                maxLength={16}
                autoFocus
              />
            </div>
            <div className="name-field">
              <span role="img" aria-label="Player 2" className="name-icon">🧑‍🚀</span>
              <input
                type="text"
                placeholder="Player 2 Name"
                value={nameInputs[1]}
                onChange={e => handleNameChange(1, e.target.value)}
                className="name-input"
                maxLength={16}
              />
            </div>
          </div>
          <button type="submit" className="btn name-btn">🎲 Start Game</button>
        </form>
      ) : !customTargetSet ? (
        <form className="name-input-form name-card" onSubmit={e => {
          e.preventDefault();
          if (customTarget && !isNaN(Number(customTarget)) && Number(customTarget) > 0) {
            setCustomTargetSet(true);
          }
        }}>
          <h2 className="name-title">Set Target Score</h2>
          <input
            type="number"
            min={10}
            max={999}
            placeholder="Enter target score (e.g. 100)"
            value={customTarget}
            onChange={e => setCustomTarget(e.target.value)}
            className="name-input"
            style={{ marginBottom: 16 }}
          />
          <button type="submit" className="btn name-btn">Continue</button>
        </form>
      ) : gameMode === null ? (
        <div className="mode-selection">
          <h2>Select Game Mode</h2>
          {Object.entries(gameModes).map(([key, mode]) => (
            <motion.button
              key={key}
              className="mode-btn"
              onClick={() => selectGameMode(key)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="mode-icon">
                {key === 'classic' ? '🏰' : key === 'speed' ? '⚡' : '∞'}
              </div>
              <div className="mode-name">{mode.name}</div>
              <div className="mode-desc">{mode.description}</div>
              <div className="mode-target">
                Target: {customTargetSet ? customTarget : mode.target}
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        <>
          {/* Animated turn indicator */}
          <div className="turn-indicator">
            <motion.div
              animate={{ scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="turn-bubble"
            >
              {playerNames[activePlayer]}'s Turn
            </motion.div>
          </div>

          <div className="game-info">
            <h3>{gameModes[gameMode].name}</h3>
            {gameModes[gameMode].target && <p>First to {gameModes[gameMode].target} wins!</p>}
            {gameMode === 'endless' && <p>No target score - play as long as you want!</p>}
          </div>

          <div className="players">
            {[0, 1].map((player) => (
              <div
                key={player}
                className={`player-panel ${activePlayer === player ? 'active' : ''}`}
              >
                <h2>{playerNames[player]}</h2>
                <motion.div
                  className="score"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5 }}
                >
                  {scores[player]}
                </motion.div>
                {activePlayer === player && (
                  <div className="current-score">
                    <p>Current: {current}</p>
                    {diceValue === 1 && <p className="warning">Rolled a 1! Next player's turn.</p>}
                    {/* Dice history */}
                    <div className="dice-history">
                      <span>Last rolls: </span>
                      {diceHistory[player].map((val, idx) => (
                        <img
                          key={idx}
                          src={diceImages[val - 1]}
                          alt={`Dice ${val}`}
                          style={{ width: "24px", height: "24px", marginRight: 2 }}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {winner === player && <p className="winner-text">🎉 Winner!</p>}
                {gameMode !== 'endless' && gameModes[gameMode].target && (
                  <progress
                    value={scores[player]}
                    max={gameModes[gameMode].target}
                    className="score-progress"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="dice-container">
            <motion.div
              className={`dice ${diceRolling ? 'rolling' : ''}`}
              animate={{
                rotate: diceRolling ? 360 : 0,
                scale: diceRolling ? [1, 1.2, 1] : 1
              }}
              transition={{ duration: 0.5 }}
            >
              {/* Show dice face image instead of number */}
              <img
                src={diceImages[diceValue - 1]}
                alt={`Dice face ${diceValue}`}
                className="dice-face-img"
                style={{ width: "64px", height: "64px" }}
              />
            </motion.div>
          </div>

          <div className="buttons">
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              onClick={rollDice}
              className="btn"
              disabled={diceRolling || winner !== null}
            >
              {diceRolling ? "Rolling..." : "🎲 Roll"}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              onClick={holdScore}
              className="btn"
              disabled={current === 0 || winner !== null}
            >
              📦 Hold
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              onClick={doubleOrNothing}
              className="btn"
              disabled={current === 0 || winner !== null || diceRolling}
            >
              🎰 Double or Nothing
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              onClick={resetGame}
              className="btn reset"
            >
              🔄 New Game
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              onClick={undoLastMove}
              className="btn"
              disabled={undoStack.length === 0 || diceRolling || winner !== null}
            >
              ⏪ Undo
            </motion.button>
          </div>
        </>
      )}
    </div>
  );
};

export default DiceGame;