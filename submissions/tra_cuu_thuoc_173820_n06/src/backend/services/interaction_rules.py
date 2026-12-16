"""Small curated, extensible rule set; not a comprehensive interaction database."""
from .ingredient_names import skeleton

CELECOXIB_SOURCE = 'https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=e0f3aacf-df5d-dad7-e053-2995a90ac5eb&type=display'
KETOROLAC_SOURCE = 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=862dd7b7-8ed5-42bf-870e-a45b86740226'
NSAIDS = {skeleton(n) for n in ('aceclofenac','diclofenac','ibuprofen','naproxen','meloxicam','piroxicam','indomethacin','ketoprofen','celecoxib','etoricoxib','ketorolac','mefenamic acid')}
PPI = {skeleton(n) for n in ('omeprazole','esomeprazole','pantoprazole','lansoprazole','rabeprazole','dexlansoprazole')}

def evaluate_pair(a, b):
    keys = {skeleton(a), skeleton(b)}
    def alert(severity, description, recommendation, url, source):
        return dict(ingredient_a=a, ingredient_b=b, severity=severity, description=description,
                    recommendation=recommendation, source=source, source_url=url,
                    status='interaction_found', rule_based=True)
    if skeleton('ketorolac') in keys and (keys <= NSAIDS or keys & {skeleton('aspirin'), skeleton('acetylsalicylic acid'), skeleton('probenecid'), skeleton('pentoxifylline')}):
        return alert('contraindicated','Phối hợp với ketorolac thuộc nhóm chống chỉ định theo nhãn thuốc.','Liên hệ bác sĩ hoặc dược sĩ để rà soát trước khi phối hợp.',KETOROLAC_SOURCE,'DailyMed – Ketorolac, Contraindications')
    if skeleton('methotrexate') in keys and keys & NSAIDS:
        return alert('caution','NSAID có thể làm tăng nguy cơ độc tính của methotrexate, gồm độc tính huyết học và thận.','Cần bác sĩ đánh giá liều, chức năng thận và theo dõi độc tính; không tự đổi đơn.',CELECOXIB_SOURCE,'DailyMed – Celecoxib, Drug Interactions (NSAIDs/methotrexate)')
    if skeleton('celecoxib') in keys and keys <= NSAIDS:
        return alert('caution','Phối hợp celecoxib với NSAID khác tăng nguy cơ độc tính tiêu hóa.','Cần rà soát phối hợp với bác sĩ hoặc dược sĩ.',CELECOXIB_SOURCE,'DailyMed – Celecoxib, Drug Interactions')
    return None

def therapeutic_duplicate(a,b):
    keys = {skeleton(a), skeleton(b)}
    if len(keys)==2 and keys <= PPI:
        return dict(ingredient_a=a,ingredient_b=b,description='Hai thuốc cùng nhóm PPI; cần rà soát trùng điều trị, không phải chống chỉ định.')
    return None
