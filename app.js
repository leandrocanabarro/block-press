(function () {
  "use strict";

  const { COLS, ROWS, HIDDEN_ROWS, SHAPES, TetrisEngine } = window.TetrisEngine;
  const colors = {
    I: "#168bd0",
    J: "#253db6",
    L: "#f06432",
    O: "#c5e33b",
    S: "#78b72e",
    T: "#6c48bd",
    Z: "#d83e38"
  };
  const copy = {
    pt: {
      languageLabel: "Idioma",
      eyebrow: "A PRÓXIMA IMPRESSÃO É SUA", titleLineOne: "COMPONHA.", titleLineTwo: "SOLTE.",
      introNote: "Uma peça por vez. Encaixe as formas, limpe as linhas e mantenha a prensa em movimento.",
      pressLabel: "PRENSA", ready: "PRONTA", playing: "EM MOVIMENTO", paused: "PAUSADA", gameOver: "FIM DE JOGO",
      boardSpec: "10 COLUNAS / 20 LINHAS", hold: "RESERVA", holdHint: "Pressione H para guardar",
      level: "NÍVEL", lines: "LINHAS", score: "PONTOS", best: "RECORDE", next: "NA SEQUÊNCIA",
      boardCaption: "FORMA EM PROGRESSO",
      tSpin: "T-SPIN", tSpinMini: "T-SPIN MINI", fourLines: "4 LINHAS",
      combo: "COMBO", backToBack: "SEGUIDO", lineOne: "LINHA", lineMany: "LINHAS",
      keyboardHint: "← → MOVER <span>/</span> ↑ GIRAR <span>/</span> ↓ DESCER · SEGURE PARA SOLTAR <span>/</span> H RESERVA <span>/</span> P PAUSAR",
      start: "JOGAR", pause: "PAUSAR", resume: "RETOMAR", restart: "RECOMEÇAR", drop: "SOLTAR",
      soundOn: "SOM: LIGADO", soundOff: "SOM: DESLIGADO", muteSound: "Desativar som", enableSound: "Ativar som",
      soundError: "O áudio não está disponível neste navegador.",
      left: "ESQUERDA", right: "DIREITA", down: "DESCER", rotate: "GIRAR",
      startIndex: "FOLHA 01 / EM ESPERA", pauseIndex: "FOLHA 01 / PAUSADA", overIndex: "FOLHA 01 / FINALIZADA",
      startTitle: "A prensa está pronta.", startText: "Encaixe cada peça. Complete uma linha para puxar a próxima prova.",
      pauseTitle: "Em pausa.", pauseText: "A próxima peça espera por você.",
      overTitle: "Prova concluída.", overText: "Pontuação final: {score}. Mais uma rodada?",
      overlayStart: "COMEÇAR A JOGAR", overlayResume: "VOLTAR AO JOGO", overlayRestart: "NOVA RODADA",
      footerNote: "FEITO PARA A PRÓXIMA JOGADA", storageError: "O recorde local não está disponível neste navegador.",
      boardAria: "Tabuleiro do Block Press. Use as setas esquerda e direita para mover, cima para girar e baixo para descer; segure baixo para soltar. H guarda a peça e P pausa o jogo.",
      holdAria: "Peça guardada", nextAria: "Próximas três peças",
      actionNames: { left: "Mover para a esquerda", right: "Mover para a direita", down: "Descer peça", rotateCCW: "Girar para a esquerda", rotateCW: "Girar para a direita", hold: "Guardar peça", drop: "Soltar peça", pause: "Pausar jogo" }
    },
    en: {
      languageLabel: "Language",
      eyebrow: "THE NEXT IMPRESSION IS YOURS", titleLineOne: "COMPOSE.", titleLineTwo: "RELEASE.",
      introNote: "One piece at a time. Fit the shapes, clear the lines, and keep the press moving.",
      pressLabel: "PRESS", ready: "READY", playing: "IN MOTION", paused: "PAUSED", gameOver: "GAME OVER",
      boardSpec: "10 COLUMNS / 20 ROWS", hold: "HOLD", holdHint: "Press H to hold",
      level: "LEVEL", lines: "LINES", score: "SCORE", best: "BEST", next: "UP NEXT",
      boardCaption: "FORM IN PROGRESS",
      tSpin: "T-SPIN", tSpinMini: "T-SPIN MINI", fourLines: "4 LINES",
      combo: "COMBO", backToBack: "BACK-TO-BACK", lineOne: "LINE", lineMany: "LINES",
      keyboardHint: "← → MOVE <span>/</span> ↑ ROTATE <span>/</span> ↓ DOWN · HOLD TO DROP <span>/</span> H HOLD <span>/</span> P PAUSE",
      start: "PLAY", pause: "PAUSE", resume: "RESUME", restart: "RESTART", drop: "DROP",
      soundOn: "SOUND: ON", soundOff: "SOUND: OFF", muteSound: "Mute sound", enableSound: "Enable sound",
      soundError: "Audio is unavailable in this browser.",
      left: "LEFT", right: "RIGHT", down: "DOWN", rotate: "ROTATE",
      startIndex: "SHEET 01 / ON STANDBY", pauseIndex: "SHEET 01 / PAUSED", overIndex: "SHEET 01 / COMPLETE",
      startTitle: "The press is ready.", startText: "Fit each piece. Complete a line to pull the next proof.",
      pauseTitle: "On pause.", pauseText: "The next piece is waiting for you.",
      overTitle: "Proof complete.", overText: "Final score: {score}. One more round?",
      overlayStart: "START PLAYING", overlayResume: "RETURN TO GAME", overlayRestart: "NEW ROUND",
      footerNote: "MADE FOR THE NEXT MOVE", storageError: "Local records are unavailable in this browser.",
      boardAria: "Block Press board. Use left and right arrows to move, up to rotate, and down to descend; hold down to drop. H holds the piece and P pauses the game.",
      holdAria: "Held piece", nextAria: "Next three pieces",
      actionNames: { left: "Move left", right: "Move right", down: "Drop piece one row", rotateCCW: "Rotate counterclockwise", rotateCW: "Rotate clockwise", hold: "Hold piece", drop: "Hard drop", pause: "Pause game" }
    }
  };

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const nextPreviewCount = 3;
  const nextRowHeight = 60;
  const board = document.getElementById("game-board");
  board.width = 320 * pixelRatio;
  board.height = 640 * pixelRatio;
  const holdCanvas = document.getElementById("hold-canvas");
  holdCanvas.width = 160 * pixelRatio;
  holdCanvas.height = 112 * pixelRatio;
  const nextCanvas = document.getElementById("next-canvas");
  nextCanvas.width = 160 * pixelRatio;
  nextCanvas.height = nextRowHeight * nextPreviewCount * pixelRatio;
  const boardContext = board.getContext("2d");
  const holdContext = holdCanvas.getContext("2d");
  const nextContext = nextCanvas.getContext("2d");
  boardContext.scale(pixelRatio, pixelRatio);
  holdContext.scale(pixelRatio, pixelRatio);
  nextContext.scale(pixelRatio, pixelRatio);
  const elements = {
    language: document.getElementById("language-select"),
    sound: document.getElementById("sound-button"),
    soundNotice: document.getElementById("sound-notice"),
    phase: document.getElementById("phase-label"),
    start: document.getElementById("start-button"),
    overlay: document.getElementById("board-overlay"),
    overlayIndex: document.getElementById("overlay-index"),
    overlayTitle: document.getElementById("overlay-title"),
    overlayCopy: document.getElementById("overlay-copy"),
    overlayButton: document.getElementById("overlay-button"),
    overlayButtonLabel: document.getElementById("overlay-button-label"),
    score: document.getElementById("score-value"),
    best: document.getElementById("best-value"),
    lines: document.getElementById("lines-value"),
    level: document.getElementById("level-value"),
    event: document.getElementById("event-label"),
    storage: document.getElementById("storage-note")
  };
  let language = "pt";
  let phase = "ready";
  let bestScore = 0;
  let storageAvailable = true;
  let clearAt = 0;
  let clearLines = 0;
  let gravityClock = 0;
  let previousFrame = 0;
  let lastShownEvent = null;
  let soundEnabled = true;
  let audioContext = null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const engine = new TetrisEngine();

  function t(key) {
    return copy[language][key];
  }

  function updateSoundControl() {
    elements.sound.textContent = t(soundEnabled ? "soundOn" : "soundOff");
    elements.sound.setAttribute("aria-label", t(soundEnabled ? "muteSound" : "enableSound"));
    elements.sound.setAttribute("aria-pressed", String(soundEnabled));
    if (!elements.soundNotice.hidden) elements.soundNotice.textContent = t("soundError");
  }

  function soundUnavailable() {
    soundEnabled = false;
    elements.soundNotice.hidden = false;
    updateSoundControl();
  }

  function playSound(kind) {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        soundUnavailable();
        return;
      }
      if (!audioContext) audioContext = new AudioContext();
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(soundUnavailable);
      }
      const frequencies = { start: 440, turn: 520, hold: 330, drop: 160, clear: 660, over: 110 };
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.type = kind === "clear" ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(frequencies[kind], now);
      if (kind === "clear") {
        oscillator.frequency.exponentialRampToValueAtTime(1400, now + 0.1);
        oscillator.frequency.exponentialRampToValueAtTime(900, now + 0.24);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.055, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      } else {
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      }
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + (kind === "clear" ? 0.24 : 0.12));
    } catch (error) {
      soundUnavailable();
    }
  }

  function setLanguage(nextLanguage) {
    language = nextLanguage === "en" ? "en" : "pt";
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
    elements.language.value = language;
    elements.language.setAttribute("aria-label", t("languageLabel"));
    updateSoundControl();
    for (const element of document.querySelectorAll("[data-l10n]")) {
      const key = element.dataset.l10n;
      if (copy[language][key]) element.innerHTML = copy[language][key];
    }
    for (const button of document.querySelectorAll("[data-action]")) {
      const action = button.dataset.action;
      button.setAttribute("aria-label", copy[language].actionNames[action]);
    }
    board.setAttribute("aria-label", t("boardAria"));
    holdCanvas.setAttribute("aria-label", t("holdAria"));
    nextCanvas.setAttribute("aria-label", t("nextAria"));
    updateHud();
    updateOverlay();
    drawPreviews();
    try {
      localStorage.setItem("blockpress-language", language);
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
      showStorageError();
    }
  }

  function showStorageError() {
    elements.storage.hidden = false;
    elements.storage.textContent = t("storageError");
  }

  function formatEvent(event) {
    const parts = [];
    if (event.spin) parts.push(t(event.spin === "mini" ? "tSpinMini" : "tSpin"));
    else if (event.lines === 4) parts.push(t("fourLines"));
    else if (event.lines > 0) {
      parts.push(`${event.lines} ${t(event.lines === 1 ? "lineOne" : "lineMany")}`);
    }
    if (event.combo > 0) parts.push(`${t("combo")} ${event.combo}`);
    if (event.backToBack) parts.push(t("backToBack"));
    return parts.join(" · ");
  }

  function loadPreferences() {
    try {
      const savedLanguage = localStorage.getItem("blockpress-language");
      bestScore = Number(localStorage.getItem("blockpress-best")) || 0;
      if (savedLanguage === "en" || savedLanguage === "pt") language = savedLanguage;
    } catch (error) {
      storageAvailable = false;
      showStorageError();
    }
    elements.language.value = language;
    setLanguage(language);
  }

  function saveBest() {
    if (engine.score <= bestScore) return;
    bestScore = engine.score;
    if (storageAvailable) {
      try {
        localStorage.setItem("blockpress-best", String(bestScore));
      } catch (error) {
        storageAvailable = false;
        showStorageError();
      }
    }
  }

  function updateHud() {
    elements.score.textContent = String(engine.score).padStart(6, "0");
    elements.best.textContent = String(bestScore).padStart(6, "0");
    elements.lines.textContent = String(engine.lines).padStart(3, "0");
    elements.level.textContent = String(engine.level).padStart(2, "0");
    elements.phase.textContent = t(phase === "ready" ? "ready" : phase === "playing" ? "playing" : phase === "paused" ? "paused" : "gameOver");
    if (engine.lastEvent && engine.lastEvent !== lastShownEvent && engine.lastEvent.message) {
      elements.event.textContent = formatEvent(engine.lastEvent);
      lastShownEvent = engine.lastEvent;
    } else if (engine.lastEvent !== lastShownEvent && engine.lastEvent && engine.lastEvent.lines === 0) {
      elements.event.textContent = "";
      lastShownEvent = engine.lastEvent;
    }
  }

  function updateOverlay() {
    const show = phase !== "playing";
    elements.overlay.hidden = !show;
    elements.start.textContent = t(phase === "playing" ? "pause" : phase === "paused" ? "resume" : phase === "over" ? "restart" : "start");
    if (phase === "ready") {
      elements.overlayIndex.textContent = t("startIndex");
      elements.overlayTitle.textContent = t("startTitle");
      elements.overlayCopy.textContent = t("startText");
      elements.overlayButtonLabel.textContent = t("overlayStart");
    } else if (phase === "paused") {
      elements.overlayIndex.textContent = t("pauseIndex");
      elements.overlayTitle.textContent = t("pauseTitle");
      elements.overlayCopy.textContent = t("pauseText");
      elements.overlayButtonLabel.textContent = t("overlayResume");
    } else if (phase === "over") {
      elements.overlayIndex.textContent = t("overIndex");
      elements.overlayTitle.textContent = t("overTitle");
      elements.overlayCopy.textContent = t("overText").replace("{score}", String(engine.score));
      elements.overlayButtonLabel.textContent = t("overlayRestart");
    }
    updateHud();
  }

  function startGame() {
    engine.reset();
    phase = "playing";
    gravityClock = 0;
    clearAt = 0;
    elements.event.textContent = "";
    lastShownEvent = null;
    updateOverlay();
    drawPreviews();
    board.focus({ preventScroll: true });
    playSound("start");
  }

  function handlePrimary() {
    cancelDownHold();
    if (phase === "ready" || phase === "over") {
      startGame();
    } else if (phase === "paused") {
      phase = "playing";
      gravityClock = 0;
      updateOverlay();
    } else {
      phase = "paused";
      updateOverlay();
    }
  }

  function togglePause() {
    cancelDownHold();
    if (phase === "playing") phase = "paused";
    else if (phase === "paused") phase = "playing";
    else return;
    updateOverlay();
  }

  function perform(action) {
    if (action === "pause") {
      togglePause();
      return;
    }
    if (phase !== "playing") return;
    if (action === "hold" || action === "drop" || action === "down") cancelDownHold();
    const previousEvent = engine.lastEvent;
    if (action === "left") engine.move(-1, 0);
    if (action === "right") engine.move(1, 0);
    if (action === "down") engine.softDrop();
    if (action === "rotateCCW" && engine.rotate(-1)) playSound("turn");
    if (action === "rotateCW" && engine.rotate(1)) playSound("turn");
    if (action === "hold" && engine.holdPiece()) playSound("hold");
    if (action === "drop") engine.hardDrop();
    if (engine.lastEvent !== previousEvent && engine.lastEvent && engine.lastEvent.lines > 0) {
      clearAt = reducedMotion.matches ? 0 : performance.now();
      clearLines = engine.lastEvent.lines;
    }
    if (engine.gameOver) playSound("over");
    else if (engine.lastEvent !== previousEvent && engine.lastEvent) {
      playSound(engine.lastEvent.lines > 0 ? "clear" : "drop");
    }
    if (engine.gameOver) phase = "over";
    saveBest();
    updateHud();
    updateOverlay();
    drawPreviews();
  }

  function getCellSize(type) {
    return type === "I" ? 4 : 3;
  }

  function drawTile(context, x, y, size, type, ghost = false) {
    const inset = Math.max(1, Math.round(size * 0.06));
    context.globalAlpha = ghost ? 0.74 : 1;
    if (ghost) {
      context.strokeStyle = colors[type];
      context.lineWidth = 2;
      context.strokeRect(x + inset + 1, y + inset + 1, size - inset * 2 - 2, size - inset * 2 - 2);
      context.globalAlpha = 1;
      return;
    }
    context.fillStyle = "#18222b";
    context.fillRect(x + inset, y + inset, size - inset * 2, size - inset * 2);
    context.fillStyle = colors[type];
    context.fillRect(x + inset + 1, y + inset + 1, size - inset * 2 - 2, size - inset * 2 - 2);
    context.fillStyle = "rgba(255,255,255,.25)";
    context.fillRect(x + inset + 1, y + inset + 1, size - inset * 2 - 2, Math.max(1, Math.floor(size * 0.1)));
    context.globalAlpha = 1;
  }

  function drawPiece(context, piece, cellSize, offsetX = 0, offsetY = 0, ghost = false) {
    const type = piece.type;
    const size = getCellSize(type);
    const localCells = type === "O"
      ? SHAPES[type]
      : (() => {
          let cells = SHAPES[type].map(([x, y]) => [x, y]);
          for (let turn = 0; turn < piece.rotation; turn += 1) {
            cells = cells.map(([x, y]) => [size - 1 - y, x]);
          }
          return cells;
        })();
    for (const [x, y] of localCells) {
      drawTile(context, offsetX + (piece.x + x) * cellSize, offsetY + (piece.y + y) * cellSize, cellSize, type, ghost);
    }
  }

  function drawBoard(now) {
    const context = boardContext;
    const cell = 32;
    const width = COLS * cell;
    const height = 20 * cell;
    context.clearRect(0, 0, board.width, board.height);
    context.fillStyle = "#f5f2e9";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#dfd9ca";
    context.lineWidth = 1;
    for (let x = 0; x <= COLS; x += 1) {
      context.beginPath();
      context.moveTo(x * cell + 0.5, 0);
      context.lineTo(x * cell + 0.5, height);
      context.stroke();
    }
    for (let y = 0; y <= 20; y += 1) {
      context.beginPath();
      context.moveTo(0, y * cell + 0.5);
      context.lineTo(width, y * cell + 0.5);
      context.stroke();
    }
    for (let y = HIDDEN_ROWS; y < ROWS; y += 1) {
      for (let x = 0; x < COLS; x += 1) {
        const type = engine.board[y][x];
        if (type) drawTile(context, x * cell, (y - HIDDEN_ROWS) * cell, cell, type);
      }
    }
    if (engine.current && phase === "playing") {
      const ghost = { ...engine.current, y: engine.ghostY() - HIDDEN_ROWS };
      const active = { ...engine.current, y: engine.current.y - HIDDEN_ROWS };
      drawPiece(context, ghost, cell, 0, 0, true);
      drawPiece(context, active, cell);
    }
    if (clearAt && now - clearAt < 220 && clearLines > 0) {
      const progress = (now - clearAt) / 220;
      const y = Math.floor(height / 2 / cell) * cell + cell / 2;
      context.fillStyle = `rgba(255,255,255,${0.75 * (1 - progress)})`;
      context.fillRect(0, y - 10, width * progress, 20);
      context.fillStyle = `rgba(240,100,50,${1 - progress})`;
      context.fillRect(width * progress - 2, y - 13, 4, 26);
    } else {
      clearAt = 0;
    }
    context.strokeStyle = "#18222b";
    context.lineWidth = 2;
    context.strokeRect(1, 1, width - 2, height - 2);
  }

  function pieceCellsForPreview(type) {
    const shape = SHAPES[type];
    const xs = shape.map(([x]) => x);
    const ys = shape.map(([, y]) => y);
    return {
      cells: shape,
      minX: Math.min(...xs), maxX: Math.max(...xs),
      minY: Math.min(...ys), maxY: Math.max(...ys)
    };
  }

  function drawPreviewPiece(context, type, centerX, top, cellSize, rowHeight) {
    if (!type) return;
    const { cells, minX, maxX, minY, maxY } = pieceCellsForPreview(type);
    const width = (maxX - minX + 1) * cellSize;
    const height = (maxY - minY + 1) * cellSize;
    const startX = centerX - width / 2;
    const startY = top + (rowHeight - height) / 2;
    for (const [x, y] of cells) {
      drawTile(context, startX + (x - minX) * cellSize, startY + (y - minY) * cellSize, cellSize, type);
    }
  }

  function drawPreviews() {
    holdContext.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
    if (engine.hold) drawPreviewPiece(holdContext, engine.hold, 80, 0, 23, holdCanvas.height);
    nextContext.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    engine.queue.slice(0, nextPreviewCount).forEach((type, index) => {
      const y = index * nextRowHeight;
      if (index > 0) {
        nextContext.strokeStyle = "#d9d3c7";
        nextContext.lineWidth = 1;
        nextContext.beginPath();
        nextContext.moveTo(22, y);
        nextContext.lineTo(138, y);
        nextContext.stroke();
      }
      nextContext.fillStyle = "#6b716f";
      nextContext.font = "10px Arial, sans-serif";
      nextContext.textAlign = "left";
      nextContext.textBaseline = "middle";
      nextContext.fillText(String(index + 1).padStart(2, "0"), 5, y + nextRowHeight / 2);
      drawPreviewPiece(nextContext, type, 83, y, 15, nextRowHeight);
    });
  }

  function gravityInterval() {
    return Math.max(85, 850 * Math.pow(0.82, engine.level - 1));
  }

  function frame(now) {
    const delta = Math.min(now - previousFrame, 50);
    previousFrame = now;
    if (phase === "playing") {
      gravityClock += delta;
      if (gravityClock >= gravityInterval()) {
        gravityClock %= gravityInterval();
        const beforeEvent = engine.lastEvent;
        if (!engine.move(0, 1)) {
          cancelDownHold();
          engine.lock();
        }
        if (engine.lastEvent !== beforeEvent && engine.lastEvent && engine.lastEvent.lines > 0) {
          clearAt = reducedMotion.matches ? 0 : now;
          clearLines = engine.lastEvent.lines;
        }
        if (engine.gameOver) playSound("over");
        else if (engine.lastEvent !== beforeEvent && engine.lastEvent) {
          playSound(engine.lastEvent.lines > 0 ? "clear" : "drop");
        }
        if (engine.gameOver) phase = "over";
        saveBest();
        updateHud();
        updateOverlay();
        drawPreviews();
      }
    }
    drawBoard(now);
    window.requestAnimationFrame(frame);
  }

  const keyActions = {
    ArrowLeft: "left", ArrowRight: "right", ArrowUp: "rotateCW",
    h: "hold", H: "hold"
  };
  const downHoldDelay = 300;
  let downKeyHeld = false;
  let downHoldTimer = null;

  function cancelDownHold() {
    if (downHoldTimer !== null) clearTimeout(downHoldTimer);
    downHoldTimer = null;
  }

  window.addEventListener("keydown", (event) => {
    if (event.target.closest("button, select, input, textarea")) return;
    if (event.key === "p" || event.key === "P") {
      event.preventDefault();
      perform("pause");
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (downKeyHeld || event.repeat) return;
      downKeyHeld = true;
      if (phase === "playing") {
        downHoldTimer = setTimeout(() => {
          downHoldTimer = null;
          perform("drop");
        }, downHoldDelay);
      }
      return;
    }
    const action = keyActions[event.key];
    if (!action) return;
    event.preventDefault();
    perform(action);
  });

  window.addEventListener("keyup", (event) => {
    if (event.key !== "ArrowDown") return;
    const shouldDescend = downHoldTimer !== null && !event.target.closest("button, select, input, textarea");
    cancelDownHold();
    downKeyHeld = false;
    if (shouldDescend) {
      event.preventDefault();
      perform("down");
    }
  });

  elements.start.addEventListener("click", handlePrimary);
  elements.sound.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    elements.soundNotice.hidden = true;
    updateSoundControl();
    if (soundEnabled) playSound("start");
  });
  elements.overlayButton.addEventListener("click", handlePrimary);
  elements.language.addEventListener("change", (event) => setLanguage(event.target.value));
  board.addEventListener("click", () => board.focus({ preventScroll: true }));

  const activeRepeats = new Map();
  function stopRepeat(button) {
    const timers = activeRepeats.get(button);
    if (!timers) return;
    clearTimeout(timers.timeout);
    clearInterval(timers.interval);
    activeRepeats.delete(button);
  }

  document.querySelectorAll("[data-action]").forEach((button) => {
    const action = button.dataset.action;
    if (button.dataset.repeat === "true") {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        perform(action);
        const timers = { timeout: 0, interval: 0 };
        timers.timeout = setTimeout(() => {
          timers.interval = setInterval(() => perform(action), action === "down" ? 55 : 75);
        }, 170);
        activeRepeats.set(button, timers);
      });
      button.addEventListener("pointerup", () => stopRepeat(button));
      button.addEventListener("pointercancel", () => stopRepeat(button));
      button.addEventListener("lostpointercapture", () => stopRepeat(button));
      button.addEventListener("click", (event) => {
        if (event.detail === 0) perform(action);
      });
    } else {
      button.addEventListener("click", () => perform(action));
    }
  });

  window.addEventListener("blur", () => {
    cancelDownHold();
    downKeyHeld = false;
    for (const button of activeRepeats.keys()) stopRepeat(button);
  });
  document.addEventListener("focusin", (event) => {
    if (event.target.closest("button, select, input, textarea")) cancelDownHold();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelDownHold();
      downKeyHeld = false;
      if (phase === "playing") {
        phase = "paused";
        updateOverlay();
      }
    }
  });

  loadPreferences();
  updateHud();
  updateOverlay();
  drawPreviews();
  window.requestAnimationFrame(frame);
})();
