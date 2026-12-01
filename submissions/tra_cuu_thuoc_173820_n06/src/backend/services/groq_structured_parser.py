"""Strict, loss-preserving parser for the Groq prescription row protocol."""
import re
from datetime import datetime

FIELDS = ('prescription_name', 'active_ingredient', 'strength', 'quantity', 'quantity_unit', 'dosage_form', 'usage', 'note')

def parse_rows(text):
    medicines, warnings = [], []
    count = None
    date = None
    seen = set()
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        parts = [p.strip() for p in line.split('|')]
        if parts[0] == 'COUNT' and len(parts) == 2 and parts[1].isdigit():
            count = int(parts[1]); continue
        if parts[0] == 'DATE' and len(parts) == 2:
            try:
                date = datetime.strptime(parts[1], '%d/%m/%Y').date().isoformat()
            except ValueError:
                date = None
            continue
        if parts[0] == 'DEVICE':
            warnings.append('Vật tư không đưa vào kiểm tra tương tác: ' + ' | '.join(parts[1:])[:200]); continue
        if parts[0] != 'MED' or len(parts) != 10 or not parts[1].isdigit():
            warnings.append('Có dòng OCR không đúng cấu trúc; cần đối chiếu ảnh gốc.'); continue
        number = int(parts[1])
        if number in seen or number < 1:
            warnings.append('Số thứ tự thuốc trùng hoặc không hợp lệ; cần kiểm tra.'); continue
        seen.add(number)
        med = {k: None if v.casefold() in ('', '-', 'null', '[không rõ]', 'không rõ') else v for k,v in zip(FIELDS,parts[2:])}
        reasons = []
        for k,v in list(med.items()):
            if v and '[không rõ]' in v.casefold():
                reasons.append('Thông tin chưa rõ: ' + k)
                med[k] = None
        if med['quantity'] and not re.fullmatch(r'\d+(?:[.,]\d+)?', med['quantity']):
            med['quantity'] = None; reasons.append('Số lượng không hợp lệ.')
        for k in ('prescription_name','strength','quantity','usage'):
            if not med[k]: reasons.append('Thiếu hoặc chưa đọc được: ' + k)
        med.update(brand_name=None, strength_raw=med['strength'], name_text=med['prescription_name'], name_alternatives=[], extraction_method='groq_rows', name_status='not_checked', needs_review=True, review_reasons=reasons or ['Đối chiếu thông tin với ảnh gốc.'], quantity_inferred=False)
        medicines.append(med)
    if count is None or count != len(medicines) or seen != set(range(1,len(medicines)+1)):
        warnings.append('Số dòng thuốc không khớp; cần kiểm tra thuốc bị thiếu hoặc thừa.')
    if not medicines:
        warnings.append('Không trích xuất được dòng thuốc hợp lệ; nhập tay hoặc quét lại.')
    return dict(medicines=medicines,warnings=warnings,needs_review=True,extraction_failed=not medicines,ocr_correction_success=False,prescription_date=date,raw_ocr_text=text,processing=dict(confidence='low',needs_manual_entry=not medicines))
