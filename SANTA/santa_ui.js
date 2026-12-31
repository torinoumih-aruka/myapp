/**
 * S.A.N.T.A. System 共通UI・画面制御モジュール
 * 各章のHTMLから window.SantaUI.init(config) を呼び出して使用します。
 */
window.SantaUI = (function () {
  "use strict";

  const HISTORY_STORAGE_KEY = "SANTA QUERY";
  const MAX_HISTORY_COUNT = 10;
  const CHAPTER4_REACHED_KEY = "SANTA_CHAPTER4_REACHED";
  const SECRET_HINT_DOUBLE_TAP_MS = 450;

  /**
   * 専門用語ヒント対応表
   * 他の語句を追加する場合は、この配列に { key, title, description } を追加してください。
   */
  const TERM_HINTS = [
    {
      key: "テーブル",
      title: "用語ヒント：テーブル",
      description: "データベースでは表形式でデータが保存されており、ひとつのデータの塊を「テーブル」と言います。例えば、顧客情報が保存されているデータは「顧客テーブル」と言ったりします。"
    },
    {
      key: "SQL",
      title: "用語ヒント：SQL",
      description: "SQL（Structured Query Language）は、データベースからデータを検索・追加・更新・削除するための標準的なプログラム言語です。"
    },
    {
      key: "SELECT",
      title: "用語ヒント：SELECT",
      description: "SQL言語における、データを検索するための命令です。文法は「SELECT 項目名 FROM テーブル名」。SELECT *と書くと、そのテーブルの全ての項目を表示するため便利です。"
    },
    {
      key: "WHERE",
      title: "用語ヒント：WHERE",
      description: "SELECT命令をする際に、データを特定の条件で絞り込むためのキーワードです。文法はFROM句の後ろに「WHERE 項目名1=条件1 [[AND/OR] 項目名2=条件2]」。例えば、select * from t_presents where target_id = '0626'と書くと、target_idが0626のデータだけで絞り込まれます。"
    },
    {
      key: "演算子",
      title: "用語ヒント：演算子",
      description: "プログラムの世界における+-×÷などの計算や操作を行うためのキーワードです。"
    },
    {
      key: "AND",
      title: "用語ヒント：AND",
      description: "WHERE句で2つの条件が両方とも成立する場合のみヒットする検索を行うときに使用します。例えば、target_id = '0626' AND user_id = 'ABCD'と書くと、target_idが0626で、user_idがABCDのデータのみが検索できます。どちらか一方のみの条件が成立したときにヒットさせる場合は、ANDの代わりにORを使用します。"
    },
    {
      key: "LIKE",
      title: "用語ヒント：LIKE",
      description: "前方一致、部分一致などの検索を行うときに使用する演算子です。例えば、accessed_at like '2026-12%'と書くと、accessed_atが「2026-12から始まる」検索を行うことができ、accessed_at like '%12%'と書くと「12を含む」検索を行います。"
    },
    {
      key: "昇順",
      title: "用語ヒント：昇順",
      description: "アルファベット順、番号順など。低い値ほど先になり、高い値ほど後になる順序のこと。対義語は降順。"
    },
    {
      key: "ORDER BY",
      title: "用語ヒント：ORDER BY",
      description: "SELECT命令をする際に、データの表示順を指定するための命令です。文法はSELECT文の末尾に「ORDER BY 項目名1[,項目名2]」。例えば、select * from t_presents where target_id = '0626' order by updated_atと書くと、target_idが0626だけで絞り込まれたデータがupdated_atの昇順で表示されます。"
    },
    {
      key: "関数",
      title: "用語ヒント：関数",
      description: "特定の処理を行う機能のことを言います。このゲームでは、DECODE,LEFT,RIGHT関数が使用できます。"
    },
    {
      key: "DECODE",
      title: "用語ヒント：DECODE",
      description: "マスターの内容をマッピングさせて、SELECT結果に表示させる関数です。例えば、select decode(screen_id,'m_screen') from t_access_logs と書くと、screen_idに対応した名前をm_screenマスターから取り出して表示します。\n※本来のDECODE関数とは引数が異なります。"
    },
    {
      key: "LEFT",
      title: "用語ヒント：LEFT",
      description: "文字列の左からN桁を取り出す関数です。例えば、select left(accessed_at,10) from t_access_logs と書くとaccessed_atの先頭10桁(YYYY-MM-DD)のみを表示します。"
    },
    {
      key: "RIGHT",
      title: "用語ヒント：RIGHT",
      description: "文字列の右からN桁を取り出す関数です。例えば、select left(accessed_at,8) from t_access_logs と書くとaccessed_atの末尾8桁(HH:mm:SS)のみを表示します。"
    },
    {
      key: "マスター",
      title: "用語ヒント：マスター",
      description: "テーブルに登録するデータのうち、一元管理したい情報を集中管理しているテーブルをマスターと呼びます。このシステムでは、テーブル名が「m_」からはじまるものをマスターと呼んでいます。"
    },
    {
      key: "スナップショット",
      title: "用語ヒント：スナップショット",
      description: "ある時点のデータベースのバックアップのこと。"
    }
  ];

  /**
   * チャプター4到達後に有効になる隠しヒント対応表
   * 各ヒントの内容（title / description）を自由に編集してください。
   */
  const SECRET_HINTS = [
    {
      key: "hint1",
      title: "ダッシャーのヒント１",
      description: "SELECTした結果を縦読み"
    },
    {
      key: "hint2",
      title: "ダッシャーのヒント２",
      description: "どちらかのテーブルは、五十音表が必要"
    },
    {
      key: "hint3",
      title: "ダッシャーのヒント３",
      description: "keywordがキーワード"
    },
    {
      key: "hint4",
      title: "ダッシャーのヒント４",
      description: "select\n  left(right(accessed_at,5),2) as keyword\nfrom\n  t_access_logs\nwhere\n  user_id = 'BJ1U49'\nand accessed_at like '%00:%'\nand accessed_at like '%:00'\nand target_id = '0626'\norder by\n  accessed_at asc"
    },
    {
      key: "hint5",
      title: "ダッシャーのヒント５",
      description: "select\n  recipient_id\n  ,updated_at\n  ,location_id as keyword\nfrom\n  t_presents\nwhere\n  recipient_id = '0626'\norder by\n  updated_at"
    },
  ];

  let selectedHistoryIndex = -1;
  let scrollRevealTicking = false;
  let scrollRevealInitialized = false;
  let sqlConsoleLockState = null;

  let currentConfig = {
    chapter: null,
    requiredKey: null,            // 前画面の回答（文字列または配列）。指定時は ?key=... の一致が必須
    requiredKeyParam: "key",      // 検証するクエリパラメータ名
    requiredKeyCaseSensitive: false,
    enableSqlConsole: false,
    sqlPlaceholder: "例: SELECT * FROM t_presents",
    revealDuration: null,       // 例: 1.4 または "1.4s"（未指定時はCSSの --reveal-duration を使用）
    revealTriggerRatio: 0.82,   // 画面上部から何%の位置に入ったらフェードイン開始するか
    tableSchemas: {},
    visibleTables: null,
    db: {},
    decodeTables: {},
    dbaDecodeTables: {},
    answer: "",
    answerCaseSensitive: false,
    answerErrorMsg: "ERROR: 回答が一致しません。実行結果をもう一度確認してください。",
    onClear: null,
    steps: null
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
    if (!dropdown || !menuItem) return;
    const isOpen = dropdown.classList.contains("show");
    closeAllMenus();
    if (!isOpen) {
      dropdown.classList.add("show");
      menuItem.classList.add("active");
    }
  }

  function renderTableDropdown() {
    const dropdown = document.getElementById("dropdownTables");
    if (!dropdown || !Array.isArray(currentConfig.visibleTables)) return;

    dropdown.innerHTML = "";
    currentConfig.visibleTables.forEach(tableName => {
      const item = document.createElement("div");
      item.className = "dropdown-item";
      item.textContent = tableName;
      item.onclick = function (event) {
        openTableModal(tableName, event);
      };
      dropdown.appendChild(item);
    });
  }

  function openTableModal(tableName, event) {
    if (event) event.stopPropagation();
    closeAllMenus();

    const schemaDef = currentConfig.tableSchemas[tableName];
    if (!schemaDef) return;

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
    const modal = document.getElementById("tableModal");
    if (modal) modal.classList.remove("show");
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
    const menubar = document.querySelector(".menubar");
    if (menubar && !document.getElementById("menuHistory")) {
      const historyMenu = document.createElement("div");
      historyMenu.className = "menu-item";
      historyMenu.id = "menuHistory";
      historyMenu.textContent = "Query History";
      historyMenu.onclick = openHistoryModal;
      menubar.appendChild(historyMenu);
    }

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

    openSqlConsole();

    const textarea = document.getElementById("sqlInput");
    if (textarea) {
      textarea.value = textarea.value.trim()
        ? textarea.value + "\n" + target.sql
        : target.sql;
      textarea.focus();
    }
    closeHistoryModal();
  }

  /* =========================================
     3.5. 専門用語ヒントモーダル
     ========================================= */
  function setupTermHintModalUI() {
    if (document.getElementById("termHintModal")) return;

    const modal = document.createElement("div");
    modal.id = "termHintModal";
    modal.className = "modal-overlay";
    modal.onclick = function (e) {
      if (e.target.id === "termHintModal") closeTermHintModal();
    };

    modal.innerHTML = `
      <div class="win95-modal">
        <div class="win95-titlebar">
          <span id="termHintModalTitle">用語ヒント</span>
          <button type="button" class="win95-close-btn" onclick="SantaUI.closeTermHintModal()">×</button>
        </div>
        <div class="win95-modal-body">
          <div id="termHintModalBody" class="term-hint-body"></div>
          <div class="modal-footer">
            <button type="button" class="win98-btn" onclick="SantaUI.closeTermHintModal()">閉じる</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function openTermHintModal(termKey, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    closeAllMenus();
    setupTermHintModalUI();

    const targetKey = String(termKey || "").trim().toLowerCase();
    const entry = TERM_HINTS.find(item => String(item.key).toLowerCase() === targetKey);
    if (!entry) return;

    const titleEl = document.getElementById("termHintModalTitle");
    const bodyEl = document.getElementById("termHintModalBody");
    const modal = document.getElementById("termHintModal");

    if (titleEl) titleEl.textContent = entry.title || `用語ヒント：${entry.key}`;
    if (bodyEl) bodyEl.textContent = entry.description || "";
    if (modal) modal.classList.add("show");
  }

  function closeTermHintModal() {
    const modal = document.getElementById("termHintModal");
    if (modal) modal.classList.remove("show");
  }

  /* =========================================
     3.6. チャプター4到達フラグ＆隠しヒント（ダブルタップ）
     ========================================= */
  function isChapter4Reached() {
    try {
      return localStorage.getItem(CHAPTER4_REACHED_KEY) === "true";
    } catch (_) {
      return false;
    }
  }

  function setChapter4Reached(reached) {
    try {
      localStorage.setItem(CHAPTER4_REACHED_KEY, reached ? "true" : "false");
    } catch (_) {
      // Storage制限時は無視
    }
  }

  function openSecretHintModal(hintKey) {
    if (!isChapter4Reached()) return;

    closeAllMenus();
    setupTermHintModalUI();

    const targetKey = String(hintKey || "").trim().toLowerCase();
    const entry = SECRET_HINTS.find(item => String(item.key).toLowerCase() === targetKey);
    if (!entry) return;

    const titleEl = document.getElementById("termHintModalTitle");
    const bodyEl = document.getElementById("termHintModalBody");
    const modal = document.getElementById("termHintModal");

    if (titleEl) titleEl.textContent = entry.title || "ヒント";
    if (bodyEl) bodyEl.textContent = entry.description || "";
    if (modal) modal.classList.add("show");
  }

  function setupSecretHints() {
    document.querySelectorAll("[data-secret-hint]").forEach(el => {
      if (el.dataset.secretHintBound === "true") return;
      el.dataset.secretHintBound = "true";

      let lastTapTime = 0;

      el.addEventListener("click", function (event) {
        if (!isChapter4Reached()) return;

        const now = Date.now();
        if (now - lastTapTime <= SECRET_HINT_DOUBLE_TAP_MS) {
          lastTapTime = 0;
          event.preventDefault();
          event.stopPropagation();
          if (window.getSelection) {
            const sel = window.getSelection();
            if (sel && sel.removeAllRanges) sel.removeAllRanges();
          }
          openSecretHintModal(el.dataset.secretHint);
        } else {
          lastTapTime = now;
        }
      });
    });
  }

  /* =========================================
     4. 開閉式SQLコンソール（案B）
     ========================================= */
  function setupSqlConsoleUI() {
    if (!currentConfig.enableSqlConsole) return;

    document.body.classList.add("has-sql-console");

    if (!document.getElementById("sqlDockBar")) {
      const dock = document.createElement("div");
      dock.id = "sqlDockBar";
      dock.className = "sql-dock-bar";
      dock.innerHTML = `
        <div class="sql-dock-inner">
          <button type="button" id="sqlDockToggleBtn" class="win98-btn sql-dock-toggle-btn" onclick="SantaUI.toggleSqlConsole()">
            <span>[&gt;_] SQL端末を開く</span>
          </button>
          <span id="sqlDockStatus" class="sql-dock-status">SQL: READY</span>
        </div>
      `;
      document.body.appendChild(dock);
    }

    if (!document.getElementById("sqlDrawer")) {
      const drawer = document.createElement("section");
      drawer.id = "sqlDrawer";
      drawer.className = "sql-drawer";
      drawer.setAttribute("aria-label", "SQL実行端末");
      drawer.innerHTML = `
        <div class="sql-drawer-window">
          <div class="sql-drawer-titlebar">
            <span>SQL Terminal - S.A.N.T.A. Query Executor</span>
            <button type="button" id="sqlDrawerCloseTopBtn" class="win95-close-btn" title="閉じる" onclick="SantaUI.closeSqlConsole()">▼</button>
          </div>
          <div class="sql-drawer-body">
            <textarea id="sqlInput" class="win98-textarea" placeholder="${escapeHtml(currentConfig.sqlPlaceholder || "")}"></textarea>
            <p id="sqlError" class="error_msg"></p>
            <div class="sql-drawer-actions">
              <button type="button" class="win98-btn" onclick="SantaUI.executeSQL()">SQL実行</button>
              <button type="button" class="win98-btn" onclick="SantaUI.clearSqlInput()">クリア</button>
              <button type="button" class="win98-btn" onclick="SantaUI.openHistoryModal(event)">履歴</button>
              <button type="button" id="sqlDrawerCloseBtn" class="win98-btn" onclick="SantaUI.closeSqlConsole()">閉じる</button>
            </div>
            <div id="resultArea" class="result-wrapper"></div>
          </div>
        </div>
      `;
      document.body.appendChild(drawer);
    } else {
      const textarea = document.getElementById("sqlInput");
      if (textarea && currentConfig.sqlPlaceholder) {
        textarea.placeholder = currentConfig.sqlPlaceholder;
      }
    }
  }

  function setSqlDockStatus(text) {
    const statusEl = document.getElementById("sqlDockStatus");
    if (statusEl) statusEl.textContent = text;
  }

  function setSqlCloseButtonsDisabled(disabled) {
    ["sqlDrawerCloseTopBtn", "sqlDrawerCloseBtn", "sqlDockToggleBtn"].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = Boolean(disabled);
    });
  }

  function unlockSqlConsoleClose() {
    if (sqlConsoleLockState && sqlConsoleLockState.cleanupScroll) {
      sqlConsoleLockState.cleanupScroll();
    }
    sqlConsoleLockState = null;
    setSqlCloseButtonsDisabled(false);
  }

  function attachResultScrollConfirm(resultArea) {
    if (!sqlConsoleLockState || !resultArea) return;

    if (sqlConsoleLockState.cleanupScroll) {
      sqlConsoleLockState.cleanupScroll();
      sqlConsoleLockState.cleanupScroll = null;
    }

    const state = sqlConsoleLockState;
    state.promptOpen = false;
    state.requireScrollUpFirst = false;
    resultArea.scrollTop = 0;

    function triggerConfirm() {
      if (!sqlConsoleLockState || sqlConsoleLockState !== state || state.promptOpen) return;
      state.promptOpen = true;

      window.setTimeout(function () {
        if (!sqlConsoleLockState || sqlConsoleLockState !== state) return;
        const msg = state.confirmMessage || "データの確認は終わりましたか？「はい」を押すと、物語が先に進みます。";
        const ok = window.confirm(msg);
        state.promptOpen = false;

        if (ok) {
          const onConfirm = state.onConfirm;
          const unlockId = state.unlockSectionId;
          unlockSqlConsoleClose();
          closeSqlConsole(true);
          if (unlockId) {
            unlockSection(unlockId);
          }
          if (typeof onConfirm === "function") {
            onConfirm();
          }
        } else {
          // キャンセル時は少し上へ戻してから再度末端へ達したときに再確認する
          state.requireScrollUpFirst = true;
        }
      }, 80);
    }

    function onResultScroll() {
      if (!sqlConsoleLockState || sqlConsoleLockState !== state || state.promptOpen) return;

      const distanceToBottom = resultArea.scrollHeight - (resultArea.scrollTop + resultArea.clientHeight);
      if (state.requireScrollUpFirst) {
        if (distanceToBottom > 24) {
          state.requireScrollUpFirst = false;
        }
        return;
      }

      if (distanceToBottom <= 6) {
        triggerConfirm();
      }
    }

    resultArea.addEventListener("scroll", onResultScroll, { passive: true });
    state.cleanupScroll = function () {
      resultArea.removeEventListener("scroll", onResultScroll);
    };

    // 結果がスクロール不要なほど短い画面サイズの場合は描画直後に確認を出す
    window.requestAnimationFrame(function () {
      if (!sqlConsoleLockState || sqlConsoleLockState !== state) return;
      if (resultArea.scrollHeight <= resultArea.clientHeight + 2) {
        triggerConfirm();
      }
    });
  }

  function openSqlConsole(options) {
    const drawer = document.getElementById("sqlDrawer");
    if (!drawer) return;

    const opts = options || {};
    if (typeof opts.presetSql === "string") {
      const textarea = document.getElementById("sqlInput");
      if (textarea) textarea.value = opts.presetSql;
    }

    if (opts.lockUntilResultScrollEnd) {
      unlockSqlConsoleClose();
      sqlConsoleLockState = {
        confirmMessage: opts.confirmMessage || "データの確認は終わりましたか？「はい」を押すと、物語が先に進みます。",
        unlockSectionId: opts.unlockSectionId || null,
        onConfirm: typeof opts.onConfirm === "function" ? opts.onConfirm : null,
        cleanupScroll: null,
        promptOpen: false,
        requireScrollUpFirst: false
      };
      setSqlCloseButtonsDisabled(true);
      setSqlDockStatus("SQL: 結果を最後まで確認してください");
    }

    drawer.classList.add("open");
    const btn = document.getElementById("sqlDockToggleBtn");
    if (btn) btn.innerHTML = "<span>[&gt;_] SQL端末を閉じる</span>";
  }

  function closeSqlConsole(force) {
    if (sqlConsoleLockState && !force) {
      return;
    }
    const drawer = document.getElementById("sqlDrawer");
    if (!drawer) return;
    drawer.classList.remove("open");
    const btn = document.getElementById("sqlDockToggleBtn");
    if (btn) btn.innerHTML = "<span>[&gt;_] SQL端末を開く</span>";
  }

  function toggleSqlConsole() {
    const drawer = document.getElementById("sqlDrawer");
    if (!drawer) return;
    if (drawer.classList.contains("open")) {
      closeSqlConsole();
    } else {
      openSqlConsole();
      const textarea = document.getElementById("sqlInput");
      if (textarea) textarea.focus();
    }
  }

  function clearSqlInput() {
    const textarea = document.getElementById("sqlInput");
    const errorEl = document.getElementById("sqlError");
    if (textarea) {
      textarea.value = "";
      textarea.focus();
    }
    if (errorEl) errorEl.textContent = "";
  }

  /* =========================================
     5. SQL実行＆グリッド描画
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
    if (!resultArea) return;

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
      const rowClass = row && row.__elevated ? ' class="row-elevated"' : "";
      html += `<tr${rowClass}>`;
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
    const inputEl = document.getElementById("sqlInput");
    const errorEl = document.getElementById("sqlError");
    const resultArea = document.getElementById("resultArea");
    if (!inputEl || !errorEl || !resultArea) return;

    const rawInput = inputEl.value;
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
      setSqlDockStatus("SQL: ERROR");
      return;
    }

    saveQueryHistory(rawInput);
    renderResultTable(res.columns, res.rows);
    setSqlDockStatus(`SQL: ${res.rows.length} row(s)`);

    if (sqlConsoleLockState && res.rows.length > 0) {
      attachResultScrollConfirm(resultArea);
    }
  }

  function unlockSection(sectionId, triggerBtnId) {
    if (triggerBtnId) {
      const btn = document.getElementById(triggerBtnId);
      if (btn) btn.disabled = true;
    }

    const section = document.getElementById(sectionId);
    if (!section) return;

    section.classList.remove("locked");
    section.classList.add("unlocked");
    window.requestAnimationFrame(function () {
      updateScrollReveal(false);
    });
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* =========================================
     6. スクロール連動フェードイン演出
        （未表示状態から設定時間をかけてゆっくり表示し、
          一度表示された文章は上に戻しても維持）
     ========================================= */
  function applyRevealDuration(duration) {
    if (duration == null || duration === "") return;
    const cssVal = typeof duration === "number" ? `${duration}s` : String(duration);
    document.documentElement.style.setProperty("--reveal-duration", cssVal);
  }

  function updateScrollReveal(isInitial = false) {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const docHeight = document.documentElement.scrollHeight;
    const scrollBottom = window.scrollY + vh;
    const atPageBottom = scrollBottom >= docHeight - 28;
    const triggerRatio = typeof currentConfig.revealTriggerRatio === "number"
      ? currentConfig.revealTriggerRatio
      : 0.82;
    const triggerY = vh * triggerRatio;

    let initialVisibleCount = 0;

    document.querySelectorAll(".scroll-reveal").forEach(el => {
      // すでに表示済みならそのまま維持（上に戻しても消えない）
      if (el.classList.contains("is-visible")) return;

      // 非表示（未アンロックのステップ内など）はスキップ
      if (el.offsetParent === null) return;

      const rect = el.getBoundingClientRect();
      const shouldReveal =
        rect.top <= triggerY ||
        (atPageBottom && rect.top < vh);

      if (shouldReveal) {
        if (isInitial) {
          // ページ表示直後に画面内にある要素は、何もない状態から順番に浮かび上がる
          el.style.transitionDelay = `${(initialVisibleCount * 0.18).toFixed(2)}s`;
          initialVisibleCount++;
        } else {
          el.style.transitionDelay = "0s";
        }
        el.classList.add("is-visible");
      }
    });
  }

  function scheduleScrollReveal() {
    if (scrollRevealTicking) return;
    scrollRevealTicking = true;
    window.requestAnimationFrame(function () {
      scrollRevealTicking = false;
      updateScrollReveal(false);
    });
  }

  function setupScrollReveal() {
    applyRevealDuration(currentConfig.revealDuration);
    document.body.classList.add("reveal-ready");

    if (!scrollRevealInitialized) {
      scrollRevealInitialized = true;
      window.addEventListener("scroll", scheduleScrollReveal, { passive: true });
      window.addEventListener("resize", scheduleScrollReveal, { passive: true });
    }

    // 初期状態（opacity: 0）を1フレーム描画させてから初回フェードインを開始
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        updateScrollReveal(true);
      });
    });
  }

  /* =========================================
     7. 回答チェック（単一回答 / 複数ステップ両対応）
     ========================================= */
  function resolveStepConfig(stepId) {
    if (Array.isArray(currentConfig.steps) && currentConfig.steps.length > 0) {
      if (stepId) {
        return currentConfig.steps.find(s => s.id === stepId) || null;
      }
      return currentConfig.steps[0];
    }

    // 従来の単一回答設定への後方互換
    return {
      id: "default",
      inputId: "answerInput",
      errorId: "answerError",
      clearId: "clearBox",
      btnId: null,
      unlockSectionId: null,
      answer: currentConfig.answer,
      caseSensitive: currentConfig.answerCaseSensitive,
      errorMsg: currentConfig.answerErrorMsg,
      onClear: currentConfig.onClear
    };
  }

  function checkAnswer(stepId) {
    const step = resolveStepConfig(stepId);
    if (!step) return;

    const inputEl = document.getElementById(step.inputId || "answerInput");
    const errorEl = document.getElementById(step.errorId || "answerError");
    const clearBox = document.getElementById(step.clearId || "clearBox");
    if (!inputEl || !errorEl || !clearBox) return;

    const input = inputEl.value.trim();
    errorEl.textContent = "";

    if (!input) {
      errorEl.textContent = "ERROR: 回答を入力してください。";
      return;
    }

    const answers = Array.isArray(step.answer) ? step.answer : [step.answer];
    const caseSensitive = Boolean(step.caseSensitive);

    const isCorrect = answers.some(ans => {
      if (caseSensitive) {
        return input === String(ans);
      }
      return input.toLowerCase() === String(ans).toLowerCase();
    });

    if (!isCorrect) {
      errorEl.textContent =
        step.errorMsg ||
        currentConfig.answerErrorMsg ||
        "ERROR: 回答が一致しません。実行結果をもう一度確認してください。";
      return;
    }

    // 正解時の表示更新
    closeSqlConsole();
    clearBox.style.display = "block";
    inputEl.readOnly = true;
    inputEl.classList.add("solved");

    if (step.btnId) {
      const btn = document.getElementById(step.btnId);
      if (btn) {
        btn.disabled = true;
        btn.textContent = "認証完了";
      }
    }

    // 後続DOMステップの展開（チャプター内進行）
    if (step.unlockSectionId) {
      const nextSection = document.getElementById(step.unlockSectionId);
      if (nextSection) {
        nextSection.classList.remove("locked");
        nextSection.classList.add("unlocked");
        window.requestAnimationFrame(function () {
          updateScrollReveal(false);
        });
      }
    }

    if (step.nextSqlPlaceholder) {
      const sqlInput = document.getElementById("sqlInput");
      if (sqlInput) sqlInput.placeholder = step.nextSqlPlaceholder;
    }

    if (step.nextLinkId && step.nextPageUrl) {
      const linkEl = document.getElementById(step.nextLinkId);
      if (linkEl) {
        const paramName = currentConfig.requiredKeyParam || "key";
        const keyVal = Array.isArray(step.answer) ? String(step.answer[0]) : String(step.answer);
        linkEl.setAttribute("href", `${step.nextPageUrl}?${paramName}=${encodeURIComponent(keyVal)}`);
      }
    }

    clearBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

    if (typeof step.onClear === "function") {
      step.onClear();
    }
  }

  /* =========================================
     8. クエリ文字列によるアクセス認証ガード
     ========================================= */
  function verifyAccessKey(config) {
    if (config.requiredKey == null || config.requiredKey === "") {
      return true;
    }

    const paramName = config.requiredKeyParam || "key";
    const params = new URLSearchParams(window.location.search);
    const provided = (params.get(paramName) || "").trim();
    if (!provided) {
      return false;
    }

    const expectedList = Array.isArray(config.requiredKey)
      ? config.requiredKey
      : [config.requiredKey];

    return expectedList.some(exp => {
      if (config.requiredKeyCaseSensitive) {
        return provided === String(exp);
      }
      return provided.toLowerCase() === String(exp).toLowerCase();
    });
  }

  function renderAccessDenied() {
    document.querySelectorAll("nav.menubar, #tableModal, #historyModal, #sqlDockBar, #sqlDrawer").forEach(el => {
      el.remove();
    });

    const container = document.querySelector("main.container");
    const deniedHtml = `
      <div class="sys-header">
        SYS://S.A.N.T.A._NETWORK [AUTH: DENIED] [STATUS: LOCKED]
      </div>
      <h1>==ACCESS DENIED==</h1>
      <p class="error_msg" style="font-size: 14px; margin: 12px 0;">
        ERROR: 認証キーが不足しているか、一致しません。
      </p>
      <p class="story_msg">このページを開くには、前の画面の回答を正しく送信して進んでください。</p>
      <div style="margin-top: 16px;">
        <a href="index.html" class="win98-btn">ログイン画面へ戻る</a>
      </div>
    `;

    if (container) {
      container.innerHTML = deniedHtml;
    } else {
      const main = document.createElement("main");
      main.className = "container";
      main.innerHTML = deniedHtml;
      document.body.appendChild(main);
    }
  }

  /* =========================================
     9. 初期化
     ========================================= */
  function init(config) {
    const userConfig = config || {};
    let chapterData = {};

    if (userConfig.chapter != null && window.SantaData) {
      chapterData = window.SantaData.getChapterConfig(userConfig.chapter);
    }

    const defaultEnableSql = userConfig.chapter != null;
    currentConfig = Object.assign(
      {},
      currentConfig,
      chapterData,
      { enableSqlConsole: defaultEnableSql },
      userConfig
    );

    // 前画面の回答（クエリ文字列）チェック
    if (!verifyAccessKey(currentConfig)) {
      renderAccessDenied();
      startMatrix();
      return;
    }

    // チャプター4到達時に到達フラグをTRUEにする
    if (Number(currentConfig.chapter) >= 4) {
      setChapter4Reached(true);
    }

    document.addEventListener("click", closeAllMenus);
    renderTableDropdown();
    setupQueryHistoryUI();
    setupTermHintModalUI();
    setupSecretHints();
    setupSqlConsoleUI();
    setupScrollReveal();
    startMatrix();
  }

  return {
    init,
    TERM_HINTS,
    SECRET_HINTS,
    isChapter4Reached,
    setChapter4Reached,
    toggleMenu,
    openTableModal,
    closeTableModal,
    closeModalOnOverlay,
    openHistoryModal,
    closeHistoryModal,
    pasteSelectedHistory,
    openTermHintModal,
    closeTermHintModal,
    openSecretHintModal,
    openSqlConsole,
    closeSqlConsole,
    toggleSqlConsole,
    clearSqlInput,
    executeSQL,
    checkAnswer,
    unlockSection,
    refreshScrollReveal: updateScrollReveal
  };
})();
