'use client';

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { marked } from 'marked';
import PostArticle from '@/components/PostArticle';
import { stripHidden } from '@/lib/hidden';
import { type Fields, getField, joinPost, postPath, setField, splitPost } from '@/lib/frontmatter';
import { askNeon, removePost, renamePost, savePost, uploadImage } from '../../actions';

type Props = {
  initialSlug: string;
  initialRaw: string;
  initialSha: string | null;
  isNew: boolean;
};

type View = 'write' | 'split' | 'preview';

type AiRequest = {
  start: number;
  end: number;
  original: string;
  whole: boolean;
  kind: 'text' | 'titles' | 'continue';
};

const QUICK_ACTIONS: { label: string; instruction: string; kind?: AiRequest['kind']; whole?: boolean }[] = [
  { label: 'Improve', instruction: 'Improve clarity and flow. Keep the meaning and roughly the same length.' },
  { label: 'Shorten', instruction: 'Make it about a third shorter without losing the key points.' },
  { label: 'Fix grammar', instruction: 'Fix spelling, grammar and punctuation only. Change nothing else.' },
  { label: 'Punchier', instruction: 'Make it more vivid and direct.' },
  {
    label: 'Continue',
    instruction: 'Write the next paragraph that naturally follows where the text ends. Reply with only the new paragraph.',
    kind: 'continue',
  },
  {
    label: 'Suggest titles',
    instruction: 'Suggest 5 titles for this post, one per line, with no numbering, quotes or extra text.',
    kind: 'titles',
    whole: true,
  },
];

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const IMAGE_MIME = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif'];
const MAX_IMAGE_BYTES = 3_000_000; // fits Vercel's 4.5 MB request limit once base64-encoded

/** Shrinks large photos so they upload quickly and fit the request limit. */
async function prepareImage(file: File): Promise<{ type: string; base64: string }> {
  let blob: Blob = file;
  if (file.size > MAX_IMAGE_BYTES && file.type !== 'image/gif') {
    const bmp = await createImageBitmap(file);
    for (const width of [2000, 1600, 1200]) {
      const scale = Math.min(1, width / bmp.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not shrink the image.'))), 'image/webp', 0.85),
      );
      if (blob.size <= MAX_IMAGE_BYTES) break;
    }
  }
  if (blob.size > MAX_IMAGE_BYTES) throw new Error('That image is too large, even after shrinking.');
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return { type: blob.type || file.type, base64: btoa(binary) };
}

/** Box-drawing characters, or several lines with runs of spaces used for alignment. */
function looksLikeDiagram(text: string): boolean {
  const lines = text.split('\n');
  if (lines.length < 2) return false;
  if (/[─-▟]/.test(text)) return true;
  return lines.filter((l) => /\S {3,}\S/.test(l) || /^ {4,}\S/.test(l)).length >= 2;
}

