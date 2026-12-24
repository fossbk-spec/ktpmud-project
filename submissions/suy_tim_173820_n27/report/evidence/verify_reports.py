"""Isolated, synthetic checks. Never connects to deployed web or a database."""
import base64, hashlib, json, os, platform, sys, time, secrets
from pathlib import Path
from uuid import uuid4

sys.stdout.reconfigure(encoding='utf-8')
import argparse
parser=argparse.ArgumentParser(description='Local synthetic report checks; no deployed site or database access.')
parser.add_argument('--app-root',type=Path,required=True,help='Submission src/ directory')
parser.add_argument('--output',type=Path,required=True,help='Evidence JSON to create')
parser.add_argument('--source-commit',default=None,help='Git commit of the application being checked')
args=parser.parse_args()
SRC=args.app_root.resolve()
assert (SRC/'src/mvp/auth.py').is_file(),'Expected HFCARE src/ directory'
source_hashes={p.relative_to(SRC).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()
 for p in SRC.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix in ('.py','.json','.yaml','.js','.cjs','.html','.css','.txt','.sql')}
sys.path.insert(0,str(SRC))
from fastapi.testclient import TestClient
from src.mvp.app import create_app
from src.mvp.auth import hash_password, verify_password, create_access_token, decode_access_token, hash_refresh_token
from src.mvp.models import ProblemError
from src.mvp.workflow_mock import run_module, load_rules, condition
from src.mvp.his_v2.rules import field_value
import fastapi, psycopg

results=[]
def check(case, category, description, fn):
    t=time.perf_counter()
    try:
        actual=fn()
        status='Đạt'
    except Exception as ex:
        status='Lỗi'
        actual=f'{type(ex).__name__}: {ex}'
    results.append({'id':case,'category':category,'description':description,'status':status,'actual':actual,'duration_ms':round((time.perf_counter()-t)*1000,3)})

def require(condition, message):
    assert condition,message

def rejected(fn, expected_code):
    try: fn()
    except ProblemError as ex:
        require(ex.status == 401, f'HTTP status {ex.status}')
        require(ex.code == expected_code, f'error code {ex.code}')
        return {'http_status':ex.status,'error_code':ex.code}
    raise AssertionError('Token was accepted')

password=secrets.token_urlsafe(24)
hashed=hash_password(password)
secret=secrets.token_bytes(32)
token=create_access_token(user_id=uuid4(),role='doctor',session_id=uuid4(),secret=secret)

def password_check():
    require(verify_password(password,hashed),'Correct password rejected')
    require(not verify_password(password+'-wrong',hashed),'Wrong password accepted')
    require(password not in hashed,'Plaintext in hash')
    return 'scrypt: đúng được nhận, sai bị từ chối; không trả mật khẩu thô'
check('SEC01','Bảo mật','Xác minh mật khẩu đúng/sai',password_check)
check('SEC02','Bảo mật','Salt khác nhau cho cùng mật khẩu',lambda: require(hash_password(password)!=hashed,'Hashes identical'))
check('SEC03','Bảo mật','Từ chối hash không đúng định dạng',lambda: require(not verify_password(password,'invalid-hash'),'Malformed hash accepted'))
check('SEC04','Bảo mật','JWT hợp lệ được xác minh',lambda: require(decode_access_token(token,secret)['role']=='doctor','Wrong role'))

def tampered():
    h,p,s=token.split('.')
    raw=json.loads(base64.urlsafe_b64decode(p+'='*((-len(p))%4)))
    raw['role']='admin'
    p=base64.urlsafe_b64encode(json.dumps(raw).encode()).decode().rstrip('=')
    return rejected(lambda:decode_access_token('.'.join((h,p,s)),secret),'AUTH_INVALID_TOKEN')
