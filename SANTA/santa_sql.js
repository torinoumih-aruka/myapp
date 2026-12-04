/**
 * S.A.N.T.A. System 疑似SQL解釈エンジン
 * 各章のHTMLから読み込んで使用します。
 */
window.SantaSQL = (function () {
  "use strict";

  /**
   * 括弧のネストとクォートを考慮してカンマ区切りを分割
   */
  function splitTopLevel(str, delimiter = ",") {
    const result = [];
    let current = "";
    let depth = 0;
    let inQuote = null;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];

      if (inQuote) {
        current += ch;
        if (ch === inQuote) inQuote = null;
        continue;
      }

      if (ch === "'" || ch === '"') {
        inQuote = ch;
        current += ch;
      } else if (ch === "(") {
        depth++;
        current += ch;
      } else if (ch === ")") {
        depth--;
        current += ch;
      } else if (ch === delimiter && depth === 0) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }

    if (current.trim() !== "") {
      result.push(current.trim());
    }
    return result;
  }

  /**
   * 式を評価（カラム名、リテラル、関数ネストに対応）
   */
  function evaluateExpr(expr, row, validCols, decodeTables) {
    const trimmed = expr.trim();

    // 文字列リテラル ('...' または "...")
    const strMatch = trimmed.match(/^(['"])(.*)\1$/);
    if (strMatch) {
      return strMatch[2];
    }

    // 数値リテラル
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      return Number(trimmed);
    }

    // 関数呼び出し: FUNC_NAME(arg1, arg2, ...)
    const funcMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\((.*)\)$/);
    if (funcMatch) {
      const funcName = funcMatch[1].toUpperCase();
      const args = splitTopLevel(funcMatch[2], ",");

      if (funcName === "LEFT") {
        if (args.length !== 2) {
          throw new Error("SYNTAX ERROR: LEFT関数は引数を2つ指定してください。（例: LEFT(col, 3)）");
        }
        const str = String(evaluateExpr(args[0], row, validCols, decodeTables));
        const len = Number(evaluateExpr(args[1], row, validCols, decodeTables));
        if (Number.isNaN(len) || len < 0) {
          throw new Error("ERROR: LEFT関数の第2引数は0以上の数値で指定してください。");
        }
        return str.slice(0, len);
      }

      if (funcName === "RIGHT") {
        if (args.length !== 2) {
          throw new Error("SYNTAX ERROR: RIGHT関数は引数を2つ指定してください。（例: RIGHT(col, 2)）");
        }
        const str = String(evaluateExpr(args[0], row, validCols, decodeTables));
        const len = Number(evaluateExpr(args[1], row, validCols, decodeTables));
        if (Number.isNaN(len) || len < 0) {
          throw new Error("ERROR: RIGHT関数の第2引数は0以上の数値で指定してください。");
        }
        return len === 0 ? "" : str.slice(-len);
      }

      if (funcName === "SUBSTR" || funcName === "SUBSTRING") {
        if (args.length < 2 || args.length > 3) {
          throw new Error("SYNTAX ERROR: SUBSTR関数は引数を2〜3個指定してください。（例: SUBSTR(col, 1, 3)）");
        }
        const str = String(evaluateExpr(args[0], row, validCols, decodeTables));
        const start = Number(evaluateExpr(args[1], row, validCols, decodeTables));
        if (Number.isNaN(start) || start < 1) {
          throw new Error("ERROR: SUBSTR関数の開始位置は1以上の数値で指定してください。");
        }
        if (args.length === 3) {
          const len = Number(evaluateExpr(args[2], row, validCols, decodeTables));
          return str.substring(start - 1, start - 1 + len);
        }
        return str.substring(start - 1);
      }

      if (funcName === "DECODE") {
        if (args.length !== 2) {
          throw new Error("SYNTAX ERROR: DECODE関数は「DECODE(カラム名, '辞書テーブル名')」の形式で指定してください。");
        }
        const key = String(evaluateExpr(args[0], row, validCols, decodeTables));
        const dictName = String(evaluateExpr(args[1], row, validCols, decodeTables)).toLowerCase();
        const dict = decodeTables[dictName];
        if (!dict) {
          throw new Error(`ERROR: 復号辞書 '${dictName}' が見つからないか、アクセス権限がありません。`);
        }
        return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : `[UNKNOWN:${key}]`;
      }

      throw new Error(`ERROR: 未定義の関数 '${funcMatch[1]}' です。`);
    }

    // カラム名
    const colName = trimmed.toLowerCase();
    if (validCols.includes(colName)) {
      return row[colName];
    }

    throw new Error(`ERROR: カラムまたは式 '${trimmed}' が正しくありません。`);
  }

  /**
   * 疑似SQLを実行して結果を返す
   * @param {string} rawInput - 入力されたSQL文字列
   * @param {Object} db - テーブルデータ { tableName: [ { col: val }, ... ] }
   * @param {Object} [decodeTables={}] - DECODE用辞書 { dictName: { code: decoded } }
   * @returns {{ ok: boolean, columns?: string[], rows?: Object[], error?: string }}
   */
  function execute(rawInput, db, decodeTables = {}) {
    const normalized = String(rawInput || "")
      .replace(/ /g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/;+$/, "")
      .trim();

    if (!normalized) {
      return { ok: false, error: "ERROR: SQL文が入力されていません。" };
    }

    // 基本構文パース
    const sqlRegex = /^select\s+(.+?)\s+from\s+([a-zA-Z0-9_]+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(.+?))?$/i;
    const match = normalized.match(sqlRegex);

    if (!match) {
      return {
        ok: false,
        error: "SYNTAX ERROR: SQLの構文が正しくありません。（例: SELECT * FROM t_presents）"
      };
    }

    const selectPart = match[1].trim();
    const rawTableName = match[2];
    const tableName = rawTableName.toLowerCase();
    const wherePart = match[3] ? match[3].trim() : null;
    const orderPart = match[4] ? match[4].trim() : null;

    if (!db || !db[tableName]) {
      return {
        ok: false,
        error: `ERROR: テーブル '${rawTableName}' は存在しないか、アクセス権限がありません。`
      };
    }

    let rows = db[tableName].map(row => ({ ...row }));
    const validCols = rows.length > 0 ? Object.keys(rows[0]) : [];

    try {
      // WHERE句の評価（AND区切りに対応）
      if (wherePart) {
        const conditions = wherePart.split(/\s+and\s+/i);
        for (const cond of conditions) {
          const condMatch = cond.trim().match(/^(.+?)\s*(=|!=|<>)\s*(.+)$/);
          if (!condMatch) {
            throw new Error("SYNTAX ERROR: WHERE句は「カラム名 = '値'」の形式で指定してください。");
          }
          const leftExpr = condMatch[1].trim();
          const operator = condMatch[2];
          const rightExpr = condMatch[3].trim();

          rows = rows.filter(row => {
            const leftVal = String(evaluateExpr(leftExpr, row, validCols, decodeTables)).toLowerCase();
            // 右辺がクォートなしの文字列でも値として扱えるようにフォールバック
            let rightVal;
            try {
              rightVal = String(evaluateExpr(rightExpr, row, validCols, decodeTables)).toLowerCase();
            } catch (_) {
              rightVal = rightExpr.replace(/^['"]|['"]$/g, "").toLowerCase();
            }

            if (operator === "=") return leftVal === rightVal;
            return leftVal !== rightVal;
          });
        }
      }

      // ORDER BY句の評価（式や関数もソート可能）
      if (orderPart) {
        const orderMatch = orderPart.match(/^(.+?)(?:\s+(asc|desc))?$/i);
        const orderExpr = orderMatch[1].trim();
        const orderDir = orderMatch[2] ? orderMatch[2].toLowerCase() : "asc";

        // 事前に式が有効か1行目でチェック
        if (rows.length > 0) {
          evaluateExpr(orderExpr, rows[0], validCols, decodeTables);
        }

        rows.sort((a, b) => {
          const valA = evaluateExpr(orderExpr, a, validCols, decodeTables);
          const valB = evaluateExpr(orderExpr, b, validCols, decodeTables);

          const numA = Number(valA);
          const numB = Number(valB);
          let cmp = 0;

          if (!Number.isNaN(numA) && !Number.isNaN(numB) && valA !== "" && valB !== "") {
            cmp = numA - numB;
          } else {
            cmp = String(valA).localeCompare(String(valB), "ja");
          }
          return orderDir === "desc" ? -cmp : cmp;
        });
      }

      // SELECT句の評価
      let columns = [];
      let outputRows = [];

      if (selectPart === "*") {
        columns = validCols;
        outputRows = rows;
      } else {
        const selectItems = splitTopLevel(selectPart, ",");
        columns = selectItems.map(item => item.trim());

        // 0件でも構文・カラムチェックを行うためダミー評価は行わず、レコードごとに評価
        outputRows = rows.map(row => {
          const out = {};
          columns.forEach(colExpr => {
            out[colExpr] = evaluateExpr(colExpr, row, validCols, decodeTables);
          });
          return out;
        });

        // 0件のときでもカラム存在チェックを行いたい場合
        if (rows.length === 0 && db[tableName].length > 0) {
          columns.forEach(colExpr => {
            evaluateExpr(colExpr, db[tableName][0], validCols, decodeTables);
          });
        }
      }

      return { ok: true, columns, rows: outputRows };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  return { execute };
})();
