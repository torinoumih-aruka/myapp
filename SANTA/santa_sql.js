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
   * SELECT句の1項目から「式」と「別名(AS)」を分離
   * 例: "location_id as 場所ID" -> { expr: "location_id", alias: "場所ID" }
   */
  function parseSelectItem(item) {
    const trimmed = item.trim();
    const asMatch = trimmed.match(/^(.+?)\s+as\s+([^\s]+)$/i);
    if (asMatch) {
      const expr = asMatch[1].trim();
      const alias = asMatch[2].trim().replace(/^["']|["']$/g, "");
      return { expr, alias };
    }
    return { expr: trimmed, alias: trimmed };
  }

  /**
   * 式を評価（カラム名、リテラル、関数ネストに対応）
   */
  function evaluateExpr(expr, row, validCols, decodeTables, dbaDecodeTables) {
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
        const str = String(evaluateExpr(args[0], row, validCols, decodeTables, dbaDecodeTables));
        const len = Number(evaluateExpr(args[1], row, validCols, decodeTables, dbaDecodeTables));
        if (Number.isNaN(len) || len < 0) {
          throw new Error("ERROR: LEFT関数の第2引数は0以上の数値で指定してください。");
        }
        return str.slice(0, len);
      }

      if (funcName === "RIGHT") {
        if (args.length !== 2) {
          throw new Error("SYNTAX ERROR: RIGHT関数は引数を2つ指定してください。（例: RIGHT(col, 2)）");
        }
        const str = String(evaluateExpr(args[0], row, validCols, decodeTables, dbaDecodeTables));
        const len = Number(evaluateExpr(args[1], row, validCols, decodeTables, dbaDecodeTables));
        if (Number.isNaN(len) || len < 0) {
          throw new Error("ERROR: RIGHT関数の第2引数は0以上の数値で指定してください。");
        }
        return len === 0 ? "" : str.slice(-len);
      }

      if (funcName === "SUBSTR" || funcName === "SUBSTRING") {
        if (args.length < 2 || args.length > 3) {
          throw new Error("SYNTAX ERROR: SUBSTR関数は引数を2〜3個指定してください。（例: SUBSTR(col, 1, 3)）");
        }
        const str = String(evaluateExpr(args[0], row, validCols, decodeTables, dbaDecodeTables));
        const start = Number(evaluateExpr(args[1], row, validCols, decodeTables, dbaDecodeTables));
        if (Number.isNaN(start) || start < 1) {
          throw new Error("ERROR: SUBSTR関数の開始位置は1以上の数値で指定してください。");
        }
        if (args.length === 3) {
          const len = Number(evaluateExpr(args[2], row, validCols, decodeTables, dbaDecodeTables));
          return str.substring(start - 1, start - 1 + len);
        }
        return str.substring(start - 1);
      }

      if (funcName === "DECODE") {
        if (args.length !== 2) {
          throw new Error("SYNTAX ERROR: DECODE関数は「DECODE(カラム名, '辞書テーブル名')」の形式で指定してください。");
        }
        const key = String(evaluateExpr(args[0], row, validCols, decodeTables, dbaDecodeTables));
        const dictName = String(evaluateExpr(args[1], row, validCols, decodeTables, dbaDecodeTables)).toLowerCase();

        if (!decodeTables[dictName]) {
          if (dbaDecodeTables && dbaDecodeTables[dictName]) {
            throw new Error(`PERMISSION DENIED: 復号辞書 '${dictName}' へのアクセス権限が不足しています。DBA権限の復号関数を使用してください。`);
          }
          throw new Error(`ERROR: 復号辞書 '${dictName}' が見つからないか、アクセス権限がありません。`);
        }
        const dict = decodeTables[dictName];
        return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : `[UNKNOWN:${key}]`;
      }

      if (funcName === "DBA_DECODE") {
        if (args.length !== 2) {
          throw new Error("SYNTAX ERROR: DBA_DECODE関数は「DBA_DECODE(カラム名, '辞書テーブル名')」の形式で指定してください。");
        }
        const key = String(evaluateExpr(args[0], row, validCols, decodeTables, dbaDecodeTables));
        const dictName = String(evaluateExpr(args[1], row, validCols, decodeTables, dbaDecodeTables)).toLowerCase();

        const dict = (dbaDecodeTables && dbaDecodeTables[dictName]) || decodeTables[dictName];
        if (!dict) {
          throw new Error(`ERROR: 復号辞書 '${dictName}' が見つかりません。`);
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
   * 括弧のネストとクォートを考慮してトップレベルの AND で条件を分割
   */
  function splitTopLevelAnd(str) {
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
        continue;
      }

      if (ch === "(") {
        depth++;
        current += ch;
        continue;
      }

      if (ch === ")") {
        depth--;
        current += ch;
        continue;
      }

      if (depth === 0) {
        const rest = str.slice(i);
        const andMatch = rest.match(/^\s+and\s+/i);
        if (andMatch && current.trim() !== "") {
          result.push(current.trim());
          current = "";
          i += andMatch[0].length - 1;
          continue;
        }
      }

      current += ch;
    }

    if (current.trim() !== "") {
      result.push(current.trim());
    }
    return result;
  }

  /**
   * SQL の LIKE パターン（% / _）を正規表現に変換（大文字小文字を区別しない）
   */
  function buildLikeRegex(pattern) {
    let regexStr = "^";
    for (let i = 0; i < pattern.length; i++) {
      const ch = pattern[i];
      if (ch === "%") {
        regexStr += "[\\s\\S]*";
      } else if (ch === "_") {
        regexStr += "[\\s\\S]";
      } else if (/[.*+?^${}()|[\]\\]/.test(ch)) {
        regexStr += "\\" + ch;
      } else {
        regexStr += ch;
      }
    }
    regexStr += "$";
    return new RegExp(regexStr, "i");
  }

  /**
   * WHERE句の右辺値を評価（式評価に失敗した場合はリテラル文字列として扱う）
   */
  function evaluateWhereValue(expr, row, validCols, decodeTables, dbaDecodeTables) {
    try {
      return String(evaluateExpr(expr, row, validCols, decodeTables, dbaDecodeTables));
    } catch (_) {
      return expr.trim().replace(/^['"]|['"]$/g, "");
    }
  }

  /**
   * 疑似SQLを実行して結果を返す
   */
  function execute(rawInput, db, decodeTables = {}, dbaDecodeTables = {}) {
    const normalized = String(rawInput || "")
      .replace(/\u3000/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/;+$/, "")
      .trim();

    if (!normalized) {
      return { ok: false, error: "ERROR: SQL文が入力されていません。" };
    }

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

    function copyRowMeta(target, source) {
      if (source && source.__elevated) {
        Object.defineProperty(target, "__elevated", {
          value: true,
          enumerable: false,
          configurable: true
        });
      }
      return target;
    }

    let rows = db[tableName].map(row => copyRowMeta({ ...row }, row));
    const validCols = rows.length > 0 ? Object.keys(rows[0]) : [];

    try {
      // WHERE句の評価（=, !=, <>, LIKE, NOT LIKE, IN, NOT IN 対応）
      if (wherePart) {
        const conditions = splitTopLevelAnd(wherePart);
        for (const rawCond of conditions) {
          const cond = rawCond.trim();

          // 1. IN / NOT IN
          const inMatch = cond.match(/^(.+?)\s+(not\s+in|in)\s*\((.*)\)$/i);
          if (inMatch) {
            const leftExpr = inMatch[1].trim();
            const isNotIn = /^not\s+in$/i.test(inMatch[2]);
            const rawList = splitTopLevel(inMatch[3], ",");
            if (rawList.length === 0) {
              throw new Error("SYNTAX ERROR: IN句の括弧内に値を1つ以上指定してください。（例: WHERE location_id IN ('L01_X8', 'L99_Z7')）");
            }

            // 結果0件時でも左辺の式バリデーションを行う
            if (rows.length === 0 && db[tableName].length > 0) {
              evaluateExpr(leftExpr, db[tableName][0], validCols, decodeTables, dbaDecodeTables);
            }

            rows = rows.filter(row => {
              const leftVal = String(evaluateExpr(leftExpr, row, validCols, decodeTables, dbaDecodeTables)).toLowerCase();
              const candidates = rawList.map(item =>
                evaluateWhereValue(item, row, validCols, decodeTables, dbaDecodeTables).toLowerCase()
              );
              const matched = candidates.includes(leftVal);
              return isNotIn ? !matched : matched;
            });
            continue;
          }

          // 2. LIKE / NOT LIKE
          const likeMatch = cond.match(/^(.+?)\s+(not\s+like|like)\s+(.+)$/i);
          if (likeMatch) {
            const leftExpr = likeMatch[1].trim();
            const isNotLike = /^not\s+like$/i.test(likeMatch[2]);
            const rightExpr = likeMatch[3].trim();

            if (rows.length === 0 && db[tableName].length > 0) {
              evaluateExpr(leftExpr, db[tableName][0], validCols, decodeTables, dbaDecodeTables);
            }

            rows = rows.filter(row => {
              const leftVal = String(evaluateExpr(leftExpr, row, validCols, decodeTables, dbaDecodeTables));
              const pattern = evaluateWhereValue(rightExpr, row, validCols, decodeTables, dbaDecodeTables);
              const matched = buildLikeRegex(pattern).test(leftVal);
              return isNotLike ? !matched : matched;
            });
            continue;
          }

          // 3. =, !=, <>
          const condMatch = cond.match(/^(.+?)\s*(=|!=|<>)\s*(.+)$/);
          if (!condMatch) {
            throw new Error("SYNTAX ERROR: WHERE句は「カラム名 = '値'」「LIKE 'パターン'」「IN ('値1', '値2')」の形式で指定してください。");
          }
          const leftExpr = condMatch[1].trim();
          const operator = condMatch[2];
          const rightExpr = condMatch[3].trim();

          if (rows.length === 0 && db[tableName].length > 0) {
            evaluateExpr(leftExpr, db[tableName][0], validCols, decodeTables, dbaDecodeTables);
          }

          rows = rows.filter(row => {
            const leftVal = String(evaluateExpr(leftExpr, row, validCols, decodeTables, dbaDecodeTables)).toLowerCase();
            const rightVal = evaluateWhereValue(rightExpr, row, validCols, decodeTables, dbaDecodeTables).toLowerCase();

            if (operator === "=") return leftVal === rightVal;
            return leftVal !== rightVal;
          });
        }
      }

      // ORDER BY句の評価
      if (orderPart) {
        const orderMatch = orderPart.match(/^(.+?)(?:\s+(asc|desc))?$/i);
        const orderExpr = orderMatch[1].trim();
        const orderDir = orderMatch[2] ? orderMatch[2].toLowerCase() : "asc";

        if (rows.length > 0) {
          evaluateExpr(orderExpr, rows[0], validCols, decodeTables, dbaDecodeTables);
        }

        rows.sort((a, b) => {
          const valA = evaluateExpr(orderExpr, a, validCols, decodeTables, dbaDecodeTables);
          const valB = evaluateExpr(orderExpr, b, validCols, decodeTables, dbaDecodeTables);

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

      // SELECT句の評価（AS 別名対応）
      let columns = [];
      let outputRows = [];

      if (selectPart === "*") {
        columns = validCols;
        outputRows = rows;
      } else {
        const parsedItems = splitTopLevel(selectPart, ",").map(parseSelectItem);
        columns = parsedItems.map(item => item.alias);

        outputRows = rows.map(row => {
          const out = {};
          parsedItems.forEach(item => {
            out[item.alias] = evaluateExpr(item.expr, row, validCols, decodeTables, dbaDecodeTables);
          });
          return copyRowMeta(out, row);
        });

        if (rows.length === 0 && db[tableName].length > 0) {
          parsedItems.forEach(item => {
            evaluateExpr(item.expr, db[tableName][0], validCols, decodeTables, dbaDecodeTables);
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