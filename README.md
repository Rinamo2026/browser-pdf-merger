# PDF Merger

[日本語](#日本語) | [English](#english)

ブラウザだけで完結する PDF 結合ツール。複数の PDF をドラッグ＆ドロップで並べ替え、1 つの PDF にまとめてダウンロードできます。ファイルはローカル処理のみで、外部に送信されません。

A browser-only PDF merger. Drag-and-drop multiple PDFs, reorder them, and download as a single file. Files never leave your machine.

![status](https://img.shields.io/badge/status-MVP-blue) ![license](https://img.shields.io/badge/license-MIT-green) ![stack](https://img.shields.io/badge/stack-Vite%20%2B%20TypeScript%20%2B%20pdf--lib-orange)

---

## 日本語

### 特長
- **ローカル完結**: PDF はブラウザ内で処理されるため、サーバーへの送信はありません
- **D&D 並べ替え**: ファイルリストをドラッグして順序を自由に変更できます
- **複数の並び替え**: 名前順（昇/降）・逆順ボタンを用意
- **暗号化 PDF も読み取り試行**: `ignoreEncryption` オプションで開けるものは結合に含まれます
- **CDN 非依存**: ビルド済み `dist/` を任意の静的ホスティングに置けば動作します

### 動作要件
- Node.js 20+（動作確認: v24.11.1）
- モダンブラウザ（Chrome / Edge / Firefox / Safari の現行版）

### セットアップ
```bash
npm install
```

### 起動（開発）
```bash
npm run dev
```
表示された URL（既定 `http://localhost:5173`）をブラウザで開きます。

### 使い方
1. 「クリックして選択」または DropZone に PDF をドラッグ&ドロップ
2. リストの行を**ドラッグして並び替え**（またはツールバーの並び替えボタンを使用）
3. 必要に応じて出力ファイル名を入力
4. **「結合してダウンロード」**を押すと `merged.pdf` が保存されます

### ビルド（静的配布）
```bash
npm run build      # dist/ に出力
npm run preview    # ビルド結果をローカル確認
```

### 技術スタック
| 役割 | ライブラリ |
|---|---|
| PDF 操作 | [@pdfme/pdf-lib](https://github.com/pdfme/pdf-lib)（pdf-lib フォーク, MIT） |
| ビルド | Vite 6（TypeScript） |
| UI | Vanilla TypeScript（依存ライブラリなし） |

### スコープ
- IN: PDF の順次結合 / D&D 並び替え / 出力ファイル名指定
- OUT: 注釈・編集・OCR・暗号化解除（必要なら別ツール推奨）

### ライセンス
MIT — 詳細は [LICENSE](./LICENSE) を参照。

---

## English

### Features
- **Local-only processing**: PDFs are merged entirely inside your browser. Nothing is uploaded.
- **Drag-and-drop reorder**: Reorder files freely by dragging rows in the list.
- **Sort helpers**: Sort by filename (asc/desc) or reverse the current order.
- **Encrypted PDFs**: Opened with `ignoreEncryption` so non-password-protected encrypted PDFs can be merged.
- **CDN-free**: Drop the built `dist/` folder on any static host and it works offline.

### Requirements
- Node.js 20+ (tested with v24.11.1)
- A modern browser (current Chrome / Edge / Firefox / Safari)

### Setup
```bash
npm install
```

### Run (dev)
```bash
npm run dev
```
Open the printed URL (default `http://localhost:5173`) in your browser.

### Usage
1. Click the drop zone or drop PDF files onto it
2. **Reorder rows by drag-and-drop** (or use the sort buttons)
3. Optionally set the output filename
4. Click **"結合してダウンロード" (Merge & Download)** to save `merged.pdf`

### Build (static distribution)
```bash
npm run build      # outputs to dist/
npm run preview    # preview the built bundle locally
```

### Tech Stack
| Concern | Library |
|---|---|
| PDF operations | [@pdfme/pdf-lib](https://github.com/pdfme/pdf-lib) (pdf-lib fork, MIT) |
| Build | Vite 6 (TypeScript) |
| UI | Vanilla TypeScript (no UI framework) |

### Scope
- IN: sequential PDF merge / drag-and-drop reorder / custom output filename
- OUT: annotations, editing, OCR, decryption (use other tools for these)

### License
MIT — see [LICENSE](./LICENSE).
