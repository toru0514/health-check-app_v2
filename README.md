# Health Check App v2

Mac 上で開発し、Raspberry Pi 上で運用するヘルスチェックアプリケーション。

## 開発環境（Mac）

### 起動

```bash
docker compose -f docker-compose.yml -f docker-compose.override.yml up --build
```

起動後、http://localhost:3001/ でアクセスできます。

## Raspberry Pi へのデプロイ

### 1. 環境変数の切り替え

ビルド前に `.env` を Raspberry Pi 用に切り替えてください。

### 2. ビルド

```bash
# client
docker buildx build --platform linux/arm64 \
  -t health-client:offline \
  -f client/Dockerfile client --load

# server
docker buildx build --platform linux/arm64 \
  -t health-server:offline \
  -f server/Dockerfile server --load
```

### 3. イメージの保存

```bash
docker save -o health-client.tar health-client:offline
docker save -o health-server.tar health-server:offline
```

### 4. Raspberry Pi での読み込みと起動

tar ファイルを Raspberry Pi に転送した後、以下を実行します。

```bash
# イメージの読み込み
docker compose down
docker load -i health-client.tar
docker load -i health-server.tar

# 起動
docker compose up -d
```

### 5. Raspberry Pi パスワード
```
raspiqef00
```

### 5. Raspberry Pi 起動方法
① 画面情報が映らない場合、下記でCLI上でログイン
```
Ctrl + Alt + F2
```
②startxで起動
```
startx
```