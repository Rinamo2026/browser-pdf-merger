import { PDFDocument } from '@pdfme/pdf-lib';

type PdfEntry = {
  id: string;
  file: File;
  bytes: Uint8Array;
  page_count: number;
};

const state: { entries: PdfEntry[] } = { entries: [] };

const drop_zone = document.getElementById('drop-zone') as HTMLLabelElement;
const file_input = document.getElementById('file-input') as HTMLInputElement;
const file_list = document.getElementById('file-list') as HTMLUListElement;
const empty_msg = document.getElementById('empty-msg') as HTMLDivElement;
const merge_btn = document.getElementById('merge-btn') as HTMLButtonElement;
const clear_btn = document.getElementById('clear-btn') as HTMLButtonElement;
const sort_asc_btn = document.getElementById('sort-name-asc') as HTMLButtonElement;
const sort_desc_btn = document.getElementById('sort-name-desc') as HTMLButtonElement;
const reverse_btn = document.getElementById('reverse-btn') as HTMLButtonElement;
const output_name_input = document.getElementById('output-name') as HTMLInputElement;
const status_div = document.getElementById('status') as HTMLDivElement;

let drag_id: string | null = null;

function show_status(message: string, kind: 'info' | 'error' | 'success' = 'info') {
  status_div.innerHTML = `<div class="status ${kind}">${escape_html(message)}</div>`;
}

function clear_status() {
  status_div.innerHTML = '';
}

function escape_html(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
  );
}

function format_size(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function gen_id(): string {
  return Math.random().toString(36).slice(2, 10);
}

async function add_files(files: FileList | File[]) {
  const pdfs = Array.from(files).filter((f) =>
    f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
  );
  if (pdfs.length === 0) {
    show_status('PDFファイルを選択してください', 'error');
    return;
  }
  const skipped: string[] = [];
  for (const f of pdfs) {
    try {
      const buf = await f.arrayBuffer();
      const bytes = new Uint8Array(buf);
      // 読み込み試行（破損PDFの早期検知）
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      state.entries.push({
        id: gen_id(),
        file: f,
        bytes,
        page_count: doc.getPageCount(),
      });
    } catch (e) {
      skipped.push(`${f.name}: ${(e as Error).message}`);
    }
  }
  render();
  if (skipped.length > 0) {
    show_status(`読み込み失敗: ${skipped.join(' / ')}`, 'error');
  } else {
    clear_status();
  }
}

function render() {
  file_list.innerHTML = '';
  empty_msg.style.display = state.entries.length === 0 ? '' : 'none';
  merge_btn.disabled = state.entries.length === 0;
  clear_btn.disabled = state.entries.length === 0;

  let total_pages = 0;
  state.entries.forEach((entry, idx) => {
    total_pages += entry.page_count;
    const li = document.createElement('li');
    li.className = 'file-item';
    li.draggable = true;
    li.dataset.id = entry.id;
    li.innerHTML = `
      <span class="handle" title="ドラッグで並び替え">⋮⋮</span>
      <span class="file-name">${idx + 1}. ${escape_html(entry.file.name)}</span>
      <span class="file-meta">${entry.page_count}p / ${format_size(entry.file.size)}</span>
      <button class="remove-btn" data-id="${entry.id}" title="削除">×</button>
    `;
    file_list.appendChild(li);
  });

  if (state.entries.length > 0) {
    const info = document.createElement('div');
    info.className = 'empty';
    info.style.padding = '.5rem 0 0';
    info.textContent = `${state.entries.length} ファイル / 合計 ${total_pages} ページ`;
    file_list.appendChild(info);
  }
}

// ── ファイル選択 ──────────────────────────────────────────────
file_input.addEventListener('change', () => {
  if (file_input.files) add_files(file_input.files);
  file_input.value = '';
});

// ── DropZone D&D ─────────────────────────────────────────────
['dragenter', 'dragover'].forEach((ev) =>
  drop_zone.addEventListener(ev, (e) => {
    e.preventDefault();
    drop_zone.classList.add('over');
  })
);
['dragleave', 'drop'].forEach((ev) =>
  drop_zone.addEventListener(ev, (e) => {
    e.preventDefault();
    drop_zone.classList.remove('over');
  })
);
drop_zone.addEventListener('drop', (e) => {
  const files = (e as DragEvent).dataTransfer?.files;
  if (files) add_files(files);
});

// ── リスト内 D&D 並び替え ────────────────────────────────────
file_list.addEventListener('dragstart', (e) => {
  const target = e.target as HTMLElement;
  const li = target.closest('.file-item') as HTMLElement | null;
  if (!li) return;
  drag_id = li.dataset.id ?? null;
  li.classList.add('dragging');
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
});
file_list.addEventListener('dragend', (e) => {
  const li = (e.target as HTMLElement).closest('.file-item') as HTMLElement | null;
  li?.classList.remove('dragging');
  document.querySelectorAll('.file-item.over').forEach((el) => el.classList.remove('over'));
  drag_id = null;
});
file_list.addEventListener('dragover', (e) => {
  e.preventDefault();
  const li = (e.target as HTMLElement).closest('.file-item') as HTMLElement | null;
  if (!li || li.dataset.id === drag_id) return;
  document.querySelectorAll('.file-item.over').forEach((el) => el.classList.remove('over'));
  li.classList.add('over');
});
file_list.addEventListener('drop', (e) => {
  e.preventDefault();
  const li = (e.target as HTMLElement).closest('.file-item') as HTMLElement | null;
  if (!li || !drag_id || li.dataset.id === drag_id) return;
  const from_idx = state.entries.findIndex((x) => x.id === drag_id);
  const to_idx = state.entries.findIndex((x) => x.id === li.dataset.id);
  if (from_idx < 0 || to_idx < 0) return;
  const [moved] = state.entries.splice(from_idx, 1);
  state.entries.splice(to_idx, 0, moved);
  render();
});

// ── ボタン ───────────────────────────────────────────────────
file_list.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('.remove-btn') as HTMLElement | null;
  if (!btn) return;
  const id = btn.dataset.id;
  state.entries = state.entries.filter((x) => x.id !== id);
  render();
});