check('SEC05','Bảo mật','Từ chối đổi vai trò trong payload JWT',tampered)
check('SEC06','Bảo mật','Từ chối JWT ký bằng khóa khác',lambda: rejected(lambda:decode_access_token(token,b'wrong-synthetic-key'),'AUTH_INVALID_TOKEN'))
expired=create_access_token(user_id=uuid4(),role='doctor',session_id=uuid4(),secret=secret,ttl_seconds=-1)
check('SEC07','Bảo mật','Từ chối token hết hạn',lambda: rejected(lambda:decode_access_token(expired,secret),'AUTH_TOKEN_EXPIRED'))
check('SEC08','Bảo mật','Từ chối token sai định dạng',lambda: rejected(lambda:decode_access_token('invalid',secret),'AUTH_INVALID_TOKEN'))
check('SEC09','Bảo mật','Refresh token được chuyển thành digest',lambda: require(hash_refresh_token('synthetic-refresh-token')!='synthetic-refresh-token','Plain token returned'))

client=TestClient(create_app()) # no lifespan/startup, no DB calls in the checks below
def cors_untrusted():
    r=client.options('/api/v1/auth/login',headers={'Origin':'https://untrusted.example','Access-Control-Request-Method':'POST'})
    require(r.status_code==400,f'Unexpected status {r.status_code}')
    require('access-control-allow-origin' not in r.headers,'Untrusted origin allowed')
    return {'status':r.status_code}
check('SEC10','Bảo mật','CORS không chấp nhận origin ngoài danh sách',cors_untrusted)
def no_token():
    r=client.get('/api/v1/patients')
    require(r.status_code==401,f'Unexpected status {r.status_code}: {r.text[:150]}')
    return {'status':r.status_code,'code':r.json().get('code')}
check('SEC11','Bảo mật','API hồ sơ từ chối khi không có token',no_token)
def no_secret_echo():
    marker='SYNTHETIC-DO-NOT-ECHO-20261208'
    r=client.post('/api/v1/auth/login',json={'username':'synthetic_audit','password':[marker]})
    require(r.status_code==422,f'Unexpected status {r.status_code}')
    require(marker not in r.text,'Input secret echoed in response')
    return {'status':r.status_code,'secret_echoed':False}
check('SEC12','Bảo mật','Lỗi validation đăng nhập không trả lại dữ liệu mật khẩu',no_secret_echo)

def cors_idempotency():
    r=client.options('/api/v1/visits/00000000-0000-4000-8000-000000000001/workflow/m1/runs',headers={
      'Origin':'http://127.0.0.1:5173','Access-Control-Request-Method':'POST',
      'Access-Control-Request-Headers':'authorization,content-type,if-match,idempotency-key'})
    require(r.status_code==200,f'Preflight returned {r.status_code}: {r.text}')
    return {'status':r.status_code}
check('INT01','Tích hợp','Dev origin gọi workflow với Idempotency-Key',cors_idempotency)

rules=load_rules()
def mock_only():
    require(rules['engine']=='mock-rules' and rules['syntheticOnly'] is True,'Unexpected engine')
    return {'engine':rules['engine'],'syntheticOnly':rules['syntheticOnly'],'rulesVersion':rules['rulesVersion'],'rules':len(rules['rules'])}
check('AI01','AI mô phỏng','Nhận diện đúng cơ chế mô phỏng',mock_only)
def three_states():
    require(field_value({},'x') is None,'Unfilled became value')
    require(field_value({'x':{'value_state':'unknown','value':0}},'x') is None,'Unknown became zero')
    require(field_value({'x':{'value_state':'answered','value':0}},'x')==0,'Confirmed zero lost')
    require(field_value({'x':{'value_state':'answered','value':False}},'x') is False,'False lost')
    return 'Phân biệt chưa điền, chưa rõ, số 0 và false ở hàm đọc giá trị'
check('AI02','AI mô phỏng','Phân biệt trạng thái thiếu với số 0/false',three_states)
check('AI03','AI mô phỏng','Null không thỏa điều kiện ngưỡng số',lambda:require(not condition({'path':'x','op':'lt','value':90},{'x':None}),'Null passed numeric rule'))
snapshot={'mappingVersion':'hf-map/2.0','formVersionLabel':'v2.1','fields':{},'visitTime':'2026-12-08T09:00:00+07:00','observations':[]}
def module_empty(m):
    output,matched=run_module(m,snapshot)
    require(bool(output.get('dataGaps')), 'No missing data message')
    return {'dataGapCount':len(output['dataGaps']),'matchedRuleCount':len(matched),'schemaValidation':'completed inside run_module'}
