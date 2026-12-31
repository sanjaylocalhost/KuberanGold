import { SITE } from '@/config/site';

interface ParsedRates {
  goldPerGram: number | null;
  silverPerGram: number | null;
  updatedAt: string | null;
}

let cachedRates: ParsedRates = {
  goldPerGram: null,
  silverPerGram: null,
  updatedAt: null,
};

function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Adapt this parser to match the real Kuberangold rates API response once provided.
 * Never returns hardcoded or fallback prices.
 */
function parseRatesResponse(payload: unknown): ParsedRates {
  if (!payload || typeof payload !== 'object') {
    return { goldPerGram: null, silverPerGram: null, updatedAt: null };
  }
  const data = payload as Record<string, unknown>;
  const goldRaw = Number(data.goldPerGram ?? data.gold ?? data.goldBuy);
  const silverRaw = Number(data.silverPerGram ?? data.silver ?? data.silverBuy);

  return {
    goldPerGram: Number.isFinite(goldRaw) && goldRaw > 0 ? goldRaw : null,
    silverPerGram: Number.isFinite(silverRaw) && silverRaw > 0 ? silverRaw : null,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
  };
}

function updateRateDom(rates: ParsedRates) {
  const goldText = rates.goldPerGram !== null ? `${formatINR(rates.goldPerGram)}/g` : 'Rate unavailable';
  const silverText =
    rates.silverPerGram !== null ? `${formatINR(rates.silverPerGram)}/g` : 'Rate unavailable';

  document.querySelectorAll('[data-live-gold]').forEach((el) => {
    el.textContent = goldText;
  });
  document.querySelectorAll('[data-live-silver]').forEach((el) => {
    el.textContent = silverText;
  });

  const statusEl = document.querySelector('[data-rates-status]');
  if (statusEl) {
    if (rates.goldPerGram !== null || rates.silverPerGram !== null) {
      statusEl.textContent = rates.updatedAt
        ? `Updated: ${rates.updatedAt}`
        : 'Live rates loaded from API.';
    } else {
      statusEl.textContent = SITE.ratesApiUrl
        ? 'Rate unavailable right now. Please try again shortly.'
        : 'Live rates API endpoint not configured yet. Showing "Rate unavailable".';
    }
  }
}

function initCalculator() {
  const metalInputs = document.querySelectorAll<HTMLInputElement>('input[name="calc-metal"]');
  const modeInputs = document.querySelectorAll<HTMLInputElement>('input[name="calc-mode"]');
  const amountInput = document.getElementById('calc-amount') as HTMLInputElement | null;
  const outputValue = document.getElementById('calc-output-value');
  const outputLabel = document.getElementById('calc-output-label');
  const amountLabel = document.getElementById('calc-amount-label');
  const noteEl = document.getElementById('calc-note');

  if (!amountInput || !outputValue || !outputLabel || !amountLabel || !noteEl) return;

  const compute = () => {
    const metal =
      document.querySelector<HTMLInputElement>('input[name="calc-metal"]:checked')?.value || 'gold';
    const mode =
      document.querySelector<HTMLInputElement>('input[name="calc-mode"]:checked')?.value || 'rupees';
    const raw = parseFloat(amountInput.value);
    const rate = metal === 'silver' ? cachedRates.silverPerGram : cachedRates.goldPerGram;

    if (mode === 'rupees') {
      amountLabel.textContent = 'Enter amount (₹)';
      outputLabel.textContent = `Estimated ${metal} weight`;
    } else {
      amountLabel.textContent = `Enter weight (grams)`;
      outputLabel.textContent = `Estimated ${metal} value`;
    }

    if (rate === null) {
      outputValue.textContent = 'Rate unavailable';
      noteEl.textContent =
        'Connect the live rates API in src/config/site.ts to enable live ₹ ↔ grams conversion.';
      return;
    }

    if (!Number.isFinite(raw) || raw <= 0) {
      outputValue.textContent = mode === 'rupees' ? '0.0000 g' : '₹0.00';
      noteEl.textContent = `Using live ${metal} rate: ${formatINR(rate)}/g`;
      return;
    }

    if (mode === 'rupees') {
      const grams = raw / rate;
      outputValue.textContent = `${grams.toFixed(4)} g`;
    } else {
      const inr = raw * rate;
      outputValue.textContent = formatINR(inr);
    }
    noteEl.textContent = `Calculated using live ${metal} rate: ${formatINR(rate)}/g`;
  };

  metalInputs.forEach((input) => input.addEventListener('change', compute));
  modeInputs.forEach((input) => input.addEventListener('change', compute));
  amountInput.addEventListener('input', compute);
  compute();

  document.addEventListener('kuberangold:rates-updated', compute);
}

export async function initLiveRates() {
  initCalculator();

  if (!SITE.ratesApiUrl) {
    updateRateDom(cachedRates);
    return;
  }

  try {
    const response = await fetch(SITE.ratesApiUrl, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    cachedRates = parseRatesResponse(payload);
  } catch {
    cachedRates = { goldPerGram: null, silverPerGram: null, updatedAt: null };
  }

  updateRateDom(cachedRates);
  document.dispatchEvent(new CustomEvent('kuberangold:rates-updated'));
}
