let customerToken: string | null = null;
let adminToken: string | null = null;

export function setCustomerToken(token: string | null) {
  customerToken = token;
}

export function getCustomerToken(): string | null {
  return customerToken;
}

export function setAdminToken(token: string | null) {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

// Backward-compatible aliases (customer scope)
export function setAuthToken(token: string | null) {
  customerToken = token;
}

export function getAuthToken(): string | null {
  return customerToken;
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  const activeToken = url.startsWith('/api/admin') ? adminToken : customerToken;
  if (activeToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${activeToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

const CURRENCY_RATES: Record<'ETB' | 'USD' | 'EUR', { rate: number; symbol: string }> = {
  ETB: { rate: 1, symbol: 'ETB' },
  USD: { rate: 1 / 128, symbol: '$' },
  EUR: { rate: 1 / 138, symbol: '€' },
};

export function formatMoney(amountEtb: number, currency: 'ETB' | 'USD' | 'EUR' = 'ETB'): string {
  const cfg = CURRENCY_RATES[currency];
  if (currency === 'ETB') {
    return `${Math.round(amountEtb).toLocaleString()} ETB`;
  }
  const converted = amountEtb * cfg.rate;
  return `${cfg.symbol}${converted.toFixed(2)}`;
}
