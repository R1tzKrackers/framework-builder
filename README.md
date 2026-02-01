# Framework Builder

**Phase Manager用フレームワーク作成支援ツール / Framework Creation Tool for Phase Manager**

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)]()
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)]()

---

## 概要 / Overview

Framework BuilderはPhase Manager用のカスタムフレームワークを作成するためのGUIツールです。
フレームワークの雛形生成、フェーズ定義、プロンプト編集、バリデーション、エクスポートを支援します。

*Framework Builder is a GUI tool for creating custom frameworks for Phase Manager.
It supports template generation, phase definition, prompt editing, validation, and export.*

---

## 特徴 / Features

- **ビジュアルエディタ** - フレームワーク構成をGUIで編集
  *Visual Editor - Edit framework configuration via GUI*

- **フェーズ管理** - フェーズの追加・編集・削除
  *Phase Management - Add, edit, and delete phases*

- **プロンプトエディタ** - 各フェーズのプロンプトを編集
  *Prompt Editor - Edit prompts for each phase*

- **バリデーション** - Phase Manager仕様への準拠チェック
  *Validation - Check compliance with Phase Manager specification*

- **エクスポート** - フレームワーク一式を出力
  *Export - Output complete framework files*

---

## 使用方法 / Usage

### 起動 / Start

```bash
cd tools
npm install
npm start
```

ブラウザが自動で開き、`http://localhost:3200` にアクセスします。
*Browser opens automatically and navigates to `http://localhost:3200`.*

### ワークフロー / Workflow

1. **New Framework** - 新規フレームワークを作成
2. **Metadata** - フレームワークのメタ情報を編集
3. **Add Phase** - フェーズを追加
4. **Phase Editor** - フェーズの詳細を編集
5. **Prompt Editor** - プロンプトを編集
6. **Validate** - バリデーションを実行
7. **Export** - フレームワークをエクスポート

### 出力先 / Output

エクスポートしたフレームワークは `output/` ディレクトリに出力されます。

*Exported frameworks are output to the `output/` directory.*

```
output/
└── your-framework-id/
    ├── framework.yml
    ├── prompts/
    │   ├── 01-phase.md
    │   └── ...
    ├── templates/
    │   └── AGENTS.md.template
    └── README.md
```

---

## ディレクトリ構成 / Directory Structure

```
framework-builder/
├── README.md
├── .gitignore
└── tools/
    ├── package.json
    ├── server.js
    └── public/
        └── index.html
```

---

## 前提条件 / Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

---

## 関連 / Related

- [Phase Manager](https://github.com/R1tzKrackers/phase-manager) - ワークフロー管理ツール
- [Framework Specification](https://github.com/R1tzKrackers/phase-manager/blob/main/docs/framework-spec.md) - フレームワーク開発仕様

---

## ライセンス / License

MIT License
