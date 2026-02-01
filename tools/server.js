/**
 * Framework Builder Server
 * Phase Manager用フレームワーク作成支援ツール
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const app = express();
const PORT = 3200;

// 作業ディレクトリ（ビルダー起動ディレクトリ）
const WORK_DIR = process.cwd();
const OUTPUT_DIR = path.join(WORK_DIR, 'output');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// =====================================================
// ユーティリティ関数
// =====================================================

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function generateFrameworkTemplate() {
  return {
    meta: {
      id: '',
      name: '',
      version: '1.0.0',
      description: ''
    },
    variables: {
      PROJECT_NAME: 'project.name',
      DESIGN_ROLE: 'roles.design',
      IMPL_ROLE: 'roles.impl',
      SPEC_DIR: 'directories.ux_spec',
      IMPL_DIR: 'directories.impl',
      TEST_DIR: 'directories.test'
    },
    phases: []
  };
}

function generatePhaseTemplate(id, name) {
  return {
    id: id,
    name: name,
    description: '',
    tool: 'Claude',
    group: 'design',
    prompt: `prompts/${id}.md`,
    next: [],
    reject: []
  };
}

function generatePromptTemplate(phase, variables) {
  const varList = Object.keys(variables).map(v => `- \`{{${v}}}\``).join('\n');
  return `# ${phase.name}

## 目的
[このフェーズの目的を記述]

## 入力
[このフェーズで必要な入力を記述]

## 成果物
[このフェーズで出力する成果物を記述]

## 指示
1. [指示1]
2. [指示2]
3. [指示3]

---

## 利用可能な変数
${varList}
`;
}

function validateFramework(framework) {
  const errors = [];

  // メタデータ検証
  if (!framework.meta?.id) {
    errors.push('meta.id is required');
  }
  if (!framework.meta?.name) {
    errors.push('meta.name is required');
  }
  if (!framework.meta?.version) {
    errors.push('meta.version is required');
  }

  // フェーズ検証
  if (!framework.phases || framework.phases.length === 0) {
    errors.push('At least one phase is required');
  } else {
    const phaseIds = framework.phases.map(p => p.id);
    framework.phases.forEach((phase, index) => {
      if (!phase.id) {
        errors.push(`Phase ${index + 1}: id is required`);
      }
      if (!phase.name) {
        errors.push(`Phase ${index + 1}: name is required`);
      }
      if (!phase.prompt) {
        errors.push(`Phase ${index + 1}: prompt is required`);
      }
      // next/rejectの参照先検証
      (phase.next || []).forEach(nextId => {
        if (!phaseIds.includes(nextId)) {
          errors.push(`Phase ${phase.id}: next references unknown phase '${nextId}'`);
        }
      });
      (phase.reject || []).forEach(rejectId => {
        if (!phaseIds.includes(rejectId)) {
          errors.push(`Phase ${phase.id}: reject references unknown phase '${rejectId}'`);
        }
      });
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

// =====================================================
// APIエンドポイント
// =====================================================

// 新規フレームワーク作成
app.post('/api/create', (req, res) => {
  const { id, name, description } = req.body;

  const framework = generateFrameworkTemplate();
  framework.meta.id = id;
  framework.meta.name = name;
  framework.meta.description = description || '';

  res.json({ success: true, framework });
});

// フレームワーク読み込み
app.post('/api/load', (req, res) => {
  const { path: filePath } = req.body;

  try {
    const fullPath = path.resolve(WORK_DIR, filePath);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    const content = fs.readFileSync(fullPath, 'utf8');
    const framework = yaml.load(content);

    res.json({ success: true, framework });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// フェーズ追加
app.post('/api/phase/add', (req, res) => {
  const { id, name } = req.body;
  const phase = generatePhaseTemplate(id, name);
  res.json({ success: true, phase });
});

// プロンプトテンプレート生成
app.post('/api/prompt/generate', (req, res) => {
  const { phase, variables } = req.body;
  const content = generatePromptTemplate(phase, variables || {});
  res.json({ success: true, content });
});

// バリデーション
app.post('/api/validate', (req, res) => {
  const { framework } = req.body;
  const result = validateFramework(framework);
  res.json(result);
});

// エクスポート（ファイル出力）
app.post('/api/export', (req, res) => {
  const { framework, prompts } = req.body;

  try {
    const outputPath = path.join(OUTPUT_DIR, framework.meta.id);
    ensureDir(outputPath);
    ensureDir(path.join(outputPath, 'prompts'));
    ensureDir(path.join(outputPath, 'templates'));

    // framework.yml出力
    const frameworkYaml = yaml.dump(framework, { lineWidth: -1 });
    fs.writeFileSync(path.join(outputPath, 'framework.yml'), frameworkYaml);

    // プロンプトファイル出力
    Object.entries(prompts || {}).forEach(([phaseId, content]) => {
      fs.writeFileSync(path.join(outputPath, 'prompts', `${phaseId}.md`), content);
    });

    // AGENTS.md.template出力（基本テンプレート）
    const agentsTemplate = generateAgentsTemplate(framework);
    fs.writeFileSync(path.join(outputPath, 'templates', 'AGENTS.md.template'), agentsTemplate);

    // README.md出力
    const readme = generateReadme(framework);
    fs.writeFileSync(path.join(outputPath, 'README.md'), readme);

    res.json({
      success: true,
      outputPath: outputPath,
      message: `Framework exported to: ${outputPath}`
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

function generateAgentsTemplate(framework) {
  return `# AI行動規範（全ロール共通）

本ファイルは全てのAIロールに適用される共通ルールを定義する。

---

## プロジェクト概要

- **プロダクト名**: {{PROJECT_NAME}}

---

## ロール定義

### {{DESIGN_ROLE}}（設計担当）

#### 責務
- 仕様書の作成・管理
- 要件の整理・明文化

#### 権限
- \`{{SPEC_DIR}}/\` 配下のファイル作成・編集・削除

#### 禁止事項
- \`{{IMPL_DIR}}/\` 配下のファイル変更
- 実装コードの記述

---

### {{IMPL_ROLE}}（実装担当）

#### 責務
- 凍結された仕様に基づく実装
- テストコードの作成

#### 権限
- \`{{IMPL_DIR}}/\` 配下のファイル作成・編集・削除
- \`{{TEST_DIR}}/\` 配下のファイル作成・編集・削除

#### 禁止事項
- \`{{SPEC_DIR}}/\` 配下のファイル変更
- 仕様にない機能の追加

---

## 改訂履歴

| 日付 | 内容 |
|------|------|
| {{TIMESTAMP}} | 初版作成（Framework Builderより自動生成） |
`;
}

function generateReadme(framework) {
  const phaseList = framework.phases.map(p => `  - ${p.id}: ${p.name}`).join('\n');

  return `# ${framework.meta.name}

${framework.meta.description}

---

## 概要 / Overview

このフレームワークはPhase Manager用に作成されました。

---

## フェーズ一覧 / Phases

\`\`\`
${phaseList}
\`\`\`

---

## 使用方法 / Usage

1. Phase Managerをセットアップ
2. フレームワーク選択でこのフレームワークを選択
3. ワークフローに従って開発

---

## ライセンス / License

MIT License
`;
}

// 状態取得
app.get('/api/status', (req, res) => {
  res.json({
    workDir: WORK_DIR,
    outputDir: OUTPUT_DIR,
    version: '1.0.0'
  });
});

// サーバー起動
app.listen(PORT, () => {
  console.log('');
  console.log('========================================');
  console.log('  Framework Builder');
  console.log('========================================');
  console.log('');
  console.log(`  URL: http://localhost:${PORT}`);
  console.log(`  Output: ${OUTPUT_DIR}`);
  console.log('');

  // ブラウザを開く
  import('open').then(open => {
    open.default(`http://localhost:${PORT}`);
  }).catch(() => {
    console.log('  Open http://localhost:' + PORT + ' in your browser');
  });
});
