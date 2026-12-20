"""MedEquip V12 - Sơ đồ luồng dữ liệu. Chạy bằng Python với reportlab, pypdfium2 và Pillow.
Bộ phông Segoe UI của Windows. Tệp SVG giữ nguyên văn bản để chỉnh sửa."""
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
import pypdfium2 as pdf
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image
import os,math,io
ROOT=Path(__file__).resolve().parent
FONTS=Path(os.getenv('WINDIR','C:/Windows'))/'Fonts'
for f,file in [('R','segoeui.ttf'),('B','segoeuib.ttf'),('M','seguisb.ttf')]:
 fm.registerFont(TTFont(f,str(FONTS/file)))
W=1320
INK='#132F44'; MUT='#446072'; BLUE='#244C70'; TEAL='#00746D'; DARK='#055653'; SEA='#D6F3EB'
A_BG='#F1F6FA'; A_ST='#4E718B'; DIV='#CBDBE2'; GOLD='#895118'; D_BG='#FFF9EB'
files=[]; small=[]; pages=[]
def setup(tag,h,level,title):
 global c,H,svg,buf,stem
 H=h;stem=tag;buf=io.BytesIO();c=Canvas(buf,pagesize=(W,H),invariant=True)
 c.setTitle(title);c.setLineCap(1);c.setLineJoin(1)
 svg=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Segoe UI, Arial, sans-serif">',f'<title>{escape(title)}</title>']
 rect(0,0,W,H,'#FFFFFF')
 rect(26,22,134,52,DARK,rad=9)
 text(93,48,level,23,'B','#FFFFFF')
 text(184,46,title,35,'B',INK,810,align='start')
 text(1292,49,'MedEquip   /   DFD',23,'M',MUT,245,align='end')
 line(26,96,1294,96,DIV,2)
def rect(x,y,w,h,fill,stroke=None,sw=2,rad=0):
 c.setFillColor(HexColor(fill))
 if stroke:c.setStrokeColor(HexColor(stroke));c.setLineWidth(sw)
 c.roundRect(x,H-y-h,w,h,rad,stroke=int(bool(stroke)),fill=1)
 svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rad}" fill="{fill}" stroke="{stroke or "none"}" stroke-width="{sw}"/>')
def line(x,y,u,v,col=DIV,sw=1.8):
 c.setStrokeColor(HexColor(col));c.setLineWidth(sw);c.line(x,H-y,u,H-v)
 svg.append(f'<path d="M{x} {y} L{u} {v}" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" fill="none"/>')
def arrow(x,y,u,v,col,sw=2.6,sz=13):
 dx=u-x;dy=v-y;L=math.hypot(dx,dy);dx/=L;dy/=L
 line(x,y,u-dx*sz*.48,v-dy*sz*.48,col,sw)
 ps=[(u,v),(u-sz*dx+sz*.46*dy,v-sz*dy-sz*.46*dx),(u-sz*dx-sz*.46*dy,v-sz*dy+sz*.46*dx)]
 path=c.beginPath();path.moveTo(ps[0][0],H-ps[0][1])
 for a,b in ps[1:]:path.lineTo(a,H-b)
 path.close();c.setFillColor(HexColor(col));c.drawPath(path,stroke=0,fill=1)
 svg.append('<polygon fill="'+col+'" points="'+' '.join(f'{a},{b}' for a,b in ps)+'"/>')
def text(x,y,words,size=23,f='R',col=INK,mw=2000,align='middle',leading=1.22):
 parts=words.split('|')
 size=min(size,mw/max(fm.stringWidth(t,f,1) for t in parts))
 if size<18:small.append((stem,round(size,1),words))
 c.setFillColor(HexColor(col));c.setFont(f,size)
 for i,s in enumerate(parts):
  b=y+size*(.335+(i-(len(parts)-1)/2)*leading)
  {'middle':c.drawCentredString,'start':c.drawString,'end':c.drawRightString}[align](x,H-b,s)
  weight={'R':400,'M':600,'B':700}[f]
  svg.append(f'<text x="{x}" y="{b:.2f}" font-weight="{weight}" fill="{col}" font-size="{size:.2f}" text-anchor="{align}">{escape(s)}</text>')
