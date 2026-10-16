import type { SiteContent } from '@/modules/about/types';
import { mapAbout } from '../content/site-mappers';
import { validAlbumId } from '../content/mappers';
import { object } from '../content/values';

export interface PreviewSelection {
  review?: string;
  campus?: string;
}

// Called only with a verified preview session; URL parameters alone grant no access.
export function previewSelection(
  enabled: boolean,
  params: { review?: unknown; campus?: unknown },
): PreviewSelection {
  if (!enabled) return {};
  const valid = (value: unknown) =>
    typeof value === 'string' && validAlbumId(value) ? value : undefined;
  return { review: valid(params.review), campus: valid(params.campus) };
}

export function applyPreviewSelection(
  site: SiteContent,
  selection: PreviewSelection,
  review: unknown,
  campus: unknown,
): SiteContent {
  if (!selection.review && !selection.campus) return site;
  const about = { ...site.about };
  const notices: string[] = [];
  let reviewId: string | undefined;
  if (selection.review) {
    const selected = about.testimonials.find((item) => item.id === selection.review);
    const isolated = mapAbout(
      { testimonials: { items: [{ ...object(review), isActive: true }] } },
      site.settings,
    ).testimonials[0];
    if (selected) reviewId = selected.id;
    else if (isolated) {
      about.testimonials = [isolated];
      reviewId = isolated.id;
      notices.push('Preview testimoni terisolasi: dokumen ini belum tampil di pilihan About.');
    } else
      notices.push(
        'Testimoni belum dapat ditampilkan. Lengkapi nama, kutipan, dan foto pada dokumen.',
      );
  }
  if (selection.campus && !about.campuses?.items.some((item) => item.id === selection.campus)) {
    const isolated = mapAbout(
      { campuses: { items: [{ ...object(campus), isActive: true }] } },
      site.settings,
    ).campuses;
    if (isolated) {
      about.campuses = {
        ...isolated,
        title: about.campuses?.title || 'Preview kampus',
        subtitle: about.campuses?.subtitle || '',
      };
      notices.push('Preview kampus terisolasi: dokumen ini belum tampil di pilihan About.');
    } else notices.push('Kampus belum dapat ditampilkan. Lengkapi nama dan logo pada dokumen.');
  }
  return { ...site, about, preview: { reviewId, notices } };
}
