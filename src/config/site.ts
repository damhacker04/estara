export const site = {
  name: 'Estara',
  whatsappNumber: '6281282494477',
  whatsappMessage: 'Halo Estara, info pricelist nya dong kak!',
  instagram: 'https://www.instagram.com/estaragraduation/',
  instagramHandle: '@estaragraduation',
} as const;

export const whatsappUrl = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(site.whatsappMessage)}`;