function insideFence(value: string, pos: number): boolean {
  return (value.slice(0, pos).match(/^```/gm) ?? []).length % 2 === 1;
}

const fence = (text: string) => '```text\n' + text.replace(/\n+$/, '') + '\n```';


export default function Editor({ initialSlug, initialRaw, initialSha, isNew }: Props) {
  const router = useRouter();
  const backupKey = `admin-draft:${initialSlug || 'new'}`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const initial = useMemo(() => splitPost(initialRaw), [initialRaw]);
  const [fields, setFields] = useState<Fields>(initial.fields);
  const [body, setBody] = useState(initial.body);
  const raw = joinPost(fields, body);
  const [saved, setSaved] = useState(() => joinPost(initial.fields, initial.body));
  const [sha, setSha] = useState(initialSha);
  const [slug, setSlug] = useState(initialSlug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [newSlug, setNewSlug] = useState<string | null>(null); // editing the URL of a saved post
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteText, setDeleteText] = useState('');
  const [view, setView] = useState<View>('split');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restorable, setRestorable] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Writing assistant
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInstruction, setAiInstruction] = useState('');
  const [aiRequest, setAiRequest] = useState<AiRequest | null>(null);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiPending, startAi] = useTransition();
  const [selectionWords, setSelectionWords] = useState(0);

  // Images: uploads in flight, and local copies to preview before the site redeploys.
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const localImages = useRef(new Map<string, string>());
  const [imageVersion, setImageVersion] = useState(0);

  const dirty = raw !== saved;
  const title = getField(fields, 'title') ?? '';
  const date = getField(fields, 'date') ?? '';
  const tag = getField(fields, 'tag') ?? '';
  const section = getField(fields, 'section') ?? '';
  // The section's post list: the post's own, or the page's for the Research/Projects intros.
  const listSection = ['research', 'projects'].includes(section) ? section : ['research', 'projects'].includes(slug) ? slug : '';
  const listHref = listSection ? `/admin/${listSection}` : '/admin';
  const draft = getField(fields, 'draft') === 'true';
  const unlisted = getField(fields, 'unlisted') === 'true';
  const visibility = draft ? 'draft' : unlisted ? 'unlisted' : 'live';
  const setVisibility = (v: string) =>
    setFields((f) => setField(setField(f, 'draft', v === 'draft' ? 'true' : null), 'unlisted', v === 'unlisted' ? 'true' : null));

  const updateField = (key: string, value: string | null) => setFields((f) => setField(f, key, value));

  // Small screens have no room for side-by-side.
  useEffect(() => {
    if (window.innerWidth < 900) setView('write');
  }, []);

  // Offer to restore unsaved text from a previous session.
  useEffect(() => {
    const backup = localStorage.getItem(backupKey);
    if (backup && backup !== initialRaw && backup !== saved) setRestorable(backup);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backupKey, initialRaw]);

  // Keep a local backup of unsaved work.
  useEffect(() => {
    if (dirty) localStorage.setItem(backupKey, raw);
  }, [dirty, raw, backupKey]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // For new posts, suggest a slug from the title until the slug is edited by hand.
  useEffect(() => {
    if (!slugTouched && title) setSlug(slugify(title));
  }, [title, slugTouched]);

  const save = useCallback(() => {
    if (pending) return;
    if (!dirty && !isNew) {
      setStatus('No changes since the last save');
      return;
    }
    if (!slug) {
      setError('Give the post a title (or a URL name) before saving.');
      return;
    }
    if (!SLUG_PATTERN.test(slug)) {
      setError('The URL name can only use lowercase letters, numbers and dashes.');
      return;
    }
    setError(null);
    setStatus('Saving…');
    const content = raw;
    startTransition(async () => {
      const res = await savePost({ slug, raw: content, sha, isNew });
      if (!res.ok) {
        setStatus(null);
        setError(res.error);
        return;
      }
      setSha(res.sha);
      setSaved(content);
      localStorage.removeItem(backupKey);
      setStatus(
        draft
          ? `Saved ${new Date().toLocaleTimeString()} as a draft · hidden from the site`
          : unlisted
          ? `Saved ${new Date().toLocaleTimeString()} · live at its link in about a minute, not listed`
          : `Saved ${new Date().toLocaleTimeString()} · live on the site in about a minute`,
      );
      if (isNew) router.replace(`/admin/edit/${slug}`);
    });
  }, [pending, dirty, raw, slug, sha, isNew, draft, unlisted, backupKey, router]);

  const moveTo = () => {
    const to = (newSlug ?? '').trim();
    if (!SLUG_PATTERN.test(to)) {
      setError('The URL can only use lowercase letters, numbers and dashes.');
      return;
    }
    if (to === slug) {
      setNewSlug(null);
      return;
    }
    setError(null);
    setStatus('Changing the URL…');
    const content = raw;
    startTransition(async () => {
      const res = await renamePost({ from: slug, to, raw: content, sha });
      if (!res.ok) {
        setStatus(null);
        setError(res.error);
        return;
      }
      localStorage.removeItem(backupKey);
      setSaved(content); // the moved copy includes these edits
      router.replace(`/admin/edit/${to}`);
    });
  };

  const deleteNow = () => {
    setError(null);
    setStatus('Deleting…');
    startTransition(async () => {
      const res = await removePost({ slug, sha });
      if (!res.ok) {
        setStatus(null);
        setConfirmDelete(false);
        setError(res.error ?? 'Delete failed');
        return;
      }
      localStorage.removeItem(backupKey);
      setSaved(raw); // nothing left to warn about on leaving
      router.replace(listHref);
    });
  };

  // Markdown formatting that keeps the browser's undo history.
  const insert = useCallback((before: string, after = '', placeholder = '') => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    const text = before + selected + after;
    if (!document.execCommand('insertText', false, text)) {
      setBody(value.slice(0, s) + text + value.slice(e));
    }
    requestAnimationFrame(() => ta.setSelectionRange(s + before.length, s + before.length + selected.length));
  }, []);

  const prefixLines = useCallback((prefix: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    ta.setSelectionRange(lineStart, e);
    const lines = value.slice(lineStart, e).split('\n');
    const text = lines.map((l) => prefix + l).join('\n');
    if (!document.execCommand('insertText', false, text)) {
      setBody(value.slice(0, lineStart) + text + value.slice(e));
    }
  }, []);

  /** Replaces a range of the text in a way the browser can undo. */
  const replaceRange = useCallback((start: number, end: number, text: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    ta.setSelectionRange(start, end);
    if (!document.execCommand('insertText', false, text)) {
      setBody(ta.value.slice(0, start) + text + ta.value.slice(end));
    }
  }, []);

  /** Inserts text at the cursor as its own paragraph. */
  const insertBlock = useCallback(
    (text: string) => {
      const ta = textareaRef.current;
      if (!ta) {
        setBody((b) => `${b.replace(/\n*$/, '')}\n\n${text}\n`);
        return;
      }
      const { selectionStart: s, selectionEnd: e, value } = ta;
      const before = value.slice(0, s);
      const sep = s === 0 || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const rest = value.slice(e);
      const after = rest === '' || rest.startsWith('\n\n') ? '\n' : rest.startsWith('\n') ? '\n' : '\n\n';
      replaceRange(s, e, sep + text + after);
    },
    [replaceRange],
  );

  /** Swaps one piece of text for another without moving the writer's cursor. */
  const swapText = useCallback(
    (from: string, to: string) => {
      const ta = textareaRef.current;
      if (!ta) {
        setBody((b) => b.replace(from, to));
        return;
      }
      const i = ta.value.indexOf(from);
      if (i < 0) return;
      const { selectionStart: s, selectionEnd: e } = ta;
      const hadFocus = document.activeElement === ta;
      const shift = (p: number) => (p <= i ? p : p >= i + from.length ? p + to.length - from.length : i + to.length);
      replaceRange(i, i + from.length, to);
      ta.setSelectionRange(shift(s), shift(e));
      if (!hadFocus) ta.blur();
    },
    [replaceRange],
  );

  const uploadFiles = async (files: File[]) => {
    const images = files.filter((f) => IMAGE_MIME.includes(f.type));
    if (!images.length) {
      setError('Only PNG, JPEG, GIF, WebP or AVIF images can be added.');
      return;
    }
    if (!slug || !SLUG_PATTERN.test(slug)) {
      setError('Give the post a title (or a URL name) before adding images.');
      return;
    }
    setError(null);
    for (const file of images) {
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'image';
      const placeholder = `![Uploading ${alt}…](uploading-${Date.now()}-${Math.random().toString(36).slice(2, 7)})`;
      insertBlock(placeholder);
      setUploading((n) => n + 1);
      try {
        const prepared = await prepareImage(file);
        const res = await uploadImage({ slug, name: file.name, ...prepared });
        if (!res.ok) throw new Error(res.error);
        localImages.current.set(res.url, URL.createObjectURL(file));
        setImageVersion((v) => v + 1);
        swapText(placeholder, `![${alt}](${res.url})`);
        setStatus('Image uploaded · it is on the live site in about a minute');
      } catch (e) {
        swapText(placeholder, '');
        setError(e instanceof Error ? e.message : 'Image upload failed.');
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  /** Hides the selection from the published page, or un-hides it if it is already hidden. */
  const toggleHidden = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e);
    const inner = selected.match(/^<!--\s?([\s\S]*?)\s?-->$/);
    if (inner) {
      replaceRange(s, e, inner[1]);
      ta.setSelectionRange(s, s + inner[1].length);
      return;
    }
    // Selection sits just inside a hidden block: unwrap it.
    const open = value.slice(0, s).match(/<!--\s?$/);
    const close = value.slice(e).match(/^\s?-->/);
    if (open && close && selected) {
      const start = s - open[0].length;
      replaceRange(start, e + close[0].length, selected);
      ta.setSelectionRange(start, start + selected.length);
      return;
    }
    insert('<!-- ', ' -->', 'private note, not published');
  }, [insert, replaceRange]);

  const wrapDiagram = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const atLineStart = s === 0 || value[s - 1] === '\n';
    insert(`${atLineStart ? '' : '\n'}\`\`\`text\n`, '\n\`\`\`\n', 'paste or draw your diagram here');
  };

  const onPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(e.clipboardData.files);
    if (files.some((f) => f.type.startsWith('image/'))) {
      e.preventDefault();
      void uploadFiles(files);
      return;
    }
    const text = e.clipboardData.getData('text/plain');
    const ta = e.currentTarget;
    if (looksLikeDiagram(text) && !insideFence(ta.value, ta.selectionStart)) {
      e.preventDefault();
      insertBlock(fence(text));
      setStatus('Pasted as a diagram block so its spacing is kept. ⌘Z to undo.');
    }
  };

  const trackSelection = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const text = ta.value.slice(ta.selectionStart, ta.selectionEnd);
    setSelectionWords(text.split(/\s+/).filter(Boolean).length);
  };

  // Keep the "Working on" label in step with however the selection changes.
  useEffect(() => {
    const onChange = () => {
      if (document.activeElement === textareaRef.current) trackSelection();
    };
    document.addEventListener('selectionchange', onChange);
    return () => document.removeEventListener('selectionchange', onChange);
  });

  const ask = (instruction: string, kind: AiRequest['kind'] = 'text', forceWhole = false) => {
    const ta = textareaRef.current;
    if (!ta || aiPending || !instruction.trim()) return;
    const { selectionStart: start, selectionEnd: end, value } = ta;
    const whole = forceWhole || start === end;
    const request: AiRequest = {
      start: whole ? 0 : start,
      end: whole ? value.length : end,
      original: whole ? value : value.slice(start, end),
      whole,
      kind,
    };
    if (kind === 'continue') {
      // Continue from the cursor (or the end of the selection).
      request.start = request.end = whole ? (start === end ? end : value.length) : end;
    }
    setAiRequest(request);
    setAiResult(null);
    setAiError(null);
    startAi(async () => {
      const res = await askNeon({
        instruction,
        target: kind === 'continue' ? value.slice(0, request.end) : request.original,
        title,
        post: value,
      });
      if (res.ok) setAiResult(res.text);
      else setAiError(res.error);
    });
  };

  const applyAi = (mode: 'replace' | 'insert') => {
    const ta = textareaRef.current;
    if (!ta || !aiRequest || aiResult === null) return;
    if (mode === 'insert' || aiRequest.kind === 'continue') {
      const at = aiRequest.end;
      const before = ta.value.slice(0, at);
      const sep = before.endsWith('\n\n') || at === 0 ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      replaceRange(at, at, sep + aiResult);
    } else {
      if (ta.value.slice(aiRequest.start, aiRequest.end) !== aiRequest.original) {
        setAiError('The text changed since you asked, so it was not replaced. Ask again or copy the result.');
        return;
      }
      replaceRange(aiRequest.start, aiRequest.end, aiResult);
    }
    setAiResult(null);
    setAiRequest(null);
  };

  const tools: { label: string; title: string; run: () => void }[] = [
    { label: 'H2', title: 'Heading', run: () => prefixLines('## ') },
    { label: 'H3', title: 'Subheading', run: () => prefixLines('### ') },
    { label: 'B', title: 'Bold (⌘B)', run: () => insert('**', '**', 'bold text') },
    { label: 'I', title: 'Italic (⌘I)', run: () => insert('*', '*', 'italic text') },
    { label: 'Link', title: 'Link (⌘K)', run: () => insert('[', '](https://)', 'link text') },
    { label: '“ ”', title: 'Quote', run: () => prefixLines('> ') },
    { label: '•', title: 'Bulleted list', run: () => prefixLines('- ') },
    { label: '1.', title: 'Numbered list', run: () => prefixLines('1. ') },
    { label: '</>', title: 'Code', run: () => insert('`', '`', 'code') },
    { label: 'Img', title: 'Upload an image (or paste / drop one in the text)', run: () => fileInputRef.current?.click() },
    { label: 'Hide', title: 'Hide from the published post (⌘/), or un-hide', run: () => toggleHidden() },
    { label: 'ASCII', title: 'Diagram / ASCII art: keeps every space, monospace', run: wrapDiagram },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === 's') {
        e.preventDefault();
        save();
      } else if (document.activeElement === textareaRef.current && ['b', 'i', 'k'].includes(k)) {
        e.preventDefault();
        if (k === 'b') insert('**', '**', 'bold text');
        if (k === 'i') insert('*', '*', 'italic text');
        if (k === 'k') insert('[', '](https://)', 'link text');
      } else if (document.activeElement === textareaRef.current && e.key === '/') {
        e.preventDefault();
        toggleHidden();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save, insert, toggleHidden]);

  // Rendering trails typing slightly so long posts stay smooth.
  const deferredBody = useDeferredValue(body);
  const previewHtml = useMemo(() => {
    if (view === 'write') return '';
    const html = marked.parse(stripHidden(deferredBody)) as string;
    // Show just-uploaded images from this browser until the site has redeployed with them.
    return html.replace(/src="(\/images\/posts\/[^"]+)"/g, (m, url) => {
      const local = localImages.current.get(url);
      return local ? `src="${local}"` : m;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, deferredBody, imageVersion]);

  // Keep the preview roughly in step with the text while scrolling.
  const syncScroll = () => {
    const ta = textareaRef.current;
    const pv = previewRef.current;
    if (!ta || !pv || view !== 'split') return;
    const ratio = ta.scrollTop / Math.max(1, ta.scrollHeight - ta.clientHeight);
    pv.scrollTop = ratio * (pv.scrollHeight - pv.clientHeight);
  };

  const words = body.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 230));
  const canViewLive = !isNew && !dirty && !draft;

  const tab = (v: View, label: string) => (
    <button
      onClick={() => setView(v)}
      className={`px-3 py-1 rounded ${view === v ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Top bar */}
      <header className="font-sans text-sm border-b border-border px-4 py-2 flex flex-wrap items-center gap-3">
        <Link href={listHref} className="text-muted-foreground hover:text-foreground">
          ← {listSection === 'research' ? 'Research' : listSection === 'projects' ? 'Projects' : 'Writing'}
        </Link>
        <span className="text-muted-foreground">/</span>
        {isNew ? (
          <input
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="post-url-name"
            className="border border-border rounded px-2 py-1 bg-transparent font-mono text-xs w-56"
          />
        ) : newSlug !== null ? (
          <span className="flex items-center gap-2">
            <input
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value.toLowerCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter') moveTo();
                if (e.key === 'Escape') setNewSlug(null);
              }}
              autoFocus
              className="border border-border rounded px-2 py-1 bg-transparent font-mono text-xs w-64"
            />
            <button onClick={moveTo} disabled={pending} className="underline">
              Change URL
            </button>
            <button onClick={() => setNewSlug(null)} className="text-muted-foreground">
              Cancel
            </button>
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <span className="font-mono text-xs">{slug}</span>
            <button
              onClick={() => setNewSlug(slug)}
              className="text-xs text-muted-foreground hover:text-foreground underline"
              title="Change this post's URL; the old link will redirect"
            >
              edit URL
            </button>
          </span>
        )}
        <div className="flex border border-border rounded p-0.5 text-xs">
          {tab('write', 'Write')}
          {tab('split', 'Side by side')}
          {tab('preview', 'Final')}
        </div>
        <div className="ml-auto flex items-center gap-3">
          {canViewLive && (
            <a
              href={postPath(slug, section === 'research' || section === 'projects' ? section : null)}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground"
            >
              View on site ↗
            </a>
          )}
          {!isNew && (
            <button
              onClick={() => {
                setDeleteText('');
                setConfirmDelete(true);
              }}
              className="text-muted-foreground hover:text-red-700"
              title="Delete this post"
            >
              Delete
            </button>
          )}
          <button
            onClick={save}
            disabled={pending}
            title="Save (⌘S)"
            className={`rounded px-4 py-1.5 ${
              dirty || isNew ? 'bg-foreground text-background' : 'border border-border text-muted-foreground'
            } disabled:opacity-60`}
          >
            {pending ? 'Saving…' : dirty || isNew ? (draft ? 'Save draft' : 'Save & publish') : 'Saved ✓'}
          </button>
        </div>
      </header>

      {/* Post details */}
      <div className="font-sans text-sm border-b border-border px-4 py-2 flex flex-wrap items-center gap-x-5 gap-y-2">
        <label className="flex items-center gap-2 flex-1 min-w-[16rem]">
          <span className="text-muted-foreground">Title</span>
          <input
            value={title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="Post title"
            className="flex-1 bg-transparent border-b border-transparent focus:border-border outline-none py-1 text-base"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => updateField('date', e.target.value || null)}
            className="bg-transparent outline-none"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Tag</span>
          <input
            value={tag}
            onChange={(e) => updateField('tag', e.target.value || null)}
            placeholder="none"
            className="w-28 bg-transparent border-b border-transparent focus:border-border outline-none py-1"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Section</span>
          <select
            value={section}
            onChange={(e) => updateField('section', e.target.value || null)}
            className="border border-border rounded px-2 py-1 bg-background"
          >
            <option value="">Writing</option>
            <option value="research">Research</option>
            <option value="projects">Projects</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Visibility</span>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="border border-border rounded px-2 py-1 bg-background"
          >
            <option value="live">Live: listed on the site</option>
            <option value="unlisted">Unlisted: only people with the link</option>
            <option value="draft">Draft: hidden from everyone</option>
          </select>
        </label>
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4 font-sans"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !pending) setConfirmDelete(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !pending) setConfirmDelete(false);
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="delete-title" className="bg-background rounded-lg shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 id="delete-title" className="text-lg font-semibold">
              Delete “{title || slug}”?
            </h2>
            <p className="text-sm text-muted-foreground">
              The post comes off the site and its link stops working. A copy stays in your GitHub history if you
              ever need it back.
            </p>
            <label className="block text-sm space-y-1">
              <span>
                Type <strong>delete</strong> to confirm
              </span>
              <input
                value={deleteText}
                onChange={(e) => setDeleteText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && deleteText.trim().toLowerCase() === 'delete' && !pending) deleteNow();
                }}
                autoFocus
                className="w-full border border-border rounded px-2 py-1.5 bg-transparent"
              />
            </label>
            <div className="flex justify-end gap-2 text-sm">
              <button
                onClick={() => setConfirmDelete(false)}
                disabled={pending}
                className="rounded px-3 py-1.5 border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={deleteNow}
                disabled={pending || deleteText.trim().toLowerCase() !== 'delete'}
                className="rounded px-3 py-1.5 bg-red-600 text-white disabled:opacity-40"
              >
                {pending ? 'Deleting…' : 'Delete post'}
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="font-sans text-sm border-b border-red-300 bg-red-50 text-red-800 px-4 py-2 flex gap-3 items-center">
          <span>{error}</span>
          <button className="ml-auto underline" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      {restorable && (
        <div className="font-sans text-sm border-b border-border px-4 py-2 flex gap-3 items-center bg-muted">
          <span>You have unsaved text from an earlier session.</span>
          <button
            className="underline"
            onClick={() => {
              const r = splitPost(restorable);
              setFields(r.fields);
              setBody(r.body);
              setRestorable(null);
            }}
          >
            Restore it
          </button>
          <button
            className="text-muted-foreground underline"
            onClick={() => {
              localStorage.removeItem(backupKey);
              setRestorable(null);
            }}
          >
            Discard
          </button>
        </div>
      )}

      {/* Writing and preview */}
      <div className="flex-1 flex min-h-0">
        {view !== 'preview' && (
          <div className={`flex flex-col min-h-0 ${view === 'split' ? 'w-1/2 border-r border-border' : 'w-full'}`}>
            <div className="font-sans flex flex-wrap gap-1 px-3 py-1.5 border-b border-border text-xs">
              <input
                ref={fileInputRef}
                type="file"
                accept={IMAGE_MIME.join(',')}
                multiple
                hidden
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  e.target.value = '';
                  if (files.length) void uploadFiles(files);
                }}
              />
              {tools.map((t) => (
                <button
                  key={t.label}
                  title={t.title}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={t.run}
                  className="px-2 py-1 rounded hover:bg-muted min-w-[2rem]"
                >
                  {t.label}
                </button>
              ))}
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setAiOpen((o) => !o)}
                className={`ml-auto px-2 py-1 rounded ${aiOpen ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
              >
                ✦ Ask Neon
              </button>
            </div>
            {aiOpen && (
              <div className="font-sans text-sm border-b border-border px-3 py-3 space-y-2 bg-muted/40">
                <div className="text-xs text-muted-foreground">
                  Working on:{' '}
                  {selectionWords > 0 ? `your selection (${selectionWords} words)` : 'the whole post (select text to narrow it)'}
                </div>
                <div className="flex flex-wrap gap-1">
                  {QUICK_ACTIONS.map((a) => (
                    <button
                      key={a.label}
                      disabled={aiPending}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => ask(a.instruction, a.kind, a.whole)}
                      className="border border-border rounded px-2 py-1 text-xs hover:bg-background disabled:opacity-40"
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    ask(aiInstruction);
                  }}
                >
                  <input
                    value={aiInstruction}
                    onChange={(e) => setAiInstruction(e.target.value)}
                    onMouseDown={() => trackSelection()}
                    placeholder="Or tell Neon what to do, e.g. “add a concrete example”"
                    className="flex-1 border border-border rounded px-2 py-1 bg-background text-sm"
                  />
                  <button
                    type="submit"
                    disabled={aiPending || !aiInstruction.trim()}
                    className="rounded px-3 py-1 bg-foreground text-background disabled:opacity-40"
                  >
                    {aiPending ? 'Thinking…' : 'Ask'}
                  </button>
                </form>
                {aiPending && <div className="text-xs text-muted-foreground">Neon is thinking… usually 5–30 seconds.</div>}
                {aiError && <div className="text-xs text-red-600">{aiError}</div>}
                {aiResult !== null && aiRequest && (
                  <div className="border border-border rounded bg-background">
                    {aiRequest.kind === 'titles' ? (
                      <ul className="divide-y divide-border">
                        {aiResult
                          .split('\n')
                          .map((l) => l.replace(/^[-*\d.\s]+/, '').replace(/^["“](.*)["”]$/, '$1').trim())
                          .filter(Boolean)
                          .map((t) => (
                            <li key={t} className="flex items-center gap-2 px-3 py-1.5">
                              <span className="flex-1">{t}</span>
                              <button
                                className="text-xs underline"
                                onClick={() => {
                                  updateField('title', t);
                                  setAiResult(null);
                                }}
                              >
                                Use
                              </button>
                            </li>
                          ))}
                      </ul>
                    ) : (
                      <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed p-3 max-h-64 overflow-y-auto">
                        {aiResult}
                      </pre>
                    )}
                    <div className="flex gap-3 border-t border-border px-3 py-1.5 text-xs">
                      {aiRequest.kind === 'text' && (
                        <button className="underline font-medium" onClick={() => applyAi('replace')}>
                          Replace {aiRequest.whole ? 'whole post' : 'selection'}
                        </button>
                      )}
                      {aiRequest.kind !== 'titles' && (
                        <button className="underline" onClick={() => applyAi('insert')}>
                          {aiRequest.kind === 'continue' ? 'Insert' : 'Insert below'}
                        </button>
                      )}
                      <button className="underline" onClick={() => navigator.clipboard.writeText(aiResult)}>
                        Copy
                      </button>
                      <button
                        className="text-muted-foreground underline ml-auto"
                        onClick={() => {
                          setAiResult(null);
                          setAiRequest(null);
                        }}
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            <textarea
              ref={textareaRef}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onScroll={syncScroll}
              onSelect={trackSelection}
              onPaste={onPaste}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('Files')) e.preventDefault();
              }}
              onDrop={(e) => {
                if (e.dataTransfer.files.length) {
                  e.preventDefault();
                  void uploadFiles(Array.from(e.dataTransfer.files));
                }
              }}
              spellCheck
              autoFocus
              placeholder="Start writing… (Markdown)"
              className={`flex-1 w-full resize-none bg-transparent font-mono text-sm leading-relaxed outline-none p-6 ${
                view === 'write' ? 'max-w-3xl mx-auto' : ''
              }`}
            />
          </div>
        )}
        {view !== 'write' && (
          <div ref={previewRef} className={`overflow-y-auto min-h-0 ${view === 'split' ? 'w-1/2' : 'w-full'}`}>
            {/* Same width and layout as a post on the site */}
            <div className="max-w-[720px] mx-auto px-6 py-12">
              <PostArticle title={title || slug || 'Untitled'} date={date} html={previewHtml} />
            </div>
          </div>
        )}
      </div>

      {/* Status bar */}
      <footer className="font-sans text-xs text-muted-foreground border-t border-border px-4 py-1.5 flex flex-wrap gap-4">
        <span>
          {words} words · {minutes} min read
        </span>
        <span>{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
        {uploading > 0 && <span>Uploading {uploading} image{uploading > 1 ? 's' : ''}…</span>}
        {status && <span>{status}</span>}
        <span className="ml-auto">⌘S save · ⌘B bold · ⌘I italic · ⌘K link · ⌘/ hide</span>
      </footer>
    </div>
  );
}
