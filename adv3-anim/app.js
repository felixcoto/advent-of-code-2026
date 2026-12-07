(() => {
  const canvas = document.getElementById("gridCanvas");
  const ctx = canvas.getContext("2d");

  const datasetSelect = document.getElementById("datasetSelect");
  const partSelect = document.getElementById("partSelect");
  const fileInput = document.getElementById("fileInput");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const stepBtn = document.getElementById("stepBtn");
  const nextEventBtn = document.getElementById("nextEventBtn");
  const resetBtn = document.getElementById("resetBtn");
  const speedSlider = document.getElementById("speedSlider");
  const speedLabel = document.getElementById("speedLabel");
  const skipEmptyCheck = document.getElementById("skipEmptyCheck");
  const showPendingCheck = document.getElementById("showPendingCheck");
  const showFoundCheck = document.getElementById("showFoundCheck");
  const showDiscardedCheck = document.getElementById("showDiscardedCheck");
  const hoverBar = document.getElementById("hoverBar");

  const statCursor = document.getElementById("statCursor");
  const statProgress = document.getElementById("statProgress");
  const statTrees = document.getElementById("statTrees");
  const statFound = document.getElementById("statFound");
  const statPending = document.getElementById("statPending");
  const statDiscarded = document.getElementById("statDiscarded");
  const logList = document.getElementById("logList");
  const logCount = document.getElementById("logCount");

  let customDataset = null;
  let state = null;
  let playing = false;
  let lastFrameTime = 0;
  let stepAccumulator = 0;
  let cellSize = 40;
  let hoverCell = null;

  function keyOf(r, c) {
    return `${r},${c}`;
  }

  function parseGrid(text) {
    const lines = text
      .replace(/\r/g, "")
      .split("\n")
      .filter((l) => l.length > 0);
    const rows = lines.length;
    const cols = rows > 0 ? Math.max(...lines.map((l) => l.length)) : 0;
    return { lines, rows, cols };
  }

  function initSimulation() {
    playing = false;
    updatePlayButton();

    const dsKey = datasetSelect.value;
    const rawText =
      dsKey === "custom" && customDataset
        ? customDataset.text
        : window.ADV3_DATASETS[dsKey].text;

    const { lines, rows, cols } = parseGrid(rawText);
    const part = partSelect.value;

    // Tamaño óptimo del canvas
    const maxDim = Math.max(rows, cols, 1);
    const targetSize = maxDim <= 15 ? 540 : 705;
    cellSize = Math.max(4, Math.floor(targetSize / maxDim));
    canvas.width = cols * cellSize;
    canvas.height = rows * cellSize;

    state = {
      part,
      lines,
      rows,
      cols,
      row: 1,
      col: 1,
      done: rows === 0 || cols === 0,
      treesCount: 0,
      foundCount: 0,
      discardedCount: 0,
      totalEvents: 0,
      // Estructuras equivalentes a App.java
      oldTrees: new Map(), // row -> Map(col -> {row, col})
      pendingSquares: new Map(), // row -> Map(col -> Set<PendingSquare>)
      activePending: new Set(), // Set<PendingSquare>
      allScannedTrees: [], // [{row, col}] para pintar
      foundSquares: [], // [{corners: [{row,col}...]}]
      discardFlashes: [], // [{corners, reason, createdAt}]
      foundFlashes: [], // [{corners, createdAt}]
      logs: [],
      lastCell: null,
    };

    logList.innerHTML = "";
    updateStats();
    render();
  }

  function addPendingToMap(row, col, ps) {
    let rowMap = state.pendingSquares.get(row);
    if (!rowMap) {
      rowMap = new Map();
      state.pendingSquares.set(row, rowMap);
    }
    let list = rowMap.get(col);
    if (!list) {
      list = [];
      rowMap.set(col, list);
    }
    list.push(ps);
  }

  function removePendingFromMap(row, col, ps) {
    const rowMap = state.pendingSquares.get(row);
    if (!rowMap) return;
    const list = rowMap.get(col);
    if (!list) return;
    const idx = list.indexOf(ps);
    if (idx !== -1) list.splice(idx, 1);
  }

  function pushLog(type, text) {
    state.totalEvents++;
    state.logs.unshift({ type, text, id: state.totalEvents });
    if (state.logs.length > 60) state.logs.pop();
  }

  function renderLogs() {
    logCount.textContent = `${state.totalEvents} eventos`;
    logList.innerHTML = state.logs
      .map((item) => `<div class="log-item ${item.type}">${item.text}</div>`)
      .join("");
  }

  function isCellInteresting(r, c) {
    const ch = state.lines[r - 1][c - 1];
    if (ch === "#") return true;
    const rowMap = state.pendingSquares.get(r);
    if (rowMap && rowMap.has(c) && rowMap.get(c).length > 0) return true;
    return false;
  }

  // Ejecuta exactamente una celda (row, col) igual que App.java
  function stepOneCell() {
    if (state.done) return false;

    const r = state.row;
    const c = state.col;
    const line = state.lines[r - 1];
    const car = c <= line.length ? line[c - 1] : ".";
    const now = performance.now();
    let hadInterestingEvent = false;

    state.lastCell = { row: r, col: c, car };

    if (car === "#") {
      hadInterestingEvent = true;
      const tree = { row: r, col: c };
      state.treesCount++;
      state.allScannedTrees.push(tree);
      pushLog("tree", `🌳 (${r}, ${c}): Árbol '#' encontrado`);

      if (state.part === "part1") {
        let rowMapOldTrees = state.oldTrees.get(r);
        if (!rowMapOldTrees) {
          rowMapOldTrees = new Map();
          state.oldTrees.set(r, rowMapOldTrees);
        }
        for (const oldTree of rowMapOldTrees.values()) {
          const d = c - oldTree.col;
          const t3 = { row: r + d, col: oldTree.col };
          const t4 = { row: r + d, col: c };
          const ps = {
            corners: [oldTree, tree, t3, t4],
            pending: new Map([
              [keyOf(t3.row, t3.col), t3],
              [keyOf(t4.row, t4.col), t4],
            ]),
          };
          for (const p of ps.pending.values()) {
            addPendingToMap(p.row, p.col, ps);
          }
          state.activePending.add(ps);
          pushLog(
            "pending",
            `🔷 Candidato desde (${oldTree.row},${oldTree.col}) y (${r},${c}) → espera (${t3.row},${t3.col}) y (${t4.row},${t4.col})`
          );
        }
        rowMapOldTrees.set(c, tree);
      } else {
        // part2: todos los oldTrees con row <= r y col < c
        for (const [oldR, oldTreeRowMap] of state.oldTrees.entries()) {
          if (oldR < 1 || oldR > r) continue;
          for (const [oldC, oldTree] of oldTreeRowMap.entries()) {
            if (oldC < 1 || oldC >= c) continue;

            const t3 = {
              row: r + (c - oldTree.col),
              col: c - (r - oldTree.row),
            };
            const t4 = {
              row: oldTree.row + (c - oldTree.col),
              col: oldTree.col - (r - oldTree.row),
            };

            const pendingList = [t3, t4];
            let toInsert = true;
            const remaining = [];

            for (const nextPoint of pendingList) {
              if (nextPoint.row < 1 || nextPoint.col < 1) {
                toInsert = false;
                break;
              }
              if (nextPoint.row <= r) {
                const oldRowMap2 = state.oldTrees.get(nextPoint.row);
                if (oldRowMap2 && oldRowMap2.has(nextPoint.col)) {
                  // Ya estaba visto como '#'
                } else {
                  toInsert = false;
                }
              } else {
                remaining.push(nextPoint);
              }
            }

            if (toInsert) {
              const ps = {
                corners: [oldTree, tree, t3, t4],
                pending: new Map(
                  remaining.map((p) => [keyOf(p.row, p.col), p])
                ),
              };
              for (const p of ps.pending.values()) {
                addPendingToMap(p.row, p.col, ps);
              }
              state.activePending.add(ps);
              const expStr = remaining
                .map((p) => `(${p.row},${p.col})`)
                .join(" y ");
              pushLog(
                "pending",
                `🔷 Candidato (${oldTree.row},${oldTree.col})–(${r},${c}) → espera ${expStr}`
              );
            } else {
              state.discardedCount++;
              state.discardFlashes.push({
                corners: [oldTree, tree, t3, t4],
                createdAt: now,
              });
              pushLog(
                "discard",
                `❌ Descartado al crear (${oldTree.row},${oldTree.col})–(${r},${c}): vértice fuera de límites o '.' previo`
              );
            }
          }
        }
        let rowMap = state.oldTrees.get(r);
        if (!rowMap) {
          rowMap = new Map();
          state.oldTrees.set(r, rowMap);
        }
        rowMap.set(c, tree);
      }

      // Comprobar cuadrados pendientes en (r, c)
      const rowMapPending = state.pendingSquares.get(r);
      if (rowMapPending && rowMapPending.has(c)) {
        const pendingList = rowMapPending.get(c);
        rowMapPending.delete(c);
        for (const ps of pendingList) {
          ps.pending.delete(keyOf(r, c));
          if (ps.pending.size === 0) {
            state.activePending.delete(ps);
            state.foundCount++;
            state.foundSquares.push({ corners: ps.corners });
            state.foundFlashes.push({ corners: ps.corners, createdAt: now });
            const coords = ps.corners
              .map((p) => `(${p.row},${p.col})`)
              .join(" ");
            pushLog("found", `✅ ¡Cuadrado #${state.foundCount} encontrado! ${coords}`);
          }
        }
      }
    } else {
      // car === '.' -> quitar cuadrados pendientes erróneos
      const rowMap = state.pendingSquares.get(r);
      if (rowMap && rowMap.has(c)) {
        const pendingList = rowMap.get(c);
        rowMap.delete(c);
        if (pendingList.length > 0) {
          hadInterestingEvent = true;
          for (const ps of pendingList) {
            ps.pending.delete(keyOf(r, c));
            for (const other of ps.pending.values()) {
              removePendingFromMap(other.row, other.col, ps);
            }
            state.activePending.delete(ps);
            state.discardedCount++;
            state.discardFlashes.push({
              corners: ps.corners,
              createdAt: now,
            });
            pushLog(
              "discard",
              `❌ Descartado en (${r},${c}): había '.' donde se esperaba '#'`
            );
          }
        }
      }
    }

    // Avanzar cursor
    if (c < state.cols) {
      state.col++;
    } else {
      // Fin de fila: limpieza como en App.java
      state.pendingSquares.delete(r);
      if (state.part === "part1") {
        state.oldTrees.delete(r);
      }
      if (r < state.rows) {
        state.row++;
        state.col = 1;
      } else {
        state.done = true;
        playing = false;
        updatePlayButton();
        pushLog(
          "found",
          `🏁 Fin del fichero. Total encontrados: ${state.foundCount}, descartados: ${state.discardedCount}`
        );
      }
    }

    return hadInterestingEvent;
  }

  function stepNextInteresting() {
    if (state.done) return;
    let safety = 0;
    while (!state.done && safety < 25000) {
      safety++;
      const interesting = stepOneCell();
      if (interesting || state.done) break;
    }
    updateStats();
    renderLogs();
    render();
  }

  function updateStats() {
    const totalCells = state.rows * state.cols || 1;
    const processed = state.done
      ? totalCells
      : (state.row - 1) * state.cols + (state.col - 1);
    const pct = Math.min(100, Math.round((processed / totalCells) * 100));

    statCursor.textContent = state.done
      ? "FIN"
      : `(${state.row}, ${state.col})`;
    statProgress.textContent = `${pct}%`;
    statTrees.textContent = state.treesCount;
    statFound.textContent = state.foundCount;
    statPending.textContent = state.activePending.size;
    statDiscarded.textContent = state.discardedCount;
  }

  function drawSquarePolygon(corners, strokeStyle, fillStyle, lineWidth, dashed) {
    // Ordenar esquinas por ángulo respecto al centroide para dibujar siempre un cuadrado limpio
    const cx = corners.reduce((s, p) => s + p.col, 0) / 4;
    const cy = corners.reduce((s, p) => s + p.row, 0) / 4;
    const ordered = [...corners].sort(
      (a, b) => Math.atan2(a.row - cy, a.col - cx) - Math.atan2(b.row - cy, b.col - cx)
    );

    ctx.save();
    ctx.beginPath();
    ordered.forEach((p, idx) => {
      const x = (p.col - 0.5) * cellSize;
      const y = (p.row - 0.5) * cellSize;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    if (dashed) ctx.setLineDash([4, 4]);
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    ctx.restore();
  }

  function render() {
    if (!state) return;
    const now = performance.now();
    const { rows, cols } = state;

    // Fondo no escaneado
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Zona ya escaneada
    ctx.fillStyle = "#131d33";
    if (state.done) {
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      if (state.row > 1) {
        ctx.fillRect(0, 0, cols * cellSize, (state.row - 1) * cellSize);
      }
      if (state.col > 1) {
        ctx.fillRect(
          0,
          (state.row - 1) * cellSize,
          (state.col - 1) * cellSize,
          cellSize
        );
      }
    }

    // Rejilla sutil si las celdas son grandes
    if (cellSize >= 10) {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        ctx.moveTo(0, r * cellSize);
        ctx.lineTo(cols * cellSize, r * cellSize);
      }
      for (let c = 0; c <= cols; c++) {
        ctx.moveTo(c * cellSize, 0);
        ctx.lineTo(c * cellSize, rows * cellSize);
      }
      ctx.stroke();
    }

    // Puntos '#' aún no escaneados (muy tenues para orientarse)
    ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
    for (let r = 1; r <= rows; r++) {
      const line = state.lines[r - 1];
      for (let c = 1; c <= line.length; c++) {
        if (
          !state.done &&
          (r > state.row || (r === state.row && c >= state.col)) &&
          line[c - 1] === "#"
        ) {
          const pad = Math.max(1, cellSize * 0.25);
          ctx.fillRect(
            (c - 1) * cellSize + pad,
            (r - 1) * cellSize + pad,
            Math.max(1.5, cellSize - pad * 2),
            Math.max(1.5, cellSize - pad * 2)
          );
        }
      }
    }

    // Cuadrados encontrados
    if (showFoundCheck.checked) {
      for (const sq of state.foundSquares) {
        drawSquarePolygon(
          sq.corners,
          "rgba(245, 158, 11, 0.85)",
          "rgba(245, 158, 11, 0.12)",
          Math.max(1.5, cellSize * 0.08),
          false
        );
      }
    }

    // Cuadrados pendientes activos (límite visual para 141x141)
    if (showPendingCheck.checked) {
      let drawn = 0;
      for (const ps of state.activePending) {
        if (drawn++ > 250) break;
        drawSquarePolygon(
          ps.corners,
          "rgba(6, 182, 212, 0.55)",
          "rgba(6, 182, 212, 0.06)",
          Math.max(1, cellSize * 0.06),
          true
        );
        // Marcar vértices pendientes
        ctx.fillStyle = "rgba(6, 182, 212, 0.85)";
        for (const p of ps.pending.values()) {
          if (p.row >= 1 && p.row <= rows && p.col >= 1 && p.col <= cols) {
            ctx.beginPath();
            ctx.arc(
              (p.col - 0.5) * cellSize,
              (p.row - 0.5) * cellSize,
              Math.max(2, cellSize * 0.16),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      }
    }

    // Flashes de descartados (se desvanecen en 900ms)
    state.discardFlashes = state.discardFlashes.filter(
      (f) => now - f.createdAt < 900
    );
    if (showDiscardedCheck.checked) {
      for (const f of state.discardFlashes) {
        const alpha = Math.max(0, 1 - (now - f.createdAt) / 900);
        drawSquarePolygon(
          f.corners,
          `rgba(239, 68, 68, ${alpha.toFixed(2)})`,
          `rgba(239, 68, 68, ${(alpha * 0.18).toFixed(2)})`,
          Math.max(1.5, cellSize * 0.09),
          true
        );
      }
    }

    // Flashes de recién encontrados
    state.foundFlashes = state.foundFlashes.filter(
      (f) => now - f.createdAt < 1100
    );
    if (showFoundCheck.checked) {
      for (const f of state.foundFlashes) {
        const alpha = Math.max(0, 1 - (now - f.createdAt) / 1100);
        drawSquarePolygon(
          f.corners,
          `rgba(253, 224, 71, ${alpha.toFixed(2)})`,
          `rgba(253, 224, 71, ${(alpha * 0.25).toFixed(2)})`,
          Math.max(2.5, cellSize * 0.14),
          false
        );
      }
    }

    // Árboles '#' escaneados
    ctx.fillStyle = "#10b981";
    for (const t of state.allScannedTrees) {
      const pad = Math.max(0.5, cellSize * 0.16);
      ctx.fillRect(
        (t.col - 1) * cellSize + pad,
        (t.row - 1) * cellSize + pad,
        Math.max(2, cellSize - pad * 2),
        Math.max(2, cellSize - pad * 2)
      );
    }

    // Cursor actual
    if (!state.done) {
      const x = (state.col - 1) * cellSize;
      const y = (state.row - 1) * cellSize;
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = Math.max(2, cellSize * 0.12);
      ctx.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
      ctx.fillStyle = "rgba(59, 130, 246, 0.35)";
      ctx.fillRect(x, y, cellSize, cellSize);
    }

    // Celda bajo el ratón
    if (hoverCell) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        (hoverCell.col - 1) * cellSize,
        (hoverCell.row - 1) * cellSize,
        cellSize,
        cellSize
      );
    }
  }

  function updatePlayButton() {
    if (state && state.done) {
      playPauseBtn.textContent = "✔ Completado";
      playPauseBtn.disabled = true;
    } else {
      playPauseBtn.disabled = false;
      playPauseBtn.textContent = playing ? "⏸ Pausar" : "▶ Reproducir";
    }
  }

  function loop(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = (timestamp - lastFrameTime) / 1000;
    lastFrameTime = timestamp;

    if (playing && state && !state.done) {
      const speed = Number(speedSlider.value);
      stepAccumulator += dt * speed;
      const stepsToRun = Math.min(2000, Math.floor(stepAccumulator));
      if (stepsToRun > 0) {
        stepAccumulator -= stepsToRun;
        let dirty = false;
        for (let i = 0; i < stepsToRun && !state.done; i++) {
          if (skipEmptyCheck.checked && !isCellInteresting(state.row, state.col)) {
            // Saltar celdas '.' vacías sin pendientes de forma rápida
            let skipped = 0;
            while (
              !state.done &&
              !isCellInteresting(state.row, state.col) &&
              skipped < 400
            ) {
              stepOneCell();
              skipped++;
            }
          }
          if (!state.done) {
            stepOneCell();
          }
          dirty = true;
        }
        if (dirty) {
          updateStats();
          renderLogs();
        }
      }
    }

    // Mantener animando flashes aunque esté en pausa si hay flashes activos
    if (
      state &&
      (playing ||
        state.discardFlashes.length > 0 ||
        state.foundFlashes.length > 0)
    ) {
      render();
    }

    requestAnimationFrame(loop);
  }

  // Eventos UI
  playPauseBtn.addEventListener("click", () => {
    if (state.done) return;
    playing = !playing;
    stepAccumulator = 0;
    updatePlayButton();
  });

  stepBtn.addEventListener("click", () => {
    playing = false;
    updatePlayButton();
    stepOneCell();
    updateStats();
    renderLogs();
    render();
  });

  nextEventBtn.addEventListener("click", () => {
    playing = false;
    updatePlayButton();
    stepNextInteresting();
  });

  resetBtn.addEventListener("click", initSimulation);
  datasetSelect.addEventListener("change", initSimulation);
  partSelect.addEventListener("change", initSimulation);

  speedSlider.addEventListener("input", () => {
    speedLabel.textContent = speedSlider.value;
  });

  [showPendingCheck, showFoundCheck, showDiscardedCheck].forEach((el) =>
    el.addEventListener("change", render)
  );

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      customDataset = { name: file.name, text: String(reader.result || "") };
      let opt = datasetSelect.querySelector('option[value="custom"]');
      if (!opt) {
        opt = document.createElement("option");
        opt.value = "custom";
        datasetSelect.appendChild(opt);
      }
      opt.textContent = `Archivo: ${file.name}`;
      datasetSelect.value = "custom";
      initSimulation();
    };
    reader.readAsText(file);
  });

  canvas.addEventListener("mousemove", (e) => {
    if (!state) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const c = Math.floor(x / cellSize) + 1;
    const r = Math.floor(y / cellSize) + 1;
    if (r >= 1 && r <= state.rows && c >= 1 && c <= state.cols) {
      hoverCell = { row: r, col: c };
      const ch = state.lines[r - 1][c - 1] || ".";
      const pendingHere =
        state.pendingSquares.get(r)?.get(c)?.length || 0;
      hoverBar.textContent = `Celda (${r}, ${c}) = '${ch}' | Cuadrados pendientes esperando aquí: ${pendingHere}`;
    } else {
      hoverCell = null;
    }
    render();
  });

  canvas.addEventListener("mouseleave", () => {
    hoverCell = null;
    hoverBar.textContent =
      "Pasa el ratón sobre la cuadrícula para inspeccionar una celda";
    render();
  });

  // Arranque
  initSimulation();
  requestAnimationFrame(loop);
})();
