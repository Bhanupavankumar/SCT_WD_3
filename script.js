document.addEventListener("DOMContentLoaded", () => {

  // ====== ELEMENT SELECTORS ======
  let cells = document.querySelectorAll(".cell");
  const statusText = document.getElementById("status");
  const boardElement = document.querySelector(".board");
  const aiReason = document.getElementById("aiReason");
  const timerText = document.getElementById("timer");
  const timerProgress = document.getElementById("timerProgress");  
  const aiConfidenceBar = document.getElementById("aiConfidenceBar");
  const hintBtn = document.getElementById("hintBtn");
  const undoBtn = document.getElementById("undoBtn");
  const restartBtn = document.getElementById("restart");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const victoryModal = document.getElementById("victoryModal");
  const replayBtn = document.getElementById("replayBtn");
  const suddenDeathToggleBtn = document.getElementById("suddenDeathToggleBtn");
  const rulesetSelect = document.getElementById("rulesetSelect");
  const victoryText = document.getElementById("victoryText");
  const mode = document.getElementById("mode");
  const timerToggleBtn = document.getElementById("timerToggleBtn");
  const darkToggle = document.getElementById("darkToggle");
  const musicToggle = document.getElementById("musicToggle");
  const voiceToggleBtn = document.getElementById("voiceToggleBtn");
  const fogToggleBtn = document.getElementById("fogToggleBtn");
  const moveSound = document.getElementById("moveSound");
  const winSound = document.getElementById("winSound");
  const achievementSound = document.getElementById("achievementSound");
  let bgMusic = document.getElementById("bgMusic");

  // Ensure background music element exists
  if (!bgMusic) {
    bgMusic = document.createElement("audio");
    bgMusic.id = "bgMusic";
    document.body.appendChild(bgMusic);
  }

  const hoverSound = document.getElementById("hoverSound");
  const bonkSound = document.getElementById("bonkSound");
  const boardSizeSelect = document.getElementById("boardSizeSelect");
  const rematchBtn = document.getElementById("rematchBtn");
  const resetStatsBtn = document.getElementById("resetStatsBtn");
  const aiPersonality = document.getElementById("aiPersonality");
  const themeSelect = document.getElementById("themeSelect");

  // Power-ups
  const powerupUndoBtn = document.getElementById("powerupUndo");

  // Leaderboard / Analytics
  const lbGames = document.getElementById("lbGames");
  const lbX = document.getElementById("lbX");
  const lbO = document.getElementById("lbO");
  const lbDraws = document.getElementById("lbDraws");
  const leaderName = document.getElementById("leaderName");
  const leaderWins = document.getElementById("leaderWins");

  const achievementsCard = document.getElementById("achievementsCard");
  const achievementsText = document.getElementById("achievementsText");

  const historyPanel = document.getElementById("history");
  // Splash Screen Elements
  const splash = document.getElementById("splashScreen");
  const startBtn = document.getElementById("startBtn");
  const confettiContainer = document.getElementById("confettiContainer");
  const playerNameInput = document.getElementById("playerNameInput");
  const pName = document.getElementById("pName");
  const splashContent = document.getElementById("splashContent");
  const splashGreeting = document.getElementById("splashGreeting");
  const splashRank = document.getElementById("splashRank");
  const randomizeIdentityBtn = document.getElementById("randomizeIdentityBtn");
  const splashMusicBtn = document.getElementById("splashMusicBtn");

  // Chat Box Elements
  const chatInput = document.getElementById("chatInput");
  const chatMessages = document.getElementById("chatMessages");

  // Avatar Elements
  const playerAvatar = document.getElementById("playerAvatar");
  const changeAvatarBtn = document.getElementById("changeAvatarBtn");
  const avatarModal = document.getElementById("avatarModal");
  const avatarSelection = document.getElementById("avatarSelection");
  const closeAvatarBtn = document.getElementById("closeAvatarBtn");
  let splashSelectedAvatar = "🤖"; // Default avatar

  // Fun Facts Elements
  const funFactText = document.getElementById("funFactText");

  // ====== GAME VARIABLES ======
  const themes = {
    default: { X: 'X', O: 'O' },
    space: { X: '🚀', O: '🪐' },
    food: { X: '🍔', O: '🍕' },
    animals: { X: '🐱', O: '🐶' },
    nightmare: { X: '💀', O: '🩸' }
  };
  let currentTheme = 'default';
  let boardSize = 3;
  let board = Array(boardSize * boardSize).fill("");
  let winPatterns = [];
  let history = [];
  let currentPlayer = "X";
  let gameActive = true;
  let timer, time;
  const turnTimeLimit = 10;
  let aiVsAiInterval; // For AI vs AI mode
  let hintsLeft = 3;
  let gameOver = false; // add this at the top
  let isSuddenDeathActive = false;
  let isTimerActive = true;
  let achievements = JSON.parse(localStorage.getItem("tttAchievements")) || { firstWinOfDay: null };
  let matchHistory = JSON.parse(localStorage.getItem("tttMatchHistory")) || [];
  let placeholderInterval;
  document.getElementById("hintCount").textContent = `Hints left: ${hintsLeft}`;
  let focusedCellIndex = -1;
  let konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIndex = 0;
  let lastAIChatTime = 0; // Control AI chat frequency
  let isVoiceActive = false;
  let isFogActive = false;

  // ====== STATS ======
  let stats = JSON.parse(localStorage.getItem("tttStats")) || { games:0, x:0, o:0, draws:0 };
  // Initial check for achievements on load
  checkAchievements(false);
  updateMatchHistoryUI();
  updateLeaderboardUI();

  // Helper to ensure music plays safely
  function playMusicSafe() {
    if (!bgMusic) return;
    
    // Define music tracks for each theme
    const musicTracks = {
      default: "https://codeskulptor-demos.commondatastorage.googleapis.com/GalaxyInvaders/theme_01.mp3",
      space: "https://actions.google.com/sounds/v1/science_fiction/space_station_ambience.ogg",
      food: "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
      animals: "https://actions.google.com/sounds/v1/ambiences/forest_morning.ogg",
      nightmare: "https://actions.google.com/sounds/v1/horror/horror_ambience.ogg"
    };
    const targetSrc = musicTracks[currentTheme] || musicTracks['default'];

    // Only change source if it's different to prevent restarting the track
    if (bgMusic.src !== targetSrc) {
      bgMusic.src = targetSrc;
      bgMusic.loop = true;
      bgMusic.volume = 0.5;
      bgMusic.load();
    }
    
    if (musicToggle && musicToggle.checked) {
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          console.warn("Music play failed (likely autoplay policy):", e);
          // Retry on next interaction
          document.addEventListener('click', () => { if(musicToggle.checked) bgMusic.play(); }, { once: true });
        });
      }
    }
  }

  // 1. IMPROVEMENT: Persistent Settings (Load)
  if (localStorage.getItem('tttDark') === 'true') {
    document.body.classList.add('dark');
    if(darkToggle) darkToggle.checked = true;
  }
  // Default music to TRUE if it's the first visit (null) or if previously saved as true
  if (localStorage.getItem('tttMusic') === 'true' || localStorage.getItem('tttMusic') === null) {
    if(musicToggle) musicToggle.checked = true;
    // Note: Autoplay policies might block this until interaction
    document.addEventListener('click', () => { if(musicToggle && musicToggle.checked && bgMusic.paused) playMusicSafe(); }, { once: true });
  }

  // ====== EVENT LISTENERS ======
  undoBtn.addEventListener("click", undo);
  restartBtn.addEventListener("click", animatedReset);
  playAgainBtn.addEventListener("click", animatedReset);
  rematchBtn.addEventListener("click", animatedReset); // Rematch does the same as reset
  replayBtn.addEventListener("click", replayLastGame);
  darkToggle.addEventListener("change", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem('tttDark', darkToggle.checked);
  });
  musicToggle.addEventListener("change", () => {
    musicToggle.checked ? playMusicSafe() : bgMusic.pause();
    localStorage.setItem('tttMusic', musicToggle.checked);
  });
  resetStatsBtn.addEventListener("click", resetLeaderboard);
  boardSizeSelect.addEventListener("change", (e) => {
    generateBoard(parseInt(e.target.value));
  });
  themeSelect.addEventListener("change", (e) => {
    currentTheme = e.target.value;
    updateThemeSound(e.target.value); // 2. IMPROVEMENT: Dynamic Theme Sounds
    document.body.className = currentTheme === 'nightmare' ? 'theme-nightmare' : '';
    if (localStorage.getItem('tttDark') === 'true') document.body.classList.add('dark'); // Preserve dark mode
    reset(); // Redraw the board with the new theme
    playMusicSafe(); // Update music for the new theme
  });
  powerupUndoBtn.addEventListener("click", undo); // Connect the new undo button
  suddenDeathToggleBtn.addEventListener("click", () => {
    isSuddenDeathActive = !isSuddenDeathActive;
    suddenDeathToggleBtn.classList.toggle('active', isSuddenDeathActive);
    setupFunnyUI(); // Update button text immediately
    reset(); // Restart the game with the new mode
  });
  if (timerToggleBtn) {
    timerToggleBtn.addEventListener("click", () => {
      isTimerActive = !isTimerActive;
      setupFunnyUI();
      resetTimer();
    });
  }
  if (voiceToggleBtn) {
    voiceToggleBtn.addEventListener("click", () => {
      isVoiceActive = !isVoiceActive;
      voiceToggleBtn.textContent = isVoiceActive ? "🗣️ Voice: ON" : "🗣️ Voice: OFF";
      voiceToggleBtn.classList.toggle('active', isVoiceActive);
      if(isVoiceActive) speak("Voice commentary enabled. Prepare yourself.");
    });
  }
  if (fogToggleBtn) {
    fogToggleBtn.addEventListener("click", () => {
      isFogActive = !isFogActive;
      fogToggleBtn.textContent = isFogActive ? "🌫️ Fog: ON" : "🌫️ Fog: OFF";
      fogToggleBtn.classList.toggle('active', isFogActive);
      reset(); // Reset to apply/clear fog cleanly
    });
  }
  document.addEventListener('keydown', handleKeyPress);
  chatInput.addEventListener('keydown', handleChatSubmit);
  mode.addEventListener('change', handleModeChange);
  rulesetSelect.addEventListener('change', () => {
    // When ruleset changes, just restart the game with the new rules.
    reset();
  });
  // Avatar Modal Listeners
  changeAvatarBtn.addEventListener("click", openAvatarModal);
  closeAvatarBtn.addEventListener("click", () => avatarModal.style.display = "none");

  // 5. IMPROVEMENT: Konami Code Listener
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === konamiCode[konamiIndex].toLowerCase() || e.key === konamiCode[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konamiCode.length) {
        document.body.classList.toggle('disco-mode');
        alert("🕺 DISCO MODE ACTIVATED! 🕺");
        konamiIndex = 0;
      }
    } else {
      konamiIndex = 0;
    }
  });

  // Splash screen listener
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      // 3. IMPROVEMENT: Input Validation (Shake)
      const name = playerNameInput.value.trim();
      if (!name) {
        playerNameInput.classList.add('shake-input');
        setTimeout(() => playerNameInput.classList.remove('shake-input'), 500);
        return;
      }
      
      // 4. IMPROVEMENT: Save Name (Remember Me)
      localStorage.setItem("tttPlayerName", name);

      // FIX: Start music IMMEDIATELY on user interaction to bypass browser autoplay blocks
      if (musicToggle && musicToggle.checked) {
        playMusicSafe();
      }

      clearInterval(placeholderInterval); // Stop the placeholder animation
      
      // 4. IMPROVEMENT: Warp Speed Transition
      splashContent.classList.add('warp-out');
      setTimeout(() => {
        splash.style.display = "none";
        pName.textContent = name; // Update profile card
        playerAvatar.textContent = splashSelectedAvatar; // Apply selected avatar
        generateBoard(boardSize); // Initialize the board AFTER starting

        // Trigger Game Entrance Animation
        const gameContainer = document.querySelector('.container') || document.body;
        // Optimization: Use requestAnimationFrame to prevent layout thrashing
        requestAnimationFrame(() => {
          gameContainer.classList.add('game-entrance');
        });
        setTimeout(() => gameContainer.classList.remove('game-entrance'), 1000);
      }, 500); // Wait for animation
    });
  } else {
    generateBoard(boardSize); // Fallback if no splash screen
    if (musicToggle && musicToggle.checked) {
      playMusicSafe();
    }
  }

  // Initialize Fun Facts
  startFunFacts();

  // Make UI elements more attractive
  setupFunnyUI();

  // Initialize Splash Screen extras
  setupSplashScreen();

  // Initialize Background Animation
  createFloatingBackground();

  // Initialize Tracking Eyes
  createTrackingEyes();

  // ====== GAME FUNCTIONS ======

  function handleModeChange() {
    reset(); // Reset the game whenever the mode changes
    if (mode.value === 'aivsai') {
      // Disable player interaction with the board
      boardElement.style.pointerEvents = 'none';
      statusText.textContent = "🤖 AI vs AI Battle!";
      // Start the AI battle loop
      aiVsAiLoop();
    } else {
      // Re-enable player interaction
      boardElement.style.pointerEvents = 'auto';
    }
  }

  function aiVsAiLoop() {
    if (!gameActive) return;

    // Make the current AI player move
    aiMove();

    // After a short delay, if the game is still active, loop for the next AI
    aiVsAiInterval = setTimeout(() => {
      if (gameActive) aiVsAiLoop();
    }, 1000); // 1-second delay between AI moves
  }


  function handleKeyPress(e) {
    if (!gameActive) return;

    const moveFocus = (delta) => {
      if (focusedCellIndex !== -1) cells[focusedCellIndex].classList.remove('focused');
      focusedCellIndex = (focusedCellIndex + delta + cells.length) % cells.length;
      cells[focusedCellIndex].classList.add('focused');
      cells[focusedCellIndex].focus();
    };

    switch(e.key) {
      case 'ArrowRight':
        moveFocus(1);
        break;
      case 'ArrowLeft':
        moveFocus(-1);
        break;
      case 'ArrowDown':
        moveFocus(boardSize);
        break;
      case 'ArrowUp':
        moveFocus(-boardSize);
        break;
      case 'Enter':
      case ' ': // Space bar
        if (focusedCellIndex !== -1) {
          e.preventDefault(); // Prevent space from scrolling the page
          cellClick(focusedCellIndex, e);
        }
        break;
    }
  }

  /**
   * Generates the game board dynamically based on size.
   * @param {number} size - The size of the board (e.g., 3 for 3x3).
   */
  function generateBoard(size) {
    boardSize = size;
    boardElement.innerHTML = ""; // Clear existing board
    boardElement.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    boardElement.style.gridTemplateRows = `repeat(${size}, 1fr)`;

    for (let i = 0; i < size * size; i++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.index = i;
      boardElement.appendChild(cell);
    }

    cells = document.querySelectorAll(".cell");
    cells.forEach(c => c.addEventListener("click", (e) => cellClick(+c.dataset.index, e)));
    generateWinPatterns(size);
    reset(); // Reset game state for the new board
  }

  /**
   * Generates all possible winning patterns for a board of a given size.
   * @param {number} size - The size of the board.
   */
  function generateWinPatterns(size) {
    winPatterns = [];
    // Rows
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) {
        row.push(i * size + j);
      }
      winPatterns.push(row);
    }
    // Columns
    for (let i = 0; i < size; i++) {
      const col = [];
      for (let j = 0; j < size; j++) {
        col.push(j * size + i);
      }
      winPatterns.push(col);
    }
    // Diagonals
    const diag1 = [];
    const diag2 = [];
    for (let i = 0; i < size; i++) {
      diag1.push(i * size + i);
      diag2.push(i * size + (size - 1 - i));
    }
    winPatterns.push(diag1, diag2);
  }

  function cellClick(i, e){
    // Prevent human clicks in AI vs AI mode
    if (mode.value === 'aivsai') return;

    // 4. IMPROVEMENT: Invalid Move Shake
    if (gameActive && board[i]) {
        boardElement.classList.add('shake-invalid');
        // 2. IMPROVEMENT: Bonk Sound
        if (bonkSound) { bonkSound.currentTime = 0; bonkSound.play(); }
        setTimeout(() => boardElement.classList.remove('shake-invalid'), 300);
        return;
    }

    if(!gameActive || board[i]) return;
    makeMove(i, currentPlayer, e);

    // Trigger the single AI's move in Player vs AI mode
    if(mode.value === "ai" && currentPlayer === "O" && gameActive) {
      // 1. IMPROVEMENT: Funny AI Thinking Messages
      const funnyThoughts = ["Consulting the elders...", "Reading your mind...", "Asking ChatGPT...", "Loading big brain...", "Buffering intelligence...", "Calculating 4D chess..."];
      aiReason.textContent = `🤖 ${funnyThoughts[Math.floor(Math.random() * funnyThoughts.length)]}`;
      aiReason.classList.add("ai-thinking");
      boardElement.style.pointerEvents = 'none'; // Prevent player moves while AI thinks
      
      // 2. ANIMATION: Glitch AI Brain
      let glitchInterval = setInterval(() => {
        const empty = Array.from(cells).filter(c => !c.textContent);
        if(empty.length) {
            const randomCell = empty[Math.floor(Math.random() * empty.length)];
            randomCell.classList.add('glitch-cell');
            setTimeout(() => randomCell.classList.remove('glitch-cell'), 100);
        }
      }, 100);

      setTimeout(() => {
        clearInterval(glitchInterval);
        aiMove();
      }, 600); // Increased slightly to show off the effect
    }
  }

 function makeMove(i, p, e){
    if(!gameActive || board[i] !== "") return;

    // Mark the board
    board[i] = p;
    const cell = cells[i];
    cell.textContent = themes[currentTheme][p];
    
    // Add click animation
    cell.classList.add("clicked");
    setTimeout(() => cell.classList.remove("clicked"), 300);

    // 2. IMPROVEMENT: Fog of War Logic
    if (isFogActive) cell.classList.add("foggy");

    // Add emoji pop
    popEmoji(p, e);

    // Sudden Death Logic
    if (isSuddenDeathActive) {
      history.push(i);
      // Start removing pieces when the board is getting full
      if (history.length > boardSize) {
        const oldestPieceIndex = history.shift(); // Get the first piece placed
        board[oldestPieceIndex] = "";
        const oldestCell = cells[oldestPieceIndex];
        oldestCell.classList.add('poof');
        setTimeout(() => { oldestCell.textContent = ""; oldestCell.className = 'cell'; }, 400);
      }
    } else {
      history.push(i);
    }

    if(checkGameOver()) return;

    currentPlayer = p === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer} Turn`;
    resetTimer();

    // 3. IMPROVEMENT: Smart Cursor Update
    boardElement.classList.remove('turn-x', 'turn-o');
    boardElement.classList.add(`turn-${currentPlayer.toLowerCase()}`);
}

function checkGameOver() {
  let winner = null;

  winPatterns.forEach(pattern => {
    if (winner) return; // Stop checking if a winner is already found

    // Check if the first cell in a pattern is filled
    const firstCellContent = board[pattern[0]]; 
    if (!firstCellContent) return; // If the first cell is empty, this pattern can't be a winner

    const isWinningPattern = pattern.every(index => board[index] === firstCellContent);

    if (isWinningPattern) {
      winner = firstCellContent;
      drawWinningLine(pattern); // Draw the line for visual feedback
      pattern.forEach(index => { // Highlight all cells in the winning pattern
        cells[index].classList.add('win');
      });
    }
  });

  if (winner) {
    // In Misere mode, the player who makes the line *loses*.
    if (rulesetSelect.value === 'misere') {
      const loser = winner; // The player who completed the line is the loser
      const actualWinner = (loser === 'X') ? 'O' : 'X';
      endGame(actualWinner, `${loser} loses (Misere)!`);
    } else {
      endGame(winner);
    }
    return true;
  }

  const isTie = board.every(cell => cell);
  if(isTie) {
    // In Misere, a full board is a win for both players (or a draw).
    endGame('tie');
    return true;
  }

  return false;
}

function drawWinningLine(pattern) {
  const startCell = cells[pattern[0]];
  const endCell = cells[pattern[pattern.length - 1]];
  const boardRect = boardElement.getBoundingClientRect();
  const startRect = startCell.getBoundingClientRect();
  const endRect = endCell.getBoundingClientRect();

  const line = document.createElement('div');
  line.classList.add('win-line');
  line.classList.add('energy-beam'); // 3. ANIMATION: Energy Beam

  // Calculate positions relative to the board
  const startX = startRect.left + startRect.width / 2 - boardRect.left;
  const startY = startRect.top + startRect.height / 2 - boardRect.top;
  const endX = endRect.left + endRect.width / 2 - boardRect.left;
  const endY = endRect.top + endRect.height / 2 - boardRect.top;

  const angle = Math.atan2(endY - startY, endX - startX) * 180 / Math.PI;
  const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));

  line.style.width = `${length}px`;
  line.style.transform = `rotate(${angle}deg)`;
  line.style.left = `${startX}px`;
  line.style.top = `${startY}px`;

  boardElement.appendChild(line);
}

function endGame(result, customMessage = null) {
  if (!gameActive) return; // Prevent endGame from running multiple times
  gameActive = false;
  gameOver = true;
  clearInterval(timer);
  clearInterval(aiVsAiInterval); // Stop the AI vs AI loop

  // 5. IMPROVEMENT: Winner Spotlight
  document.body.classList.add('game-over');

  // 3. IMPROVEMENT: Cinematic Victory Camera
  boardElement.classList.add('cinematic');

  // 4. IMPROVEMENT: Wasted Loss Effect
  if (result !== 'tie' && mode.value === 'ai' && result === 'O') {
    document.body.classList.add('wasted');
  }
  
  // 3. IMPROVEMENT: Victory Dance
  if (result === 'X') {
    document.getElementById('playerAvatar').classList.add('victory-dance');
  }

  const modal = document.getElementById('victoryModal');
  const text = document.getElementById('victoryText');

  const winMessages = ["You're a genius!", "Unstoppable!", "Victory is yours!", "Simply the best!", "Flawless Victory!"];
  const tieMessages = ["It's a nail-biter!", "A battle of wits!", "Well matched!", "A worthy opponent."];

  if (result === 'tie') {
    text.textContent = customMessage || `Match is Draw! ${tieMessages[Math.floor(Math.random() * tieMessages.length)]}`;
    stats.draws++;
    // 3. IMPROVEMENT: Sarcastic Confetti
    showConfetti('sad');
    // 2. IMPROVEMENT: Earthquake on Draw
    document.body.classList.add('earthquake');
  } else {
    const randomMsg = winMessages[Math.floor(Math.random() * winMessages.length)];
    text.textContent = customMessage || `${result} Wins! ${randomMsg}`;
    if (result === 'X') stats.x++;
    if (result === 'O') stats.o++;
    if (result === 'X') checkAchievements(true); // Check achievements on player win
    
    // 1. IMPROVEMENT: Reactive AI Chat (End Game)
    if (mode.value === 'ai') triggerAIChat(result === 'X' ? 'losing' : 'winning');

    // Trigger the victory confetti!
    showConfetti();
  } 

  modal.classList.add("active"); // Activate the modal for both win and tie
  winSound.play();
  stats.games++;
  
  // Add to match history
  const historyEntry = {
      result: result,
      date: new Date().toLocaleString(),
      boardSize: boardSize
  };
  matchHistory.unshift(historyEntry); // Add to the beginning of the array
  if (matchHistory.length > 10) matchHistory.pop(); // Keep only the last 10 games
  localStorage.setItem("tttMatchHistory", JSON.stringify(matchHistory));

  saveLeaderboard();
  updateLeaderboardUI();
  updateMatchHistoryUI();

  // 3. IMPROVEMENT: Immersive Theme Finales
  document.body.classList.add(`win-effect-${currentTheme}`);
  setTimeout(() => document.body.classList.remove(`win-effect-${currentTheme}`), 3000);
}

  function replayLastGame() {
    if (history.length === 0) return;

    // Hide the modal and prepare the board for replay
    victoryModal.classList.remove("active");

    // FIX: Remove cinematic effects to fix alignment during replay
    boardElement.classList.remove('cinematic');
    document.body.classList.remove('game-over');
    document.body.classList.remove('wasted');
    document.body.classList.remove('earthquake');
    document.getElementById('playerAvatar').classList.remove('victory-dance');

    gameActive = false; // Disable interaction during replay
    board = Array(boardSize * boardSize).fill("");
    cells.forEach(c => { c.textContent = ""; c.className = "cell"; });
    statusText.textContent = "🎥 Replaying last match...";

    let moveIndex = 0;
    const replayInterval = setInterval(() => {
      if (moveIndex >= history.length) {
        clearInterval(replayInterval);
        statusText.textContent = "Replay finished!";
        // Show the modal again so the user can choose what to do next
        victoryModal.classList.add("active");
        return;
      }

      const boardIndex = history[moveIndex];
      const player = (moveIndex % 2 === 0) ? 'X' : 'O'; // Alternate players
      board[boardIndex] = player;
      cells[boardIndex].textContent = themes[currentTheme][player];
      cells[boardIndex].classList.add(player);
      moveSound.play();
      moveIndex++;
    }, 700); // 700ms delay between moves
  }

  function resetLeaderboard() {
    stats = { games: 0, x: 0, o: 0, draws: 0 };
    matchHistory = [];
    achievements = { firstWinOfDay: null };
    localStorage.removeItem("tttAchievements");
    localStorage.removeItem("tttMatchHistory");
    localStorage.removeItem("tttStats");
    // Also clear the UI
    updateMatchHistoryUI();
    saveLeaderboard();
    updateLeaderboardUI();
  }

  // ====== FUN EMOJI ANIMATION ======
  function popEmoji(p, e) {
    const emojisX = ["❌","😎","🔥","💥","💀","🤯","😜"];
    const emojisO = ["⭕","😂","🌟","💫","🥳","🍕","🎯"];
    const emojiSet = p === "X" ? emojisX : emojisO;

    const count = 5; // emojis per move
    for (let i = 0; i < count; i++) { // The 'e' parameter is now optional
      const emojiChar = emojiSet[Math.floor(Math.random() * emojiSet.length)];
      const emoji = document.createElement("div");
      emoji.className = "emoji-pop";
      emoji.textContent = emojiChar;
      
      // Use the event coordinates for the animation's starting point
      const startX = (e ? e.clientX : window.innerWidth / 2) + (Math.random() * 30 - 15);
      const startY = (e ? e.clientY : window.innerHeight / 2) + (Math.random() * 30 - 15);
      emoji.style.left = startX + "px";
      emoji.style.top = startY + "px";
      const rotation = Math.random() * 360;
      const scale = 0.8 + Math.random() * 0.5;
      emoji.style.transform = `rotate(${rotation}deg) scale(${scale})`;

      document.body.appendChild(emoji);

      const deltaX = (Math.random() - 0.5) * 100;
      const deltaY = -50 - Math.random() * 50;
      const deltaRotate = (Math.random() - 0.5) * 720;

      emoji.animate([
        { transform: `translate(0,0) rotate(${rotation}deg) scale(${scale})`, opacity: 1 },
        { transform: `translate(${deltaX}px, ${deltaY}px) rotate(${rotation + deltaRotate}deg) scale(${scale})`, opacity: 0 }
      ], {
        duration: 1000,
        easing: "ease-out"
      });

      setTimeout(() => emoji.remove(), 1000);
    }
  }

  function aiMove(){
    if(!gameActive) return;

    aiReason.classList.remove("ai-thinking");
    // Set a depth limit for the AI's search to prevent performance issues on larger boards.
    // A higher depth means a stronger but slower AI.
    boardElement.style.pointerEvents = 'auto'; // Re-enable board clicks after AI moves
    const depth = boardSize > 3 ? 4 : 8; // Deeper search for 3x3, shallower for 4x4

    const result = minimax(board, currentPlayer, 0, depth);
    updateAIConfidence(result.score);
    if(result.index !== undefined) {
      makeMove(result.index, currentPlayer);
      aiReason.textContent = ""; // Clear AI thinking message after move
      
      // 1. IMPROVEMENT: Reactive AI Chat (During Game)
      if (Math.random() > 0.7) triggerAIChat(result.score > 0 ? 'winning' : (result.score < 0 ? 'losing' : 'neutral'));
    } else {
      // This can happen in a tie state where AI has no moves
      endGame('tie');
      return; // IMPORTANT: Prevents checkGameOver from running again unnecessarily
    }
  }

  /**
   * Updates the AI confidence bar and text based on the minimax score.
   * @param {number} score - The score from the minimax calculation.
   */
  function updateAIConfidence(score) {
    // The parent 'analytics' div is used as the text container for the AI message.
    const aiConfidenceContainer = document.querySelector('#aiBar')?.closest('.analytics');
    if (!aiConfidenceContainer || !aiConfidenceBar) return;

    const confidenceMessages = {
      10: ["I'm about to win!", "Checkmate is near!", "Too easy."], // AI is winning
      0: ["An interesting challenge.", "A worthy opponent.", "The outcome is uncertain."], // Draw or neutral
      "-10": ["You got lucky...", "Don't get cocky!", "I see your plan..."] // Player is winning
    };
    
    const messages = confidenceMessages[score] || confidenceMessages[0];
    const randomMsg = messages[Math.floor(Math.random() * messages.length)];
    // Find or create a paragraph for the message
    let msgElement = aiConfidenceContainer.querySelector('p');
    if (!msgElement) {
        msgElement = document.createElement('p');
        aiConfidenceContainer.appendChild(msgElement);
    }
    msgElement.textContent = `🤖 ${randomMsg}`;

    // Update confidence bar
    let confidencePercent = 50;
    let barColor = "gold";
    if (score === 10) {
      confidencePercent = 100;
      barColor = "#22c55e"; // Green
    } else if (score === -10) {
      confidencePercent = 10;
      barColor = "#ef4444"; // Red
    }
    aiConfidenceBar.style.width = `${confidencePercent}%`;
    aiConfidenceBar.style.backgroundColor = barColor;
  }

  function undo(){
    if (!gameActive || history.length === 0) return;

    // In AI mode, undo both the player's and the AI's move if possible
    if (mode.value === 'ai' && history.length >= 2) {
      // Undo AI's move (O)
      const aiMoveIndex = history.pop();
      board[aiMoveIndex] = "";
      cells[aiMoveIndex].textContent = "";
      cells[aiMoveIndex].className = "cell";

      // Undo Player's move (X)
      const playerMoveIndex = history.pop();
      board[playerMoveIndex] = "";
      cells[playerMoveIndex].textContent = "";
      cells[playerMoveIndex].className = "cell";
      
      currentPlayer = "X"; // It's now the player's turn

    } else { // Standard undo for PvP or if only one move has been made
      const lastMoveIndex = history.pop();
      board[lastMoveIndex] = "";
      cells[lastMoveIndex].textContent = "";
      cells[lastMoveIndex].className = "cell";
      // Only switch player in PvP mode
      if (mode.value === 'pvp') {
        currentPlayer = (currentPlayer === "X") ? "O" : "X";
      }
    }

    // 4. IMPROVEMENT: Undo Shame
    if (bonkSound) {
        bonkSound.currentTime = 0;
        bonkSound.play();
        aiReason.textContent = "🤡 Undo? Really? Coward.";
    }

    statusText.textContent = `Player ${currentPlayer} Turn`;
  }

  // 1. ANIMATION: Yeet Reset
  function animatedReset() {
    // If board is empty, just reset normally
    if (!board.some(c => c !== "")) {
        reset();
        return;
    }
    
    // Send pieces flying
    cells.forEach(cell => {
        if (cell.textContent) {
            const tx = (Math.random() - 0.5) * 500 + 'px';
            const ty = (Math.random() - 0.5) * 500 + 'px';
            cell.style.setProperty('--tx', tx);
            cell.style.setProperty('--ty', ty);
            cell.classList.add('yeet-out');
        }
    });

    setTimeout(reset, 600);
  }

  function reset(){
    board = Array(boardSize * boardSize).fill("");
    history = [];
    gameActive = true;
    currentPlayer = "X";
    cells.forEach((c, i) => {
      const piece = board[i];
      c.textContent = piece ? themes[currentTheme][piece] : "";
      c.className = "cell";
      if (piece) c.classList.add(piece);
    });
    victoryModal.classList.remove("active");
    hintsLeft = 3;
    document.getElementById("hintCount").textContent = `Hints left: ${hintsLeft}`;
    statusText.textContent = `Player ${currentPlayer} Turn`;
    aiReason.textContent = "";
    clearInterval(timer);
    clearInterval(aiVsAiInterval);
    // Deactivate any active power-ups
    document.body.style.cursor = 'default';
    
    // Reset Improvements
    document.body.classList.remove('game-over');
    document.body.classList.remove('wasted');
    document.body.classList.remove('earthquake');
    document.getElementById('playerAvatar').classList.remove('victory-dance');
    boardElement.classList.remove('turn-x', 'turn-o');
    boardElement.classList.remove('cinematic'); // Reset camera
    boardElement.classList.add(`turn-${currentPlayer.toLowerCase()}`);

    // 1. IMPROVEMENT: AI Greeting
    if (mode.value === 'ai') setTimeout(() => triggerAIChat('greeting'), 500);

    // Remove winning line
    const winLine = boardElement.querySelector('.win-line');
    if (winLine) {
      winLine.remove();
    }

    // This should be the last thing to run to correctly start the timer for the new game
    resetTimer();
  }

  function resetTimer(){
    clearInterval(timer);
    // Check if toggle exists and is unchecked
    if(!isTimerActive) { 
      if(timerText) timerText.textContent = "";
      if(timerProgress) timerProgress.style.width = "0";
      return;
    }
    time = turnTimeLimit;
    if(timerText) timerText.textContent = `⏱ ${time}`;
    if(timerProgress) {
      timerProgress.style.width = "100%";
      timerProgress.style.backgroundColor = "#22c55e"; // Start Green
    }

    timer = setInterval(() => {
      time--;
      if(timerText) timerText.textContent = `⏱ ${time}`;
      
      if(timerProgress) {
        const percent = (time / turnTimeLimit) * 100;
        timerProgress.style.width = percent + "%";

        // Change color based on time remaining
        if (percent <= 20) timerProgress.style.backgroundColor = "#ef4444"; // Red
        else if (percent <= 50) timerProgress.style.backgroundColor = "#eab308"; // Yellow
        else timerProgress.style.backgroundColor = "#22c55e"; // Green
      }

      if(time <= 0){
        clearInterval(timer);
        const auto = randomMove();
        if(auto !== undefined && gameActive) makeMove(auto, currentPlayer);
      }
    }, 1000);
  }

  // ====== FIXED HINT FUNCTION ======
  hintBtn.addEventListener("click", () => {
    if(!gameActive || hintsLeft <= 0 || (mode.value === "ai" && currentPlayer === "O")) return;

    const emptyCells = board.map((v,i) => v === "" ? i : null).filter(v => v !== null);
    if(!emptyCells.length) return;

    let move = minimax(board, currentPlayer, 0, 5).index; // Use a limited depth for hints too
    if(move === undefined || board[move] !== "") move = emptyCells[Math.floor(Math.random() * emptyCells.length)];

    // 2. IMPROVEMENT: Smart Hint Analysis
    let hintReason = "Strategic placement";
    const opponent = currentPlayer === "X" ? "O" : "X";
    
    // Check if this move wins
    board[move] = currentPlayer;
    if (checkWinCondition(board, currentPlayer)) hintReason = "🏆 Go for the win!";
    board[move] = ""; // Undo

    // Check if this move blocks a loss
    if (hintReason === "Strategic placement") {
        board[move] = opponent;
        if (checkWinCondition(board, opponent)) hintReason = "🛡️ Block opponent's win!";
        board[move] = ""; // Undo
    }

    // Highlight hint first
    cells[move].classList.add("hint");
    
    // Show the smart reason
    const hintToast = document.createElement("div");
    hintToast.className = "hint-toast";
    hintToast.textContent = hintReason;
    cells[move].appendChild(hintToast);
    
    // Place move after 1.5s
    setTimeout(() => {
      cells[move].classList.remove("hint");
      hintToast.remove();
      makeMove(move, currentPlayer);
    }, 1500);

    hintsLeft--;
    document.getElementById("hintCount").textContent = `Hints left: ${hintsLeft}`;
  });

  function randomMove(){
    const empty = board.map((v,i) => v === "" ? i : null).filter(v => v !== null);
    return empty.length ? empty[Math.floor(Math.random()*empty.length)] : undefined;
  }

  // Helper for Smart Hints
  function checkWinCondition(tempBoard, player) {
    return winPatterns.some(pattern => {
      const first = tempBoard[pattern[0]];
      if (first === '') return false;
      return pattern.every(index => tempBoard[index] === player);
    });
  }

  function minimax(b, p, currentDepth, maxDepth){
    const boardCopy = [...b];
    const empty = boardCopy.map((v,i) => v === "" ? i : null).filter(v => v !== null);

    // The checkWin function needs to know who the current player is to evaluate Misere rules correctly
    const checkWin = (board, player) => {
      return winPatterns.some(pattern => {
        const first = board[pattern[0]];
        if (first === '') return false;
        return pattern.every(index => board[index] === first);
      });
    };

    // Misere Rule adjustment for Minimax
    const isMisere = rulesetSelect.value === 'misere';
    if (checkWin(boardCopy, 'X')) return { score: isMisere ? 10 : -10 }; // A win for X is bad for O in standard, but good in Misere
    if (checkWin(boardCopy, 'O')) return { score: isMisere ? -10 : 10 }; // A win for O is good for O in standard, but bad in Misere

    // Standard win checks
    if(empty.length === 0 || currentDepth >= maxDepth) return {score:0};

    const moves = [];
    for(const i of empty){
      boardCopy[i] = p;
      const score = minimax(boardCopy, p === "O" ? "X" : "O", currentDepth + 1, maxDepth).score;
      boardCopy[i] = ""; // Backtrack
      moves.push({index:i, score});
    }
    return p === "O"
      ? moves.reduce((a,b)=>a.score>b.score?a:b)
      : moves.reduce((a,b)=>a.score<b.score?a:b);
  }

  function saveLeaderboard(){
    localStorage.setItem("tttStats", JSON.stringify(stats));
  }

  function updateLeaderboardUI(){
    lbGames.textContent = stats.games;
    lbX.textContent = stats.x;
    lbO.textContent = stats.o;
    lbDraws.textContent = stats.draws;

    let leader;
    if(stats.x > stats.o) leader = {name:"Player X", wins: stats.x};
    else if(stats.o > stats.x) leader = {name: mode.value==="ai"?"AI":"Player O", wins: stats.o};
    else leader = {name:"Tie", wins: stats.x};

    leaderName.textContent = leader.name;
    leaderWins.textContent = leader.wins;
  }

  // 2. IMPROVEMENT: Dynamic Theme Sounds Helper
  function updateThemeSound(theme) {
    const sounds = {
        default: "https://actions.google.com/sounds/v1/cartoon/pop.ogg",
        space: "https://actions.google.com/sounds/v1/science_fiction/laser_gun_shot.ogg",
        food: "https://actions.google.com/sounds/v1/foley/bite.ogg",
        animals: "https://actions.google.com/sounds/v1/animals/cat_meow.ogg"
    };
    if (sounds[theme]) moveSound.src = sounds[theme];
  }

  function checkAchievements(isNewWin) {
    const today = new Date().toDateString();
    let newAchievement = false;

    // 1. First Win of the Day
    if (isNewWin && achievements.firstWinOfDay !== today) {
        achievements.firstWinOfDay = today;
        newAchievement = true;
        achievementSound.play();
    }

    // Update UI
    achievementsText.style.display = 'none'; // Hide the default text
    const firstWinBadge = document.getElementById('badge-first-win');
    if (achievements.firstWinOfDay && !firstWinBadge) {
        const badge = document.createElement('div');
        badge.id = 'badge-first-win';
        badge.className = 'achievement-badge';
        badge.textContent = '🏆 Daily Winner';
        badge.title = `First win on ${achievements.firstWinOfDay}`;
        achievementsCard.appendChild(badge);
    }

    if (newAchievement) localStorage.setItem("tttAchievements", JSON.stringify(achievements));
  }

  function updateMatchHistoryUI() {
    // Clear existing history except for the title
    historyPanel.innerHTML = '<h3>🕒 Match History</h3>';
    if (matchHistory.length === 0) {
        const p = document.createElement('p');
        p.textContent = 'No games played yet.';
        historyPanel.appendChild(p);
        return;
    }

    matchHistory.forEach(entry => {
        const p = document.createElement('p');
        let outcomeText = `Draw on ${entry.boardSize}x${entry.boardSize}`;
        if (entry.result !== 'tie') {
            outcomeText = `${entry.result} won on ${entry.boardSize}x${entry.boardSize}`;
        }
        p.textContent = `- ${outcomeText}`;
        historyPanel.appendChild(p);
    });
  }

  function handleChatSubmit(e) {
    if (e.key === 'Enter' && chatInput.value.trim() !== '') {
      const message = document.createElement('p');
      // In a real app, you'd distinguish between Player 1 and Player 2
      const playerName = currentPlayer === 'X' ? (pName.textContent || 'Player X') : 'Player O';
      message.innerHTML = `<strong>${playerName}:</strong> ${chatInput.value}`;
      chatMessages.appendChild(message);

      // Scroll to the latest message
      chatMessages.scrollTop = chatMessages.scrollHeight;
      chatInput.value = '';
    }
  }

  // 1. IMPROVEMENT: Reactive AI Chat System
  function triggerAIChat(category) {
    const now = Date.now();
    if (now - lastAIChatTime < 3000) return; // Don't spam (wait 3s)
    lastAIChatTime = now;

    const messages = {
        greeting: ["Prepare to lose, human!", "I have calculated every outcome.", "Good luck, you'll need it.", "Systems online. Ready to dominate."],
        winning: ["Checkmate is inevitable.", "Is that the best you can do?", "My algorithms are superior.", "Too easy."],
        losing: ["Impossible!", "My calculations were... off.", "You got lucky.", "Do not get cocky, human."],
        neutral: ["Interesting move.", "Calculating...", "I am watching you.", "A stalemate is unacceptable."],
        draw: ["A draw? Acceptable.", "You are equally matched... for now."]
    };

    const msgList = messages[category] || messages['neutral'];
    const msg = msgList[Math.floor(Math.random() * msgList.length)];

    const messageEl = document.createElement('p');
    messageEl.innerHTML = `<strong>🤖 AI:</strong> ${msg}`;
    messageEl.style.color = "#ef4444"; // AI text color
    chatMessages.appendChild(messageEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // 1. IMPROVEMENT: Voice Commentary Trigger
    if (isVoiceActive) speak(msg);
  }

  // Helper: Text-to-Speech
  function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Stop previous speech
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    // Try to find a good English voice
    const preferredVoice = voices.find(v => v.name.includes("Google") || v.name.includes("English"));
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 1.1; utterance.pitch = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  // ====== AVATAR FUNCTIONS ======
  function openAvatarModal() {
    const avatars = ['🤖', '🧑‍🚀', '🦸', '🕵️', '🧙', '🧛', '🧟', '👽'];
    avatarSelection.innerHTML = ''; // Clear previous avatars
    avatars.forEach(avatar => {
      const avatarBtn = document.createElement('button');
      avatarBtn.className = 'avatar-choice';
      avatarBtn.textContent = avatar;
      avatarBtn.addEventListener('click', () => {
        selectAvatar(avatar);
      });
      avatarSelection.appendChild(avatarBtn);
    });
    avatarModal.style.display = 'flex';
  }

  function selectAvatar(avatar) {
    playerAvatar.textContent = avatar; // Use textContent for emoji avatars
    playerAvatar.style.fontSize = '30px'; // Make emoji bigger
    playerAvatar.src = ''; // Clear src if we are using emoji
    avatarModal.style.display = 'none';
  }

  // ====== FUN FACTS & TIPS FUNCTION ======
  function startFunFacts() {
    const facts = [
      "The first known version of Tic-Tac-Toe was played in the Roman Empire, around the first century BC.",
      "It was called 'Terni Lapilli' (three pebbles at a time) and players used pebbles on a grid.",
      "The number of possible unique game combinations in a 3x3 Tic-Tac-Toe is 255,168.",
      "Player X can force a win or a draw if they play optimally.",
      "The first player (X) has 3 possible opening moves on a 3x3 board that are unique (corner, edge, center).",
      "A perfect game of Tic-Tac-Toe always results in a draw.",
      "Tip: Always play in the center square if it's available. It gives you the most opportunities to win.",
      "Tip: If your opponent takes the center, take a corner to block them and set up your own win.",
      "The name 'Tic-Tac-Toe' was first used in the 20th century."
    ];

    setInterval(() => {
      const randomIndex = Math.floor(Math.random() * facts.length);
      funFactText.textContent = facts[randomIndex];
    }, 15000); // Change fact every 15 seconds
  }

  // ====== SPLASH SCREEN ENHANCEMENTS ======
  function setupSplashScreen() {
    // 1. Interactive & Randomized Welcome Messages
    const splashTitle = document.getElementById('splashTitle');
    const welcomeMessages = [
      "Ready to Play, Champ?",
      "Let the Games Begin!",
      "Welcome to the Arena!",
      "Think You Can Win?",
      "Your Challenge Awaits!",
      "Show Us Your Moves!"
    ];
    const randomMessage = `🎮 ${welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)]} 🎮`;
    splashTitle.innerHTML = ''; // Clear the title to rebuild it
    randomMessage.split('').forEach(char => {
        const span = document.createElement('span');
        span.className = 'splash-title-char';
        span.textContent = char === ' ' ? '\u00A0' : char; // Use non-breaking space for spaces
        // Add sound effect on hover
        span.addEventListener('mouseover', () => {
          if (hoverSound) {
            hoverSound.currentTime = 0; // Rewind to start in case of rapid hovers
            hoverSound.play();
          }
        });
        splashTitle.appendChild(span);
    });

    // 2. Funny, Randomized Placeholders
    const funnyPlaceholders = [
        "Enter your epic gamer tag...",
        "Who dares challenge the AI?",
        "Your legend begins here...",
        "Name your champion!",
        "Are you 'The One'?"
    ];
    const setRandomPlaceholder = () => playerNameInput.placeholder = funnyPlaceholders[Math.floor(Math.random() * funnyPlaceholders.length)];
    setRandomPlaceholder(); // Set one immediately
    placeholderInterval = setInterval(setRandomPlaceholder, 4000); // Change it every 4 seconds

    // 2. Animated Background Icons
    const bgContainer = document.getElementById('splashBgIcons');
    const icons = ['X', 'O', '🚀', '🍕', '🐱', '🏆', '🌟', '🔥', '🤖'];
    for (let i = 0; i < 9; i++) {
      const icon = document.createElement('div');
      icon.className = 'splash-icon';
      icon.textContent = icons[Math.floor(Math.random() * icons.length)];
      // Make the icon interactive
      icon.addEventListener('click', () => {
        if (hoverSound) {
          hoverSound.currentTime = 0;
          hoverSound.play();
        }
        icon.classList.add('poof');
        setTimeout(() => icon.remove(), 300);
      });
      bgContainer.appendChild(icon);
    }

    // 5. IMPROVEMENT: Avatar Selection on Splash
    const splashAvatarContainer = document.getElementById('splashAvatarContainer');
    if (splashAvatarContainer) {
      const avatars = ['🤖', '👽', '👾', '🦄', '🐲'];
      avatars.forEach(av => {
        const span = document.createElement('span');
        span.className = 'splash-avatar-option';
        span.textContent = av;
        if (av === splashSelectedAvatar) span.classList.add('selected');
        
        span.addEventListener('click', () => {
          document.querySelectorAll('.splash-avatar-option').forEach(el => el.classList.remove('selected'));
          span.classList.add('selected');
          splashSelectedAvatar = av;
          hoverSound.currentTime = 0;
          hoverSound.play();
        });
        splashAvatarContainer.appendChild(span);
      });
    }

    // 6. IMPROVEMENT: Load Saved Name & Typing Sounds
    const savedName = localStorage.getItem("tttPlayerName");
    if (savedName) playerNameInput.value = savedName;

    playerNameInput.addEventListener('input', () => {
       // Play faint typing sound (reusing hover sound at low volume)
       const typeSound = hoverSound.cloneNode();
       typeSound.volume = 0.2;
       typeSound.play().catch(() => {}); // Catch errors if user hasn't interacted yet
    });

    // 1. IMPROVEMENT: Dynamic Time-Based Greeting
    const hour = new Date().getHours();
    let greeting = "Welcome, Challenger!";
    if (hour < 12) greeting = "🌅 Good Morning, Challenger!";
    else if (hour < 18) greeting = "☀️ Good Afternoon, Challenger!";
    else greeting = "🌙 Good Evening, Challenger!";
    if (splashGreeting) splashGreeting.textContent = greeting;

    // 2. IMPROVEMENT: Magical Mouse Trail
    splash.addEventListener('mousemove', (e) => {
      if (Math.random() > 0.1) return; // Don't create too many
      const sparkle = document.createElement('div');
      sparkle.className = 'mouse-sparkle';
      sparkle.style.left = e.clientX + 'px';
      sparkle.style.top = e.clientY + 'px';
      splash.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 800);

      // 5. IMPROVEMENT: 3D Holographic Tilt
      if (splashContent) {
        const x = (window.innerWidth / 2 - e.clientX) / 30;
        const y = (window.innerHeight / 2 - e.clientY) / 30;
        splashContent.style.transform = `rotateX(${y}deg) rotateY(${-x}deg)`;
      }
    });

    // 3. IMPROVEMENT: Power Mode Typing & 4. Secret Names
    playerNameInput.addEventListener('input', (e) => {
      const val = playerNameInput.value;
      
      // Power Mode Particles
      const rect = playerNameInput.getBoundingClientRect();
      const particle = document.createElement('div');
      particle.className = 'power-particle';
      particle.textContent = ['✨', '🔥', '⚡', '⭐'][Math.floor(Math.random() * 4)];
      particle.style.left = (rect.left + Math.random() * rect.width) + 'px';
      particle.style.top = rect.top + 'px';
      particle.style.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
      document.body.appendChild(particle);
      setTimeout(() => particle.remove(), 800);

      // Input Glow
      playerNameInput.style.borderColor = `hsl(${Math.random() * 360}, 70%, 60%)`;
      playerNameInput.style.boxShadow = `0 0 15px hsl(${Math.random() * 360}, 70%, 60%)`;

      // 4. Secret Name Easter Eggs
      if (val.toLowerCase() === 'thanos') {
        document.body.style.transition = 'filter 2s';
        document.body.style.filter = 'grayscale(1) contrast(1.2)';
        setTimeout(() => { document.body.style.filter = ''; }, 3000);
      }
      if (val.toLowerCase() === 'gemini') {
        splashSelectedAvatar = '✨';
        // Highlight the avatar container to show something happened
        const container = document.getElementById('splashAvatarContainer');
        if(container) {
            container.innerHTML = '<span class="splash-avatar-option selected" style="font-size:3rem">✨</span>';
        }
      }
    });

    // 1. IMPROVEMENT: Player Rank Badge
    if (splashRank) {
      const totalWins = stats.x + stats.o; // Simple logic: total wins
      let rank = "🐣 Rookie";
      if (totalWins > 5) rank = "🥉 Amateur";
      if (totalWins > 15) rank = "🥈 Pro";
      if (totalWins > 30) rank = "🥇 Veteran";
      if (totalWins > 50) rank = "🏆 Legend";
      if (totalWins > 100) rank = "👑 Godlike";
      splashRank.textContent = `Current Rank: ${rank}`;
    }

    // 2. IMPROVEMENT: Randomize Identity Button
    if (randomizeIdentityBtn) {
      randomizeIdentityBtn.addEventListener('click', () => {
        const funnyNames = ["PixelNinja", "GlitchMaster", "CodeWizard", "TicTacToad", "LazyPanda", "CyberPunk", "NoobSlayer", "VictoryRoyale"];
        const randomName = funnyNames[Math.floor(Math.random() * funnyNames.length)];
        playerNameInput.value = randomName;
        
        // Random Avatar
        const avatarOptions = document.querySelectorAll('.splash-avatar-option');
        if (avatarOptions.length > 0) {
          const randomAvatar = avatarOptions[Math.floor(Math.random() * avatarOptions.length)];
          randomAvatar.click(); // Trigger the click logic
        }
        
        // Play sound
        if (hoverSound) {
            hoverSound.currentTime = 0;
            hoverSound.play();
        }
      });
    }

    // 5. IMPROVEMENT: Splash Music Toggle
    if (splashMusicBtn) {
      splashMusicBtn.addEventListener('click', () => {
        // Toggle the main music checkbox
        if (musicToggle) musicToggle.click();
        splashMusicBtn.textContent = musicToggle.checked ? "🔊" : "🔇";
      });
    }
  }

  // ===== Confetti Function (moved inside DOMContentLoaded listener) =====
  function showConfetti(type = 'happy') {
    const happyEmojis = ["🎉","✨","💥","🥳","🔥","💫","🌟"];
    const sadEmojis = ["😐", "💤", "🏳️", "💩", "🤡", "🕸️"];
    const emojis = type === 'happy' ? happyEmojis : sadEmojis;
    
    for (let i = 0; i < 50; i++) {
      const conf = document.createElement("div");
      conf.textContent = emojis[Math.floor(Math.random()*emojis.length)];
      conf.style.position = "absolute";
      conf.style.left = Math.random()*window.innerWidth + "px";
      conf.style.top = "-50px";
      conf.style.fontSize = (10 + Math.random()*20) + "px";
      conf.style.opacity = Math.random();
      conf.style.pointerEvents = "none";
      conf.style.transform = `rotate(${Math.random()*360}deg)`;
      // confettiContainer is now defined at the top of the script
      document.getElementById("confettiContainer").appendChild(conf);

      const fallDuration = 2000 + Math.random()*2000;
      conf.animate([
        { transform:`translateY(0) rotate(0deg)`, opacity: conf.style.opacity },
        { transform:`translateY(${window.innerHeight + 50}px) rotate(${Math.random()*720}deg)`, opacity:0 }
      ], {
        duration: fallDuration,
        easing: "ease-out"
      });

      setTimeout(() => conf.remove(), fallDuration);
    }
  }

  // ====== UI ENHANCEMENT FUNCTION ======
  function setupFunnyUI() {
    // 1. Inject "High Level" CSS for visible, fun buttons
    if (!document.getElementById('fun-css')) {
      const style = document.createElement('style');
      style.id = 'fun-css';
      style.innerHTML = `
        .epic-btn {
          background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 50px;
          font-weight: 800;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          box-shadow: 0 4px 15px rgba(124, 58, 237, 0.4);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }
        .epic-btn:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 8px 25px rgba(124, 58, 237, 0.6);
          background: linear-gradient(135deg, #4f46e5 0%, #9333ea 100%);
        }
        .epic-btn:active {
          transform: translateY(1px) scale(0.98);
        }
        .epic-btn::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: rgba(255,255,255,0.2);
          transform: rotate(45deg) translateY(-100%);
          transition: transform 0.5s;
        }
        .epic-btn:hover::after {
          transform: rotate(45deg) translateY(100%);
        }
        .fun-select {
          background-color: #fff;
          color: #4f46e5;
          border: 2px solid #4f46e5;
          padding: 10px 30px 10px 15px;
          border-radius: 12px;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          appearance: none;
          -webkit-appearance: none;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234f46e5' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
          background-repeat: no-repeat;
          background-position: right 8px center;
          background-size: 16px;
          box-shadow: 4px 4px 0px #a5b4fc;
          transition: all 0.2s ease;
        }
        .fun-select:hover {
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0px #a5b4fc;
        }
        .fun-select:active {
          transform: translate(2px, 2px);
          box-shadow: 0px 0px 0px #a5b4fc;
        }
        .warp-out {
          animation: warpOut 0.5s cubic-bezier(0.55, 0.085, 0.68, 0.53) forwards;
          will-change: opacity, transform;
        }
        @keyframes warpOut {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.1) translateY(-20px); }
        }
        .game-entrance {
          animation: gameEnter 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          will-change: transform, opacity;
        }
        @keyframes gameEnter {
          0% { opacity: 0; transform: scale(0.9) translateY(30px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        /* 2. IMPROVEMENT: Smart Hint Toast */
        .hint-toast {
            position: absolute; top: -30px; left: 50%; transform: translateX(-50%);
            background: #22c55e; color: white; padding: 4px 8px; border-radius: 4px;
            font-size: 12px; white-space: nowrap; z-index: 10; font-weight: bold;
            animation: floatUp 0.5s ease-out;
        }
        @keyframes floatUp { from { opacity:0; transform:translate(-50%, 10px); } to { opacity:1; transform:translate(-50%, 0); } }
        
        /* 3. IMPROVEMENT: Theme Finales */
        body.win-effect-space .main-dashboard { animation: spaceWin 1.5s ease-in-out; }
        @keyframes spaceWin { 0% { transform: scale(1); filter: hue-rotate(0deg); } 50% { transform: scale(1.05) rotate(2deg); filter: hue-rotate(90deg) brightness(1.2); } 100% { transform: scale(1); } }
        
        body.win-effect-nightmare .main-dashboard { animation: glitchWin 0.5s infinite; }
        @keyframes glitchWin { 0% { transform: translate(0); } 20% { transform: translate(-5px, 5px) skewX(10deg); filter: invert(1); } 40% { transform: translate(5px, -5px); } 60% { transform: translate(-5px, -5px) skewX(-10deg); filter: invert(0); } 100% { transform: translate(0); } }
        
        body.win-effect-food .main-dashboard { animation: jellyWin 1s infinite; }
        @keyframes jellyWin { 0%,100% { transform: scale(1, 1); } 25% { transform: scale(0.95, 1.05); } 50% { transform: scale(1.05, 0.95); } }

        /* NEW ANIMATIONS */
        @keyframes yeet {
          0% { transform: scale(1) rotate(0deg); opacity: 1; }
          100% { transform: scale(0) rotate(720deg) translate(var(--tx), var(--ty)); opacity: 0; }
        }
        .yeet-out {
          animation: yeet 0.6s cubic-bezier(0.68, -0.55, 0.27, 1.55) forwards;
          pointer-events: none;
        }

        .glitch-cell {
          animation: glitch-anim 0.2s infinite;
          background-color: #ff00ff !important;
          box-shadow: inset 0 0 20px #00ffff;
        }
        
        .energy-beam {
          background: linear-gradient(90deg, #fff, #00ffff, #fff);
          background-size: 200% 100%;
          animation: beam-pulse 0.5s linear infinite;
          box-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff;
          z-index: 100;
        }
        @keyframes beam-pulse { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
      `;
      document.head.appendChild(style);
    }

    // Apply epic class to buttons
    const buttonsToEnhance = [restartBtn, hintBtn, undoBtn, resetStatsBtn, suddenDeathToggleBtn, timerToggleBtn, voiceToggleBtn, fogToggleBtn, playAgainBtn, rematchBtn, document.getElementById("shareBtn"), replayBtn];
    buttonsToEnhance.forEach(btn => {
      if(btn) btn.classList.add('epic-btn');
    });

    // Apply fun-select class to dropdowns
    const selectsToEnhance = [mode, boardSizeSelect, aiPersonality, rulesetSelect, themeSelect, document.getElementById("difficultySelect"), document.getElementById("pieceSelect")];
    selectsToEnhance.forEach(sel => {
      if (sel) sel.classList.add('fun-select');
    });

    // Update button texts with emojis
    if (restartBtn) restartBtn.innerHTML = '💀 Rage Quit';
    if (hintBtn) hintBtn.innerHTML = '🧠 Big Brain Move';
    if (undoBtn) undoBtn.innerHTML = '⏪ Time Warp';
    if (resetStatsBtn) resetStatsBtn.innerHTML = '🗑️ Shred Evidence';

    // Update select options for game mode
    const modeOptions = mode.querySelectorAll('option');
    modeOptions.forEach(opt => {
      if (opt.value === 'pvp') opt.textContent = '⚔️ 1v1 Me Bro';
      if (opt.value === 'ai') opt.textContent = '👤 vs 🤖 Man vs Machine';
      if (opt.value === 'aivsai') opt.textContent = '🍿 Watch Bots Fight';
    });

    // Update select options for board size
    const boardSizeOptions = boardSizeSelect.querySelectorAll('option');
    boardSizeOptions.forEach(opt => {
      if (opt.value === '3') opt.textContent = '👶 Noob (3x3)';
      if (opt.value === '4') opt.textContent = '😎 Pro (4x4)';
      if (opt.value === '5') opt.textContent = '🤯 God Mode (5x5)';
    });

    // Update select options for AI personality
    const aiPersonalityOptions = aiPersonality.querySelectorAll('option');
    aiPersonalityOptions.forEach(opt => {
      if (opt.value === 'friendly') opt.textContent = '🍼 Baby Mode (Easy)';
      if (opt.value === 'medium') opt.textContent = '🧠 Big Brain (Medium)';
      if (opt.value === 'impossible') opt.textContent = '💀 Emotional Damage (Hard)';
    });

    // Update select options for Ruleset
    if (rulesetSelect) {
      const rulesOptions = rulesetSelect.querySelectorAll('option');
      rulesOptions.forEach(opt => {
        if (opt.value === 'standard') opt.textContent = '📜 Standard Rules';
        if (opt.value === 'misere') opt.textContent = '😵 Don\'t Win! (Misere)';
      });
    }

    // Update select options for Theme
    if (themeSelect) {
      const themeOptions = themeSelect.querySelectorAll('option');
      themeOptions.forEach(opt => {
        if (opt.value === 'default') opt.textContent = '❌⭕ Classic';
        if (opt.value === 'space') opt.textContent = '🚀 Galactic War';
        if (opt.value === 'food') opt.textContent = '🍔 Food Fight';
        if (opt.value === 'animals') opt.textContent = '🐶 Pet Battle';
        if (opt.value === 'nightmare') opt.textContent = '👹 Nightmare Fuel';
      });
    }

    // Update text for toggle buttons
    if (suddenDeathToggleBtn) {
        suddenDeathToggleBtn.innerHTML = isSuddenDeathActive ? '💀 Chaos Mode: ON' : '💀 Chaos Mode: OFF';
    }
    if (timerToggleBtn) {
        timerToggleBtn.innerHTML = isTimerActive ? '⏱️ Panic Mode: ON' : '⏱️ Panic Mode: OFF';
    }
  }

  // ====== BACKGROUND ANIMATION ======
  function createFloatingBackground() {
    const ul = document.createElement('ul');
    ul.className = 'circles';
    // Create 10 moving items
    for(let i = 0; i < 10; i++) {
      ul.appendChild(document.createElement('li'));
    }
    document.body.appendChild(ul);
  }

  // ====== EYES ANIMATION ======
  function createTrackingEyes() {
    const eyesContainer = document.createElement('div');
    eyesContainer.id = 'eyes-container';
    eyesContainer.innerHTML = `
      <div class="eye"><div class="pupil"></div></div>
      <div class="eye"><div class="pupil"></div></div>
    `;
    if (boardElement && boardElement.parentNode) {
      boardElement.parentNode.insertBefore(eyesContainer, boardElement);
    } else {
      document.body.appendChild(eyesContainer);
    }

    // Inject CSS for eyes
    const style = document.getElementById('fun-css') || document.createElement('style');
    if (!style.id) {
        style.id = 'fun-css';
        document.head.appendChild(style);
    }
    
    style.innerHTML += `
      #eyes-container {
        display: flex;
        justify-content: center;
        gap: 10px;
        margin-bottom: 15px;
        pointer-events: none;
      }
      .eye {
        width: 40px;
        height: 40px;
        background: white;
        border-radius: 50%;
        border: 3px solid #333;
        position: relative;
        overflow: hidden;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: blink 4s infinite ease-in-out;
      }
      .pupil {
        width: 14px;
        height: 14px;
        background: black;
        border-radius: 50%;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }
      @keyframes blink {
        0%, 48%, 52%, 100% { transform: scaleY(1); }
        50% { transform: scaleY(0.1); }
      }
    `;

    document.addEventListener('mousemove', (e) => {
      const eyes = document.querySelectorAll('.eye');
      eyes.forEach(eye => {
        const rect = eye.getBoundingClientRect();
        const eyeCenterX = rect.left + rect.width / 2;
        const eyeCenterY = rect.top + rect.height / 2;
        
        const angle = Math.atan2(e.clientY - eyeCenterY, e.clientX - eyeCenterX);
        const distance = Math.min(
          rect.width / 4, 
          Math.hypot(e.clientX - eyeCenterX, e.clientY - eyeCenterY)
        );
        
        const pupil = eye.querySelector('.pupil');
        const pupilX = Math.cos(angle) * distance;
        const pupilY = Math.sin(angle) * distance;
        
        pupil.style.transform = `translate(calc(-50% + ${pupilX}px), calc(-50% + ${pupilY}px))`;
      });
    });
  }
});
