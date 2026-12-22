/* Hafif çevrimdışı QR Kod SVG üreticisi (ISO/IEC 18004, Byte modu, ECC-L, Sürüm 1-6) */
(function (global) {
  const VERSIONS = [
    null,
    { size: 21, dataPerBlock: 19, eccPerBlock: 7, blocks: 1, align: [] },
    { size: 25, dataPerBlock: 34, eccPerBlock: 10, blocks: 1, align: [6, 18] },
    { size: 29, dataPerBlock: 55, eccPerBlock: 15, blocks: 1, align: [6, 22] },
    { size: 33, dataPerBlock: 80, eccPerBlock: 20, blocks: 1, align: [6, 26] },
    { size: 37, dataPerBlock: 108, eccPerBlock: 26, blocks: 1, align: [6, 30] },
    { size: 41, dataPerBlock: 68, eccPerBlock: 18, blocks: 2, align: [6, 34] }
  ];

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, eccLen) {
    const gen = rsGenerator(eccLen);
    const rem = new Uint8Array(eccLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      rem.copyWithin(0, 1);
      rem[eccLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < eccLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  function encodeBits(bytes, ver) {
    const totalDataBytes = ver.dataPerBlock * ver.blocks;
    const bits = [];
    const push = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    push(0b0100, 4); // Byte mode
    push(bytes.length, 8);
    for (const b of bytes) push(b, 8);
    const maxBits = totalDataBytes * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    push(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);
    let padIdx = 0;
    const pads = [0xec, 0x11];
    while (bits.length < maxBits) {
      push(pads[padIdx & 1], 8);
      padIdx++;
    }
    const dataBytes = new Uint8Array(totalDataBytes);
    for (let i = 0; i < totalDataBytes; i++) {
      let v = 0;
      for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
      dataBytes[i] = v;
    }

    const dataBlocks = [];
    const eccBlocks = [];
    for (let b = 0; b < ver.blocks; b++) {
      const slice = dataBytes.subarray(b * ver.dataPerBlock, (b + 1) * ver.dataPerBlock);
      dataBlocks.push(slice);
      eccBlocks.push(rsRemainder(slice, ver.eccPerBlock));
    }

    const stream = [];
    for (let i = 0; i < ver.dataPerBlock; i++) {
      for (let b = 0; b < ver.blocks; b++) {
        const byte = dataBlocks[b][i];
        for (let k = 7; k >= 0; k--) stream.push((byte >> k) & 1);
      }
    }
    for (let i = 0; i < ver.eccPerBlock; i++) {
      for (let b = 0; b < ver.blocks; b++) {
        const byte = eccBlocks[b][i];
        for (let k = 7; k >= 0; k--) stream.push((byte >> k) & 1);
      }
    }
    return stream;
  }

  function formatBits(mask) {
    // ECC Level L = 01
    let d = (0b01 << 3) | mask;
    let rem = d << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((d << 10) | rem) ^ 0x5412;
  }

  function buildMatrix(text) {
    const bytes = new TextEncoder().encode(String(text));
    let ver = null;
    for (let v = 1; v < VERSIONS.length; v++) {
      const cap = VERSIONS[v].dataPerBlock * VERSIONS[v].blocks - 2;
      if (bytes.length <= cap) { ver = VERSIONS[v]; break; }
    }
    if (!ver) throw new Error('QR içeriği çok uzun.');

    const n = ver.size;
    const base = Array.from({ length: n }, () => new Int8Array(n));
    const fixed = Array.from({ length: n }, () => new Uint8Array(n));

    const setFixed = (r, c, val) => {
      if (r >= 0 && r < n && c >= 0 && c < n) {
        base[r][c] = val ? 1 : 0;
        fixed[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inSquare = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setFixed(r0 + r, c0 + c, inSquare && (border || center) ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    for (let i = 8; i < n - 8; i++) {
      setFixed(6, i, i % 2 === 0 ? 1 : 0);
      setFixed(i, 6, i % 2 === 0 ? 1 : 0);
    }

    for (const r of ver.align) {
      for (const c of ver.align) {
        if ((r === 6 && c === 6) || (r === 6 && c === n - 7) || (r === n - 7 && c === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.max(Math.abs(dr), Math.abs(dc)) === 2 || (dr === 0 && dc === 0);
            setFixed(r + dr, c + dc, on ? 1 : 0);
          }
        }
      }
    }

    setFixed(n - 8, 8, 1); // dark module
    for (let i = 0; i < 9; i++) {
      if (i !== 6) { setFixed(8, i, 0); setFixed(i, 8, 0); }
    }
    for (let i = 0; i < 8; i++) {
      setFixed(8, n - 1 - i, 0);
      if (i < 7) setFixed(n - 1 - i, 8, 0);
    }

    const stream = encodeBits(bytes, ver);
    let bitIdx = 0;
    let up = true;
    for (let col = n - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < n; step++) {
        const r = up ? n - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!fixed[r][c]) {
            base[r][c] = bitIdx < stream.length ? stream[bitIdx++] : 0;
          }
        }
      }
      up = !up;
    }

    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2 + (r * c) % 3) === 0,
      (r, c) => (((r * c) % 2 + (r * c) % 3) % 2) === 0,
      (r, c) => (((r + c) % 2 + (r * c) % 3) % 2) === 0
    ];

    let bestMask = 0;
    let bestScore = Infinity;
    let bestGrid = null;

    for (let m = 0; m < 8; m++) {
      const g = base.map((row, r) => row.map((v, c) => (!fixed[r][c] && maskFn[m](r, c) ? v ^ 1 : v)));
      const fmt = formatBits(m);
      for (let i = 0; i < 15; i++) {
        const bit = (fmt >> (14 - i)) & 1;
        if (i < 6) g[8][i] = bit;
        else if (i < 8) g[8][i + 1] = bit;
        else if (i === 8) g[7][8] = bit;
        else g[14 - i][8] = bit;

        if (i < 7) g[n - 1 - i][8] = bit;
        else g[8][n - 15 + i] = bit;
      }
      g[n - 8][8] = 1;

      let penalty = 0;
      for (let r = 0; r < n; r++) {
        let run = 1;
        for (let c = 1; c < n; c++) {
          if (g[r][c] === g[r][c - 1]) run++;
          else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) penalty += 3 + (run - 5);
      }
      for (let c = 0; c < n; c++) {
        let run = 1;
        for (let r = 1; r < n; r++) {
          if (g[r][c] === g[r - 1][c]) run++;
          else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) penalty += 3 + (run - 5);
      }
      for (let r = 0; r < n - 1; r++) {
        for (let c = 0; c < n - 1; c++) {
          const v = g[r][c];
          if (v === g[r][c + 1] && v === g[r + 1][c] && v === g[r + 1][c + 1]) penalty += 3;
        }
      }
      let dark = 0;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c]) dark++;
      const pct = Math.abs((dark * 100) / (n * n) - 50);
      penalty += Math.floor(pct / 5) * 10;

      if (penalty < bestScore) { bestScore = penalty; bestMask = m; bestGrid = g; }
    }
    return bestGrid;
  }

  function toSvg(text, sizePx = 220) {
    const grid = buildMatrix(text);
    const n = grid.length;
    const pad = 4;
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c]) d += `M${c + pad},${r + pad}h1v1h-1z`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + pad * 2} ${n + pad * 2}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges" role="img" aria-label="QR Kod"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#17233f"/></svg>`;
  }

  global.QRCodeSvg = { toSvg, buildMatrix };
})(typeof window !== 'undefined' ? window : globalThis);
