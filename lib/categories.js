export const CATEGORIES = [
  "Traditional Cookies",
  "Cheese Collection",
  "Signature Cookies",
  "Sweet Collection",
];

export const CATEGORY_NOTES = {
  "Traditional Cookies": "Resep klasik Nusantara",
  "Cheese Collection": "Gurih, renyah, berkarakter",
  "Signature Cookies": "Kreasi khas Panganara",
  "Sweet Collection": "Manis yang menenangkan",
};

export function isValidCategory(value) {
  return CATEGORIES.includes(value);
}
