/**
 * S.A.N.T.A. System 共通データベース・スキーマ管理モジュール
 *
 * 【テーブルデータの管理ルール】
 * - 全テーブルのスキーマ定義とレコードデータをここで一元管理します。
 * - 各レコードには管理項目 `_chapters`（配列）を持たせ、どのチャプターで
 *   表示対象とするかをレコード単位で制御できます。
 *     例) _chapters: [1, 2, 3, 4]  -> Chapter 1〜4 で表示
 *         _chapters: [2, 3]        -> Chapter 2, 3 のみ表示（Chapter 4 では消える）
 *         _chapters: [4]           -> Chapter 4 のみ追加表示
 *         （_chapters を省略した場合は全チャプターで表示）
 * - `_` で始まる管理用プロパティ（`_chapters` 等）は、SQL実行用データ生成時に
 *   自動で除外されるため、SELECT結果には一切表示されません。
 */
window.SantaData = (function () {
  "use strict";

  const TABLES = {
    t_presents: {
      chapters: [1, 2, 3, 4],
      visibleInMenu: true,
      queryable: true,
      schema: {
        comment: "プレゼント配送管理",
        columns: [
          { pk: "*", name: "presents_id",  nullable: "not null", type: "string",   comment: "プレゼントID" },
          { pk: "",  name: "location_id",  nullable: "not null", type: "string",   comment: "配送先ID" },
          { pk: "",  name: "recipient_id", nullable: "not null", type: "string",   comment: "受取人ID" },
          { pk: "",  name: "updated_at",   nullable: "",         type: "datetime", comment: "更新日時" }
        ]
      },
      rows: [
        // Chapter 1〜3 用の表示順
        { _chapters: [1, 2, 3], presents_id: "PR_A1_01", location_id: "L01_X8", recipient_id: "TARGET_A", updated_at: "2026-12-25 00:01:12" },
        { _chapters: [1, 2, 3], presents_id: "PR_B2_02", location_id: "L02_K4", recipient_id: "TARGET_B", updated_at: "2026-12-25 00:01:45" },
        { _chapters: [1, 2, 3], presents_id: "PR_X9_03", location_id: "L99_Z7", recipient_id: "YOU",      updated_at: "2026-12-25 00:02:09" },
        // Chapter 4 用（ORDER BY による並び替えの意味を持たせるため順番を変更）
        { _chapters: [4],       presents_id: "PR_B2_02", location_id: "L02_K4", recipient_id: "TARGET_B", updated_at: "2026-12-25 00:01:45" },
        { _chapters: [4],       presents_id: "PR_X9_03", location_id: "L99_Z7", recipient_id: "YOU",      updated_at: "2026-12-25 00:02:09" },
        { _chapters: [4],       presents_id: "PR_A1_01", location_id: "L01_X8", recipient_id: "TARGET_A", updated_at: "2026-12-25 00:01:12" }
      ]
    },

    t_delivery_logs: {
      chapters: [2, 3, 4],
      visibleInMenu: true,
      queryable: true,
      schema: {
        comment: "配送エラーログ",
        columns: [
          { pk: "*", name: "log_id",      nullable: "not null", type: "number",   comment: "ログID" },
          { pk: "",  name: "location_id", nullable: "not null", type: "string",   comment: "配送先ID" },
          { pk: "",  name: "seq",         nullable: "not null", type: "number",   comment: "連番" },
          { pk: "",  name: "cipher_text", nullable: "not null", type: "string",   comment: "暗号テキスト" },
          { pk: "",  name: "logged_at",   nullable: "",         type: "datetime", comment: "記録日時" }
        ]
      },
      rows: [
        { _chapters: [2, 3, 4], log_id: 101, location_id: "L99_Z7", seq: 3, cipher_text: "C30", logged_at: "2026-12-25 00:05:01" },
        { _chapters: [2, 3, 4], log_id: 102, location_id: "L01_X8", seq: 1, cipher_text: "D01", logged_at: "2026-12-25 00:05:02" },
        { _chapters: [2, 3, 4], log_id: 103, location_id: "L99_Z7", seq: 1, cipher_text: "C10", logged_at: "2026-12-25 00:05:03" },
        { _chapters: [2, 3, 4], log_id: 104, location_id: "L02_K4", seq: 1, cipher_text: "D02", logged_at: "2026-12-25 00:05:04" },
        { _chapters: [2, 3, 4], log_id: 105, location_id: "L99_Z7", seq: 2, cipher_text: "C20", logged_at: "2026-12-25 00:05:05" },
        { _chapters: [2, 3, 4], log_id: 106, location_id: "L01_X8", seq: 2, cipher_text: "D03", logged_at: "2026-12-25 00:05:06" }
      ]
    },

    m_decode_lv1: {
      chapters: [2, 3, 4],
      visibleInMenu: true,
      queryable: true,
      decodeType: "normal",
      schema: {
        comment: "復号辞書Lv1",
        columns: [
          { pk: "*", name: "code",         nullable: "not null", type: "string", comment: "暗号コード" },
          { pk: "",  name: "decoded_text", nullable: "not null", type: "string", comment: "復号文字列" }
        ]
      },
      rows: [
        { _chapters: [2, 3, 4], code: "C10", decoded_text: "裏のテーブル一覧" },
        { _chapters: [2, 3, 4], code: "C20", decoded_text: "sys_tables" },
        { _chapters: [2, 3, 4], code: "C30", decoded_text: "を調べろ" },
        { _chapters: [2, 3, 4], code: "D01", decoded_text: "配送完了" },
        { _chapters: [2, 3, 4], code: "D02", decoded_text: "異常なし" },
        { _chapters: [2, 3, 4], code: "D03", decoded_text: "ノイズデータ" }
      ]
    },

    sys_tables: {
      chapters: [3, 4],
      visibleInMenu: true,
      queryable: true,
      schema: {
        comment: "システムテーブル一覧",
        columns: [
          { pk: "*", name: "table_name",  nullable: "not null", type: "string", comment: "テーブル名" },
          { pk: "",  name: "auth_level",  nullable: "not null", type: "string", comment: "必要権限レベル" },
          { pk: "",  name: "description", nullable: "",         type: "string", comment: "説明" }
        ]
      },
      rows: [
        { _chapters: [3, 4], table_name: "t_presents",      auth_level: "LV1", description: "プレゼント配送管理" },
        { _chapters: [3, 4], table_name: "t_delivery_logs", auth_level: "LV1", description: "配送エラーログ" },
        { _chapters: [3, 4], table_name: "m_decode_lv1",    auth_level: "LV1", description: "復号辞書（レベル1）" },
        { _chapters: [3, 4], table_name: "t_access_logs",   auth_level: "LV2", description: "不正アクセス履歴" },
        { _chapters: [3, 4], table_name: "m_decode_lv2",    auth_level: "LV2", description: "復号辞書（レベル2）" }
      ]
    },

    t_access_logs: {
      chapters: [3, 4],
      visibleInMenu: true,
      queryable: true,
      schema: {
        comment: "不正アクセス履歴",
        columns: [
          { pk: "*", name: "log_id",      nullable: "not null", type: "number",   comment: "ログID" },
          { pk: "",  name: "user_id",     nullable: "not null", type: "string",   comment: "ユーザーID" },
          { pk: "",  name: "seq",         nullable: "not null", type: "number",   comment: "連番" },
          { pk: "",  name: "action_code", nullable: "not null", type: "string",   comment: "操作コード" },
          { pk: "",  name: "accessed_at", nullable: "",         type: "datetime", comment: "アクセス日時" }
        ]
      },
      rows: [
        { _chapters: [3, 4], log_id: 501, user_id: "SYSTEM",   seq: 1, action_code: "N01", accessed_at: "2026-12-25 00:00:01" },
        { _chapters: [3, 4], log_id: 502, user_id: "INTRUDER", seq: 2, action_code: "A02", accessed_at: "2026-12-25 00:02:01" },
        { _chapters: [3, 4], log_id: 503, user_id: "INTRUDER", seq: 3, action_code: "A03", accessed_at: "2026-12-25 00:02:05" },
        { _chapters: [3, 4], log_id: 504, user_id: "SYSTEM",   seq: 2, action_code: "N02", accessed_at: "2026-12-25 00:02:08" },
        { _chapters: [3, 4], log_id: 505, user_id: "INTRUDER", seq: 1, action_code: "A01", accessed_at: "2026-12-25 00:02:00" }
      ]
    },

    m_decode_lv2: {
      chapters: [3, 4],
      visibleInMenu: true,
      queryable: true,
      decodeType: "normal",
      schema: {
        comment: "復号辞書Lv2",
        columns: [
          { pk: "*", name: "code",         nullable: "not null", type: "string", comment: "暗号コード" },
          { pk: "",  name: "decoded_text", nullable: "not null", type: "string", comment: "復号文字列" }
        ]
      },
      rows: [
        { _chapters: [3, 4], code: "A01", decoded_text: "t_presentsを" },
        { _chapters: [3, 4], code: "A02", decoded_text: "LV3辞書で" },
        { _chapters: [3, 4], code: "A03", decoded_text: "再暗号化した" },
        { _chapters: [3, 4], code: "N01", decoded_text: "定時バックアップ完了" },
        { _chapters: [3, 4], code: "N02", decoded_text: "ヘルスチェック正常" }
      ]
    },

    // 【隠し辞書】通常の DECODE() では権限エラーになり、DBA_DECODE() でのみ復号可能
    m_decode_lv3: {
      chapters: [4],
      visibleInMenu: false,
      queryable: false,
      decodeType: "dba",
      schema: {
        comment: "復号辞書Lv3（DBA専用）",
        columns: [
          { pk: "*", name: "code",         nullable: "not null", type: "string", comment: "暗号コード" },
          { pk: "",  name: "decoded_text", nullable: "not null", type: "string", comment: "復号文字列" }
        ]
      },
      rows: [
        { _chapters: [4], code: "X8", decoded_text: "ERR_テレ" },
        { _chapters: [4], code: "K4", decoded_text: "ERR_ビの" },
        { _chapters: [4], code: "Z7", decoded_text: "ERR_うら" }
      ]
    }
  };

  /**
   * 管理用プロパティ（_始まり）を除外したレコードコピーを返す
   */
  function stripMetaFields(row) {
    const clean = {};
    Object.keys(row).forEach(key => {
      if (!key.startsWith("_")) {
        clean[key] = row[key];
      }
    });
    return clean;
  }

  /**
   * レコードが指定チャプターで表示対象かどうかを判定
   */
  function isRowVisibleInChapter(row, chapterNum) {
    if (!Array.isArray(row._chapters)) {
      return true;
    }
    return row._chapters.includes(chapterNum);
  }

  /**
   * 指定チャプター用の SantaUI 設定オブジェクト（tableSchemas, visibleTables, db, decodeTables, dbaDecodeTables）を生成
   */
  function getChapterConfig(chapterNum) {
    const tableSchemas = {};
    const visibleTables = [];
    const db = {};
    const decodeTables = {};
    const dbaDecodeTables = {};

    Object.keys(TABLES).forEach(tableName => {
      const def = TABLES[tableName];
      if (Array.isArray(def.chapters) && !def.chapters.includes(chapterNum)) {
        return;
      }

      const filteredRows = (def.rows || [])
        .filter(row => isRowVisibleInChapter(row, chapterNum))
        .map(stripMetaFields);

      if (def.visibleInMenu) {
        tableSchemas[tableName] = def.schema;
        visibleTables.push(tableName);
      }

      if (def.queryable) {
        db[tableName] = filteredRows;
      }

      if (def.decodeType === "normal") {
        const dict = {};
        filteredRows.forEach(r => {
          dict[r.code] = r.decoded_text;
        });
        decodeTables[tableName] = dict;
      } else if (def.decodeType === "dba") {
        const dict = {};
        filteredRows.forEach(r => {
          dict[r.code] = r.decoded_text;
        });
        dbaDecodeTables[tableName] = dict;
      }
    });

    return {
      tableSchemas,
      visibleTables,
      db,
      decodeTables,
      dbaDecodeTables
    };
  }

  return {
    TABLES,
    getChapterConfig
  };
})();
