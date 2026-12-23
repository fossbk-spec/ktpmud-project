"""Rebuild the report's functional, Use Case, data-flow and database diagrams."""
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
import pypdfium2 as pdf
import io,math,os
out=Path(__file__).resolve().parent
for name,fn in [('R','arial.ttf'),('B','arialbd.ttf')]:
 fm.registerFont(TTFont(name,str(Path(os.environ['WINDIR'])/'Fonts'/fn)))
ink='#18252c'
def begin(name,h):
 global c,H,F,B
 B=io.BytesIO();F=name;H=h;c=Canvas(B,pagesize=(1000,H));c.setStrokeColor(ink);c.setLineWidth(1.7);c.setLineJoin(1);c.setLineCap(1)
def finish():
 c.showPage();c.save()
 d=pdf.PdfDocument(B.getvalue());d[0].render(scale=2.6).to_pil().save(out/(F+'.png'));d.close()
def text(x,y,s,sz=21,b=False,w=1000,left=False):
 f='B' if b else 'R';a=s.split('|');sz=min([sz]+[w*sz/max(fm.stringWidth(t,f,sz),1) for t in a]);c.setFont(f,sz);c.setFillColor(ink)
 for i,t in enumerate(a):
  yy=H-y+((len(a)-1)*.5-i)*sz*1.13-sz*.34
  (c.drawString if left else c.drawCentredString)(x,yy,t)
def line(*points):
 for (x,y),(u,v) in zip(points,points[1:]):c.line(x,H-y,u,H-v)
def arrow(*points):
 line(*points);x,y=points[-1];a,b=points[-2];z=math.atan2(y-b,x-a)
 for t in [z+.43,z-.43]:line((x,y),(x-10*math.cos(t),y-10*math.sin(t)))
def box(x,y,w,h,s,b=False,sz=21,oval=False):
 c.setFillColor('#eff3f4' if b else '#ffffff')
 if oval:c.ellipse(x-w/2,H-y-h/2,x+w/2,H-y+h/2,fill=1)
 else:c.roundRect(x-w/2,H-y-h/2,w,h,8,fill=1)
 text(x,y,s,sz,b,w-(30 if oval else 14))
def actor(x,y,s):
 c.circle(x,H-y+26,10);line((x,y-16),(x,y+10));line((x-18,y-7),(x+18,y-7));line((x-16,y+31),(x,y+10),(x+16,y+31))
 text(x,y+58,s,20,True,162 if s==M else 190)
A='Quản trị|hệ thống';M='Quản lý|phòng vật tư';S='Nhân viên|khoa';T='Kỹ thuật|viên';D='Ban|giám đốc';U='Người dùng'
def tree():
 begin('chuc-nang',1084)
 box(500,39,580,64,'HỆ THỐNG QUẢN LÝ THIẾT BỊ Y TẾ',True,25)
 line((500,71),(500,106));line((14,106),(875,106));line((14,106),(14,600),(827,600))
 for idx,(head,items) in enumerate([
 ('Tài khoản|và quyền',['Đăng nhập,|đăng xuất','Quản lý phiên','Quản lý|tài khoản','Phân quyền','Xem nhật ký']),
 ('Khoa phòng|và nhân sự',['Khai báo khoa','Cập nhật|thông tin khoa','Phân công|nhân sự','Theo dõi thời|gian công tác','Giới hạn dữ liệu|theo khoa']),
 ('Danh mục|dùng chung',['Nhóm thiết bị','Chủng loại máy','Đơn vị tính','Nhà cung cấp|và dự án','Loại vật tư']),
 ('Hồ sơ|thiết bị',['Tạo, sửa hồ sơ','Nhập, xuất Excel','Nghiệm thu|và nhận máy','Phân công và|ghi giờ sử dụng','Xóa mềm|và khôi phục']),
 ('Kỹ thuật và sửa chữa',['Báo hỏng, tiếp nhận','Sửa chữa, hẹn xử lý','Nghiệm thu và trả máy','Bảo hành, bảo trì','Kiểm định, khắc phục']),
 ('Kho vật tư',['Nhập kho theo lô','Kiểm tra tồn khả dụng','Cấp phát cho khoa','Truy xuất chứng từ','Thu hồi và đối chiếu']),
 ('Tổng quan và tra cứu',['Tổng quan theo vai trò','Tìm máy theo mã, tên','So sánh giữa các khoa','Xem từng loại máy','Tổng hợp chi phí sửa'])]):
  top=idx<4;x=[144,388,632,875,180,504,827][idx];w=222 if top else 295;y=106 if top else 600
  line((x,y),(x,y+30));box(x,y+66,w,72,head,True,22)
  a=x-w/2+9
  line((a,y+102),(a,y+442))
  for j,t in enumerate(items):
   v=y+154+j*72;arrow((a,v),(a+22,v));box(x+16,v,w-32,59,t,False,20.5)
 finish()
