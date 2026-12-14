// View-only: operates on balances already returned by the authorized endpoint.
export function filterStockRows(stocks, {locationKey = '', itemId = ''} = {}) {
  return (stocks || []).filter(row =>
    (!locationKey || row.locationKey === locationKey) &&
    (!itemId || String(row.itemId) === itemId)
  );
}
