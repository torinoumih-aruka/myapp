/**
 * S.A.N.T.A. System 共通UI・画面制御モジュール
 * 各章のHTMLから window.SantaUI.init(config) を呼び出して使用します。
 */
window.SantaUI = (function () {
  "use strict";

  const HISTORY_STORAGE_KEY = "SANTA QUERY";
  const MAX_HISTORY_COUNT = 10;

  let selectedHistoryIndex = -1;

  let currentConfig = {
    tableSchemas: {},
    db: {},
    decodeTables: {},
    dbaDecodeTables: {},
    answer: "",
    answerCaseSensitive: false,
    answerErrorMsg: "ERROR: 回答が一致しません。実行結果をもう一度確認してください。",
    onClear: null
  };

  /* =========================================
     1. マトリックス風背景アニメーション
     ========================================= */
  function startMatrix() {
    const canvas = document.getElementById("matrixCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const fontSize = 14;
    let columns = 0;
    let drops = [];

    function initMatrix() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / fontSize);
      drops = Array(columns).fill(1).map(() => Math.floor(Math.random() * -30));
    }

    function drawMatrix() {
      ctx.fillStyle = "rgba(13, 13, 13, 0.12)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#006600";
      ctx.font = fontSize + "px monospace";

      for (let i = 0; i < drops.length; i++) {
        const text = Math.random() > 0.5 ? "1" : "0";
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }

    initMatrix();
    window.addEventListener("resize", initMatrix);
    setInterval(drawMatrix, 100);
  }

  /* =========================================
     2. メニューバー＆テーブル定義モーダル制御
     ========================================= */
  function closeAllMenus() {
    document.querySelectorAll(".dropdown").forEach(el => el.classList.remove("show"));
    document.querySelectorAll(".menu-item").forEach(el => el.classList.remove("active"));
  }

  function toggleMenu(dropdownId, menuId, event) {
    event.stopPropagation();
    const dropdown = document.getElementById(dropdownId);
    const menuItem = document.getElementById(menuId);
    const isOpen = dropdown.classList.contains("show");
    closeAllMenus();
    if (!isOpen) {
      dropdown.classList.add("show");
      menuItem.classList.add("active");
    }
  }

  function openTableModal(tableName, event) {
    event.stopPropagation();
    closeAllMenus();

    const schemaDef = currentConfig.tableSchemas[tableName];
    if (!schemaDef) return;

    // { comment, columns } 形式と従来の配列形式の両方に対応
    const tableComment = Array.isArray(schemaDef) ? "" : (schemaDef.comment || "");
    const columns = Array.isArray(schemaDef) ? schemaDef : (schemaDef.columns || []);

    const titleText = tableComment
      ? `Table:${tableName} (${tableComment})`
      : `Table:${tableName}`;
    document.getElementById("modalTitle").textContent = titleText;

    const tbody = document.getElementById("modalSchemaBody");
    tbody.innerHTML = "";

    columns.forEach(col => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="pk-cell">${escapeHtml(col.pk || "")}</td>
        <td>${escapeHtml(col.name)}</td>
        <td>${escapeHtml(col.nullable || "")}</td>
        <td>${escapeHtml(col.type)}</td>
        <td>${escapeHtml(col.comment || "")}</td>
      `;
      tbody.appendChild(tr);
    });

    document.getElementById("tableModal").classList.add("show");
  }

  function closeTableModal() {
    document.getElementById("tableModal").classList.remove("show");
  }

  function closeModalOnOverlay(event) {
    if (event.target.id === "tableModal") {
      closeTableModal();
    }
  }

  /* =========================================
     3. クエリ履歴（LocalStorage: "SANTA QUERY"）
     ========================================= */
  function formatDateTime(date) {
    const pad = n => String(n).padStart(2, "0");
    return (
      date.getFullYear() + "/" +
      pad(date.getMonth() + 1) + "/" +
      pad(date.getDate()) + " " +
      pad(date.getHours()) + ":" +
      pad(date.getMinutes()) + ":" +
      pad(date.getSeconds())
    );
  }

  function loadQueryHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveQueryHistory(sql) {
    const trimmed = String(sql || "").trim();
    if (!trimmed) return;

    const history = loadQueryHistory();
    history.push({
      time: formatDateTime(new Date()),
      sql: trimmed
    });

    // 10件を超えたら最も古い履歴（先頭）を削除
    while (history.length > MAX_HISTORY_COUNT) {
      history.shift();
    }

    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch (_) {
      // Storage制限時は無視
    }
  }

  function setupQueryHistoryUI() {
    // メニューバーに "Query History" を追加
    const menubar = document.querySelector(".menubar");
    if (menubar && !document.getElementById("menuHistory")) {
      const historyMenu = document.createElement("div");
      historyMenu.className = "menu-item";
      historyMenu.id = "menuHistory";
      historyMenu.textContent = "Query History";
      historyMenu.onclick = openHistoryModal;
      menubar.appendChild(historyMenu);
    }

    // 履歴モーダルDOMを生成
    if (!document.getElementById("historyModal")) {
      const modal = document.createElement("div");
      modal.id = "historyModal";
      modal.className = "modal-overlay";
      modal.onclick = function (e) {
        if (e.target.id === "historyModal") closeHistoryModal();
      };

      modal.innerHTML = `
        <div class="win95-modal">
          <div class="win95-titlebar">
            <span>Query History (最新10件)</span>
            <button type="button" class="win95-close-btn" onclick="SantaUI.closeHistoryModal()">×</button>
          </div>
          <div class="win95-modal-body">
            <div id="historyList" class="history-list"></div>
            <div class="modal-footer">
              <button type="button" class="win98-btn" onclick="SantaUI.pasteSelectedHistory()">SQL貼り付け</button>
              <button type="button" class="win98-btn" onclick="SantaUI.closeHistoryModal()">閉じる</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
  }

  function renderHistoryList() {
    const listEl = document.getElementById("historyList");
    if (!listEl) return;

    const history = loadQueryHistory();
    listEl.innerHTML = "";
    selectedHistoryIndex = -1;

    if (history.length === 0) {
      listEl.innerHTML = `<div class="history-empty">実行履歴はまだありません。</div>`;
      return;
    }

    // 新しい履歴を上に表示
    const reversed = history.slice().reverse();
    reversed.forEach((entry, idx) => {
      const item = document.createElement("div");
      item.className = "history-item";
      item.innerHTML = `
        <div class="history-time">[${escapeHtml(entry.time)}]</div>
        <div>${escapeHtml(entry.sql)}</div>
      `;
      item.onclick = function () {
        listEl.querySelectorAll(".history-item").forEach(el => el.classList.remove("selected"));
        item.classList.add("selected");
        selectedHistoryIndex = idx;
      };
      listEl.appendChild(item);
    });
  }

  function openHistoryModal(event) {
    if (event) event.stopPropagation();
    closeAllMenus();
    renderHistoryList();
    const modal = document.getElementById("historyModal");
    if (modal) modal.classList.add("show");
  }

  function closeHistoryModal() {
    const modal = document.getElementById("historyModal");
    if (modal) modal.classList.remove("show");
  }

  function pasteSelectedHistory() {
    const history = loadQueryHistory();
    if (history.length === 0 || selectedHistoryIndex < 0) {
      return;
    }

    const reversed = history.slice().reverse();
    const target = reversed[selectedHistoryIndex];
    if (!target) return;

    const textarea = document.getElementById("sqlInput");
    if (textarea) {
      textarea.value = textarea.value + "\n" + target.sql;
      textarea.focus();
    }
    closeHistoryModal();
  }

  /* =========================================
     4. SQL実行＆グリッド描画
     ========================================= */
  function escapeHtml(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderResultTable(columns, rows) {
    const resultArea = document.getElementById("resultArea");

    if (rows.length === 0) {
      resultArea.innerHTML = `<div class="row-count">0 rows returned.</div>`;
      return;
    }

    let html = `<table class="result-table"><thead><tr>`;
    columns.forEach(col => {
      html += `<th>${escapeHtml(col)}</th>`;
    });
    html += `</tr></thead><tbody>`;

    rows.forEach(row => {
      html += `<tr>`;
      columns.forEach(col => {
        html += `<td>${escapeHtml(row[col])}</td>`;
      });
      html += `</tr>`;
    });

    html += `</tbody></table>`;
    html += `<div class="row-count">${rows.length} row(s) returned.</div>`;
    resultArea.innerHTML = html;
  }

  function executeSQL() {
    const rawInput = document.getElementById("sqlInput").value;
    const errorEl = document.getElementById("sqlError");
    const resultArea = document.getElementById("resultArea");

    errorEl.textContent = "";
    resultArea.innerHTML = "";

    const res = SantaSQL.execute(
      rawInput,
      currentConfig.db,
      currentConfig.decodeTables,
      currentConfig.dbaDecodeTables
    );
    if (!res.ok) {
      errorEl.textContent = res.error;
      return;
    }

    // エラーとならなかったSQLのみ履歴へ登録
    saveQueryHistory(rawInput);
    renderResultTable(res.columns, res.rows);
  }

  /* =========================================
     5. 回答チェック
     ========================================= */
  function checkAnswer() {
    const input = document.getElementById("answerInput").value.trim();
    const errorEl = document.getElementById("answerError");
    const clearBox = document.getElementById("clearBox");

    errorEl.textContent = "";

    if (!input) {
      errorEl.textContent = "ERROR: 回答を入力してください。";
      return;
    }

    const answers = Array.isArray(currentConfig.answer)
      ? currentConfig.answer
      : [currentConfig.answer];

    const isCorrect = answers.some(ans => {
      if (currentConfig.answerCaseSensitive) {
        return input === String(ans);
      }
      return input.toLowerCase() === String(ans).toLowerCase();
    });

    if (isCorrect) {
      clearBox.style.display = "block";
      clearBox.scrollIntoView({ behavior: "smooth" });
      if (typeof currentConfig.onClear === "function") {
        currentConfig.onClear();
      }
    } else {
      errorEl.textContent = currentConfig.answerErrorMsg;
    }
  }

  /* =========================================
     6. 初期化
     ========================================= */
  function init(config) {
    currentConfig = Object.assign({}, currentConfig, config);
    document.addEventListener("click", closeAllMenus);
    setupQueryHistoryUI();
    startMatrix();
  }

  return {
    init,
    toggleMenu,
    openTableModal,
    closeTableModal,
    closeModalOnOverlay,
    openHistoryModal,
    closeHistoryModal,
    pasteSelectedHistory,
    executeSQL,
    checkAnswer
  };
})();