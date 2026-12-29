const money = new Intl.NumberFormat('en-BD', { maximumFractionDigits: 2 });

export const taka = (value: number) => `৳${money.format(value)}`;

export const date = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const discountPercent = (price: number, finalPrice: number) =>
  Math.round(((price - finalPrice) / price) * 100);
