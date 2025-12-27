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
