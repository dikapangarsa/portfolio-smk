/**
 * ===================================================
 * GAME.JS - Logika Game Ular Tangga (8 x 8: 64 Kotak)
 * Mode: Pemain (Biru) vs Bot Komputer (Merah)
 * ===================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // Ukuran Papan 8x8 = 64 Kotak
  const TOTAL_TILES = 64;
  const BOARD_SIZE = 8;

  // Pemetaan Tangga (Naik) & Ular (Turun) yang Seimbang untuk Papan 64 Kotak
  // Key: Kotak Awal, Value: Kotak Tujuan
  const LADDERS = {
    4: 18,
    12: 31,
    25: 45,
    36: 58
  };

  const SNAKES = {
    28: 10,
    42: 22,
    53: 33,
    62: 38
  };

  // Simbol Unicode Dadu 1 - 6
  const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  // State Permainan
  let playerPos = 1;
  let botPos = 1;
  let isPlayerTurn = true;
  let isGameOver = false;

  // Elemen DOM
  const gameBoard = document.getElementById('gameBoard');
  const diceDisplay = document.getElementById('diceDisplay');
  const diceBtn = document.getElementById('diceBtn');
  const resetBtn = document.getElementById('resetBtn');
  const gameStatus = document.getElementById('gameStatus');
  const playerPosEl = document.getElementById('playerPos');
  const botPosEl = document.getElementById('botPos');

  /**
   * 1. Render Papan 8x8 dengan Pola Zig-Zag
   * Baris 8 (atas): 64 -> 57 (kiri ke kanan)
   * Baris 7: 49 <- 56
   * ...
   * Baris 1 (bawah): 1 -> 8 (kiri ke kanan)
   */
  function initBoard() {
    if (!gameBoard) return;
    gameBoard.innerHTML = '';

    // Matriks nomor 8 baris x 8 kolom dari atas (baris ke-8) ke bawah (baris ke-1)
    for (let row = BOARD_SIZE; row >= 1; row--) {
      const rowNumbers = [];
      const startNum = (row - 1) * BOARD_SIZE + 1;
      const endNum = row * BOARD_SIZE;

      for (let num = startNum; num <= endNum; num++) {
        rowNumbers.push(num);
      }

      // Jika baris bernomor genap, urutan dibalik (pola zig-zag ular tangga)
      if (row % 2 === 0) {
        rowNumbers.reverse();
      }

      rowNumbers.forEach(tileNum => {
        const tile = document.createElement('div');
        tile.classList.add('tile');
        tile.classList.add((row + tileNum) % 2 === 0 ? 'tile-even' : 'tile-odd');
        tile.dataset.tile = tileNum;

        // Label Khusus Start / Finish
        if (tileNum === 1) tile.classList.add('tile-start');
        if (tileNum === TOTAL_TILES) tile.classList.add('tile-finish');

        // Nomor Kotak
        const numLabel = document.createElement('span');
        numLabel.classList.add('tile-num');
        numLabel.textContent = tileNum;
        tile.appendChild(numLabel);

        // Penanda Ular atau Tangga
        if (LADDERS[tileNum]) {
          const badge = document.createElement('span');
          badge.classList.add('tile-badge', 'badge-ladder');
          badge.textContent = `▲${LADDERS[tileNum]}`;
          tile.appendChild(badge);
        } else if (SNAKES[tileNum]) {
          const badge = document.createElement('span');
          badge.classList.add('tile-badge', 'badge-snake');
          badge.textContent = `▼${SNAKES[tileNum]}`;
          tile.appendChild(badge);
        }

        // Wadah Bidak
        const pawnsContainer = document.createElement('div');
        pawnsContainer.classList.add('tile-pawns');
        pawnsContainer.id = `pawns-${tileNum}`;
        tile.appendChild(pawnsContainer);

        gameBoard.appendChild(tile);
      });
    }

    renderPawns();
  }

  /**
   * 2. Render Posisi Bidak Pemain & Bot pada Kotak
   */
  function renderPawns() {
    // Hapus bidak lama
    document.querySelectorAll('.pawn').forEach(p => p.remove());

    // Pasang bidak Pemain (Biru)
    const playerTarget = document.getElementById(`pawns-${playerPos}`);
    if (playerTarget) {
      const pPawn = document.createElement('div');
      pPawn.classList.add('pawn', 'pawn-user');
      pPawn.title = 'Bidak Anda (Biru)';
      playerTarget.appendChild(pPawn);
    }

    // Pasang bidak Bot (Merah)
    const botTarget = document.getElementById(`pawns-${botPos}`);
    if (botTarget) {
      const bPawn = document.createElement('div');
      bPawn.classList.add('pawn', 'pawn-bot');
      bPawn.title = 'Bidak Bot (Merah)';
      botTarget.appendChild(bPawn);
    }

    // Perbarui teks posisi pada info panel
    if (playerPosEl) playerPosEl.textContent = `Kotak: ${playerPos}`;
    if (botPosEl) botPosEl.textContent = `Kotak: ${botPos}`;
  }

  /**
   * 3. Logika Lempar Dadu Acak (1 - 6)
   */
  function rollDiceAnimation(callback) {
    diceDisplay.classList.add('rolling');
    let counter = 0;
    const interval = setInterval(() => {
      const rand = Math.floor(Math.random() * 6);
      diceDisplay.textContent = DICE_FACES[rand];
      counter++;
      if (counter > 8) {
        clearInterval(interval);
        diceDisplay.classList.remove('rolling');
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        diceDisplay.textContent = DICE_FACES[finalRoll - 1];
        callback(finalRoll);
      }
    }, 50);
  }

  /**
   * 4. Perhitungan Posisi dengan Aturan Pantulan (Bounce) di Kotak 64
   */
  function calculateNewPosition(currentPos, dice) {
    let nextPos = currentPos + dice;
    if (nextPos > TOTAL_TILES) {
      // Pantulan mundur jika melebihi 64
      const overshoot = nextPos - TOTAL_TILES;
      nextPos = TOTAL_TILES - overshoot;
      return { pos: nextPos, bounced: true };
    }
    return { pos: nextPos, bounced: false };
  }

  /**
   * 5. Eksekusi Giliran Pemain
   */
  function handlePlayerTurn() {
    if (!isPlayerTurn || isGameOver) return;
    diceBtn.disabled = true;

    rollDiceAnimation((dice) => {
      const { pos: nextPos, bounced } = calculateNewPosition(playerPos, dice);
      let logMsg = `Anda mengocok dadu dan mendapat angka <strong>${dice}</strong>. `;
      
      if (bounced) {
        logMsg += `Melebihi kotak 64, memantul mundur ke kotak <strong>${nextPos}</strong>! `;
      } else {
        logMsg += `Maju ke kotak <strong>${nextPos}</strong>. `;
      }

      playerPos = nextPos;

      // Cek Tangga atau Ular
      if (LADDERS[playerPos]) {
        const dest = LADDERS[playerPos];
        logMsg += `🎉 Hore! Naik tangga ke kotak <strong>${dest}</strong>! `;
        playerPos = dest;
      } else if (SNAKES[playerPos]) {
        const dest = SNAKES[playerPos];
        logMsg += `😱 Ouch! Tergelincir ular turun ke kotak <strong>${dest}</strong>! `;
        playerPos = dest;
      }

      renderPawns();
      gameStatus.innerHTML = logMsg;

      // Cek Menang
      if (playerPos === TOTAL_TILES) {
        isGameOver = true;
        gameStatus.innerHTML = `🏆 <strong>SELAMAT!</strong> Anda memenangkan pertandingan mencapai kotak 64!`;
        return;
      }

      // Alihkan ke Giliran Bot
      isPlayerTurn = false;
      setTimeout(handleBotTurn, 1200);
    });
  }

  /**
   * 6. Eksekusi Giliran Bot (Komputer) Otomatis
   */
  function handleBotTurn() {
    if (isGameOver) return;
    gameStatus.innerHTML = `🤖 Giliran Bot (Komputer) sedang mengocok dadu...`;

    rollDiceAnimation((dice) => {
      const { pos: nextPos, bounced } = calculateNewPosition(botPos, dice);
      let logMsg = `Bot mengocok dadu dan mendapat angka <strong>${dice}</strong>. `;

      if (bounced) {
        logMsg += `Melebihi 64, memantul ke kotak <strong>${nextPos}</strong>! `;
      } else {
        logMsg += `Bot maju ke kotak <strong>${nextPos}</strong>. `;
      }

      botPos = nextPos;

      // Cek Tangga atau Ular untuk Bot
      if (LADDERS[botPos]) {
        const dest = LADDERS[botPos];
        logMsg += `🚀 Bot naik tangga ke kotak <strong>${dest}</strong>! `;
        botPos = dest;
      } else if (SNAKES[botPos]) {
        const dest = SNAKES[botPos];
        logMsg += `🐍 Bot termakan ular turun ke kotak <strong>${dest}</strong>! `;
        botPos = dest;
      }

      renderPawns();
      gameStatus.innerHTML = logMsg;

      // Cek Menang Bot
      if (botPos === TOTAL_TILES) {
        isGameOver = true;
        gameStatus.innerHTML = `🤖 Bot mencapai kotak 64 lebih dulu. Jangan menyerah, coba lagi!`;
        return;
      }

      // Kembali ke Giliran Pemain
      isPlayerTurn = true;
      diceBtn.disabled = false;
    });
  }

  /**
   * 7. Mulai Ulang Permainan
   */
  function resetGame() {
    playerPos = 1;
    botPos = 1;
    isPlayerTurn = true;
    isGameOver = false;
    diceBtn.disabled = false;
    diceDisplay.textContent = '⚀';
    gameStatus.textContent = 'Permainan di-reset. Tekan "Kocok Dadu" untuk memulai!';
    renderPawns();
  }

  // Event Listeners
  if (diceBtn) diceBtn.addEventListener('click', handlePlayerTurn);
  if (resetBtn) resetBtn.addEventListener('click', resetGame);

  // Inisialisasi Papan Permainan Awal
  initBoard();
});
