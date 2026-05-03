export function getFoodImageUrl(name: string | null, categoryName: string | null, width = 400, height = 300): string {
  // Always use the local SVG/PNG files directly
  return getFallbackImagePath(categoryName, name);
}

export function getFallbackImagePath(categoryName: string | null, name: string | null): string {
  const key = (categoryName || name || 'food').toLowerCase();
  
  if (key.includes('cake') || key.includes('pancake') || key.includes('ice cream') || key.includes('dessert') || key.includes('brownie') || key.includes('waffles')) return '/images/dessert.svg';
  if (key.includes('juice') || key.includes('drink') || key.includes('coffee') || key.includes('milkshake') || key.includes('king coconut') || key.includes('lemonade')) return '/images/drinks.svg';
  
  return '/images/dessert.svg'; // Default to dessert instead of generic food
}
