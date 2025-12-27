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