for i,m in enumerate(('M1','M2','M3','M4'),4):
    check('AI'+str(i).zfill(2),'AI mô phỏng',f'{m}: trả đầu ra đúng schema và báo thiếu dữ liệu với snapshot rỗng',lambda m=m:module_empty(m))
def deterministic():
    a=run_module('M1',snapshot)
    b=run_module('M1',snapshot)
    require(a==b,'Same input produced different output')
    require(snapshot['fields']=={},'Caller snapshot mutated')
    return 'Hai lần chạy M1 giống nhau; không thay snapshot của bên gọi'
check('AI08','AI mô phỏng','Tính xác định của M1 và không sửa snapshot đầu vào',deterministic)
def med_safety():
    snap={**snapshot,'effective_m1':{'stage':'C'},'fields':{'medications':{'value_state':'answered','value':[{'id':'00000000-0000-4000-8000-000000000099','class':'NSAID'}]}}}
    output,matched=run_module('M4',snap)
    alerts=output.get('canh_bao',[])
    require(any(a.get('id')=='4.3' and '00000000-0000-4000-8000-000000000099' in a.get('thuoc_lien_quan',[]) for a in alerts),'Stage-C + NSAID scenario produced no linked rule-4.3 warning')
    return {'alerts':[{k:a.get(k) for k in ('id','muc_do','severity')} for a in alerts],'matchedRules':matched}
check('AI09','AI mô phỏng','Kịch bản synthetic stage C và NSAID tạo cảnh báo 4.3 gắn đúng thuốc',med_safety)



def ai_case(case_id, description, module, raw_fields, context, expected):
    fields={key:{'value_state':'answered','value':value} for key,value in raw_fields.items()}
    snap={**snapshot,'fields':fields,**context}
    def execute():
        output,matched=run_module(module,snap)
        for key,value in expected.items():
            if key=='requiredRules':
                require(all(r in matched for r in value),f'Missing rules {value}; actual={matched}')
            elif key=='forbiddenRules':
                require(not any(r in matched for r in value),f'Forbidden rules in {matched}')
            elif key=='warningIds':
                ids={a['id'] for a in output.get('canh_bao',[])}
                require(set(value)<=ids,f'Missing warning IDs {value}; actual={sorted(ids)}')
            elif key=='gapContains':
                require(value in '\n'.join(output.get('dataGaps',[])),f'Missing gap marker {value}')
            elif key=='pillars':
                groups=output.get('nhom_thuoc',{})
                require(all(groups[g]['muc']=='Cân nhắc' for g in value),'Pillar projection mismatch')
            elif key=='suggestedTests':
                groups=output['goi_y_chi_dinh']
                require(all(groups[g]['trang_thai']=='Đề xuất' for g in value),'Suggestion projection mismatch')
            else:
                actual=output
                for part in key.split('.'):actual=actual[part]
                require(actual==value,f'{key}: expected={value!r}, actual={actual!r}')
        require(output.get('clinicalUse') is False,'Missing clinical-use limitation')
        return {'stage':output.get('stage'),'phenotype':output.get('kieu_hinh_ef'),
          'matchedRules':matched,'warningIds':[a['id'] for a in output.get('canh_bao',[])],
          'dataGapCount':len(output.get('dataGaps',[]))}
    check(case_id,'AI mô phỏng',description,execute)
    results[-1].update(module=module,input=snap,expected=expected,
        oracle='Technical regression against mock-2.0 conventions; not an independently labelled clinical gold case.')

ai_case('AI10','M1 có triệu chứng: stage C tạm thời','M1',{'kho_tho_khi_gang_suc':True},{},
 {'stage':'C','stageProvisional':True,'xac_suat_suy_tim.xac_suat':None})