tree()
def uc(name,roles,items,gap=92):
 h=max((len(items)-1)*gap+92,max(len(vals) for vals in roles)*135)
 begin(name,h)
 ys=[h/2+(k-(len(items)-1)/2)*gap for k in range(len(items))]
 for side,group in enumerate(roles):
  for i,(r,links) in enumerate(group):
   x=900 if side else 100;y=h*(i+.5)/len(group)-20
   actor(x,y,r)
   for j in links:line((x+(-35 if side else 35),y),(717.5 if side else 282.5,ys[j-1]))
 for y,s in zip(ys,items):box(500,y,435,76,s,False,23,True)
 finish()
begin('tong-quat',798)
c.setLineWidth(1.75)
c.setStrokeColor('#879AA3')
c.roundRect(204,H-788,592,776,7,fill=0)
c.setStrokeColor(ink)
text(500,34,'MedEquip',23,True,380)
cases=[
 'Quản lý tài khoản và phân quyền',
 'Xem tình trạng và chi phí theo khoa',
 'Tra cứu và xuất danh sách Excel',
 'Nhập hồ sơ máy từ Excel',
 'Xóa mềm và khôi phục hồ sơ máy',
 'Nhập kho và cấp phát cho khoa',
 'Thu hồi và đối chiếu vật tư theo lô',
 'Tra cứu tồn kho và lịch sử lô',
 'Theo dõi bảo trì và kiểm định',
 'Nghiệm thu máy mới và sau sửa',
 'Tiếp nhận và ghi kết quả sửa chữa',
 'Báo hỏng và nhận lại máy sau sửa',
 'Nhận máy mới và ghi giờ sử dụng']
def ypos(i):return 78+56*i
for x,y,s,uses in [(89,70,'Quản trị|hệ thống',[0]),(89,365,'Quản lý|phòng vật tư',range(1,10)),(908,166,'Ban giám đốc',[1,2]),(908,561,'Kỹ thuật viên',[7,8,10]),(908,689,'Nhân viên khoa',[11,12])]:
 actor(x,y,s)
 for i in uses:
  sign=1 if x<500 else -1
  line((x+sign*19,y-7),(500-sign*258,ypos(i)))
for i,s in enumerate(cases):
 box(500,ypos(i),516,49,s,False,22,True)
finish()

uc('uc2',([(M,[1,2,3,4]),(S,[2,3,4])],[(D,[1,2,3,4]),(T,[2,3,4])]),['So sánh tình trạng các khoa','Tìm máy theo mã hoặc tên','Xem hồ sơ và lịch sử','Xuất danh sách theo quyền'])
uc('uc3',([(M,[1,2,3,4,6])],[(S,[5,6])]),['Khai báo danh mục','Lập hồ sơ thiết bị','Nghiệm thu độc lập','Phân công vận hành','Xác nhận nhận máy','Ghi nhật ký sử dụng'],82)
uc('uc4',([(S,[1,2,3,4])],[]),['Chọn máy thuộc khoa','Mô tả sự cố','Chọn mức độ ưu tiên','Gửi yêu cầu sửa chữa'])
uc('uc5',([(T,[1,2,3])],[(M,[4]),(S,[5])]),['Tiếp nhận yêu cầu','Ghi kết quả và chi phí','Hẹn xử lý tiếp','Nghiệm thu sau sửa chữa','Xác nhận nhận lại máy'])
uc('uc6',([(T,[1,2,3,4,5])],[(M,[1,2,3,4,5])]),['Theo dõi lịch đến hạn','Ghi kết quả bảo trì','Ghi kết quả kiểm định','Nhận việc khắc phục','Xác minh và đóng việc'])
uc('uc8',([(M,[1,2,3,4,5])],[(T,[3,4])]),['Nhập vật tư theo lô','Cấp phát cho khoa','Xem số dư khả dụng','Truy xuất lô theo chứng từ','Khóa lô và đối chiếu thu hồi'])
uc('may',([(M,[1,2,3,4,5])],[(S,[3]),(D,[3]),(T,[3])]),['Nhập máy từ tệp Excel','Kiểm tra và xác nhận dữ liệu','Xuất danh sách theo bộ lọc','Xóa mềm và xem lại máy','Khôi phục hồ sơ đã xóa'])
def flows(name,rows,process=False):
 gap=87 if name in ['dfd2','dfd3','dfd4'] else 100
 begin(name,len(rows)*gap+6)
 for i,(a,b,d,e,f) in enumerate(rows):
  y=gap/2+3+i*gap
  box(119,y,226,76,a,False,21);box(881,y,226,76,f,False,21)
  box(500,y,272,75,d,False,21,True)
  arrow((232,y),(364,y));arrow((636,y),(768,y));text(298,y-20,b,18,False,124);text(702,y-20,e,18,False,124)
 finish()
