---
name: port-guard
description: >
  サーバー起動時のポート管理ルール（Port management rules for server startup）。
  サーバーの起動・再起動・ビルド＆起動を行うときに必ず参照すること。
  トリガー: docker-compose up, npm run dev, Spring Boot 起動, サーバー起動,
  「起動して」「立ち上げて」「start」「run」「launch」「restart」など
  サーバーやコンテナの起動に関わるすべてのリクエストで使用する。
  ポート競合が起きたときも必ずこのスキルに従うこと。
---

# Port Guard — サーバー起動ポート管理

このプロジェクトでは、各サービスのポートが設定ファイルで定義されている。
サーバー起動時には**定義済みポートだけを使い、別ポートで起動してはならない**。
一時的に別ポートで動かすと、Vite の proxy 設定や API 接続先がずれて
フロントエンド ↔ バックエンド間の通信が壊れるため。

## 定義済みポート一覧（Defined Ports）

| サービス | ポート | 定義ファイル |
|---------|--------|-------------|
| Backend（Spring Boot） | `8080` | `backend/src/main/resources/application.yml` |
| Frontend（Vite dev server） | `5173` | `task-app/frontend/vite.config.js`（Vite default） |
| PostgreSQL | `5432` | `docker-compose.yml` |

## サーバー起動の手順

### 1. 起動前にポートの空きを確認する

```bash
lsof -i :8080
lsof -i :5173
lsof -i :5432
```

### 2. ポートが空いていれば → そのまま起動

```bash
# PostgreSQL + Backend
docker-compose up --build -d

# Frontend
cd task-app/frontend && npm run dev
```

### 3. ポートが使用中なら → 競合プロセスを停止してから起動

```bash
lsof -i :<ポート番号>   # PID を確認
docker-compose down      # Docker の場合
kill <PID>               # 通常プロセスの場合
```

停止後、定義済みポートで改めて起動する。

### 4. 絶対にやってはいけないこと

- `--port 3001` のように別ポートを指定して起動する
- `vite --port 3000` のように Vite のポートを変更する
- `server.port=9090` のように Spring Boot のポートを変更する
- 「とりあえず別ポートで動かす」という一時的な回避策を取る

これらは Vite proxy（`/api` → `localhost:8080`）との整合性が崩れ、
API 通信が失敗する原因になる。