ai_case('AI11','M1 NYHA IV và kháng trị khi nghỉ: stage D mô phỏng','M1',
 {'kho_tho_khi_gang_suc':True,'nyha_hien_tai':'nyha_iv','trieu_chung_khang_tri_khi_nghi':True},{},{'stage':'D'})
asymptomatic={key:False for key in ('kho_tho_khi_gang_suc','kho_tho_khi_nam','kho_tho_kich_phat_ve_dem','met_moi','phu_hai_chi_duoi','tinh_mach_co_noi','ran_am_phoi')}
ai_case('AI12','M1 triệu chứng âm tính đã xác nhận, có nguy cơ','M1',
 {**asymptomatic,'tang_huyet_ap':True},{},{'stage':'A'})
ai_case('AI13','M1 cấp và SpO2 89: cảnh báo theo ngưỡng mô phỏng','M1',
 {'dien_bien_cap':True,'spo2':89},{},{'requiredRules':['1.9'],'canh_bao_cap_cuu':['Giảm SpO₂']})
ai_case('AI14','M1 cấp và SpO2 90: đúng biên ngưỡng mô phỏng','M1',
 {'dien_bien_cap':True,'spo2':90},{},{'forbiddenRules':['1.9'],'canh_bao_cap_cuu':[]})
for code,ef,phenotype in [('AI15',40,'HFrEF'),('AI16',41,'HFmrEF'),('AI17',49,'HFmrEF')]:
    ai_case(code,f'M2 EF {ef}%: phân nhóm theo quy ước đang triển khai','M2',
      {'kho_tho_khi_gang_suc':True,'cls_lvef':ef},{},{'stage':'C','kieu_hinh_ef':phenotype})
ai_case('AI18','M2 EF 50% và rối loạn tâm trương','M2',
 {'kho_tho_khi_gang_suc':True,'cls_lvef':50,'roi_loan_tam_truong':True},{},{'stage':'C','kieu_hinh_ef':'HFpEF'})
ai_case('AI19','M2 không triệu chứng, EF giảm: stage B mô phỏng','M2',
 {**asymptomatic,'cls_lvef':35},{},{'stage':'B','kieu_hinh_ef':'Không áp dụng'})
ai_case('AI20','M2 thiếu EF: không tự gán kiểu hình','M2',
 {'kho_tho_khi_gang_suc':True,'cls_bnp':35},{},
 {'stage':'C','kieu_hinh_ef':'Chưa phân loại – chờ cận lâm sàng'})
ai_case('AI21','M2 ngữ cảnh M1 stage C: gợi ý các xét nghiệm đã cấu hình','M2',{},
 {'effective_m1':{'stage':'C'}},{'suggestedTests':['bnp_ntprobnp','ecg','sieu_am_tim','xquang']})
stable={'dien_bien_cap':False,'huyet_ap_tam_thu':120,'mach':75,'nhip_tho':18,'spo2':97,
 'cls_kali':4.3,'cls_creatinin':95,'egfr_ckd_epi':65}
reduced={'effective_m1':{'stage':'C','kieu_hinh_ef':'HFrEF'}}
ai_case('AI22','M3 đủ dấu hiệu ổn định và dữ liệu thận/điện giải theo luật','M3',stable,reduced,
 {'requiredRules':['3.1'],'pillars':['ARNI_ACEI_ARB','beta_blocker','MRA','SGLT2i']})
ai_case('AI23','M3 thiếu kali: không coi là không chống chỉ định','M3',
 {k:v for k,v in stable.items() if k!='cls_kali'},reduced,{'forbiddenRules':['3.1'],'gapContains':'Chưa đủ bằng chứng'})
ai_case('AI24','M3 huyết áp 89: không áp dụng nhánh ổn định','M3',
 {**stable,'huyet_ap_tam_thu':89},reduced,{'forbiddenRules':['3.1']})
ai_case('AI25','M3 kiểu hình HFmrEF: nhánh gợi ý đã cấu hình','M3',{},
 {'effective_m1':{'stage':'C','kieu_hinh_ef':'HFmrEF'}},{'requiredRules':['3.3'],'pillars':['SGLT2i']})
