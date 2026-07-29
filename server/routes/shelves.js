const express = require('express');
const router = express.Router();
const Shelf = require('../models/Shelf');

// MongoDB 固有のフィールドを落として、クライアントの棚データの形に戻す
function toClient(doc) {
    const { _id, order, ...shelf } = doc;
    return shelf;
}

router.get('/', async (req, res) => {
    try {
        const docs = await Shelf.find().sort({ order: 1 }).lean();
        res.json(docs.map(toClient));
    } catch (err) {
        console.error('棚取得失敗', err);
        res.status(500).json([]);
    }
});

// 棚一覧の全置換保存（クライアントは棚一覧をまとめて保存する）
router.put('/', async (req, res) => {
    try {
        const shelves = req.body && req.body.shelves;
        if (!Array.isArray(shelves)) {
            return res.status(400).json({ error: 'shelves が配列ではありません' });
        }
        if (shelves.some(s => !s || typeof s.id !== 'string' || !s.id)) {
            return res.status(400).json({ error: 'id のない棚があります' });
        }
        const ids = shelves.map(s => s.id);
        if (new Set(ids).size !== ids.length) {
            return res.status(400).json({ error: '棚の id が重複しています' });
        }

        // 送られてこなかった棚は削除 → 残りを順番付きで upsert
        await Shelf.deleteMany({ id: { $nin: ids } });
        if (shelves.length > 0) {
            await Shelf.bulkWrite(
                shelves.map((shelf, order) => ({
                    replaceOne: {
                        filter: { id: shelf.id },
                        replacement: { ...shelf, order },
                        upsert: true,
                    },
                })),
            );
        }
        res.json({ message: '棚を保存しました', count: shelves.length });
    } catch (err) {
        console.error('棚保存エラー:', err);
        res.status(500).json({ error: '棚の保存に失敗しました' });
    }
});

module.exports = router;
