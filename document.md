-D jest @types/jest
```

## 3. `package.json` の設定

```json
{
    "name": "notion-context-action",
      "version": "1.0.0",
        "description": "GitHub Action to fetch Notion page content for PR reviews",
          "main": "dist/index.js",
            "scripts": {
                  "build": "ncc build src/index.js -o dist --source-map --license licenses.txt",
                      "test": "jest",
                          "prepare": "npm run build"
                            },
                              "keywords": [
                                  "github-actions",
                                      "notion",
                                          "pr-review",
                                              "claude"
                                                ],
                                                  "author": "Your Name",
                                                    "license": "MIT",
                                                      "dependencies": {
                                                            "@actions/core": "^1.10.1",
                                                                "@actions/github": "^6.0.0",
                                                                    "@notionhq/client": "^2.2.15",
                                                                        "notion-to-md": "^3.1.1"
                                                                          },
                                                                            "devDependencies": {
                                                                                  "@vercel/ncc": "^0.38.1",
                                                                                      "jest": "^29.7.0"
                                                                                        }
}
```

## 4. `src/index.js# Notion Context GitHub Action - OSS公開ガイド

## プロジェクト構造

```
notion-context-action/
├── .github/
│   └── workflows/
│       ├── test.yml           # テスト実行
│       └── release.yml        # リリース自動化
├── src/
│   └── index.js              # メインロジック
├── dist/
│   └── index.js              # ビルド済みファイル（コミット必要）
├── action.yml                # Action定義
├── package.json
├── package-lock.json
├── .gitignore
├── LICENSE                   # MIT推奨
└── README.md
```

## 1. リポジトリ作成

```bash
mkdir notion-context-action
cd notion-context-action
git init
npm init -y
```

## 2. 依存関係のインストール

```bash
# 本体の依存関係
npm install @notionhq/client notion-to-md

# GitHub Actions用
npm install @actions/core @actions/github

# ビルドツール
npm install -D @vercel/ncc

# テスト用（オプション）
npm install ` の実装

```javascript
const core = require('@actions/core');
const { Client } = require('@notionhq/client');
const { NotionToMarkdown } = require('notion-to-md');

async function run() {
  try {
    // Inputsを取得
    const notionToken = core.getInput('notion_token', { required: true });
    const prBody = core.getInput('pr_body', { required: true });
    const notionUrlPattern = core.getInput('url_pattern') || 'https://www.notion.so/';

    core.info('Searching for Notion URL in PR body...');

    // PR本文からNotion URLを抽出
    const notionUrlRegex = new RegExp(`${notionUrlPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\s]+`, 'i');
    const match = prBody.match(notionUrlRegex);

    if (!match) {
      core.warning('No Notion URL found in PR body');
      core.setOutput('content', '');
      core.setOutput('found', 'false');
      return;
    }

    const notionUrl = match[0];
    core.info(`Found Notion URL: ${notionUrl}`);

    // Page IDを抽出
    const pageIdMatch = notionUrl.match(/([a-f0-9]{32})/);
    if (!pageIdMatch) {
      throw new Error('Could not extract page ID from Notion URL');
    }
    const pageId = pageIdMatch[1];
    core.info(`Extracted Page ID: ${pageId}`);

    // Notion APIクライアントを初期化
    const notion = new Client({ auth: notionToken });
    const n2m = new NotionToMarkdown({ notionClient: notion });

    core.info('Fetching Notion page content...');

    // ページをMarkdownに変換
    const mdblocks = await n2m.pageToMarkdown(pageId);
    const mdString = n2m.toMarkdownString(mdblocks);

    core.info(`Successfully converted Notion page to Markdown (${mdString.parent.length} characters)`);

    // Outputsを設定
    core.setOutput('content', mdString.parent);
    core.setOutput('found', 'true');
    core.setOutput('url', notionUrl);
    core.setOutput('page_id', pageId);

  } catch (error) {
    core.setFailed(`Action failed: ${error.message}`);
  }
}

run();
```

## 5. `action.yml` の作成

