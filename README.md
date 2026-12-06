# GitHub Pages 公開構成（ブランチからデプロイ）

GitHub Actions は使用せず、GitHub Pages の **Deploy from a branch** で公開する構成です。公開元は `main` ブランチの `/docs` ディレクトリです。

## 公開URL

- トップページ: `https://<ユーザー名>.github.io/<リポジトリ名>/`
- ストップウォッチ: `https://<ユーザー名>.github.io/<リポジトリ名>/stopwatch/`

## 初回設定

1. `vite.config.ts` の `base` にある `<repository-name>` を実際の GitHub リポジトリ名に置き換えます。例: リポジトリ名が `my-tools` なら `base: '/my-tools/stopwatch/'`。
2. 依存関係をインストールします: `npm ci`
3. ビルドします: `npm run build`
4. 生成された `docs/stopwatch/` を含め、変更を `main` ブランチに commit/push します。
5. GitHub のリポジトリ画面で **Settings → Pages** を開きます。
6. **Build and deployment → Source** を `Deploy from a branch` にします。
7. **Branch** を `main`、フォルダを `/docs` にして **Save** を押します。

以後、アプリを変更した場合は `npm run build` を再実行し、更新された `docs/stopwatch/` を commit/push してください。GitHub Pages は `/docs` の内容を公開します。GitHub Actions のデプロイ workflow は不要です。

## ディレクトリ構成

```text
.
├── docs/                   # GitHub Pages の公開ルート（main ブランチから公開）
│   ├── index.html          # コンテンツ一覧
│   └── stopwatch/          # ビルド成果物
│       ├── index.html
│       └── assets/
├── src/                    # ストップウォッチの Vue ソース
├── public/
├── vite.config.ts
└── package.json
```

## コンテンツを追加する場合

例えば `timer` を追加する場合は、ソースを独立した `apps/timer/` などに置き、ビルド成果物を `docs/timer/` に出力します。トップページ `docs/index.html` に `./timer/` へのリンクを追加してください。

各コンテンツのビルド設定では、公開URLに合わせた base（例: `/<リポジトリ名>/timer/`）を指定します。ビルド時に `docs/` 全体を削除しないでください。各コンテンツの出力先だけを更新し、既存コンテンツを残したまま `docs/` 全体を commit/push します。

## ローカル開発

```bash
npm ci
npm run dev
```

ローカル開発サーバーでは、GitHub Pages 用のURLパスではなく `/` で動作します。
