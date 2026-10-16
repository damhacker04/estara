import type { ValidationContext } from 'sanity';

export type ContentValidationContext = Pick<ValidationContext, 'document' | 'path'>;

export function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function hasImage(value: unknown): boolean {
  return hasText(record(record(value).asset)._ref);
}

export function blockDisabled(context: Pick<ValidationContext, 'document' | 'path'>): boolean {
  const block = context.path?.[0];
  return (
    context.document?._type === 'aboutPage' &&
    typeof block === 'string' &&
    record(context.document[block]).enabled === false
  );
}

export function nonBlank(value: unknown) {
  return value === undefined || hasText(value) || 'Isi teks, bukan hanya spasi.';
}

export function uniqueReferences(value: unknown) {
  if (!Array.isArray(value)) return true;
  const refs = value.map((item) => record(item)._ref).filter(hasText);
  return (
    new Set(refs).size === refs.length || 'Pilihan yang sama tidak boleh ditambahkan dua kali.'
  );
}

export function uniqueImages(value: unknown) {
  if (!Array.isArray(value)) return true;
  const refs = value.map((item) => record(record(item).asset)._ref).filter(hasText);
  return (
    new Set(refs).size === refs.length ||
    'Pilih foto unik; pengulangan animasi dibuat oleh website.'
  );
}

export function textItems(maxLength: number) {
  return (value: unknown, context: ContentValidationContext) => {
    if (blockDisabled(context) || !Array.isArray(value)) return true;
    return (
      value.every((item) => {
        const text = record(item).text;
        return hasText(text) && text.length <= maxLength;
      }) || `Setiap item wajib berisi teks, maksimal ${maxLength} karakter.`
    );
  };
}

export function validateCta(value: unknown, context: ContentValidationContext) {
  if (value === undefined || blockDisabled(context)) return true;
  const cta = record(value);
  if (!hasText(cta.label)) return 'Isi label tombol.';
  if (!['instagram', 'whatsapp', 'custom'].includes(String(cta.destination)))
    return 'Pilih tujuan tombol.';
  if (cta.destination === 'custom') {
    try {
      const url = new URL(String(cta.customUrl));
      if (url.protocol === 'https:' && !url.username && !url.password) return true;
    } catch {
      /* Report the same editor-facing error for malformed URLs. */
    }
    return 'Tujuan khusus wajib memakai URL HTTPS tanpa username/password.';
  }
  return true;
}

export function validateAbout(value: unknown) {
  const doc = record(value);
  const paths: string[][] = [];
  const required = (block: string, key: string, image = false) => {
    const content = record(doc[block])[key];
    if (!(image ? hasImage(content) : hasText(content))) paths.push([block, key]);
  };
  const count = (block: string, key: string, min: number) => {
    const items = record(doc[block])[key];
    if (!Array.isArray(items) || items.length < min) paths.push([block, key]);
  };
  const enabled = (block: string) => record(doc[block]).enabled !== false;
  required('intro', 'prefix');
  count('intro', 'rotatingWords', 1);
  if (enabled('ribbon')) count('ribbon', 'images', 1);
  if (enabled('manifesto')) {
    required('manifesto', 'title');
    required('manifesto', 'body');
  }
  if (enabled('storyBanner')) {
    required('storyBanner', 'image', true);
    count('storyBanner', 'lines', 3);
  }
  if (enabled('moments')) {
    required('moments', 'backgroundFirst', true);
    required('moments', 'backgroundSecond', true);
    required('moments', 'body');
    required('moments', 'title');
    count('moments', 'items', 1);
  }
  if (enabled('closing')) {
    count('closing', 'titleLines', 1);
    required('closing', 'body');
  }
  const campuses = record(doc.campuses);
  if (enabled('campuses') && Array.isArray(campuses.items) && campuses.items.length) {
    required('campuses', 'title');
    required('campuses', 'subtitle');
  }
  return paths.length
    ? { message: 'Lengkapi bagian yang aktif, atau nonaktifkan bagian yang belum siap.', paths }
    : true;
}