```yaml
name: 'Notion Context Action'
description: 'Fetch Notion page content and convert to Markdown for PR context'
branding:
  icon: 'file-text'
  color: 'blue'

inputs:
  notion_token:
    description: 'Notion Integration Token'
    required: true
  pr_body:
    description: 'Pull Request body text'
    required: true
  url_pattern:
    description: 'Notion URL pattern to search for'
    required: false
    default: 'https://www.notion.so/'

outputs:
  content:
    description: 'Notion page content as Markdown'
  found:
    description: 'Whether a Notion URL was found (true/false)'
  url:
    description: 'The Notion URL that was found'
  page_id:
    description: 'The extracted Notion page ID'

runs:
  using: 'node20'
  main: 'dist/index.js'
```

## 6. `.gitignore` の作成

```gitignore
node_modules/
*.log
.env
.DS_Store

# 重要: dist/index.js は含めない（コミット必要）
```

## 7. README.md の作成

```markdown
# Notion Context Action

GitHub Action to fetch Notion page content and add it as context for PR reviews with Claude Code Action.

## Usage

```yaml
name: PR Review with Notion Context

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Get Notion Context
        id: notion
        uses: your-username/notion-context-action@v1
        with:
          notion_token: ${{ secrets.NOTION_TOKEN }}
          pr_body: ${{ github.event.pull_request.body }}
      
      - name: Review PR with Claude
        if: steps.notion.outputs.found == 'true'
        uses: anthropics/claude-code-action@v1
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: |
            Review this PR based on the requirements in the Notion document:
            
            ${{ steps.notion.outputs.content }}
```

## Setup

1. Create a Notion Integration at https://www.notion.so/my-integrations
2. Share your Notion page with the integration
3. Add the integration token as `NOTION_TOKEN` in your GitHub repository secrets
4. Include a Notion URL in your PR description

## Inputs

| Input | Description | Required | Default |
|-------|-------------|----------|---------|
| `notion_token` | Notion Integration Token | Yes | - |
| `pr_body` | Pull Request body | Yes | - |
| `url_pattern` | Notion URL pattern to search | No | `https://www.notion.so/` |

## Outputs

| Output | Description |
|--------|-------------|
| `content` | Notion page content as Markdown |
| `found` | Whether a Notion URL was found |
| `url` | The found Notion URL |
| `page_id` | The extracted page ID |

## License

MIT
```

## 8. ビルドとテスト

```bash
# ビルド
npm run build

# dist/index.jsが生成されることを確認
ls -lh dist/

# Gitにコミット（重要！）
git add dist/index.js
git commit -m "Add compiled action"
```

## 9. GitHub Actionsでのテスト

`.github/workflows/test.yml`:

```yaml
name: Test Action

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Test Action
        uses: ./
        with:
          notion_token: ${{ secrets.NOTION_TOKEN }}
          pr_body: |
            Test PR with Notion link:
            https://www.notion.so/test/Test-Page-1234567890abcdef1234567890abcdef
```

## 10. リリース

```bash
# タグを作成
git tag -a v1.0.0 -m "Initial release"
git push origin v1.0.0

# メジャーバージョンタグも作成（推奨）
git tag -a v1 -m "v1"
git push origin v1
```

## 11. GitHub Marketplaceに公開

1. GitHubリポジトリの Settings > General
2. "Releases" セクションで新しいリリースを作成
3. "Publish this Action to the GitHub Marketplace" にチェック
4. カテゴリを選択（例: "Code review", "Utilities"）
5. "Publish release" をクリック

## ベストプラクティス

### セキュリティ
- Notion Tokenは絶対にハードコードしない
- `@actions/core`の`setSecret()`でトークンをマスク
- 依存関係の脆弱性チェック（Dependabot）

### メンテナンス
- Semantic Versioning（v1.0.0, v1.1.0など）
- CHANGELOG.mdで変更履歴を管理
- GitHub Actionsで自動テスト
- Dependabotで依存関係を自動更新

### ユーザビリティ
- 詳細なエラーメッセージ
- `core.info()`でログ出力
- サンプルワークフローを提供
- トラブルシューティングセクション

## 公開後のTODO

- [ ] GitHub Topics追加（`github-actions`, `notion`, `pr-review`）
- [ ] コントリビューションガイドライン作成
- [ ] Issue/PR テンプレート追加
- [ ] CI/CDパイプライン整備
- [ ] バッジ追加（build status, version）
- [ ] スター獲得のためのプロモーション

## 参考リンク

- [GitHub Actions公式ドキュメント](https://docs.github.com/en/actions)
- [Notion API Documentation](https://developers.notion.com/)
- [Vercel ncc](https://github.com/vercel/ncc)
```

