// Pure client-side filters for data already authorized by GET /api/usage.
// Filtering never changes stock balances or requests additional room data.
export function filterUsageHistory(records, filters, lots = []) {
  const lotToItem = new Map(lots.map(lot => [String(lot.id), String(lot.itemId)]));
  return (records || []).filter(record =>
    (!filters.workDate || String(record.workDate).slice(0, 10) === filters.workDate) &&
    (!filters.roomId || String(record.roomId) === filters.roomId) &&
    (!filters.shiftId || String(record.shiftId) === filters.shiftId) &&
    (!filters.itemId || lotToItem.get(String(record.lotId)) === filters.itemId) &&
    (!filters.lotId || String(record.lotId) === filters.lotId)
  );
}
