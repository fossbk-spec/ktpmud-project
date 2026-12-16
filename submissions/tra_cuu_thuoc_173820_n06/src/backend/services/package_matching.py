"""Conservative package-only matching; never verify prescription ingredients."""
import re
import unicodedata
from decimal import Decimal


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '').lower().replace('đ','d'))
    s = re.sub(r'(\d)(?=[a-z])', r'\1 ', s)
    return ' '.join(re.findall(r'[a-z0-9]+', ''.join(c for c in s if not unicodedata.combining(c))))


def doses(s):
    # Keep ratios and component units; do not equate concentration with total dose.
    s = str(s or '').lower().replace('µ','u').replace('μ','u')
    result = []
    for n,u in re.findall(r'(\d+(?:[.,]\d+)?)\s*(mcg|ug|mg|kg|g|iu|ui|ml|%)(?![a-z])', s):
        n = Decimal(n.replace(',','.'))
        if u in ('g','kg','mcg','ug'):
            n *= {'g':1000,'kg':1000000,'mcg':Decimal('.001'),'ug':Decimal('.001')}[u]; u='mg'
        result.append((n, 'iu' if u=='ui' else u))
    return tuple(result)


def signature(s):
    s = str(s or '')
    d = doses(s)
    # Preserve concentration denominator, including implicit 1 ml.
    denominator = re.search(r'/\s*(\d+(?:[.,]\d+)?)?\s*(ml|l)\b', s, re.I)
    if denominator:
        n=Decimal((denominator.group(1) or '1').replace(',','.'))
        if denominator.group(2).lower()=='l': n*=1000
        return tuple(x for x in d if x[1]!='ml') + ((n,'per_ml'),)
    return d


def form(s):
    k=norm(s)
    for words, value in [(('vien nhai','chewable tablet'),'chew'),(('vien nen bao phim','film coated tablet'),'film'),(('vien nang','capsule'),'capsule'),(('vien nen','tablet'),'tablet'),(('bot pha uong','powder for oral'),'powder'),(('tiem','injection'),'injection')]:
        if any(w in k for w in words): return value
    return k


def registration(s):
    return re.sub(r'[^A-Z0-9]','',str(s or '').upper())


def match_entries(detected, entries):
    brand=norm(detected.get('brand_name') or detected.get('prescription_name'))
    full=norm(detected.get('full_name'))
    strength=signature(detected.get('strength'))
    f=form(detected.get('dosage_form'))
    reg=registration(detected.get('registration_number'))
    candidates=[]; seen=set()
    for entry in entries:
        m=entry['medicine']; name=norm(m.get('name')); code=registration(m.get('sdk_code'))
        reg_match=bool(reg and code==reg)
        name_match=bool(brand and (name==brand or name.startswith(brand+' '))) or bool(full and name==full)
        if not (reg_match or name_match): continue
        # Name can carry the complete multi-component strength when column is truncated.
        ns=signature(str(m.get('name') or '').split(' - ')[0]); ds=signature(m.get('strength'))
        ms=ns if len(ns)>len(ds) else ds or ns
        mf=form(m.get('dosage_form'))
        if strength and ms and strength!=ms: continue
        if f and mf and f!=mf and {f,mf}!={'film','tablet'}: continue
        if reg and code and not reg_match: continue
        if m.get('id') in seen: continue
        seen.add(m.get('id'))
        product={k:m.get(k) for k in ('id','name','sdk_code','strength','dosage_form','manufacturer','active_ingredient')}
        if len(ns)>len(ds) and ns==strength: product['strength']=detected.get('strength')
        candidates.append((reg_match, bool(name_match and strength and ms==strength and f and mf==f), product))
    exact=[x for x in candidates if x[0]]
    if exact: candidates=exact
    candidates.sort(key=lambda x:(not x[0],not x[1],x[2].get('name') or ''))
    # Registration alone is not enough if visible name conflicts.
    matched=len(candidates)==1 and candidates[0][1] and (candidates[0][0] or norm(str(candidates[0][2].get('name') or '').split(' - ')[0])==full)
    return {'match_status':'matched' if matched else 'ambiguous' if candidates else 'not_found', 'matched_medicine':candidates[0][2] if matched else None, 'candidates':[] if matched else [{'medicine':x[2]} for x in candidates[:12]]}


def match_package(db, detected):
    from services.medicine_matching_service import load_catalog
    return [match_entries(detected, load_catalog(db)['entries'])]
