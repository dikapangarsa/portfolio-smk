/**
 * ===================================================
 * GAME.JS - Logika Lengkap Game Ular Tangga 10 x 10 (100 Kotak)
 * Fitur:
 * 1. Papan 10x10 (100 Kotak) diperluas, nomor 1 sampai 100 terlihat jelas.
 * 2. Posisi Tangga dan Ular 100% presisi mengacu langsung ke titik pusat kotak tujuan.
 * 3. Layering z-index: Tangga & Ular (SVG) berada DI BAWAH pion, sehingga pion tidak tertutup.
 * 4. Animasi pion melangkah kotak demi kotak (step-by-step) sesuai angka dadu.
 * 5. Animasi pion MELOMPAT di tiap anak tangga saat naik, dan TERPELESET meliuk di badan ular saat turun.
 * ===================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // Ukuran Papan 10x10 = 100 Kotak
  const TOTAL_TILES = 100;
  const BOARD_SIZE = 10;

  // Pemetaan Tangga (Naik) & Ular (Turun) yang Seimbang untuk Papan 100 Kotak
  // Key: Kotak Awal, Value: Kotak Tujuan
  const LADDERS = {
    4: 25,
    13: 46,
    33: 49,
    42: 63,
    50: 69,
    62: 81,
    74: 92
  };

  const SNAKES = {
    27: 5,
    40: 3,
    43: 18,
    54: 31,
    66: 45,
    76: 58,
    89: 53,
    98: 78
  };

  // Simbol Unicode Dadu 1 - 6
  const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  // State Permainan
  let playerPos = 1;
  let botPos = 1;
  let isPlayerTurn = true;
  let isGameOver = false;

  /**
   * Cancellation Token — Sistem Pembatalan Animasi Instan saat Reset
   * Cara kerja:
   *   - Setiap sesi permainan memiliki satu token (objek { cancelled: false }).
   *   - Semua fungsi animasi menerima token ini sebagai parameter.
   *   - Sebelum setiap langkah animasi, kode mengecek token.cancelled.
   *   - Saat resetGame() dipanggil, token lama di-cancel (cancelled = true)
   *     sehingga semua loop animasi yang sedang berjalan langsung berhenti,
   *     lalu token baru dibuat untuk sesi berikutnya.
   */
  let activeToken = { cancelled: false };

  function cancelAllAnimations() {
    activeToken.cancelled = true; // Batalkan token aktif → semua animasi lama berhenti
    activeToken = { cancelled: false }; // Buat token segar untuk sesi berikutnya
  }

  // Helper jeda yang sadar token: akan resolve sebelum waktunya jika token dibatalkan
  function delayOrCancel(ms, token) {
    return new Promise(resolve => {
      const timer = setTimeout(resolve, ms);
      // Polling setiap 16ms (satu frame) untuk cek pembatalan
      const check = setInterval(() => {
        if (token.cancelled) {
          clearTimeout(timer);
          clearInterval(check);
          resolve(); // resolve segera agar await tidak menggantung
        }
      }, 16);
      // Bersihkan interval saat timer selesai normal
      setTimeout(() => clearInterval(check), ms + 20);
    });
  }

  // Penyimpanan data kurva ular (untuk animasi terpeleset mengikuti badan ular)
  // Key: headTile, Value: { cp1x, cp1y, cp2x, cp2y, pHead, pTail }
  const SNAKE_CURVE_DATA = {};

  // Penyimpanan data posisi tangga (untuk animasi lompat di tiap anak tangga)
  // Key: startTile, Value: { p1, p2, numRungs, dx, dy }
  const LADDER_RAIL_DATA = {};

  // Elemen DOM
  const gameBoard = document.getElementById('gameBoard');
  const boardSvgOverlay = document.getElementById('boardSvgOverlay');
  const userPawn = document.getElementById('userPawn');
  const botPawn = document.getElementById('botPawn');
  const diceDisplay = document.getElementById('diceDisplay');
  const diceBtn = document.getElementById('diceBtn');
  const resetBtn = document.getElementById('resetBtn');
  const quickResetBtn = document.getElementById('quickResetBtn');
  const gameStatus = document.getElementById('gameStatus');
  const playerPosEl = document.getElementById('playerPos');
  const botPosEl = document.getElementById('botPos');

  // Helper jeda waktu asynchronous
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  /**
   * 1. Menghitung Koordinat Titik Pusat Kotak
   * Mengambil posisi fisik nyata elemen kotak di DOM agar 100% presisi dan tidak pernah meleset
   */
  function getTileCenter(tileNum) {
    const tileEl = document.querySelector(`.tile[data-tile="${tileNum}"]`);
    if (tileEl && gameBoard) {
      const boardRect = gameBoard.getBoundingClientRect();
      const tileRect = tileEl.getBoundingClientRect();
      if (boardRect.width > 0 && boardRect.height > 0) {
        const x = ((tileRect.left + tileRect.width / 2 - boardRect.left) / boardRect.width) * 100;
        const y = ((tileRect.top + tileRect.height / 2 - boardRect.top) / boardRect.height) * 100;
        return { x, y };
      }
    }

    // Perhitungan matematis cadangan untuk papan 10x10 zig-zag
    const row = Math.floor((tileNum - 1) / BOARD_SIZE) + 1; // 1 (bawah) s/d 10 (atas)
    const indexInRow = (tileNum - 1) % BOARD_SIZE;
    const col = (row % 2 === 1) ? (indexInRow + 1) : (BOARD_SIZE - indexInRow);
    const x = (col - 0.5) * (100 / BOARD_SIZE);
    const y = (BOARD_SIZE - row + 0.5) * (100 / BOARD_SIZE);
    return { x, y };
  }

  /**
   * 2. Menggambar Tangga dan Ular secara Visual di Layer SVG
   * Berada di bawah pion dan pas di kotak asal serta kotak tujuan
   * Sekaligus menyimpan data kurva ular & posisi tangga untuk keperluan animasi
   */
  function drawSnakesAndLaddersSvg() {
    if (!boardSvgOverlay) return;

    boardSvgOverlay.innerHTML = '';

    // Defs untuk Gradient dan Drop Shadow
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <linearGradient id="snakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ef4444" />
        <stop offset="50%" stop-color="#f97316" />
        <stop offset="100%" stop-color="#b91c1c" />
      </linearGradient>
    `;
    boardSvgOverlay.appendChild(defs);

    // Wadah Gambar Tangga
    const laddersGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    laddersGroup.setAttribute('id', 'laddersGroup');

    for (const [startTile, endTile] of Object.entries(LADDERS)) {
      const sTile = Number(startTile);
      const eTile = Number(endTile);
      const p1 = getTileCenter(sTile);
      const p2 = getTileCenter(eTile);

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      if (dist === 0) continue;

      const nx = -dy / dist;
      const ny = dx / dist;
      const railOffset = 1.3; // Jarak antar dua tiang rel tangga
      const numRungs = Math.max(3, Math.floor(dist / 3.4));

      // Simpan data tangga untuk animasi lompat di tiap anak tangga
      LADDER_RAIL_DATA[sTile] = { p1, p2, dx, dy, numRungs };

      // Buat elemen SVG dengan data-* agar mudah diakses untuk highlight
      const ladderG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      ladderG.setAttribute('data-ladder-start', sTile);
      ladderG.setAttribute('class', 'ladder-group');

      // Rel Kiri Tangga
      const rail1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      rail1.setAttribute('x1', p1.x + nx * railOffset);
      rail1.setAttribute('y1', p1.y + ny * railOffset);
      rail1.setAttribute('x2', p2.x + nx * railOffset);
      rail1.setAttribute('y2', p2.y + ny * railOffset);
      rail1.setAttribute('class', 'ladder-rail');
      ladderG.appendChild(rail1);

      // Rel Kanan Tangga
      const rail2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      rail2.setAttribute('x1', p1.x - nx * railOffset);
      rail2.setAttribute('y1', p1.y - ny * railOffset);
      rail2.setAttribute('x2', p2.x - nx * railOffset);
      rail2.setAttribute('y2', p2.y - ny * railOffset);
      rail2.setAttribute('class', 'ladder-rail');
      ladderG.appendChild(rail2);

      // Anak Tangga (Rungs)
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
        ladderG.appendChild(rung);
      }

      laddersGroup.appendChild(ladderG);
    }
    boardSvgOverlay.appendChild(laddersGroup);

    // Wadah Gambar Ular
    const snakesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    snakesGroup.setAttribute('id', 'snakesGroup');

    for (const [headTile, tailTile] of Object.entries(SNAKES)) {
      const hTile = Number(headTile);
      const tTile = Number(tailTile);
      const pHead = getTileCenter(hTile);
      const pTail = getTileCenter(tTile);

      const dx = pTail.x - pHead.x;
      const dy = pTail.y - pHead.y;
      const dist = Math.hypot(dx, dy);
      if (dist === 0) continue;

      const nx = -dy / dist;
      const ny = dx / dist;
      const waveAmp = Math.min(dist * 0.22, 5.5);

      // Titik lengkungan gelombang badan ular
      const cp1x = pHead.x + dx * 0.25 + nx * waveAmp;
      const cp1y = pHead.y + dy * 0.25 + ny * waveAmp;
      const cp2x = pHead.x + dx * 0.75 - nx * waveAmp;
      const cp2y = pHead.y + dy * 0.75 - ny * waveAmp;

      // Simpan data kurva bezier ular untuk animasi terpeleset mengikuti badan ular
      SNAKE_CURVE_DATA[hTile] = {
        pHead: { x: pHead.x, y: pHead.y },
        pTail: { x: pTail.x, y: pTail.y },
        cp1: { x: cp1x, y: cp1y },
        cp2: { x: cp2x, y: cp2y }
      };

      // Buat elemen SVG dengan data-* untuk highlight animasi
      const snakeG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      snakeG.setAttribute('data-snake-head', hTile);
      snakeG.setAttribute('class', 'snake-group');

      // Badan Ular
      const snakePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      snakePath.setAttribute('d', `M ${pHead.x} ${pHead.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${pTail.x} ${pTail.y}`);
      snakePath.setAttribute('class', 'snake-body');
      snakeG.appendChild(snakePath);

      // Kepala Ular
      const head = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      head.setAttribute('cx', pHead.x);
      head.setAttribute('cy', pHead.y);
      head.setAttribute('r', 2.0);
      head.setAttribute('class', 'snake-head');
      snakeG.appendChild(head);

      // Mata Ular
      const eye1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      eye1.setAttribute('cx', pHead.x - 0.6);
      eye1.setAttribute('cy', pHead.y - 0.6);
      eye1.setAttribute('r', 0.5);
      eye1.setAttribute('class', 'snake-eye');
      snakeG.appendChild(eye1);

      const pup1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pup1.setAttribute('cx', pHead.x - 0.6);
      pup1.setAttribute('cy', pHead.y - 0.6);
      pup1.setAttribute('r', 0.25);
      pup1.setAttribute('class', 'snake-pupil');
      snakeG.appendChild(pup1);

      const eye2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      eye2.setAttribute('cx', pHead.x + 0.6);
      eye2.setAttribute('cy', pHead.y - 0.6);
      eye2.setAttribute('r', 0.5);
      eye2.setAttribute('class', 'snake-eye');
      snakeG.appendChild(eye2);

      const pup2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pup2.setAttribute('cx', pHead.x + 0.6);
      pup2.setAttribute('cy', pHead.y - 0.6);
      pup2.setAttribute('r', 0.25);
      pup2.setAttribute('class', 'snake-pupil');
      snakeG.appendChild(pup2);

      // Lidah Ular
      const tongue = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      tongue.setAttribute('x1', pHead.x);
      tongue.setAttribute('y1', pHead.y - 2.0);
      tongue.setAttribute('x2', pHead.x);
      tongue.setAttribute('y2', pHead.y - 3.2);
      tongue.setAttribute('class', 'snake-tongue');
      snakeG.appendChild(tongue);

      // Ekor Ular
      const tail = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      tail.setAttribute('cx', pTail.x);
      tail.setAttribute('cy', pTail.y);
      tail.setAttribute('r', 1.0);
      tail.setAttribute('fill', '#b91c1c');
      snakeG.appendChild(tail);

      snakesGroup.appendChild(snakeG);
    }
    boardSvgOverlay.appendChild(snakesGroup);
  }

  /**
   * 3. Render Papan 10x10 (100 Kotak)
   * Pola Zig-Zag:
   * Baris 10 (atas): 100 -> 91
   * ...
   * Baris 1 (bawah): 1 -> 10
   */
  function initBoard() {
    if (!gameBoard) return;
    gameBoard.innerHTML = '';

    for (let row = BOARD_SIZE; row >= 1; row--) {
      const rowNumbers = [];
      const startNum = (row - 1) * BOARD_SIZE + 1;
      const endNum = row * BOARD_SIZE;

      for (let num = startNum; num <= endNum; num++) {
        rowNumbers.push(num);
      }

      // Baris genap urutan dibalik (zig-zag)
      if (row % 2 === 0) {
        rowNumbers.reverse();
      }

      rowNumbers.forEach(tileNum => {
        const tile = document.createElement('div');
        tile.classList.add('tile');
        tile.classList.add((row + tileNum) % 2 === 0 ? 'tile-even' : 'tile-odd');
        tile.dataset.tile = tileNum;

        // Penanda Start & Finish
        if (tileNum === 1) tile.classList.add('tile-start');
        if (tileNum === TOTAL_TILES) tile.classList.add('tile-finish');

        // Nomor Kotak (Jelas & Terang)
        const numLabel = document.createElement('span');
        numLabel.classList.add('tile-num');
        if (tileNum === 1) {
          numLabel.innerHTML = `🚩 1`;
        } else if (tileNum === TOTAL_TILES) {
          numLabel.innerHTML = `🏆 100`;
        } else {
          numLabel.textContent = tileNum;
        }
        tile.appendChild(numLabel);

        // Badge teks informasi di dalam kotak (desktop)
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

        gameBoard.appendChild(tile);
      });
    }

    // Gambar Tangga dan Ular setelah layout selesai dirender
    setTimeout(() => {
      drawSnakesAndLaddersSvg();
      renderPawns();
    }, 50);
  }

  /**
   * 4. Render Posisi Bidak Pion di Lapisan Atas (Layer 3)
   * Berada di atas SVG sehingga tidak pernah tertutupi gambar tangga/ular
   */
  function renderPawns() {
    if (!userPawn || !botPawn) return;

    const pCoord = getTileCenter(playerPos);
    const bCoord = getTileCenter(botPos);

    // Jika Pemain dan Bot berada di kotak yang sama, pisahkan sedikit ke kiri dan kanan
    if (playerPos === botPos) {
      userPawn.style.left = `${pCoord.x - 1.8}%`;
      userPawn.style.top = `${pCoord.y}%`;
      botPawn.style.left = `${bCoord.x + 1.8}%`;
      botPawn.style.top = `${bCoord.y}%`;
    } else {
      userPawn.style.left = `${pCoord.x}%`;
      userPawn.style.top = `${pCoord.y}%`;
      botPawn.style.left = `${bCoord.x}%`;
      botPawn.style.top = `${bCoord.y}%`;
    }

    // Perbarui teks informasi posisi pada panel kontrol
    if (playerPosEl) playerPosEl.textContent = `Kotak: ${playerPos}`;
    if (botPosEl) botPosEl.textContent = `Kotak: ${botPos}`;
  }

  /**
   * 5. Menghasilkan Urutan Langkah demi Langkah (Termasuk Pantulan di Kotak 100)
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
          forward = false; // mulai memantul mundur jika angka dadu berlebih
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
   * Token digunakan agar loop bisa dibatalkan seketika saat reset dipencet
   */
  async function animatePawnStepByStep(isPlayer, startPos, dice, token) {
    const steps = getStepSequence(startPos, dice);
    const targetPawn = isPlayer ? userPawn : botPawn;

    for (let i = 0; i < steps.length; i++) {
      if (token.cancelled) break; // ← berhenti segera jika reset dipencet

      const currentStep = steps[i];
      if (isPlayer) {
        playerPos = currentStep;
      } else {
        botPos = currentStep;
      }
      renderPawns();

      // Efek lompatan pion (hop bounce)
      if (targetPawn) {
        targetPawn.classList.add('hopping');
        setTimeout(() => targetPawn && targetPawn.classList.remove('hopping'), 180);
      }

      await delayOrCancel(220, token); // Jeda tiap langkah — bisa dibatalkan
    }

    return token.cancelled ? (isPlayer ? playerPos : botPos) : steps[steps.length - 1];
  }

  /**
   * Helper: Hitung titik pada kurva Cubic Bezier di posisi t (0 sampai 1)
   * Formula: B(t) = (1-t)^3*P0 + 3(1-t)^2*t*P1 + 3(1-t)*t^2*P2 + t^3*P3
   */
  function getCubicBezierPoint(p0, p1, p2, p3, t) {
    const mt = 1 - t;
    return {
      x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
      y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y
    };
  }

  /**
   * 7. Animasi Pion MELOMPAT di Sepanjang Anak Tangga (Rung per Rung)
   * Pion bergerak naik dari kotak bawah ke kotak atas, melompat di tiap anak tangga
   */
  async function animateLadderClimb(pawnEl, startTile, token) {
    if (!pawnEl) return;

    const data = LADDER_RAIL_DATA[startTile];
    if (!data) return;

    const { p1, p2, dx, dy, numRungs } = data;

    // Highlight tangga yang dipanjat
    const ladderGroupEl = boardSvgOverlay.querySelector(`.ladder-group[data-ladder-start="${startTile}"]`);
    if (ladderGroupEl) ladderGroupEl.classList.add('ladder-active');

    // Tambahkan class animasi khusus memanjat
    pawnEl.classList.add('ladder-climbing');

    // Lompat dari titik awal (p1) sampai titik akhir (p2), rung per rung
    const totalSteps = numRungs + 1;
    for (let i = 0; i <= totalSteps; i++) {
      if (token.cancelled) break; // ← berhenti segera jika reset dipencet

      const t = i / totalSteps;
      const curX = p1.x + t * dx;
      const curY = p1.y + t * dy;

      pawnEl.style.left = `${curX}%`;
      pawnEl.style.top = `${curY}%`;

      // Efek hop di tiap anak tangga
      pawnEl.classList.remove('ladder-hop');
      void pawnEl.offsetWidth; // trigger reflow
      pawnEl.classList.add('ladder-hop');

      await delayOrCancel(130, token); // 130ms per anak tangga — bisa dibatalkan
    }

    // Pastikan pion tepat di posisi akhir tangga jika tidak dibatalkan
    if (!token.cancelled) {
      pawnEl.style.left = `${p2.x}%`;
      pawnEl.style.top = `${p2.y}%`;
    }

    // Bersihkan class animasi
    pawnEl.classList.remove('ladder-climbing', 'ladder-hop');
    if (ladderGroupEl) ladderGroupEl.classList.remove('ladder-active');

    if (!token.cancelled) await delayOrCancel(200, token);
  }

  /**
   * 8. Animasi Pion TERPELESET Meliuk di Sepanjang Badan Ular (Bezier Curve)
   * Pion bergerak meliuk mengikuti lekukan badan ular dari kepala ke ekor
   */
  async function animateSnakeSlide(pawnEl, headTile, token) {
    if (!pawnEl) return;

    const data = SNAKE_CURVE_DATA[headTile];
    if (!data) return;

    const { pHead, pTail, cp1, cp2 } = data;

    // Highlight ular yang diluncuri
    const snakeGroupEl = boardSvgOverlay.querySelector(`.snake-group[data-snake-head="${headTile}"]`);
    if (snakeGroupEl) snakeGroupEl.classList.add('snake-active');

    // Tambahkan class animasi khusus terpeleset (efek goyang/meliuk)
    pawnEl.classList.add('snake-slipping');

    // Sampel 16 titik di sepanjang kurva bezier badan ular
    const NUM_STEPS = 16;
    for (let i = 0; i <= NUM_STEPS; i++) {
      if (token.cancelled) break; // ← berhenti segera jika reset dipencet

      const t = i / NUM_STEPS;
      const pt = getCubicBezierPoint(pHead, cp1, cp2, pTail, t);

      pawnEl.style.left = `${pt.x}%`;
      pawnEl.style.top = `${pt.y}%`;

      await delayOrCancel(50, token); // 50ms per titik kurva — bisa dibatalkan
    }

    // Pastikan pion tepat di posisi ekor ular jika tidak dibatalkan
    if (!token.cancelled) {
      pawnEl.style.left = `${pTail.x}%`;
      pawnEl.style.top = `${pTail.y}%`;
    }

    // Bersihkan class animasi
    pawnEl.classList.remove('snake-slipping');
    if (snakeGroupEl) snakeGroupEl.classList.remove('snake-active');

    if (!token.cancelled) await delayOrCancel(200, token);
  }

  /**
   * 9. Animasi Kocok Dadu Acak (1 - 6)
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
   * 10. Efek Animasi Selebrasi Kemenangan di Garis Finish (Kotak 100)
   */
  function triggerVictoryCelebration(isPlayerWon) {
    const boardWrapper = document.querySelector('.board-wrapper-rel');
    if (!boardWrapper) return;

    // 1. Highlight kotak 100 (Finish Tile) berdenyut emas
    const finishTile = document.querySelector('.tile-finish');
    if (finishTile) finishTile.classList.add('celebrate-finish');

    // 2. Beri animasi melompat juara pada pion pemenang
    const winnerPawn = isPlayerWon ? userPawn : botPawn;
    if (winnerPawn) winnerPawn.classList.add('victory-winner');

    // 3. Buat kontainer selebrasi dan partikel kembang api / confetti
    let victoryOverlay = document.getElementById('victoryOverlay');
    if (!victoryOverlay) {
      victoryOverlay = document.createElement('div');
      victoryOverlay.id = 'victoryOverlay';
      victoryOverlay.className = 'victory-overlay';
      boardWrapper.appendChild(victoryOverlay);
    }
    victoryOverlay.innerHTML = '';

    // Buat Banner Kemenangan Interaktif di Tengah Papan
    const banner = document.createElement('div');
    banner.className = 'victory-banner';
    banner.innerHTML = `
      <div class="victory-icon">${isPlayerWon ? '🏆' : '🤖'}</div>
      <h3 class="victory-title">${isPlayerWon ? 'SELAMAT, ANDA JUARA!' : 'BOT MENANG!'}</h3>
      <p class="victory-desc">${isPlayerWon ? 'Pion Anda berhasil mencapai kotak 100!' : 'Bot komputer mencapai kotak 100 lebih dulu.'}</p>
      <button class="btn btn-sm btn-primary victory-play-again" id="victoryPlayAgainBtn">
        <i class="ri-restart-line"></i> Main Lagi
      </button>
    `;
    victoryOverlay.appendChild(banner);

    // Event listener untuk tombol "Main Lagi" di banner
    const playAgainBtn = banner.querySelector('#victoryPlayAgainBtn');
    if (playAgainBtn) {
      playAgainBtn.addEventListener('click', resetGame);
    }

    // Taburkan partikel confetti berwarna-warni
    const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#ec4899', '#8b5cf6', '#fbbf24'];
    const totalConfetti = 40;

    for (let i = 0; i < totalConfetti; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti-particle';
      const color = colors[Math.floor(Math.random() * colors.length)];
      const startX = Math.random() * 100;
      const animDelay = Math.random() * 0.8;
      const duration = 1.6 + Math.random() * 1.4;
      const size = 6 + Math.random() * 8;

      confetti.style.left = `${startX}%`;
      confetti.style.backgroundColor = color;
      confetti.style.width = `${size}px`;
      confetti.style.height = `${size * 0.6}px`;
      confetti.style.animationDelay = `${animDelay}s`;
      confetti.style.animationDuration = `${duration}s`;

      victoryOverlay.appendChild(confetti);
    }
  }

  /**
   * 11. Giliran Pemain
   * Token di-snapshot di awal giliran agar setiap await memegang token yang sama
   */
  function handlePlayerTurn() {
    if (!isPlayerTurn || isGameOver) return;
    diceBtn.disabled = true;

    // Ambil snapshot token aktif untuk seluruh giliran ini
    const token = activeToken;

    rollDiceAnimation(async (dice) => {
      if (token.cancelled) return; // Sudah di-reset sebelum animasi mulai

      gameStatus.innerHTML = `🎲 Anda melempar dadu dan mendapat angka <strong>${dice}</strong>! Pion melangkah...`;

      const initialPos = playerPos;
      const targetPos = await animatePawnStepByStep(true, initialPos, dice, token);

      if (token.cancelled) return; // Reset dipencet di tengah jalan melangkah

      let logMsg = `Anda mendapat angka <strong>${dice}</strong> dan tiba di kotak <strong>${targetPos}</strong>. `;

      // Cek Tangga (Naik) → Animasi lompat di tiap anak tangga
      if (LADDERS[targetPos]) {
        const dest = LADDERS[targetPos];
        logMsg += `🎉 <strong>HORE!</strong> Anda menemukan <strong>Tangga 🪜</strong>! Pion melompat-lompat naik ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delayOrCancel(300, token);
        if (token.cancelled) return;

        await animateLadderClimb(userPawn, targetPos, token);
        if (token.cancelled) return;

        playerPos = dest;
        renderPawns();
      }
      // Cek Ular (Turun) → Animasi terpeleset meliuk di badan ular
      else if (SNAKES[targetPos]) {
        const dest = SNAKES[targetPos];
        logMsg += `😱 <strong>AWAS!</strong> Anda menginjak <strong>Ular 🐍</strong>! Pion terpeleset meliuk turun ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delayOrCancel(300, token);
        if (token.cancelled) return;

        await animateSnakeSlide(userPawn, targetPos, token);
        if (token.cancelled) return;

        playerPos = dest;
        renderPawns();
      } else {
        gameStatus.innerHTML = logMsg;
      }

      if (token.cancelled) return;

      // Cek Kondisi Menang Pemain di Kotak 100
      if (playerPos === TOTAL_TILES) {
        isGameOver = true;
        gameStatus.innerHTML = `🏆 <strong>SELAMAT!</strong> Anda berhasil mencapai kotak 100 dan memenangkan permainan!`;
        triggerVictoryCelebration(true);
        return;
      }

      // Aturan Baru: Jika mendapat angka 6, lempar dadu lagi SETELAH pion selesai melangkah
      if (dice === 6) {
        isPlayerTurn = true;
        diceBtn.disabled = false;
        gameStatus.innerHTML += `<br>🎲 <strong>BONUS DADU 6!</strong> Anda berhak melempar dadu sekali lagi. Silakan klik "Kocok Dadu"!`;
        return;
      }

      // Alihkan Giliran ke Bot Komputer jika bukan angka 6
      isPlayerTurn = false;
      gameStatus.innerHTML += `<br><em>🤖 Giliran Bot (Komputer) dalam 1 detik...</em>`;
      setTimeout(() => { if (!token.cancelled) handleBotTurn(); }, 1000);
    });
  }

  /**
   * 12. Giliran Bot Komputer
   */
  function handleBotTurn() {
    if (isGameOver) return;
    gameStatus.innerHTML = `🤖 Bot (Komputer) sedang mengocok dadu...`;

    // Ambil snapshot token aktif untuk seluruh giliran ini
    const token = activeToken;

    rollDiceAnimation(async (dice) => {
      if (token.cancelled) return;

      gameStatus.innerHTML = `🤖 Bot melempar dadu dan mendapat angka <strong>${dice}</strong>! Pion Bot melangkah...`;

      const initialPos = botPos;
      const targetPos = await animatePawnStepByStep(false, initialPos, dice, token);

      if (token.cancelled) return;

      let logMsg = `Bot mendapat angka <strong>${dice}</strong> dan tiba di kotak <strong>${targetPos}</strong>. `;

      // Cek Tangga untuk Bot → Animasi lompat di tiap anak tangga
      if (LADDERS[targetPos]) {
        const dest = LADDERS[targetPos];
        logMsg += `🚀 Bot menemukan <strong>Tangga 🪜</strong>! Pion Bot melompat-lompat naik ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delayOrCancel(300, token);
        if (token.cancelled) return;

        await animateLadderClimb(botPawn, targetPos, token);
        if (token.cancelled) return;

        botPos = dest;
        renderPawns();
      }
      // Cek Ular untuk Bot → Animasi terpeleset meliuk di badan ular
      else if (SNAKES[targetPos]) {
        const dest = SNAKES[targetPos];
        logMsg += `🐍 Bot menginjak <strong>Ular 🐍</strong>! Pion Bot terpeleset meliuk turun ke kotak <strong>${dest}</strong>!`;
        gameStatus.innerHTML = logMsg;
        await delayOrCancel(300, token);
        if (token.cancelled) return;

        await animateSnakeSlide(botPawn, targetPos, token);
        if (token.cancelled) return;

        botPos = dest;
        renderPawns();
      } else {
        gameStatus.innerHTML = logMsg;
      }

      if (token.cancelled) return;

      // Cek Kondisi Menang Bot di Kotak 100
      if (botPos === TOTAL_TILES) {
        isGameOver = true;
        gameStatus.innerHTML = `🤖 <strong>Bot mencapai kotak 100 lebih dulu!</strong> Jangan menyerah, tekan "Mulai Ulang Game" untuk tanding ulang!`;
        triggerVictoryCelebration(false);
        return;
      }

      // Aturan Baru: Jika Bot mendapat angka 6, sistem melempar dadu lagi SETELAH pion selesai melangkah
      if (dice === 6) {
        gameStatus.innerHTML += `<br>🎲 <strong>BONUS DADU 6 UNTUK BOT!</strong> Bot melempar dadu sekali lagi dalam 1.2 detik...`;
        setTimeout(() => {
          if (!token.cancelled && !isGameOver) handleBotTurn();
        }, 1200);
        return;
      }

      // Kembalikan Giliran ke Pemain jika bukan angka 6
      isPlayerTurn = true;
      diceBtn.disabled = false;
      gameStatus.innerHTML += `<br><strong>👉 Giliran Anda! Tekan "Kocok Dadu" untuk melangkah.</strong>`;
    });
  }

  /**
   * 13. Mulai Ulang Permainan — Hentikan SEMUA animasi yang sedang berjalan seketika
   */
  function resetGame() {
    // 1. Batalkan semua animasi aktif (token lama di-cancel, token baru dibuat)
    cancelAllAnimations();

    // 2. Reset state permainan
    playerPos = 1;
    botPos = 1;
    isPlayerTurn = true;
    isGameOver = false;

    // 3. Bersihkan animasi selebrasi kemenangan & confetti
    const victoryOverlay = document.getElementById('victoryOverlay');
    if (victoryOverlay) victoryOverlay.remove();

    const finishTile = document.querySelector('.tile-finish');
    if (finishTile) finishTile.classList.remove('celebrate-finish');

    // 4. Bersihkan class animasi yang mungkin masih menempel di pion
    [userPawn, botPawn].forEach(p => {
      if (!p) return;
      p.classList.remove('hopping', 'ladder-climbing', 'ladder-hop', 'snake-slipping', 'climbing', 'victory-winner');
    });

    // 5. Bersihkan highlight tangga & ular yang mungkin masih menyala
    boardSvgOverlay.querySelectorAll('.ladder-active').forEach(el => el.classList.remove('ladder-active'));
    boardSvgOverlay.querySelectorAll('.snake-active').forEach(el => el.classList.remove('snake-active'));

    // 6. Reset tampilan
    diceBtn.disabled = false;
    diceDisplay.textContent = '⚀';
    gameStatus.textContent = 'Permainan di-reset. Tekan "Kocok Dadu" untuk memulai!';

    // 7. Pindahkan pion ke posisi awal
    renderPawns();
  }

  // Event Listeners
  if (diceBtn) diceBtn.addEventListener('click', handlePlayerTurn);
  if (resetBtn) resetBtn.addEventListener('click', resetGame);
  if (quickResetBtn) quickResetBtn.addEventListener('click', resetGame);

  // Resize Listener: Pastikan Gambar Tangga & Ular selalu pas jika ukuran jendela browser berubah
  window.addEventListener('resize', () => {
    drawSnakesAndLaddersSvg();
    renderPawns();
  });

  // Inisialisasi Papan 10x10 Awal
  initBoard();
});
