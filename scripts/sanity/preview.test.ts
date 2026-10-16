import assert from 'node:assert/strict';
import test from 'node:test';
import { editAttribute, itemPath } from '../../src/sanity/preview/attributes';
import { previewSelection, applyPreviewSelection } from '../../src/sanity/preview/selection';
import { validPreviewPath } from '../../src/sanity/preview/security';
import { mapAbout, mapSettings } from '../../src/sanity/content/site-mappers';

const photo = { asset: { _ref: 'image-0123456789abcdef-1200x1800-jpg' }, alt: 'Ilustrasi' };
const review = {
  _id: 'review-one',
  reviewerName: 'Contoh',
  quote: 'Contoh ulasan',
  photo,
  isSample: true,
};
const campus = { _id: 'campus-one', name: 'Kampus contoh', logo: photo };
const settings = mapSettings(null);
const site = { settings, about: mapAbout({ testimonials: { items: [review] } }, settings) };

test('edit targets use document identity and stable array keys; local fallback is not editable', () => {
  const path = itemPath('photos', 'friends');
  assert.equal(path, 'photos[_key=="friends"]');
  const attribute = editAttribute('album', 'album-portrait', path);
  assert.match(attribute!, /id=album-portrait/);
  assert.match(attribute!, /path=photos:friends/);
  assert.equal(editAttribute('album', 'local-portrait', 'title'), undefined);
  assert.equal(editAttribute('album', '../../bad', 'title'), undefined);
});

test('preview URLs reject unsafe, repeated and unsupported selection parameters', () => {
  for (const path of [
    '/?review=review-one#testimoni',
    '/?campus=campus-one#kampus',
    '/?album=album-one',
  ])
    assert.equal(validPreviewPath(path), true);
  for (const path of [
    '//evil.test',
    '/?review=../bad',
    '/?review=a&review=b',
    '/?campus=a&token=secret',
    '/api/content/site',
    '/?review=',
  ])
    assert.equal(validPreviewPath(path), false);
  assert.deepEqual(previewSelection(false, { review: 'review-one', campus: 'campus-one' }), {});
  assert.deepEqual(previewSelection(true, { review: ['review-one'], campus: '../bad' }), {
    review: undefined,
    campus: undefined,
  });
});

test('selected reviewer opens the correct slide without replacing the About selection', () => {
  const next = applyPreviewSelection(site, { review: 'review-one' }, review, null);
  assert.equal(next.preview?.reviewId, 'review-one');
  assert.deepEqual(next.preview?.notices, []);
  assert.equal(next.about.testimonials, site.about.testimonials);
});

test('unselected and inactive content has an isolated preview without mutating site content or dummy labels', () => {
  const before = JSON.stringify(site);
  const next = applyPreviewSelection(
    site,
    { review: 'review-two', campus: 'campus-one' },
    { ...review, _id: 'review-two', isActive: false },
    { ...campus, isActive: false },
  );
  assert.equal(next.about.testimonials[0].id, 'review-two');
  assert.equal(next.about.testimonials[0].isSample, true);
  assert.equal(next.about.campuses?.items[0].id, 'campus-one');
  assert.equal(next.preview?.notices.length, 2);
  assert.equal(JSON.stringify(site), before);
});

test('missing or incomplete preview documents retain the page and explain missing content', () => {
  const next = applyPreviewSelection(site, { review: 'missing', campus: 'incomplete' }, null, {
    _id: 'incomplete',
    name: 'Tanpa logo',
  });
  assert.equal(next.preview?.reviewId, undefined);
  assert.equal(next.preview?.notices.length, 2);
  assert.deepEqual(next.about, site.about);
  assert.equal(applyPreviewSelection(site, {}, review, campus), site);
});