def finish():
 c.showPage();c.save()
 (ROOT/(stem+'.svg')).write_text('\n'.join(svg+['</svg>']),encoding='utf-8')
 p=pdf.PdfDocument(buf.getvalue());im=p[0].render(scale=2.5).to_pil().convert('RGB')
 im.save(ROOT/(stem+'.png'),dpi=(450,450))
 im.thumbnail((1040,1600),Image.Resampling.LANCZOS);pages.append(im)
 p.close();files.extend([stem+'.svg',stem+'.png'])
 print(stem,H)
A={'A1':'Quản trị|hệ thống','A2':'Quản lý|phòng vật tư','A3':'Nhân viên|khoa','A4':'Kỹ thuật viên','A5':'Ban giám đốc'}
D={'D1':'Tài khoản|và quyền','D2':'Khoa và|nhân sự','D3':'Danh mục','D4':'Hồ sơ|thiết bị','D5':'Hồ sơ|kỹ thuật','D6':'Kho vật tư'}
def actor(x,y,w,h,code,big=False):
 rect(x,y,w,h,A_BG,A_ST,2.2,3)
 text(x+w/2,y+(28 if big else 17),code,21 if big else 18,'B',BLUE)
 text(x+w/2,y+h/2+(14 if big else 12),A[code],27 if big else 22,'M',INK,w-12,leading=1.12)
def store(x,y,w,h,code):
 rect(x,y,w,h,D_BG)
 for yy in [y,y+h]:line(x,yy,x+w,yy,GOLD,2.3)
 line(x,y,x,y+h,GOLD,2.3);line(x+49,y,x+49,y+h,GOLD,1.7)
 text(x+24.5,y+h/2,code,21,'B',GOLD)
 text(x+(w+49)/2,y+h/2,D[code],22,'M',INK,w-59,leading=1.14)
def process(x,y,w,h,num,name):
 rect(x,y,w,h,DARK,rad=19)
 text(x+w/2,y+21,num,23,'B',SEA)
 line(x+15,y+41,x+w-15,y+41,'#6EA6A1',1.6)
 text(x+w/2,y+41+(h-41)/2-1,name,23,'M','#FFFFFF',w-15,leading=1.11)
def context():
 setup('01-ngu-canh',1004,'MỨC 0','Sơ đồ ngữ cảnh')
 rect(505,185,310,432,DARK,rad=19)
 text(660,240,'0',37,'B',SEA)
 line(534,292,786,292,'#7CB3A9',2)
 text(660,363,'MedEquip',46,'B','#FFFFFF',284)
 text(660,458,'Quản lý thiết bị|và vật tư y tế',30,'M','#FFFFFF',279)
 def side(left,y,key,send,receive):
  x=26 if left else 1082
  actor(x,y-80,212,160,key,True)
  a,b=(238,505) if left else (1082,815)
  arrow(a,y-35,b,y-35,TEAL,3,15);arrow(b,y+35,a,y+35,BLUE,3,15)
  text((a+b)/2,y-71,send,24,'M',TEAL,241)
  text((a+b)/2,y+71,receive,24,'M',BLUE,241)
 side(True,240,'A1','Dữ liệu tài khoản,|vai trò và quyền','Danh sách tài khoản,|nhật ký hoạt động')
 side(False,240,'A5','Khoa, loại thiết bị,|kỳ báo cáo','Hồ sơ, hiện trạng máy|và chi phí sửa chữa')
 side(True,560,'A3','Báo hỏng, giờ máy,|xác nhận bàn giao','Hồ sơ máy tại khoa,|tiến độ sửa chữa')
 side(False,560,'A4','Yêu cầu tra cứu,|kết quả và chi phí','Hồ sơ máy, phiếu sửa,|lịch kỹ thuật, tồn kho')
 rect(470,856,380,112,A_BG,A_ST,2.2,3)
 text(660,886,'A2',21,'B',BLUE)
 text(660,927,A['A2'].replace('|',' '),28,'M',INK,350)
 arrow(574,856,574,617,TEAL,3,15);arrow(746,617,746,856,BLUE,3,15)
 text(549,755,'Khoa, nhân sự, danh mục, hồ sơ máy,|kế hoạch kỹ thuật, biên bản nghiệm thu,|chứng từ kho và tiêu chí thống kê',23,'M',TEAL,498,'end')
 text(771,755,'Hồ sơ máy, lịch kỹ thuật, báo cáo theo khoa,|số dư và lịch sử cấp phát vật tư,|kết quả cập nhật danh mục và phân công',23,'M',BLUE,498,'start')
 finish()