flows('vai-tro',[(A,'Thiết lập','Tài khoản, vai trò','Xác định','Quyền truy cập'),(M,'Lập hồ sơ','Nghiệm thu máy','Bàn giao','Khoa sử dụng'),(S,'Báo hỏng','Yêu cầu sửa chữa','Chuyển tới',T),(T,'Ghi nhận','Kết quả sửa chữa','Nghiệm thu',M),(D,'Chọn khoa','Bảng tổng quan','Hiển thị','Hiện trạng,|chi phí sửa')])
def er(name,tables,links):
 begin(name,820)
 def pos(i):return 150+350*(i%3),126+284*(i//3)
 for a,b,k in links:
  x,y=pos(a);u,v=pos(b)
  if y==v:
   l,r=sorted([x,u]);line((l+141,y),(r-141,y))
   text((x+u)/2,y-18,k if x<u else ('0..1 : 1' if k=='1 : 0..1' else 'N : 1'),17,True,62)
  elif x==u:
   if y>v: y,v=v,y;k='N : 1'
   line((x,y+116),(u,v-116));text(x+41,y+(158 if name=='erd-may' and a==1 else 142),k,18,True,77)
  else:
   line((x,y+116),(x,y+141),(u,y+141),(u,v-116));text(u+39,y+127,k,18,True,65)
 for i,t in enumerate(tables):
  x,y=pos(i);n,*fields=t.split(';')
  c.setFillColor('white');c.rect(x-141,H-y-116,282,232,fill=1)
  c.setFillColor('#e8edef');c.rect(x-141,H-y+71,282,45,fill=1);text(x,y-93,n,20,True,271)
  for j,f in enumerate(fields):
   key,_,attr=f.partition(' ');text(x-111,y-51+j*33,key.replace('–',''),17,True,52);text(x-77,y-51+j*33,attr,19,False,210,True)
 finish()
er('erd-may',[
 'departments;PK id;– code;– name;FK manager_user_id',
 'equipments;PK id;FK department_id;FK device_id;– code;– archived_at',
 'devices;PK id;FK category_id;– code;– name',
 'equipment_usage;PK/FK equipment_id;PK used_on;FK department_id;– planned_hours;– used_hours',
 'repair_requests;PK id;FK equipment_id;FK requested_by_user_id;– issue_description;– status',
 'equipment_inspections;PK id;FK equipment_id;– inspection_date;– next_inspection_date;– result',
 'users;PK id;– username;– display_name;– is_active',
 'repairs;PK id;FK repair_request_id;FK equipment_id;FK performed_by_user_id;– review_result',
 'corrective_actions;PK id;FK equipment_id;FK inspection_id;FK assignee_id;– resolved_at'],
 [(0,1,'1 : N'),(2,1,'1 : N'),(1,3,'1 : N'),(1,5,'1 : N'),(1,4,'1 : N'),(4,7,'1 : N'),(6,7,'1 : N'),(5,8,'1 : 0..1')])
er('erd-kho',[
 'supplies_inventory;PK id;FK supply_category_id;– quantity_in_stock;– min_required_quantity;– version',
 'supply_categories;PK id;– code;– name;FK unit_id',
 'stock_lots;PK id;FK supply_category_id;– lot_number;– expiry_date;– remaining',
 'supply_allocations;PK id;FK supply_category_id;FK department_id;– allocated_quantity;– allocated_date',
 'stock_movements;PK id;FK supply_category_id;FK allocation_id;– quantity;– balance_after',
 'stock_movement_lots;PK id;FK movement_id;FK lot_id;– quantity',
 'departments;PK id;– code;– name',
 'users;PK id;– username;– display_name',
 'stock_recall_responses;PK/FK movement_lot_id;– returned;– not_returned;FK recorded_by;– recorded_at'],
 [(1,0,'1 : 0..1'),(3,4,'0..1 : 0..1'),(6,3,'1 : N'),(1,2,'1 : N'),(1,4,'1 : N'),(2,5,'1 : N'),(4,5,'1 : N'),(5,8,'1 : 0..1'),(7,8,'1 : N')])
begin('sua',391)
for i,(a,b,f) in enumerate([('Khoa báo hỏng','Kỹ thuật viên|tiếp nhận','Ghi kết quả và chi phí'),('Chưa phục hồi','Chờ linh kiện hoặc|đơn vị bên ngoài','Hẹn xử lý tiếp|trên cùng phiếu'),('Không thể sửa','Kết thúc phiếu,|giữ máy ở trạng thái hỏng','Lưu lịch sử sửa chữa'),('Đã phục hồi','Nghiệm thu độc lập','Khoa nhận lại máy|sau khi nghiệm thu đạt')]):
 y=49+i*97
 for x,s in zip([151,500,849],[a,b,f]):box(x,y,290,77,s,x==151,21)
 arrow((296,y),(355,y));arrow((645,y),(704,y))
finish()

begin('us33',308)
for i,(r,s,z) in enumerate([('Nhập từ khóa','Máy thở','Hệ thống chỉ gợi ý máy|thuộc phạm vi được xem.'),('Chọn một kết quả','CC-MT-07','Danh sách hiển thị dữ liệu|của máy được chọn.'),('Bỏ lựa chọn','Nhấn dấu ×','Hệ thống bỏ bộ lọc|theo mã máy.')]):
 x=[153,500,847][i];box(x,57,289,77,r,True,23);line((x,96),(x,118));box(x,158,289,76,s,False,22);text(x,248,z,21,False,298)
for x in [298,645]:arrow((x,57),(x+57,57))
finish()
