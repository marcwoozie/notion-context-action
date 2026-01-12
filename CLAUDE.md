# CLAUDE.md

このファイルはClaude Code（claude.ai/code）がこのリポジトリのコードを操作する際のガイダンスを提供します。

## プロジェクト概要

GitHub ActionsアクションでPRの説明文からNotionのURLを抽出し、NotionページのコンテンツをMarkdownに変換します。NotionページをClaude Code Actionを使用したPRレビューのコンテキストとして利用できるようにします。

## 開発コマンド

```bash
# アクションのビルド（dist/index.js を生成）
npm run build

# テストの実行
npm test

# 依存関係のインストール
npm install
```

**重要**: `dist/index.js` ファイルはGitにコミットする必要があります。`prepare` フックが依存関係のインストール時に自動的に `npm run build` を実行するため、ビルド成果物の同期を保つようにしてください。

## アーキテクチャ

このアクションはNode.js GitHub Actionsの実装で、@vercel/nccを使用してすべての依存関係を単一の `dist/index.js` ファイルにバンドルします（GitHub Actionsでの実行に必須）。

**メインのエントリーポイント**: `src/index.js` にはアクション全体のロジックが含まれています：
1. 入力を受け取る：`notion_token`、`pr_body`、オプションの `url_pattern`
2. 正規表現パターンマッチングを使用してPRの本文からNotionのURLを抽出
3. URLから32文字のページIDを解析
4. トークンでNotionのAPIクライアントを初期化
5. `@notionhq/client` を使用してページコンテンツを取得し、`notion-to-md` でMarkdownに変換
6. GitHub Actions出力を設定：`content`（Markdown）、`found`（true/false）、`url`、`page_id`

**アクション設定**: `action.yml` は入力、出力、Node.jsランタイムを定義します。ビルド済みファイルの場所は `dist/index.js` です。

## 主要な依存関係

- `@actions/core`: GitHub Actions SDKで入力の読み込みと出力の設定用
- `@notionhq/client`: 公式NotionのAPIクライアント
- `notion-to-md`: NotionのブロックをMarkdownに変換
- `@vercel/ncc`: コードと依存関係を単一ファイルにバンドル（GitHub Actions用）