# Mỗi bộ ba gồm mã đối tượng, dữ liệu gửi đến tiến trình, dữ liệu nhận từ tiến trình.
# Hai chiều luôn dùng hai mũi tên riêng. Một kho có thể được đọc hoặc ghi độc lập.
def slot(a,b,y,into,outof):
 if into and outof:
  arrow(a,y-10,b,y-10,TEAL)
  text((a+b)/2,y-30,into,22,'M',TEAL,abs(b-a)-20)
  arrow(b,y+10,a,y+10,BLUE)
  text((a+b)/2,y+29,outof,22,'M',BLUE,abs(b-a)-20)
 else:
  col=TEAL if into else BLUE
  if outof:a,b=b,a
  arrow(a,y+12,b,y+12,col)
  text((a+b)/2,y-11,into or outof,22,'M',col,abs(b-a)-20)
def lanes(tag,title,rows,level='MỨC 2'):
 heights=[max(134,103*max(len(a),len(b))+20) for _,_,a,b in rows]
 setup(tag,171+sum(heights)+64,level,title)
 for x,s in [(129,'TÁC NHÂN'),(660,'TIẾN TRÌNH'),(1191,'KHO DỮ LIỆU')]:
  text(x,132,s,19,'B',MUT)
 for x in [387,933]:text(x,132,'LUỒNG DỮ LIỆU',18,'M',MUT)
 y=162
 for (num,name,left,right),h in zip(rows,heights):
  line(26,y,1294,y,DIV,1.6)
  def centers(n):
   return [y+h/2+(i-(n-1)/2)*min((h-20)/n,145) for i in range(n)]
  l=centers(len(left));r=centers(len(right))
  ph=max(114,max(l+r)-min(l+r)+90)
  process(538,y+(h-ph)/2,244,ph,num,name)
  for cy,(a,i,o) in zip(l,left):
   actor(26,cy-43,208,86,a)
   slot(234,538,cy,i,o)
  for cy,(d,i,o) in zip(r,right):
   store(1086,cy-39,208,78,d)
   slot(1086,782,cy,i,o)
  y+=h
 line(26,y,1294,y,DIV,1.6)
 arrow(30,y+34,77,y+34,TEAL);text(88,y+33,'Dữ liệu vào tiến trình',19,'M',TEAL,220,'start')
 arrow(325,y+34,372,y+34,BLUE);text(383,y+33,'Dữ liệu ra khỏi tiến trình',19,'M',BLUE,246,'start')
 text(1294,y+33,'Các ô cùng mã biểu thị cùng một tác nhân hoặc kho dữ liệu.',19,'R',MUT,641,'end')
 finish()