ai_case('AI26','M3 kiểu hình HFpEF: nhánh gợi ý đã cấu hình','M3',{},
 {'effective_m1':{'stage':'C','kieu_hinh_ef':'HFpEF'}},{'requiredRules':['3.4'],'pillars':['SGLT2i']})
ai_case('AI27','M3 HFrEF và sung huyết: nhánh 3.2','M3',{'ran_am_phoi':True},reduced,
 {'requiredRules':['3.2'],'pillars':['loop_diuretic']})
def drugs(*classes):
    return [{'id':f'00000000-0000-4000-8000-{i:012d}','class':cl} for i,cl in enumerate(classes,1)]
ai_case('AI28','M4 ACEI và ARNI: cảnh báo gắn thuốc','M4',{'medications':drugs('ACEI','ARNI')},{},
 {'warningIds':['4.1'],'auto_change_medication':False})
ai_case('AI29','M4 MRA và kali 5.1: nhánh nguy cơ đã cấu hình','M4',
 {'medications':drugs('MRA'),'cls_kali':5.1},{},{'warningIds':['4.2'],'auto_change_medication':False})
ai_case('AI30','M4 MRA và kali 5.0: đúng biên ngưỡng, không tự cảnh báo 4.2','M4',
 {'medications':drugs('MRA'),'cls_kali':5.0},{},{'forbiddenRules':['4.2']})
ai_case('AI31','M4 ARB và eGFR 29: nhánh nguy cơ đã cấu hình','M4',
 {'medications':drugs('ARB'),'egfr_ckd_epi':29},{},{'warningIds':['4.2']})
ai_case('AI32','M4 thuốc chưa ánh xạ: giữ cảnh báo giới hạn bao phủ','M4',
 {'medications':drugs('UNMAPPED_SYNTHETIC')},{},
 {'coverage':'incomplete','gapContains':'chưa bao phủ toàn bộ','auto_change_medication':False})
ai_case('AI33','M4 đa thuốc, suy giảm nhận thức và giảm HA tư thế','M4',
 {'medications':drugs('ARB','MRA','SGLT2i','beta_blocker','loop_diuretic'),
 'suy_giam_nhan_thuc':True,'giam_ha_tu_the':20},{},{'warningIds':['4.4']})
ai_case('AI34','M4 không tự suy frailty từ điểm CFS chưa chốt ngưỡng','M4',
 {'danh_gia_suy_yeu_frailty':5},{},{'forbiddenRules':['4.4'],'gapContains':'chưa quy định ngưỡng CFS'})

import statistics
benchmark=[]
for module in ('M1','M2','M3','M4'):
    run_module(module,snapshot)
    times=[]
    for _ in range(30):
        before=time.perf_counter()
        run_module(module,snapshot)
        times.append((time.perf_counter()-before)*1000)
    ordered=sorted(times)
    benchmark.append({'module':module,'scenario':'empty v2 synthetic snapshot; schema validation included',
      'samples':len(times),'concurrency':1,'p50_ms':round(statistics.median(times),3),
      'p95_ms':round(ordered[28],3),'max_ms':round(max(times),3),
      'method':'30 sequential in-process calls after 1 warmup; excludes HTTP, DB and browser'})

payload={'date':'2026-12-08','source_commit':args.source_commit or 'not specified',
 'source_hashes_sha256':source_hashes,
 'environment':{'python':sys.version.split()[0],'fastapi':fastapi.__version__,'psycopg':psycopg.__version__},
 'scope':'Local synthetic security/AI regression and TestClient checks; no deployed web or database.',
 'results':results,'benchmark':benchmark}
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding='utf-8')
for r in results:print(r['id'],r['status'],r['description'],json.dumps(r['actual'],ensure_ascii=False))
print('TOTAL',len(results),'PASS',sum(r['status']=='Đạt' for r in results),'FAIL',sum(r['status']=='Lỗi' for r in results))
print('BENCHMARK',json.dumps(benchmark,ensure_ascii=False))
sys.exit(1 if any(r['status']=='Lỗi' for r in results) else 0)
