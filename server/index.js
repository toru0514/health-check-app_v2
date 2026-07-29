const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cleanupOldUploads = require('./utils/cleanupOldUploads');

const app = express();
app.use(cors());
// 棚管理は部品写真（データURL）を含む棚一覧をまとめて送るため上限を広げる
app.use(express.json({ limit: '25mb' }));
app.use('/uploads', express.static('uploads'));

// MongoDB接続
mongoose.connect('mongodb://mongo_v2:27017/healthcheck')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB connection failed:', err));

// ルート分割
app.use('/api/health', require('./routes/health'));
app.use('/api/names', require('./routes/names'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/links', require('./routes/links'));
app.use('/api/bulletins', require('./routes/bulletins'));
app.use('/api/shelves', require('./routes/shelves'));

// クリーンアップ処理
cleanupOldUploads();
setInterval(cleanupOldUploads, 24 * 60 * 60 * 1000);

app.listen(5500, () => console.log('🚀 APIサーバー起動: http://localhost:5500'));
