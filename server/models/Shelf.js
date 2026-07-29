const mongoose = require("mongoose");

// 棚管理（PartsKeeper）のデータ。棚1件＝1ドキュメント。
// 棚・引き出し・部品の構造はクライアント側の型をそのまま素直に保存したいので
// strict: false とし、サーバ側で持つのは識別子 id と並び順 order のみ。
const shelfSchema = new mongoose.Schema(
    {
        id: { type: String, required: true, unique: true },
        order: { type: Number, default: 0 },
    },
    {
        strict: false,
        minimize: false, // custom や columnLabels の空オブジェクトを消さない
        id: false,       // _id 由来の仮想 id を作らせない（実データの id を使う）
        versionKey: false,
    },
);

module.exports = mongoose.model("Shelf", shelfSchema);
