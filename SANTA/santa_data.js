/**
 * S.A.N.T.A. System 共通データベース・スキーマ管理モジュール
 *
 * 【テーブルデータの管理ルール】
 * - 全テーブルのスキーマ定義とレコードデータをここで一元管理します。
 * - 各レコードには管理項目 `_chapters`（配列）を持たせ、どのチャプターで
 *   表示対象とするかをレコード単位で制御できます。
 *     例) _chapters: [1, 2, 3, 4]  -> Chapter 1〜4 で表示
 *         _chapters: [3, 4]        -> Chapter 3 以降（権限レベルアップ後）に表示
 *         _chapters: [4]           -> Chapter 4 のみ表示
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
        // 一般の受取人レコード（全チャプター共通）
        { _chapters: [1, 2, 3, 4], presents_id: "PR_001", location_id: "JP_TK_01", recipient_id: "0101", updated_at: "2026-11-25 18:12:04" },
        { _chapters: [1, 2, 3, 4], presents_id: "PR_002", location_id: "JP_OS_04", recipient_id: "0315", updated_at: "2026-11-28 21:04:33" },

        // Chapter 4 で権限レベルアップにより追加表示される 0626 のレコード（物理順は意図的にバラバラ）
        { _chapters: [4],          presents_id: "PR_006", location_id: "tk",       recipient_id: "0626", updated_at: "2026-12-03 00:20:00" },

        // Chapter 1〜4 共通で表示される 0626 の1レコード（Chapter 1〜3 では 0626 はこの1件のみヒット）
        { _chapters: [1, 2, 3, 4], presents_id: "PR_003", location_id: "th",       recipient_id: "0626", updated_at: "2026-12-01 00:10:00" },

        { _chapters: [1, 2, 3, 4], presents_id: "PR_004", location_id: "JP_NG_02", recipient_id: "0812", updated_at: "2026-11-29 22:41:19" },

        // Chapter 4 追加レコード（updated_at昇順で th, ea, tk, oo になる）
        { _chapters: [4],          presents_id: "PR_007", location_id: "oo",       recipient_id: "0626", updated_at: "2026-12-04 00:00:00" },
        { _chapters: [4],          presents_id: "PR_005", location_id: "ea",       recipient_id: "0626", updated_at: "2026-12-02 00:50:00" },

        { _chapters: [1, 2, 3, 4], presents_id: "PR_008", location_id: "JP_FK_09", recipient_id: "1124", updated_at: "2026-12-01 09:30:11" }
      ]
    },

    m_users: {
      chapters: [1, 2, 3, 4],
      visibleInMenu: true,
      queryable: true,
      decodeType: "normal",
      decodeKeyCol: "user_id",
      decodeValCol: "user_name",
      schema: {
        comment: "ユーザマスタ",
        columns: [
          { pk: "*", name: "user_id",      nullable: "not null", type: "string", comment: "ユーザID" },
          { pk: "",  name: "user_name",    nullable: "not null", type: "string", comment: "ユーザ名" },
          { pk: "",  name: "user_name_en", nullable: "",         type: "string", comment: "英名" }
        ]
      },
      rows: [
        { _chapters: [1, 2, 3, 4], user_id: "AJ1U48", user_name: "ルドルフ",     user_name_en: "Rudolph" },
        { _chapters: [1, 2, 3, 4], user_id: "BJ1U49", user_name: "ダッシャー",   user_name_en: "Dasher" },
        { _chapters: [1, 2, 3, 4], user_id: "CJ1U50", user_name: "ダンサー",     user_name_en: "Dancer" },
        { _chapters: [1, 2, 3, 4], user_id: "DJ1U51", user_name: "プランサー",   user_name_en: "Prancer" },
        { _chapters: [1, 2, 3, 4], user_id: "EJ1U52", user_name: "ヴィクセン",   user_name_en: "Vixen" },
        { _chapters: [1, 2, 3, 4], user_id: "FJ1U53", user_name: "ダンナー",     user_name_en: "Donner" },
        { _chapters: [1, 2, 3, 4], user_id: "GJ1U54", user_name: "ブリッツェン", user_name_en: "Blitzen" },
        { _chapters: [1, 2, 3, 4], user_id: "HJ1U55", user_name: "キューピッド", user_name_en: "Cupid" },
        { _chapters: [1, 2, 3, 4], user_id: "IJ1U56", user_name: "コメット",     user_name_en: "Comet" }
      ]
    },

    m_screen: {
      chapters: [2, 3, 4],
      visibleInMenu: true,
      queryable: true,
      decodeType: "normal",
      decodeKeyCol: "screen_id",
      decodeValCol: "screen_name",
      schema: {
        comment: "画面マスタ",
        columns: [
          { pk: "*", name: "screen_id",   nullable: "not null", type: "string", comment: "画面ID" },
          { pk: "",  name: "screen_name", nullable: "not null", type: "string", comment: "画面名" }
        ]
      },
      rows: [
        { _chapters: [2, 3, 4], screen_id: "SC_001", screen_name: "配送先一覧照会画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_002", screen_name: "受取人情報変更画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_003", screen_name: "配送ステータス確認画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_004", screen_name: "プレゼント在庫照会画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_005", screen_name: "システムログ出力画面" }
      ]
    },

    t_access_logs: {
      chapters: [2, 3, 4],
      visibleInMenu: true,
      queryable: true,
      schema: {
        comment: "アクセスログ",
        columns: [
          { pk: "*", name: "number",      nullable: "not null", type: "number",   comment: "連番" },
          { pk: "",  name: "user_id",     nullable: "not null", type: "string",   comment: "アクセスユーザ" },
          { pk: "",  name: "screen_id",   nullable: "not null", type: "string",   comment: "操作画面" },
          { pk: "",  name: "target_id",   nullable: "not null", type: "string",   comment: "受取人" },
          { pk: "",  name: "accessed_at", nullable: "not null", type: "datetime", comment: "アクセス日時" }
        ]
      },
      rows: [
        // ※ネットワーク遮断中のため、プレイヤー(AJ1U48:ルドルフ)のレコードは増えない設定
        // ※Chapter 2 時点ではダッシャー(BJ1U49)のログ（seq = 9, 11, 13, 14, 16, 17, 18, 20, 21）が権限不足で欠落している
        { _chapters: [2, 3, 4], number: 1,  user_id: "CJ1U50", screen_id: "SC_001", target_id: "0101", accessed_at: "2026-11-25 18:12:04" },
        { _chapters: [2, 3, 4], number: 2,  user_id: "CJ1U50", screen_id: "SC_001", target_id: "0626", accessed_at: "2026-11-26 11:20:15" },
        { _chapters: [2, 3, 4], number: 3,  user_id: "GJ1U54", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-11-27 15:42:08" },
        { _chapters: [2, 3, 4], number: 4,  user_id: "EJ1U52", screen_id: "SC_002", target_id: "0315", accessed_at: "2026-11-28 21:04:33" },
        { _chapters: [2, 3, 4], number: 5,  user_id: "HJ1U55", screen_id: "SC_002", target_id: "0812", accessed_at: "2026-11-29 22:41:19" },
        { _chapters: [2, 3, 4], number: 6,  user_id: "EJ1U52", screen_id: "SC_004", target_id: "0626", accessed_at: "2026-11-30 23:10:44" },
        { _chapters: [2, 3, 4], number: 7,  user_id: "DJ1U51", screen_id: "SC_002", target_id: "0626", accessed_at: "2026-12-01 00:05:12" },
        { _chapters: [2, 3, 4], number: 8,  user_id: "FJ1U53", screen_id: "SC_001", target_id: "0626", accessed_at: "2026-12-01 00:08:45" },
        // ↓ Chapter 3 以降で権限レベル上昇により可視化されるダッシャー(BJ1U49)のログ（00:xx:00 の分: 10, 50, 20, 00, 46, 18）
        { _chapters: [   3, 4], number: 9,  user_id: "BJ1U49", screen_id: "SC_002", target_id: "0626", accessed_at: "2026-12-01 00:10:00" },
        { _chapters: [2, 3, 4], number: 10, user_id: "IJ1U56", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-12-01 00:14:22" },
        { _chapters: [   3, 4], number: 11, user_id: "BJ1U49", screen_id: "SC_002", target_id: "0626", accessed_at: "2026-12-01 00:50:00" },
        { _chapters: [2, 3, 4], number: 12, user_id: "GJ1U54", screen_id: "SC_004", target_id: "1124", accessed_at: "2026-12-01 09:30:11" },
        { _chapters: [   3, 4], number: 13, user_id: "BJ1U49", screen_id: "SC_002", target_id: "0626", accessed_at: "2026-12-02 00:20:00" },
        { _chapters: [   3, 4], number: 14, user_id: "BJ1U49", screen_id: "SC_001", target_id: "0626", accessed_at: "2026-12-02 14:35:00" },
        { _chapters: [2, 3, 4], number: 15, user_id: "CJ1U50", screen_id: "SC_005", target_id: "0101", accessed_at: "2026-12-02 19:02:18" },
        { _chapters: [   3, 4], number: 16, user_id: "BJ1U49", screen_id: "SC_002", target_id: "0626", accessed_at: "2026-12-03 00:00:00" },
        { _chapters: [   3, 4], number: 17, user_id: "BJ1U49", screen_id: "SC_001", target_id: "0626", accessed_at: "2026-12-03 00:12:34" },
        { _chapters: [   3, 4], number: 18, user_id: "BJ1U49", screen_id: "SC_002", target_id: "0626", accessed_at: "2026-12-03 00:46:00" },
        { _chapters: [2, 3, 4], number: 19, user_id: "GJ1U54", screen_id: "SC_003", target_id: "0315", accessed_at: "2026-12-03 20:15:40" },
        { _chapters: [   3, 4], number: 20, user_id: "BJ1U49", screen_id: "SC_002", target_id: "0626", accessed_at: "2026-12-04 00:18:00" },
        { _chapters: [   3, 4], number: 21, user_id: "BJ1U49", screen_id: "SC_001", target_id: "0315", accessed_at: "2026-12-04 00:33:00" }
      ]
    }
  };

  /**
   * 管理用プロパティ（_始まり）を除外したレコードコピーを返す。
   * 権限レベル上昇（テーブル初期公開チャプターより後）で見えるようになったレコードには
   * 非列挙メタフラグ `__elevated = true` を付与する（SELECT結果のカラムには含まれない）。
   */
  function stripMetaFields(row, tableStartChapter) {
    const clean = {};
    Object.keys(row).forEach(key => {
      if (!key.startsWith("_")) {
        clean[key] = row[key];
      }
    });

    let isElevated = false;
    if (typeof row._elevated === "boolean") {
      isElevated = row._elevated;
    } else if (Array.isArray(row._chapters) && row._chapters.length > 0 && typeof tableStartChapter === "number") {
      const rowStartChapter = Math.min.apply(null, row._chapters);
      isElevated = rowStartChapter > tableStartChapter;
    }

    if (isElevated) {
      Object.defineProperty(clean, "__elevated", {
        value: true,
        enumerable: false,
        configurable: true
      });
    }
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
   * 指定チャプター用の SantaUI 設定オブジェクトを生成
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

      const tableStartChapter = Array.isArray(def.chapters) && def.chapters.length > 0
        ? Math.min.apply(null, def.chapters)
        : 1;

      const filteredRows = (def.rows || [])
        .filter(row => isRowVisibleInChapter(row, chapterNum))
        .map(row => stripMetaFields(row, tableStartChapter));

      if (def.visibleInMenu) {
        tableSchemas[tableName] = def.schema;
        visibleTables.push(tableName);
      }

      if (def.queryable) {
        db[tableName] = filteredRows;
      }

      if (def.decodeType === "normal" || def.decodeType === "dba") {
        const keyCol = def.decodeKeyCol || "code";
        const valCol = def.decodeValCol || "decoded_text";
        const dict = {};
        filteredRows.forEach(r => {
          dict[r[keyCol]] = r[valCol];
        });
        if (def.decodeType === "normal") {
          decodeTables[tableName] = dict;
        } else {
          dbaDecodeTables[tableName] = dict;
        }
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
