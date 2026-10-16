import type { Rule, ValidationContext } from 'sanity';
import { apiVersion } from '../env';
import { blockDisabled, hasImage, hasText, record } from './content';

type ImageValidationContext = Pick<ValidationContext, 'document' | 'path' | 'getClient'>;

export const imageLimits = { maximum: 5_000_000, warning: 3_000_000, logoWarning: 200_000 };

export function imageContent(altRequired: boolean) {
  return (value: unknown, context: ImageValidationContext) => {
    if (value === undefined || blockDisabled(context)) return true;
    if (!hasImage(value)) return 'Upload atau pilih file gambar.';
    return !altRequired || hasText(record(value).alt) || 'Isi deskripsi alternatif gambar.';
  };
}

export function assetSize(limit: number, warning = false) {
  return async (value: unknown, context: ImageValidationContext) => {
    if (!hasImage(value) || blockDisabled(context)) return true;
    const ref = String(record(record(value).asset)._ref);
    try {
      // The validation engine wraps fetch for concurrency control. getDocument
      // can lose its private-field receiver through that wrapper in client v8.
      const asset = await context
        .getClient({ apiVersion })
        .fetch<{ size: number; mimeType: string } | null>(
          '*[_type == "sanity.imageAsset" && _id == $id][0]{size, mimeType}',
          { id: ref },
        );
      if (!asset) return warning ? true : 'Aset tidak ditemukan; pilih gambar yang tersedia.';
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(asset.mimeType)) {
        return warning ? true : 'Gunakan JPG, PNG, WebP, atau AVIF.';
      }
      return (
        asset.size <= limit ||
        (warning
          ? `Sebaiknya perkecil file di bawah ${limit / 1_000_000} MB agar pengelolaan lebih ringan.`
          : 'Ukuran gambar maksimal 5 MB.')
      );
    } catch {
      return warning ? true : 'Ukuran aset belum dapat diperiksa. Periksa koneksi lalu coba lagi.';
    }
  };
}

export async function campusLogos(value: unknown, context: ImageValidationContext) {
  if (blockDisabled(context) || !Array.isArray(value) || !value.length) return true;
  const ids = value.map((item) => record(item)._ref).filter(hasText);
  try {
    const missing = await context
      .getClient({ apiVersion })
      .fetch<string[]>('*[_type == "campus" && _id in $ids && !defined(logo.asset._ref)].name', {
        ids,
      });
    return !missing.length || `Lengkapi logo kampus: ${missing.join(', ')}.`;
  } catch {
    return 'Logo kampus belum dapat diperiksa. Periksa koneksi lalu coba lagi.';
  }
}

// Field validation replaces type validation in Sanity. Compose all image rules
// again when a field adds required(), so alt/asset checks remain effective.
export function requiredContentImage(rule: Rule) {
  return [
    rule.required().custom(imageContent(true)),
    rule.custom(assetSize(imageLimits.maximum)),
    rule.custom(assetSize(imageLimits.warning, true)).warning(),
  ];
}
