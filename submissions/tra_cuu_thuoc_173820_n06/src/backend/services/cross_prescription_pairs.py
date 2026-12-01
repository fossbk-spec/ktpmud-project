"""Preserve each prescription occurrence, including unresolved medicines."""
def prepare_cross_pairs(groups):
    items, sources, products = {}, {}, {}
    for history_id, matches in groups:
        for item in matches:
            if not isinstance(item, dict):
                continue
            key = -(len(items) + 1)
            product = item.get('matched_medicine') or {}
            products[key] = product.get('id') if item.get('match_status') == 'matched' else None
            # Use verified ingredient resolution, not stale product/brand text.
            items[key] = dict(item, analysis_id=key, match_status='occurrence')
            sources[key] = {history_id}
    keys = sorted(items)
    pairs = {(a,b) for i,a in enumerate(keys) for b in keys[i+1:] if sources[a] != sources[b]}
    return items, sources, products, pairs