clear_btn.addEventListener('click', () => {
  if (state.entries.length === 0) return;
  if (!confirm('すべてのファイルをリストから削除しますか？')) return;
  state.entries = [];
  render();
  clear_status();
});

sort_asc_btn.addEventListener('click', () => {
  state.entries.sort((a, b) => a.file.name.localeCompare(b.file.name, 'ja', { numeric: true }));
  render();
});
sort_desc_btn.addEventListener('click', () => {
  state.entries.sort((a, b) => b.file.name.localeCompare(a.file.name, 'ja', { numeric: true }));
  render();
});
reverse_btn.addEventListener('click', () => {
  state.entries.reverse();
  render();
});

merge_btn.addEventListener('click', async () => {
  if (state.entries.length === 0) return;
  merge_btn.disabled = true;
  show_status(`結合中… (0/${state.entries.length})`, 'info');
  try {
    const merged = await PDFDocument.create();
    for (let i = 0; i < state.entries.length; i++) {
      const entry = state.entries[i];
      const src = await PDFDocument.load(entry.bytes, { ignoreEncryption: true });
      const indices = src.getPageIndices();
      const pages = await merged.copyPages(src, indices);
      pages.forEach((p) => merged.addPage(p));
      show_status(`結合中… (${i + 1}/${state.entries.length}) ${entry.file.name}`, 'info');
    }
    const out_bytes = await merged.save();
    const out_name = sanitize_filename(output_name_input.value.trim() || 'merged.pdf');
    download_bytes(out_bytes, out_name);
    show_status(`完了: ${out_name} (${merged.getPageCount()} ページ)`, 'success');
  } catch (e) {
    show_status(`エラー: ${(e as Error).message}`, 'error');
  } finally {
    merge_btn.disabled = state.entries.length === 0;
  }
});

function sanitize_filename(name: string): string {
  let n = name.replace(/[\\/:*?"<>|]/g, '_').trim();
  if (!n.toLowerCase().endsWith('.pdf')) n += '.pdf';
  return n;
}

function download_bytes(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

render();
