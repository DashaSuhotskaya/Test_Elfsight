const FILTER_KEYS = ['name', 'status', 'gender', 'species', 'type'];

const DEFAULT_FILTERS = {
  name: '',
  status: '',
  gender: '',
  species: '',
  type: ''
};

function getSearchParams() {
  return new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : ''
  );
}

export function getFiltersFromURL() {
  const params = getSearchParams();
  const filters = { ...DEFAULT_FILTERS };

  FILTER_KEYS.forEach((key) => {
    const value = params.get(key);
    if (value !== null && value !== '') {
      filters[key] = value;
    }
  });

  return filters;
}

export function getPageFromURL() {
  const params = getSearchParams();
  const page = params.get('page');
  const parsed = parseInt(page, 10);

  if (Number.isNaN(parsed) || parsed < 1) {
    return 0;
  }

  return parsed - 1;
}

export function updateURL(filters, page) {
  if (typeof window === 'undefined' || !window.history.replaceState) {
    return;
  }

  const params = new URLSearchParams();

  FILTER_KEYS.forEach((key) => {
    const value = filters[key];
    if (value !== null && value !== '') {
      params.set(key, value);
    }
  });

  if (page !== undefined && page > 0) {
    params.set('page', String(page + 1));
  }

  const query = params.toString();
  const newUrl = query
    ? `${window.location.pathname}?${query}`
    : window.location.pathname;

  window.history.replaceState(null, '', newUrl);
}

export function clearURL() {
  if (typeof window === 'undefined' || !window.history.replaceState) {
    return;
  }

  window.history.replaceState(null, '', window.location.pathname);
}

export { DEFAULT_FILTERS };
