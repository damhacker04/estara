import { defineQuery } from 'next-sanity';

export const previewReviewQuery = defineQuery(
  `*[_type == "testimonial" && _id == $id][0]{_id,reviewerName,quote,isSample,isActive,photo{asset,alt,crop,hotspot}}`,
);
export const previewCampusQuery = defineQuery(
  `*[_type == "campus" && _id == $id][0]{_id,name,slug,isActive,logo{asset,alt}}`,
);

// Initial payload contains only cards, never the full photos arrays.
export const homeQuery = defineQuery(`*[_type == "homePage" && _id == "homePage"][0]{
  "cards": (featuredAlbums[0...12]->)[isActive == true]{
    _id, title, category, coverImage{asset,alt,crop,hotspot}
  }
}`);

export const albumQuery =
  defineQuery(`*[_type == "album" && _id == $id && ($preview || isActive == true)][0]{
  _id, _rev, title, description, info,
  photos[0...24]{_key,asset,alt,crop,hotspot}
}`);

export const settingsQuery = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
  siteName, whatsappNumber, whatsappMessage, instagramUrl, instagramHandle,
  footer{invitation,cta{label,destination,customUrl}},
  seo{title,description,shareImage{asset,alt,crop,hotspot}}
}`);

export const aboutQuery = defineQuery(`*[_type == "aboutPage" && _id == "aboutPage"][0]{
  intro{prefix,rotatingWords[0...4]{_key,text}},
  ribbon{enabled,images[0...8]{_key,asset,alt,crop,hotspot}},
  manifesto{enabled,title,body},
  storyBanner{enabled,image{asset,alt,crop,hotspot},lines[0...5]{_key,text}},
  storySections[0...4]{_key,title,body,image{asset,alt,crop,hotspot}},
  moments{enabled,title,body,backgroundFirst{asset,alt,crop,hotspot},backgroundSecond{asset,alt,crop,hotspot},items[0...6]{_key,text}},
  testimonials{enabled,"items":(items[0...6]->)[isActive != false]{_id,reviewerName,quote,isSample,isActive,photo{asset,alt,crop,hotspot}}},
  closing{enabled,titleLines[0...2]{_key,text},body,cta{label,destination,customUrl}},
  campuses{enabled,title,subtitle,"items":(items[0...12]->)[isActive != false]{_id,name,slug,isActive,logo{asset,alt}}}
}`);