overview=[
('1','Quản lý tài khoản|và phân quyền',
 [('A1','Tài khoản, vai trò, quyền','Tài khoản và nhật ký')],
 [('D1','Tài khoản và nhật ký','Tài khoản, quyền, nhật ký')]),
('2','Quản lý khoa|và nhân sự',
 [('A2','Khoa, nhân sự, phân công','Danh sách phân công')],
 [('D2','Khoa và nhân sự','Phân công theo khoa')]),
('3','Quản lý danh mục',
 [('A2','Thông tin danh mục','Danh mục đã cập nhật')],
 [('D3','Danh mục hiện có','Dữ liệu danh mục mới')]),
('4','Quản lý hồ sơ|và bàn giao máy',
 [('A2','Hồ sơ, tệp Excel, biên bản','Hồ sơ và kết quả xử lý'),('A3','Bàn giao, giờ sử dụng','Hồ sơ, giờ máy tại khoa'),('A4','Tiêu chí tra cứu máy','Hồ sơ thiết bị'),('A5','Tiêu chí tra cứu máy','Hồ sơ thiết bị')],
 [('D2','Phân công theo khoa',''),('D3','Chủng loại thiết bị',''),('D4','Hồ sơ máy, trạng thái','Hồ sơ, bàn giao, giờ máy'),('D5','Kết quả kiểm định','')]),
('5','Xử lý sự cố,|bảo trì và kiểm định',
 [('A3','Sự cố, biên bản nhận lại','Tiến độ và kết quả sửa'),('A4','Kết quả kỹ thuật, chi phí','Phiếu sửa, lịch công việc'),('A2','Kế hoạch, kết quả nghiệm thu','Hồ sơ sửa, lịch đến hạn')],
 [('D4','Máy và khoa sử dụng','Trạng thái thiết bị'),('D5','Phiếu sửa, lịch kỹ thuật','Kết quả, chi phí, bàn giao')]),
('6','Quản lý kho|và thu hồi vật tư',
 [('A2','Chứng từ, thông tin thu hồi','Tồn kho, lịch sử cấp phát'),('A4','Tiêu chí tra cứu kho','Tồn kho và lịch sử lô')],
 [('D2','Khoa nhận vật tư',''),('D3','Vật tư, đơn vị tính',''),('D6','Số dư, hạn dùng, lịch sử','Giao dịch, lô, thu hồi')]),
('7','Tổng hợp số liệu|theo khoa',
 [('A5','Khoa, loại máy, kỳ báo cáo','Hiện trạng và chi phí'),('A2','Khoa, loại máy, kỳ báo cáo','Hiện trạng và chi phí')],
 [('D4','Loại máy, khoa, trạng thái',''),('D5','Chi phí, ngày sửa chữa','')])
]
equipment=[
('4.1','Kiểm tra hồ sơ|và tệp Excel',
 [('A2','Hồ sơ hoặc tệp Excel','Dữ liệu hợp lệ, lỗi từng dòng')],
 [('D3','Danh mục chủng loại',''),('D4','Mã máy đã tồn tại','')]),
('4.2','Lưu hồ sơ và|nghiệm thu máy',
 [('A2','Hồ sơ hợp lệ, biên bản','Mã máy, kết quả nghiệm thu')],
 [('D4','Hồ sơ chờ nghiệm thu','Hồ sơ, biên bản nghiệm thu'),('D5','Kết quả kiểm định','')]),
('4.3','Bàn giao và ghi|nhật ký sử dụng',
 [('A3','Xác nhận bàn giao, số giờ','Trạng thái và nhật ký máy')],
 [('D2','Phân công theo khoa',''),('D4','Máy đã nghiệm thu','Bàn giao, nhật ký giờ máy')]),
('4.4','Tra cứu và xuất|hồ sơ thiết bị',
 [('A2','Bộ lọc thiết bị','Hồ sơ, tệp Excel'),('A3','Bộ lọc thiết bị','Máy tại khoa, tệp Excel'),('A4','Bộ lọc thiết bị','Hồ sơ, tệp Excel'),('A5','Bộ lọc thiết bị','Hồ sơ, tệp Excel')],
 [('D2','Phạm vi khoa',''),('D4','Hồ sơ và trạng thái máy','')]),
('4.5','Xóa mềm hoặc|khôi phục hồ sơ',
 [('A2','Yêu cầu xóa hoặc khôi phục','Kết quả cập nhật')],
 [('D4','Hồ sơ, tình trạng bàn giao','Trạng thái xóa, phân công'),('D5','Phiếu sửa, việc chưa đóng','')])
]
technical=[
('5.1','Ghi nhận|báo hỏng',
 [('A3','Mã máy, sự cố, ưu tiên','Mã phiếu và trạng thái')],
 [('D4','Máy và khoa sử dụng','Trạng thái báo hỏng'),('D5','Phiếu sửa đang mở','Phiếu chờ tiếp nhận')]),
('5.2','Tiếp nhận và|sửa chữa',
 [('A4','Kết quả, chi phí, lịch hẹn','Phiếu sửa, lịch hẹn'),('A3','Mã phiếu cần tra cứu','Tiến độ sửa chữa')],
 [('D5','Yêu cầu và lịch sử sửa','Kết quả từng lần, chi phí'),('D4','Tình trạng máy','Trạng thái sau xử lý')]),
('5.3','Nghiệm thu|sau sửa chữa',
 [('A2','Nhận xét và kết luận','Hồ sơ sửa cần nghiệm thu')],
 [('D5','Kết quả và người sửa','Biên bản, trạng thái phiếu')]),
('5.4','Xác nhận|bàn giao lại máy',
 [('A3','Xác nhận đã nhận lại máy','Kết quả bàn giao')],
 [('D5','Nghiệm thu, việc còn mở','Thông tin bàn giao lại'),('D4','Khoa quản lý máy','Trạng thái đang sử dụng')]),
('5.5','Theo dõi bảo trì|và kiểm định',
 [('A2','Kế hoạch, hạn bảo hành','Lịch đến hạn'),('A4','Kết quả bảo trì, kiểm định','Lịch công việc')],
 [('D4','Thiết bị theo dõi','Trạng thái sử dụng'),('D5','Kế hoạch, hạn kiểm định','Kết quả, việc khắc phục')]),
('5.6','Xác minh và|đóng việc khắc phục',
 [('A4','Nội dung xử lý, lần kiểm tra','Việc cần khắc phục'),('A2','Thông tin xác minh','Kết quả khắc phục')],
 [('D5','Việc mở, kết quả kiểm tra lại','Kết quả xác minh')])
]
stock=[
('6.1','Ghi nhận|nhập kho',
 [('A2','Chứng từ, số lô, hạn dùng','Phiếu nhập và số dư')],
 [('D3','Vật tư, đơn vị tính',''),('D6','Số dư, thông tin lô','Giao dịch nhập, lô mới')]),
('6.2','Tra cứu tồn kho|và lịch sử lô',
 [('A2','Mã vật tư, ngưỡng tồn','Tồn khả dụng, lịch sử lô'),('A4','Mã vật tư hoặc số lô','Tồn khả dụng, lịch sử lô')],
 [('D6','Số dư, hạn dùng, giao dịch','Ngưỡng tồn tối thiểu')]),
('6.3','Cấp phát vật tư|cho khoa',
 [('A2','Vật tư, số lượng, khoa nhận','Chứng từ cấp, số dư mới')],
 [('D2','Danh sách khoa',''),('D6','Lô còn hạn, tồn khả dụng','Phiếu cấp, phân bổ theo lô')]),
('6.4','Khóa lô|cần thu hồi',
 [('A2','Số lô, thông báo thu hồi','Tình trạng lô, nơi nhận')],
 [('D6','Lịch sử cấp, số dư lô','Trạng thái khóa lô')]),
('6.5','Đối chiếu vật tư|thu hồi',
 [('A2','Số thu về, lý do thiếu','Kết quả theo khoa')],
 [('D6','Số đã cấp cho từng khoa','Lượng cách ly, số còn thiếu')])
]
def interface(rows):
 return [{(id,side) for _,_,a,d in rows for id,i,o in (a if col==0 else d) for side,val in [('in',i),('out',o)] if val} for col in (0,1)]
assert set(A)=={r[0] for _,_,people,_ in overview for r in people}
assert set(D)=={r[0] for _,_,_,stores in overview for r in stores}
for pos,group in [(3,equipment),(4,technical),(5,stock)]:
 assert interface([overview[pos]])==interface(group),(pos,interface([overview[pos]]),interface(group))
context()
lanes('02-luong-du-lieu','Các tiến trình chính',overview,'MỨC 1')
lanes('03-ho-so-may','4. Quản lý hồ sơ và bàn giao máy',equipment)
lanes('04-ky-thuat','5. Xử lý sự cố, bảo trì và kiểm định',technical)
lanes('05-kho-vat-tu','6. Quản lý kho và thu hồi vật tư',stock)
for n,img in enumerate(pages):img.save(ROOT/f'xem-{n}.png')
with ZipFile(ROOT/'MedEquip-DFD-V12.zip','w',ZIP_DEFLATED) as z:
 for fname in files:z.write(ROOT/fname,fname)
 z.write(Path(__file__),'ve_dfd.py')
print('nhan nho',small)
