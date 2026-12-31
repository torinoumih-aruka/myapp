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
        { _chapters: [4],          presents_id: "PR_006", location_id: "tk",       recipient_id: "0626", updated_at: "2026-12-03 00:00:00" },

        // Chapter 1〜4 共通で表示される 0626 の1レコード（Chapter 1〜3 では 0626 はこの1件のみヒット）
        { _chapters: [1, 2, 3, 4], presents_id: "PR_003", location_id: "th",       recipient_id: "0626", updated_at: "2026-12-01 00:00:00" },

        { _chapters: [1, 2, 3, 4], presents_id: "PR_004", location_id: "JP_NG_02", recipient_id: "0812", updated_at: "2026-11-29 22:41:19" },

        // Chapter 4 追加レコード（updated_at昇順で th, ea, tk, oo になる）
        { _chapters: [4],          presents_id: "PR_007", location_id: "oo",       recipient_id: "0626", updated_at: "2026-12-04 00:00:00" },
        { _chapters: [4],          presents_id: "PR_005", location_id: "ea",       recipient_id: "0626", updated_at: "2026-12-02 00:00:00" },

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
        { _chapters: [2, 3, 4], screen_id: "SC_002", screen_name: "配送状況確認画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_003", screen_name: "受取人情報変更画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_004", screen_name: "受取人情報登録画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_005", screen_name: "受取人情報削除画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_006", screen_name: "プレゼント在庫照会画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_007", screen_name: "プレゼント在庫修正画面" },
        { _chapters: [2, 3, 4], screen_id: "SC_008", screen_name: "システムログ出力画面" }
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
{ _chapters: [   3, 4], number: 1,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "8811", accessed_at: "2026-11-09 00:49:00" },
{ _chapters: [   3, 4], number: 2,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "7211", accessed_at: "2026-11-18 00:03:00" },
{ _chapters: [   3, 4], number: 3,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0521", accessed_at: "2026-11-12 00:44:00" },
{ _chapters: [   3, 4], number: 4,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0521", accessed_at: "2026-11-09 00:13:00" },
{ _chapters: [   3, 4], number: 5,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1129", accessed_at: "2026-11-28 00:03:00" },
{ _chapters: [   3, 4], number: 6,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1124", accessed_at: "2026-11-12 00:19:00" },
{ _chapters: [   3, 4], number: 7,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1001", accessed_at: "2026-11-15 00:27:00" },
{ _chapters: [   3, 4], number: 8,  user_id: "BJ1U49", screen_id: "SC_007", target_id: "0812", accessed_at: "2026-11-12 16:38:56" },
{ _chapters: [2, 3, 4], number: 9,  user_id: "AJ1U48", screen_id: "SC_006", target_id: "0315", accessed_at: "2026-11-10 02:43:38" },
{ _chapters: [   3, 4], number: 10,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0812", accessed_at: "2026-11-20 00:41:00" },
{ _chapters: [2, 3, 4], number: 11,  user_id: "CJ1U50", screen_id: "SC_008", target_id: "1129", accessed_at: "2026-11-29 23:26:53" },
{ _chapters: [2, 3, 4], number: 12,  user_id: "EJ1U52", screen_id: "SC_001", target_id: "0812", accessed_at: "2026-11-23 22:24:23" },
{ _chapters: [   3, 4], number: 13,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "2561", accessed_at: "2026-11-25 00:59:00" },
{ _chapters: [2, 3, 4], number: 14,  user_id: "DJ1U51", screen_id: "SC_006", target_id: "0315", accessed_at: "2026-11-18 07:51:16" },
{ _chapters: [   3, 4], number: 15,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0315", accessed_at: "2026-11-10 00:09:00" },
{ _chapters: [   3, 4], number: 16,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1124", accessed_at: "2026-11-03 00:04:00" },
{ _chapters: [2, 3, 4], number: 17,  user_id: "DJ1U51", screen_id: "SC_008", target_id: "0315", accessed_at: "2026-11-06 09:37:01" },
{ _chapters: [2, 3, 4], number: 18,  user_id: "GJ1U54", screen_id: "SC_005", target_id: "2561", accessed_at: "2026-11-18 09:52:57" },
{ _chapters: [2, 3, 4], number: 19,  user_id: "IJ1U56", screen_id: "SC_002", target_id: "2561", accessed_at: "2026-11-11 13:05:21" },
{ _chapters: [2, 3, 4], number: 20,  user_id: "FJ1U53", screen_id: "SC_001", target_id: "2561", accessed_at: "2026-11-30 01:09:50" },
{ _chapters: [2, 3, 4], number: 21,  user_id: "HJ1U55", screen_id: "SC_008", target_id: "2561", accessed_at: "2026-11-21 23:38:10" },
{ _chapters: [2, 3, 4], number: 22,  user_id: "HJ1U55", screen_id: "SC_005", target_id: "8811", accessed_at: "2026-11-19 07:20:37" },
{ _chapters: [2, 3, 4], number: 23,  user_id: "IJ1U56", screen_id: "SC_001", target_id: "0521", accessed_at: "2026-11-25 14:43:11" },
{ _chapters: [2, 3, 4], number: 24,  user_id: "AJ1U48", screen_id: "SC_002", target_id: "0812", accessed_at: "2026-11-07 15:46:27" },
{ _chapters: [   3, 4], number: 25,  user_id: "BJ1U49", screen_id: "SC_007", target_id: "7211", accessed_at: "2026-11-26 19:10:30" },
{ _chapters: [2, 3, 4], number: 26,  user_id: "DJ1U51", screen_id: "SC_005", target_id: "2901", accessed_at: "2026-11-10 06:32:17" },
{ _chapters: [2, 3, 4], number: 27,  user_id: "DJ1U51", screen_id: "SC_001", target_id: "2901", accessed_at: "2026-11-03 06:34:04" },
{ _chapters: [   3, 4], number: 28,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1129", accessed_at: "2026-11-10 00:38:00" },
{ _chapters: [2, 3, 4], number: 29,  user_id: "HJ1U55", screen_id: "SC_001", target_id: "0991", accessed_at: "2026-11-28 11:58:34" },
{ _chapters: [2, 3, 4], number: 30,  user_id: "CJ1U50", screen_id: "SC_006", target_id: "0521", accessed_at: "2026-11-11 09:24:51" },
{ _chapters: [   3, 4], number: 31,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0812", accessed_at: "2026-11-05 00:13:00" },
{ _chapters: [2, 3, 4], number: 32,  user_id: "DJ1U51", screen_id: "SC_005", target_id: "1124", accessed_at: "2026-11-06 09:57:15" },
{ _chapters: [2, 3, 4], number: 33,  user_id: "GJ1U54", screen_id: "SC_001", target_id: "2561", accessed_at: "2026-11-22 20:17:17" },
{ _chapters: [2, 3, 4], number: 34,  user_id: "CJ1U50", screen_id: "SC_004", target_id: "0315", accessed_at: "2026-11-27 09:10:29" },
{ _chapters: [2, 3, 4], number: 35,  user_id: "HJ1U55", screen_id: "SC_004", target_id: "0521", accessed_at: "2026-11-11 18:13:40" },
{ _chapters: [   3, 4], number: 36,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "2561", accessed_at: "2026-11-26 00:47:00" },
{ _chapters: [   3, 4], number: 37,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0101", accessed_at: "2026-11-03 00:48:00" },
{ _chapters: [   3, 4], number: 38,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1001", accessed_at: "2026-11-17 00:24:00" },
{ _chapters: [   3, 4], number: 39,  user_id: "BJ1U49", screen_id: "SC_004", target_id: "1001", accessed_at: "2026-11-26 04:22:21" },
{ _chapters: [2, 3, 4], number: 40,  user_id: "DJ1U51", screen_id: "SC_007", target_id: "0315", accessed_at: "2026-11-23 19:33:52" },
{ _chapters: [2, 3, 4], number: 41,  user_id: "GJ1U54", screen_id: "SC_008", target_id: "8811", accessed_at: "2026-11-21 06:27:58" },
{ _chapters: [2, 3, 4], number: 42,  user_id: "FJ1U53", screen_id: "SC_004", target_id: "0101", accessed_at: "2026-11-30 18:56:39" },
{ _chapters: [2, 3, 4], number: 43,  user_id: "FJ1U53", screen_id: "SC_004", target_id: "3429", accessed_at: "2026-11-06 14:55:31" },
{ _chapters: [   3, 4], number: 44,  user_id: "BJ1U49", screen_id: "SC_001", target_id: "0315", accessed_at: "2026-11-29 00:00:57" },
{ _chapters: [2, 3, 4], number: 45,  user_id: "HJ1U55", screen_id: "SC_006", target_id: "1124", accessed_at: "2026-11-14 23:41:24" },
{ _chapters: [2, 3, 4], number: 46,  user_id: "CJ1U50", screen_id: "SC_007", target_id: "0101", accessed_at: "2026-11-16 13:22:08" },
{ _chapters: [2, 3, 4], number: 47,  user_id: "FJ1U53", screen_id: "SC_004", target_id: "1001", accessed_at: "2026-11-22 00:20:02" },
{ _chapters: [2, 3, 4], number: 48,  user_id: "CJ1U50", screen_id: "SC_006", target_id: "7211", accessed_at: "2026-11-10 06:08:09" },
{ _chapters: [2, 3, 4], number: 49,  user_id: "FJ1U53", screen_id: "SC_006", target_id: "1001", accessed_at: "2026-11-12 00:31:48" },
{ _chapters: [2, 3, 4], number: 50,  user_id: "EJ1U52", screen_id: "SC_005", target_id: "0315", accessed_at: "2026-11-25 22:54:33" },
{ _chapters: [2, 3, 4], number: 51,  user_id: "HJ1U55", screen_id: "SC_004", target_id: "3429", accessed_at: "2026-11-28 21:00:03" },
{ _chapters: [2, 3, 4], number: 52,  user_id: "EJ1U52", screen_id: "SC_005", target_id: "3429", accessed_at: "2026-11-23 02:40:34" },
{ _chapters: [2, 3, 4], number: 53,  user_id: "DJ1U51", screen_id: "SC_005", target_id: "0315", accessed_at: "2026-11-17 06:49:42" },
{ _chapters: [2, 3, 4], number: 54,  user_id: "IJ1U56", screen_id: "SC_007", target_id: "2561", accessed_at: "2026-11-04 04:54:32" },
{ _chapters: [2, 3, 4], number: 55,  user_id: "AJ1U48", screen_id: "SC_001", target_id: "3429", accessed_at: "2026-11-09 06:15:46" },
{ _chapters: [2, 3, 4], number: 56,  user_id: "DJ1U51", screen_id: "SC_006", target_id: "1129", accessed_at: "2026-11-16 09:34:04" },
{ _chapters: [2, 3, 4], number: 57,  user_id: "IJ1U56", screen_id: "SC_002", target_id: "1124", accessed_at: "2026-11-26 19:45:13" },
{ _chapters: [2, 3, 4], number: 58,  user_id: "AJ1U48", screen_id: "SC_006", target_id: "1124", accessed_at: "2026-11-05 18:44:36" },
{ _chapters: [2, 3, 4], number: 59,  user_id: "AJ1U48", screen_id: "SC_005", target_id: "2561", accessed_at: "2026-11-07 11:26:40" },
{ _chapters: [2, 3, 4], number: 60,  user_id: "HJ1U55", screen_id: "SC_002", target_id: "7211", accessed_at: "2026-11-24 20:32:16" },
{ _chapters: [2, 3, 4], number: 61,  user_id: "EJ1U52", screen_id: "SC_001", target_id: "0626", accessed_at: "2026-11-06 19:00:52" },
{ _chapters: [2, 3, 4], number: 62,  user_id: "FJ1U53", screen_id: "SC_008", target_id: "2901", accessed_at: "2026-11-27 02:26:24" },
{ _chapters: [2, 3, 4], number: 63,  user_id: "HJ1U55", screen_id: "SC_007", target_id: "3429", accessed_at: "2026-11-29 00:56:47" },
{ _chapters: [2, 3, 4], number: 64,  user_id: "AJ1U48", screen_id: "SC_006", target_id: "0991", accessed_at: "2026-11-08 12:21:22" },
{ _chapters: [2, 3, 4], number: 65,  user_id: "CJ1U50", screen_id: "SC_007", target_id: "2561", accessed_at: "2026-11-24 04:24:30" },
{ _chapters: [2, 3, 4], number: 66,  user_id: "CJ1U50", screen_id: "SC_005", target_id: "1124", accessed_at: "2026-11-12 13:29:54" },
{ _chapters: [2, 3, 4], number: 67,  user_id: "GJ1U54", screen_id: "SC_005", target_id: "1001", accessed_at: "2026-11-06 00:40:26" },
{ _chapters: [2, 3, 4], number: 68,  user_id: "FJ1U53", screen_id: "SC_002", target_id: "0521", accessed_at: "2026-11-08 05:43:11" },
{ _chapters: [2, 3, 4], number: 69,  user_id: "IJ1U56", screen_id: "SC_004", target_id: "8811", accessed_at: "2026-11-12 10:49:38" },
{ _chapters: [2, 3, 4], number: 70,  user_id: "AJ1U48", screen_id: "SC_006", target_id: "3429", accessed_at: "2026-11-24 16:08:54" },
{ _chapters: [2, 3, 4], number: 71,  user_id: "AJ1U48", screen_id: "SC_002", target_id: "1129", accessed_at: "2026-11-18 00:34:40" },
{ _chapters: [2, 3, 4], number: 72,  user_id: "FJ1U53", screen_id: "SC_005", target_id: "8811", accessed_at: "2026-11-12 13:24:08" },
{ _chapters: [2, 3, 4], number: 73,  user_id: "HJ1U55", screen_id: "SC_004", target_id: "3429", accessed_at: "2026-11-11 13:24:43" },
{ _chapters: [   3, 4], number: 74,  user_id: "BJ1U49", screen_id: "SC_001", target_id: "0101", accessed_at: "2026-11-22 13:18:51" },
{ _chapters: [2, 3, 4], number: 75,  user_id: "IJ1U56", screen_id: "SC_003", target_id: "1129", accessed_at: "2026-11-18 14:42:51" },
{ _chapters: [2, 3, 4], number: 76,  user_id: "EJ1U52", screen_id: "SC_003", target_id: "2901", accessed_at: "2026-11-05 07:12:37" },
{ _chapters: [2, 3, 4], number: 77,  user_id: "EJ1U52", screen_id: "SC_008", target_id: "1129", accessed_at: "2026-11-10 08:59:29" },
{ _chapters: [2, 3, 4], number: 78,  user_id: "CJ1U50", screen_id: "SC_007", target_id: "1129", accessed_at: "2026-11-03 06:14:49" },
{ _chapters: [2, 3, 4], number: 79,  user_id: "EJ1U52", screen_id: "SC_008", target_id: "8811", accessed_at: "2026-11-22 18:38:24" },
{ _chapters: [2, 3, 4], number: 80,  user_id: "DJ1U51", screen_id: "SC_002", target_id: "0991", accessed_at: "2026-11-29 14:16:24" },
{ _chapters: [2, 3, 4], number: 81,  user_id: "IJ1U56", screen_id: "SC_006", target_id: "7211", accessed_at: "2026-11-16 11:33:07" },
{ _chapters: [2, 3, 4], number: 82,  user_id: "CJ1U50", screen_id: "SC_006", target_id: "0521", accessed_at: "2026-11-10 03:42:06" },
{ _chapters: [2, 3, 4], number: 83,  user_id: "EJ1U52", screen_id: "SC_001", target_id: "0812", accessed_at: "2026-11-16 02:32:10" },
{ _chapters: [2, 3, 4], number: 84,  user_id: "IJ1U56", screen_id: "SC_007", target_id: "0991", accessed_at: "2026-11-11 14:29:15" },
{ _chapters: [2, 3, 4], number: 85,  user_id: "AJ1U48", screen_id: "SC_007", target_id: "1124", accessed_at: "2026-11-06 04:28:54" },
{ _chapters: [   3, 4], number: 86,  user_id: "BJ1U49", screen_id: "SC_004", target_id: "7211", accessed_at: "2026-11-30 08:19:14" },
{ _chapters: [2, 3, 4], number: 87,  user_id: "FJ1U53", screen_id: "SC_004", target_id: "7211", accessed_at: "2026-11-29 04:24:04" },
{ _chapters: [2, 3, 4], number: 88,  user_id: "FJ1U53", screen_id: "SC_005", target_id: "7211", accessed_at: "2026-11-01 03:26:36" },
{ _chapters: [2, 3, 4], number: 89,  user_id: "FJ1U53", screen_id: "SC_006", target_id: "3429", accessed_at: "2026-11-04 13:56:27" },
{ _chapters: [2, 3, 4], number: 90,  user_id: "EJ1U52", screen_id: "SC_001", target_id: "1129", accessed_at: "2026-11-07 01:56:19" },
{ _chapters: [2, 3, 4], number: 91,  user_id: "IJ1U56", screen_id: "SC_001", target_id: "2901", accessed_at: "2026-11-23 05:50:57" },
{ _chapters: [2, 3, 4], number: 92,  user_id: "HJ1U55", screen_id: "SC_001", target_id: "8811", accessed_at: "2026-11-15 13:22:42" },
{ _chapters: [2, 3, 4], number: 93,  user_id: "DJ1U51", screen_id: "SC_005", target_id: "1001", accessed_at: "2026-11-18 00:26:59" },
{ _chapters: [2, 3, 4], number: 94,  user_id: "CJ1U50", screen_id: "SC_007", target_id: "2561", accessed_at: "2026-11-29 12:38:30" },
{ _chapters: [2, 3, 4], number: 95,  user_id: "GJ1U54", screen_id: "SC_005", target_id: "3429", accessed_at: "2026-11-03 11:35:13" },
{ _chapters: [2, 3, 4], number: 96,  user_id: "CJ1U50", screen_id: "SC_008", target_id: "7211", accessed_at: "2026-11-17 15:21:15" },
{ _chapters: [2, 3, 4], number: 97,  user_id: "EJ1U52", screen_id: "SC_006", target_id: "2561", accessed_at: "2026-11-14 21:23:53" },
{ _chapters: [   3, 4], number: 98,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0101", accessed_at: "2026-11-17 00:02:00" },
{ _chapters: [2, 3, 4], number: 99,  user_id: "CJ1U50", screen_id: "SC_001", target_id: "1129", accessed_at: "2026-11-26 11:28:29" },
{ _chapters: [   3, 4], number: 100,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "3429", accessed_at: "2026-11-13 00:41:00" },
{ _chapters: [   3, 4], number: 101,  user_id: "BJ1U49", screen_id: "SC_008", target_id: "0521", accessed_at: "2026-11-15 04:29:18" },
{ _chapters: [2, 3, 4], number: 102,  user_id: "FJ1U53", screen_id: "SC_008", target_id: "0626", accessed_at: "2026-11-19 20:18:27" },
{ _chapters: [   3, 4], number: 103,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0101", accessed_at: "2026-11-11 00:00:00" },
{ _chapters: [   3, 4], number: 104,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0101", accessed_at: "2026-11-29 00:53:00" },
{ _chapters: [   3, 4], number: 105,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "7211", accessed_at: "2026-11-29 00:26:00" },
{ _chapters: [   3, 4], number: 106,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1124", accessed_at: "2026-11-01 00:03:00" },
{ _chapters: [   3, 4], number: 107,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0315", accessed_at: "2026-11-27 00:00:00" },
{ _chapters: [2, 3, 4], number: 108,  user_id: "AJ1U48", screen_id: "SC_004", target_id: "1129", accessed_at: "2026-11-29 18:40:07" },
{ _chapters: [2, 3, 4], number: 109,  user_id: "GJ1U54", screen_id: "SC_001", target_id: "2901", accessed_at: "2026-11-21 23:29:26" },
{ _chapters: [2, 3, 4], number: 110,  user_id: "GJ1U54", screen_id: "SC_006", target_id: "8811", accessed_at: "2026-11-20 11:33:41" },
{ _chapters: [2, 3, 4], number: 111,  user_id: "CJ1U50", screen_id: "SC_007", target_id: "1124", accessed_at: "2026-11-13 05:29:14" },
{ _chapters: [2, 3, 4], number: 112,  user_id: "HJ1U55", screen_id: "SC_002", target_id: "2901", accessed_at: "2026-11-06 02:10:58" },
{ _chapters: [2, 3, 4], number: 113,  user_id: "FJ1U53", screen_id: "SC_004", target_id: "3429", accessed_at: "2026-11-09 10:35:01" },
{ _chapters: [   3, 4], number: 114,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "8811", accessed_at: "2026-11-12 00:40:00" },
{ _chapters: [2, 3, 4], number: 115,  user_id: "HJ1U55", screen_id: "SC_004", target_id: "7211", accessed_at: "2026-11-24 23:33:52" },
{ _chapters: [2, 3, 4], number: 116,  user_id: "FJ1U53", screen_id: "SC_006", target_id: "2901", accessed_at: "2026-11-10 04:08:45" },
{ _chapters: [2, 3, 4], number: 117,  user_id: "DJ1U51", screen_id: "SC_003", target_id: "1124", accessed_at: "2026-11-07 06:15:05" },
{ _chapters: [2, 3, 4], number: 118,  user_id: "AJ1U48", screen_id: "SC_008", target_id: "2901", accessed_at: "2026-11-01 03:37:16" },
{ _chapters: [2, 3, 4], number: 119,  user_id: "CJ1U50", screen_id: "SC_004", target_id: "0812", accessed_at: "2026-11-16 00:40:58" },
{ _chapters: [2, 3, 4], number: 120,  user_id: "EJ1U52", screen_id: "SC_001", target_id: "0521", accessed_at: "2026-11-26 22:52:33" },
{ _chapters: [2, 3, 4], number: 121,  user_id: "GJ1U54", screen_id: "SC_002", target_id: "2901", accessed_at: "2026-11-04 11:42:26" },
{ _chapters: [   3, 4], number: 122,  user_id: "BJ1U49", screen_id: "SC_005", target_id: "8811", accessed_at: "2026-11-28 22:05:16" },
{ _chapters: [2, 3, 4], number: 123,  user_id: "FJ1U53", screen_id: "SC_004", target_id: "0101", accessed_at: "2026-11-24 19:36:20" },
{ _chapters: [2, 3, 4], number: 124,  user_id: "DJ1U51", screen_id: "SC_003", target_id: "8811", accessed_at: "2026-11-07 12:29:40" },
{ _chapters: [2, 3, 4], number: 125,  user_id: "FJ1U53", screen_id: "SC_001", target_id: "1129", accessed_at: "2026-11-05 23:07:40" },
{ _chapters: [2, 3, 4], number: 126,  user_id: "HJ1U55", screen_id: "SC_001", target_id: "0101", accessed_at: "2026-11-25 17:27:10" },
{ _chapters: [2, 3, 4], number: 127,  user_id: "CJ1U50", screen_id: "SC_005", target_id: "1001", accessed_at: "2026-11-26 21:29:00" },
{ _chapters: [2, 3, 4], number: 128,  user_id: "GJ1U54", screen_id: "SC_005", target_id: "1124", accessed_at: "2026-11-05 07:34:32" },
{ _chapters: [2, 3, 4], number: 129,  user_id: "DJ1U51", screen_id: "SC_006", target_id: "2561", accessed_at: "2026-11-24 07:06:50" },
{ _chapters: [2, 3, 4], number: 130,  user_id: "AJ1U48", screen_id: "SC_002", target_id: "0521", accessed_at: "2026-11-23 05:52:16" },
{ _chapters: [2, 3, 4], number: 131,  user_id: "DJ1U51", screen_id: "SC_008", target_id: "1001", accessed_at: "2026-11-16 09:25:58" },
{ _chapters: [   3, 4], number: 132,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0315", accessed_at: "2026-11-23 00:04:00" },
{ _chapters: [2, 3, 4], number: 133,  user_id: "CJ1U50", screen_id: "SC_004", target_id: "2561", accessed_at: "2026-11-22 17:10:26" },
{ _chapters: [2, 3, 4], number: 134,  user_id: "EJ1U52", screen_id: "SC_008", target_id: "0315", accessed_at: "2026-11-28 14:37:33" },
{ _chapters: [2, 3, 4], number: 135,  user_id: "EJ1U52", screen_id: "SC_003", target_id: "8811", accessed_at: "2026-11-23 14:38:35" },
{ _chapters: [2, 3, 4], number: 136,  user_id: "AJ1U48", screen_id: "SC_004", target_id: "2561", accessed_at: "2026-11-11 12:00:38" },
{ _chapters: [2, 3, 4], number: 137,  user_id: "DJ1U51", screen_id: "SC_003", target_id: "7211", accessed_at: "2026-11-13 22:06:07" },
{ _chapters: [2, 3, 4], number: 138,  user_id: "CJ1U50", screen_id: "SC_008", target_id: "2901", accessed_at: "2026-11-21 22:51:12" },
{ _chapters: [2, 3, 4], number: 139,  user_id: "CJ1U50", screen_id: "SC_001", target_id: "0101", accessed_at: "2026-11-12 10:29:52" },
{ _chapters: [2, 3, 4], number: 140,  user_id: "IJ1U56", screen_id: "SC_006", target_id: "0521", accessed_at: "2026-11-02 11:39:11" },
{ _chapters: [2, 3, 4], number: 141,  user_id: "GJ1U54", screen_id: "SC_003", target_id: "3429", accessed_at: "2026-11-22 08:59:05" },
{ _chapters: [2, 3, 4], number: 142,  user_id: "CJ1U50", screen_id: "SC_008", target_id: "0991", accessed_at: "2026-11-30 12:56:02" },
{ _chapters: [2, 3, 4], number: 143,  user_id: "EJ1U52", screen_id: "SC_001", target_id: "3429", accessed_at: "2026-11-28 19:24:55" },
{ _chapters: [   3, 4], number: 144,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "1124", accessed_at: "2026-11-19 00:33:00" },
{ _chapters: [   3, 4], number: 145,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0101", accessed_at: "2026-11-01 00:08:00" },
{ _chapters: [   3, 4], number: 146,  user_id: "BJ1U49", screen_id: "SC_005", target_id: "0812", accessed_at: "2026-11-29 07:54:36" },
{ _chapters: [   3, 4], number: 147,  user_id: "BJ1U49", screen_id: "SC_002", target_id: "2901", accessed_at: "2026-11-01 14:43:07" },
{ _chapters: [2, 3, 4], number: 148,  user_id: "FJ1U53", screen_id: "SC_002", target_id: "1001", accessed_at: "2026-11-20 15:05:23" },
{ _chapters: [2, 3, 4], number: 149,  user_id: "FJ1U53", screen_id: "SC_007", target_id: "3429", accessed_at: "2026-11-02 17:59:51" },
{ _chapters: [2, 3, 4], number: 150,  user_id: "EJ1U52", screen_id: "SC_008", target_id: "2561", accessed_at: "2026-11-01 04:07:23" },
{ _chapters: [2, 3, 4], number: 151,  user_id: "HJ1U55", screen_id: "SC_006", target_id: "2561", accessed_at: "2026-11-01 18:07:43" },
{ _chapters: [   3, 4], number: 152,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-11-27 00:11:00" },
{ _chapters: [2, 3, 4], number: 153,  user_id: "IJ1U56", screen_id: "SC_007", target_id: "2901", accessed_at: "2026-11-14 19:24:26" },
{ _chapters: [2, 3, 4], number: 154,  user_id: "GJ1U54", screen_id: "SC_006", target_id: "1129", accessed_at: "2026-11-28 21:04:01" },
{ _chapters: [2, 3, 4], number: 155,  user_id: "CJ1U50", screen_id: "SC_004", target_id: "0991", accessed_at: "2026-11-16 02:32:01" },
{ _chapters: [   3, 4], number: 156,  user_id: "BJ1U49", screen_id: "SC_002", target_id: "1129", accessed_at: "2026-11-19 17:00:12" },
{ _chapters: [2, 3, 4], number: 157,  user_id: "AJ1U48", screen_id: "SC_003", target_id: "0812", accessed_at: "2026-11-11 15:13:52" },
{ _chapters: [2, 3, 4], number: 158,  user_id: "HJ1U55", screen_id: "SC_004", target_id: "1129", accessed_at: "2026-11-26 08:55:08" },
{ _chapters: [2, 3, 4], number: 159,  user_id: "GJ1U54", screen_id: "SC_003", target_id: "0521", accessed_at: "2026-11-02 09:46:03" },
{ _chapters: [2, 3, 4], number: 160,  user_id: "GJ1U54", screen_id: "SC_001", target_id: "0991", accessed_at: "2026-11-09 18:48:28" },
{ _chapters: [   3, 4], number: 161,  user_id: "BJ1U49", screen_id: "SC_004", target_id: "7211", accessed_at: "2026-11-10 10:05:01" },
{ _chapters: [2, 3, 4], number: 162,  user_id: "DJ1U51", screen_id: "SC_004", target_id: "0315", accessed_at: "2026-11-22 07:09:24" },
{ _chapters: [2, 3, 4], number: 163,  user_id: "CJ1U50", screen_id: "SC_002", target_id: "3429", accessed_at: "2026-11-12 23:14:23" },
{ _chapters: [   3, 4], number: 164,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-11-28 00:51:00" },
{ _chapters: [2, 3, 4], number: 165,  user_id: "EJ1U52", screen_id: "SC_004", target_id: "2561", accessed_at: "2026-11-22 20:38:23" },
{ _chapters: [2, 3, 4], number: 166,  user_id: "GJ1U54", screen_id: "SC_002", target_id: "1001", accessed_at: "2026-11-16 15:34:32" },
{ _chapters: [2, 3, 4], number: 167,  user_id: "HJ1U55", screen_id: "SC_002", target_id: "8811", accessed_at: "2026-11-02 16:05:52" },
{ _chapters: [   3, 4], number: 168,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-11-29 00:21:00" },
{ _chapters: [2, 3, 4], number: 169,  user_id: "EJ1U52", screen_id: "SC_007", target_id: "8811", accessed_at: "2026-11-01 21:23:39" },
{ _chapters: [2, 3, 4], number: 170,  user_id: "EJ1U52", screen_id: "SC_004", target_id: "1001", accessed_at: "2026-11-11 11:54:59" },
{ _chapters: [2, 3, 4], number: 171,  user_id: "CJ1U50", screen_id: "SC_005", target_id: "0315", accessed_at: "2026-11-11 05:52:54" },
{ _chapters: [2, 3, 4], number: 172,  user_id: "FJ1U53", screen_id: "SC_002", target_id: "0812", accessed_at: "2026-11-06 05:39:33" },
{ _chapters: [2, 3, 4], number: 173,  user_id: "CJ1U50", screen_id: "SC_004", target_id: "2561", accessed_at: "2026-11-28 08:05:29" },
{ _chapters: [2, 3, 4], number: 174,  user_id: "HJ1U55", screen_id: "SC_006", target_id: "1124", accessed_at: "2026-11-22 09:33:09" },
{ _chapters: [2, 3, 4], number: 175,  user_id: "GJ1U54", screen_id: "SC_008", target_id: "3429", accessed_at: "2026-11-26 13:32:51" },
{ _chapters: [   3, 4], number: 176,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-11-30 00:00:00" },
{ _chapters: [2, 3, 4], number: 177,  user_id: "DJ1U51", screen_id: "SC_007", target_id: "7211", accessed_at: "2026-11-02 10:36:27" },
{ _chapters: [2, 3, 4], number: 178,  user_id: "AJ1U48", screen_id: "SC_002", target_id: "1129", accessed_at: "2026-11-15 02:52:59" },
{ _chapters: [2, 3, 4], number: 179,  user_id: "IJ1U56", screen_id: "SC_008", target_id: "3429", accessed_at: "2026-11-13 21:47:42" },
{ _chapters: [2, 3, 4], number: 180,  user_id: "EJ1U52", screen_id: "SC_004", target_id: "2901", accessed_at: "2026-11-30 22:33:59" },
{ _chapters: [2, 3, 4], number: 181,  user_id: "DJ1U51", screen_id: "SC_005", target_id: "0626", accessed_at: "2026-11-23 14:43:31" },
{ _chapters: [2, 3, 4], number: 182,  user_id: "AJ1U48", screen_id: "SC_006", target_id: "0101", accessed_at: "2026-11-22 16:50:58" },
{ _chapters: [2, 3, 4], number: 183,  user_id: "FJ1U53", screen_id: "SC_003", target_id: "1124", accessed_at: "2026-11-05 00:22:56" },
{ _chapters: [2, 3, 4], number: 184,  user_id: "GJ1U54", screen_id: "SC_001", target_id: "8811", accessed_at: "2026-11-09 13:47:24" },
{ _chapters: [2, 3, 4], number: 185,  user_id: "FJ1U53", screen_id: "SC_002", target_id: "3429", accessed_at: "2026-11-12 05:03:24" },
{ _chapters: [2, 3, 4], number: 186,  user_id: "DJ1U51", screen_id: "SC_003", target_id: "2901", accessed_at: "2026-11-29 14:42:08" },
{ _chapters: [2, 3, 4], number: 187,  user_id: "AJ1U48", screen_id: "SC_005", target_id: "0991", accessed_at: "2026-11-11 20:43:20" },
{ _chapters: [2, 3, 4], number: 188,  user_id: "GJ1U54", screen_id: "SC_004", target_id: "0521", accessed_at: "2026-11-23 11:57:46" },
{ _chapters: [2, 3, 4], number: 189,  user_id: "AJ1U48", screen_id: "SC_001", target_id: "0101", accessed_at: "2026-11-30 11:37:08" },
{ _chapters: [2, 3, 4], number: 190,  user_id: "GJ1U54", screen_id: "SC_005", target_id: "0101", accessed_at: "2026-11-24 07:57:05" },
{ _chapters: [2, 3, 4], number: 191,  user_id: "EJ1U52", screen_id: "SC_007", target_id: "2901", accessed_at: "2026-11-24 21:04:14" },
{ _chapters: [2, 3, 4], number: 192,  user_id: "CJ1U50", screen_id: "SC_006", target_id: "7211", accessed_at: "2026-11-03 20:11:56" },
{ _chapters: [2, 3, 4], number: 193,  user_id: "IJ1U56", screen_id: "SC_006", target_id: "0812", accessed_at: "2026-12-01 10:28:16" },
{ _chapters: [2, 3, 4], number: 194,  user_id: "EJ1U52", screen_id: "SC_008", target_id: "1001", accessed_at: "2026-12-03 03:42:10" },
{ _chapters: [   3, 4], number: 195,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-12-01 00:46:00" },
{ _chapters: [2, 3, 4], number: 196,  user_id: "IJ1U56", screen_id: "SC_008", target_id: "3429", accessed_at: "2026-12-01 02:53:15" },
{ _chapters: [2, 3, 4], number: 197,  user_id: "EJ1U52", screen_id: "SC_004", target_id: "0315", accessed_at: "2026-12-01 09:19:17" },
{ _chapters: [2, 3, 4], number: 198,  user_id: "HJ1U55", screen_id: "SC_001", target_id: "0101", accessed_at: "2026-12-01 20:03:55" },
{ _chapters: [2, 3, 4], number: 199,  user_id: "GJ1U54", screen_id: "SC_005", target_id: "1001", accessed_at: "2026-12-01 12:43:43" },
{ _chapters: [2, 3, 4], number: 200,  user_id: "IJ1U56", screen_id: "SC_008", target_id: "7211", accessed_at: "2026-12-03 18:54:43" },
{ _chapters: [2, 3, 4], number: 201,  user_id: "DJ1U51", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-12-01 01:07:22" },
{ _chapters: [2, 3, 4], number: 202,  user_id: "DJ1U51", screen_id: "SC_002", target_id: "0315", accessed_at: "2026-12-02 12:21:05" },
{ _chapters: [   3, 4], number: 203,  user_id: "BJ1U49", screen_id: "SC_003", target_id: "0626", accessed_at: "2026-12-02 00:18:00" },
{ _chapters: [2, 3, 4], number: 204,  user_id: "CJ1U50", screen_id: "SC_006", target_id: "2901", accessed_at: "2026-12-03 09:34:39" },
{ _chapters: [2, 3, 4], number: 205,  user_id: "FJ1U53", screen_id: "SC_007", target_id: "0626", accessed_at: "2026-12-01 02:06:29" },
{ _chapters: [2, 3, 4], number: 206,  user_id: "AJ1U48", screen_id: "SC_001", target_id: "3429", accessed_at: "2026-12-01 08:38:02" },
{ _chapters: [2, 3, 4], number: 207,  user_id: "HJ1U55", screen_id: "SC_008", target_id: "8811", accessed_at: "2026-12-01 20:49:45" },
{ _chapters: [2, 3, 4], number: 208,  user_id: "EJ1U52", screen_id: "SC_001", target_id: "1001", accessed_at: "2026-12-03 18:36:20" },
{ _chapters: [2, 3, 4], number: 209,  user_id: "IJ1U56", screen_id: "SC_004", target_id: "0626", accessed_at: "2026-12-01 03:09:25" },
{ _chapters: [2, 3, 4], number: 210,  user_id: "HJ1U55", screen_id: "SC_008", target_id: "1124", accessed_at: "2026-12-01 23:14:31" },
{ _chapters: [2, 3, 4], number: 211,  user_id: "IJ1U56", screen_id: "SC_006", target_id: "1001", accessed_at: "2026-12-03 23:10:45" }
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
