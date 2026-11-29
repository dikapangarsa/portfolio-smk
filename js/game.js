/**
 * ===================================================
 * GAME.JS - Logika Lengkap Game Ular Tangga (8 x 8: 64 Kotak)
 * Fitur:
 * 1. Papan 8x8 lega dan jelas (Nomor 1 sampai 64 terlihat nyata).
 * 2. Visual Grafis Tangga (🪜) dan Ular (🐍) melintang via SVG Vector.
 * 3. Animasi Pion Melangkah Kotak demi Kotak sesuai angka dadu.
 * 4. Mode Permainan: Pemain (Biru) vs Bot Komputer (Merah).
 * ===================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // Konstanta Ukuran Papan
  const TOTAL_TILES = 64;
  const BOARD_SIZE = 8;

  // Pemetaan Tangga (Naik) & Ular (Turun)
  // Key: Kotak Asal, Value: Kotak Tujuan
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

  // Simbol Unicode Wajah Dadu 1 - 6
  const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  // State Permainan
  let playerPos = 1;
  let botPos = 1;
  let isPlayerTurn = true;
  let isGameOver = false;

  // Elemen DOM
  const gameBoard = document.getElementById('gameBoard');
  const boardSvgOverlay = document.getElementById('boardSvgOverlay');
  const diceDisplay = document.getElementById('diceDisplay');
  const diceBtn = document.getElementById('diceBtn');
  const resetBtn = document.getElementById('resetBtn');
  const quickResetBtn = document.getElementById('quickResetBtn');
  const gameStatus = document.getElementById('gameStatus');
  const playerPosEl = document.getElementById('playerPos');
  const botPosEl = document.getElementById('botPos');

  // Helper fungsi jeda asynchronous
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  /**
   * 1. Menghitung Koordinat Persen (0-100%) Tengah Setiap Kotak
   * Mengikuti pola Zig-Zag 8 baris x 8 kolom
   */
  function tileToCoord(num) {
    const row = Math.floor((num - 1) / BOARD_SIZE) + 1; // 1 (bawah) s/d 8 (atas)
    const indexInRow = (num - 1) % BOARD_SIZE;
    // Baris ganjil: kiri ke kanan (1 -> 8), Baris genap: kanan ke kiri (8 -> 1)
    const col = (row % 2 === 1) ? (indexInRow + 1) : (BOARD_SIZE - indexInRow);
    const x = (col - 0.5) * (100 / BOARD_SIZE);
    const y = (BOARD_SIZE - row + 0.5) * (100 / BOARD_SIZE);
    return { x, y, row, col };
  }

  /**
   * 2. Menggambar Tangga dan Ular secara Visual di Atas Papan (SVG Vector)
   */
  function drawSnakesAndLaddersSvg() {
    if (!boardSvgOverlay) return;

    // Bersihkan SVG lama
    boardSvgOverlay.innerHTML = '';

    // Definisikan Gradient dan Shadow Filter untuk Ular & Tangga
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <linearGradient id="snakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ef4444" />
        <stop offset="50%" stop-color="#f97316" />
        <stop offset="100%" stop-color="#b91c1c" />
      </linearGradient>
      <linearGradient id="ladderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#34d399" />
        <stop offset="100%" stop-color="#059669" />
      </linearGradient>
      <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="0.8" flood-color="#10b981" flood-opacity="0.6"/>
      </filter>
      <filter id="glowRed" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="0.8" flood-color="#ef4444" flood-opacity="0.6"/>
      </filter>
    `;
    boardSvgOverlay.appendChild(defs);

    // Wadah Tangga
    const laddersGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    laddersGroup.setAttribute('id', 'laddersGroup');

    // Gambar Setiap Tangga (2 Rel Vertikal + Anak Tangga Horizontal)
    for (const [startTile, endTile] of Object.entries(LADDERS)) {
      const p1 = tileToCoord(Number(startTile));
      const p2 = tileToCoord(Number(endTile));

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      const nx = -dy / dist;
      const ny = dx / dist;
      const railOffset = 1.4; // Jarak antar rel tangga

      // Rel Kiri
      const rail1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      rail1.setAttribute('x1', p1.x + nx * railOffset);
      rail1.setAttribute('y1', p1.y + ny * railOffset);
      rail1.setAttribute('x2', p2.x + nx * railOffset);
      rail1.setAttribute('y2', p2.y + ny * railOffset);
      rail1.setAttribute('class', 'ladder-rail');
      laddersGroup.appendChild(rail1);

      // Rel Kanan
      const rail2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      rail2.setAttribute('x1', p1.x - nx * railOffset);
      rail2.setAttribute('y1', p1.y - ny * railOffset);
      rail2.setAttribute('x2', p2.x - nx * railOffset);
      rail2.setAttribute('y2', p2.y - ny * railOffset);
      rail2.setAttribute('class', 'ladder-rail');
      laddersGroup.appendChild(rail2);

      // Anak Tangga (Rungs)
      const numRungs = Math.max(3, Math.floor(dist / 3.8));
      for (let i = 1; i < numRungs; i++) {
        const t = i / numRungs;
        const rx = p1.x + t * dx;
        const ry = p1.y + t * dy;
        const rung = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        rung.setAttribute('x1', rx + nx * railOffset);
        rung.setAttribute('y1', ry + ny * railOffset);
        rung.setAttribute('x2', rx - nx * railOffset);
        rung.setAttribute('y2', ry - ny * railOffset);
        rung.setAttribute('class', 'ladder-rung');
        laddersGroup.appendChild(rung);
      }
    }
    boardSvgOverlay.appendChild(laddersGroup);

    // Wadah Ular
    const snakesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    snakesGroup.setAttribute('id', 'snakesGroup');

    // Gambar Setiap Ular (Badan Melengkung + Kepala + Mata + Lidah)
    for (const [headTile, tailTile] of Object.entries(SNAKES)) {
      const pHead = tileToCoord(Number(headTile));
      const pTail = tileToCoord(Number(tailTile));

      const dx = pTail.x - pHead.x;
      const dy = pTail.y - pHead.y;
      const dist = Math.hypot(dx, dy);
      const nx = -dy / dist;
      const ny = dx / dist;
      const waveAmp = Math.min(dist * 0.22, 6.5);

      // Titik kontrol kurva gelombang badan ular
      const cp1x = pHead.x + dx * 0.25 + nx * waveAmp;
      const cp1y = pHead.y + dy * 0.25 + ny * waveAmp;
      const cp2x = pHead.x + dx * 0.75 - nx * waveAmp;
      const cp2y = pHead.y + dy * 0.75 - ny * waveAmp;

      // Badan Ular (Path Bezier)
      const snakePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      snakePath.setAttribute('d', `M ${pHead.x} ${pHead.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${pTail.x} ${pTail.y}`);
      snakePath.setAttribute('class', 'snake-body');
      snakesGroup.appendChild(snakePath);

      // Kepala Ular
      const head = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      head.setAttribute('cx', pHead.x);
      head.setAttribute('cy', pHead.y);
      head.setAttribute('r', 2.2);
      head.setAttribute('class', 'snake-head');
      snakesGroup.appendChild(head);

      // Mata Ular Kiri & Kanan
      const eye1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      eye1.setAttribute('cx', pHead.x - 0.7);
      eye1.setAttribute('cy', pHead.y - 0.7);
      eye1.setAttribute('r', 0.6);
      eye1.setAttribute('class', 'snake-eye');
      snakesGroup.appendChild(eye1);

      const pupil1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pup1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pup1.setAttribute('cx', pHead.x - 0.7);
      pup1.setAttribute('cy', pHead.y - 0.7);
      pup1.setAttribute('r', 0.3);
      pup1.setAttribute('class', 'snake-pupil');
      snakesGroup.appendChild(pup1);

      const eye2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      eye2.setAttribute('cx', pHead.x + 0.7);
      eye2.setAttribute('cy', pHead.y - 0.7);
      eye2.setAttribute('r', 0.6);
      eye2.setAttribute('class', 'snake-eye');
      snakesGroup.appendChild(eye2);

      const pup2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pup2.setAttribute('cx', pHead.x + 0.7);
      pup2.setAttribute('cy', pHead.y - 0.7);
      pup2.setAttribute('r', 0.3);
      pup2.setAttribute('class', 'snake-pupil');
      snakesGroup.appendChild(pup2);

      // Lidah Ular
      const tongue = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      tongue.setAttribute('x1', pHead.x);
      tongue.setAttribute('y1', pHead.y - 2.2);
      tongue.setAttribute('x2', pHead.x);
      tongue.setAttribute('y2', pHead.y - 3.4);
      tongue.setAttribute('class', 'snake-tongue');
      snakesGroup.appendChild(tongue);

      // Ekor Ular
      const tail = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      tail.setAttribute('cx', pTail.x);
      tail.setAttribute('cy', pTail.y);
      tail.setAttribute('r', 1.2);
      tail.setAttribute('fill', '#b91c1c');
      snakesGroup.appendChild(tail);
    }
    boardSvgOverlay.appendChild(snakesGroup);
  }

  /**
   * 3. Render Papan 8x8 (64 Kotak) dengan Penomoran Jelas & Terlihat Semua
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

      // Baris genap urutannya zig-zag dibalik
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

        // Nomor Kotak (Terbaca Jelas & Terang)
        const numLabel = document.createElement('span');
        numLabel.classList.add('tile-num');
        if (tileNum === 1) {
          numLabel.innerHTML = `🚩 1`;
        } else if (tileNum === TOTAL_TILES) {
          numLabel.innerHTML = `🏆 64`;
        } else {
          numLabel.textContent = tileNum;
        }
        tile.appendChild(numLabel);

        // Badge Informasi Tangga / Ular di Kotak
        if (LADDERS[tileNum]) {
          const badge = document.createElement('span');
          badge.classList.add('tile-badge', 'badge-ladder');
          badge.innerHTML = `🪜 Naik ${LADDERS[tileNum]}`;
          tile.appendChild(badge);
        } else if (SNAKES[tileNum]) {
          const badge = document.createElement('span');
          badge.classList.add('tile-badge', 'badge-snake');
          badge.innerHTML = `🐍 Turun ${SNAKES[tileNum]}`;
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

    // Gambar Garis Visual Tangga & Ular di SVG
    drawSnakesAndLaddersSvg();

    // Render Bidak Awal
    renderPawns();
  }

  /**
   * 4. Render Posisi Bidak Pemain & Bot pada Kotak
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
   * 5. Menghasilkan Urutan Langkah Demi Langkah (Termasuk Pantulan di Kotak 64)
   * Contoh: dari kotak 2 dapat dadu 3 -> urutan: [3, 4, 5]
   * Contoh: dari kotak 62 dapat dadu 4 -> urutan: [63, 64, 63, 62] (memantul)
   */
  function getStepSequence(startPos, dice) {
    const sequence = [];
    let cur = startPos;
    let forward = true;

    for (let i = 0; i < dice; i++) {
      if (forward) {
        cur++;
        if (cur >= TOTAL_TILES) {
          cur = TOTAL_TILES;
          forward = false; // mulai memantul mundur jika masih ada sisa dadu
        }
      } else {
        cur--;
      }
      sequence.push(cur);
    }
    return sequence;
  }

  /**
   * 6. Animasi Pion Melangkah Kotak demi Kotak
   */
  async function animatePawnStepByStep(isPlayer, startPos, dice) {
    const steps = getStepSequence(startPos, dice);
    const pawnClass = isPlayer ? '.pawn-user' : '.pawn-bot';

    for (let i = 0; i < steps.length; i++) {
      const currentStep = steps[i];
      if (isPlayer) {
        playerPos = currentStep;
      } else {
        botPos = currentStep;
      }
      renderPawns();

      // Tambahkan efek hop (lompat) pada pion
      const pawnEl = document.querySelector(pawnClass);
      if (pawnEl) {
        pawnEl.classList.add('hopping');
        setTimeout(() => pawnEl && pawnEl.classList.remove('hopping'), 180);
      }

      await delay(220); // Jeda tiap langkah 220ms
    }

    return steps[steps.length - 1];
  }

  /**
   * 7. Animasi Kocok Dadu Acak (1 - 6)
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
   * 8. Giliran Pemain (Dengan Animasi Langkah demi Langkah)
   */
  function handlePlayerTurn() {
    if (!isPlayerTurn || isGameOver) return;
    diceBtn.disabled = true;

    rollDiceAnimation(async (dice) => {
      gameStatus.innerHTML = `🎲 Anda melempar dadu dan mendapat angka <strong>${dice}</strong>! Pion melangkah...`;

      const initialPos = playerPos;
      const targetPos = await animatePawnStepByStep(true, initialPos, dice);

      let logMsg = `Anda mendapat angka <strong>${dice}</strong> dan tiba di kotak <strong>${targetPos}</strong>. `;

      // Cek apakah mendarat di Kaki Tangga
      if (LADDERS[targetPos]) {
        const dest = LADDERS[targetPos];
        logMsg += `🎉 <strong>HORE!</strong> Anda menemukan <strong>Tangga 🪜</strong>! Memanjat naik ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delay(450);

        // Efek memanjat tangga
        const pPawn = document.querySelector('.pawn-user');
        if (pPawn) pPawn.classList.add('climbing');

        playerPos = dest;
        renderPawns();
        await delay(400);
      }
      // Cek apakah mendarat di Kepala Ular
      else if (SNAKES[targetPos]) {
        const dest = SNAKES[targetPos];
        logMsg += `😱 <strong>AWAS!</strong> Anda menginjak <strong>Ular 🐍</strong>! Tergelincir turun ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delay(450);

        // Efek meluncur ular
        const pPawn = document.querySelector('.pawn-user');
        if (pPawn) pPawn.classList.add('climbing');

        playerPos = dest;
        renderPawns();
        await delay(400);
      } else {
        gameStatus.innerHTML = logMsg;
      }

      // Cek Kondisi Menang Pemain
      if (playerPos === TOTAL_TILES) {
        isGameOver = true;
        gameStatus.innerHTML = `🏆 <strong>SELAMAT!</strong> Anda berhasil mencapai kotak 64 dan memenangkan permainan!`;
        return;
      }

      // Alihkan Giliran ke Bot Komputer
      isPlayerTurn = false;
      gameStatus.innerHTML += `<br><em>🤖 Giliran Bot (Komputer) dalam 1 detik...</em>`;
      setTimeout(handleBotTurn, 1000);
    });
  }

  /**
   * 9. Giliran Bot Komputer (Dengan Animasi Langkah demi Langkah)
   */
  function handleBotTurn() {
    if (isGameOver) return;
    gameStatus.innerHTML = `🤖 Bot (Komputer) sedang mengocok dadu...`;

    rollDiceAnimation(async (dice) => {
      gameStatus.innerHTML = `🤖 Bot melempar dadu dan mendapat angka <strong>${dice}</strong>! Pion Bot melangkah...`;

      const initialPos = botPos;
      const targetPos = await animatePawnStepByStep(false, initialPos, dice);

      let logMsg = `Bot mendapat angka <strong>${dice}</strong> dan tiba di kotak <strong>${targetPos}</strong>. `;

      // Cek Tangga untuk Bot
      if (LADDERS[targetPos]) {
        const dest = LADDERS[targetPos];
        logMsg += `🚀 Bot menemukan <strong>Tangga 🪜</strong>! Naik ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delay(450);

        const bPawn = document.querySelector('.pawn-bot');
        if (bPawn) bPawn.classList.add('climbing');

        botPos = dest;
        renderPawns();
        await delay(400);
      }
      // Cek Ular untuk Bot
      else if (SNAKES[targetPos]) {
        const dest = SNAKES[targetPos];
        logMsg += `🐍 Bot menginjak <strong>Ular 🐍</strong>! Turun ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delay(450);

        const bPawn = document.querySelector('.pawn-bot');
        if (bPawn) bPawn.classList.add('climbing');

        botPos = dest;
        renderPawns();
        await delay(400);
      } else {
        gameStatus.innerHTML = logMsg;
      }

      // Cek Kondisi Menang Bot
      if (botPos === TOTAL_TILES) {
        isGameOver = true;
        gameStatus.innerHTML = `🤖 <strong>Bot mencapai kotak 64 lebih dulu!</strong> Jangan menyerah, tekan "Mulai Ulang Game" untuk tanding ulang!`;
        return;
      }

      // Kembalikan Giliran ke Pemain
      isPlayerTurn = true;
      diceBtn.disabled = false;
      gameStatus.innerHTML += `<br><strong>👉 Giliran Anda! Tekan "Kocok Dadu" untuk melangkah.</strong>`;
    });
  }

  /**
   * 10. Mulai Ulang Permainan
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
  if (quickResetBtn) quickResetBtn.addEventListener('click', resetGame);

  // Inisialisasi Papan Permainan Awal & Gambar Visual Ular Tangga
  initBoard();
});
