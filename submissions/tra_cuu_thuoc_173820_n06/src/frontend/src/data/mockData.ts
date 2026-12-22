import type { Medicine } from '../types'
// Dữ liệu minh họa giao diện, không phải dữ liệu y khoa để sử dụng thực tế.
export const mockMedicines:Medicine[]=[
 {id:101,name:'Paracetamol 500 mg',strength:'500 mg',dosage_form:'Viên nén',manufacturer:'Dữ liệu minh họa',active_ingredient:'Paracetamol',indication:'Minh họa: giảm đau, hạ sốt.',contraindication:'Minh họa: quá mẫn với thành phần.',side_effect:'Minh họa: có thể có phản ứng bất lợi.',warning:'Không dùng dữ liệu minh họa để quyết định điều trị.'},
 {id:102,name:'Amoxicillin 500 mg',strength:'500 mg',dosage_form:'Viên nang',manufacturer:'Dữ liệu minh họa',active_ingredient:'Amoxicillin',indication:'Minh họa thông tin chỉ định.',contraindication:'Minh họa: tiền sử dị ứng beta-lactam.',side_effect:'Minh họa: rối loạn tiêu hóa, phát ban.',warning:'Cần đối chiếu thông tin từ nguồn chính thức.'},
 {id:103,name:'Vitamin C 500 mg',strength:'500 mg',dosage_form:'Viên nén',manufacturer:'Dữ liệu minh họa',active_ingredient:'Acid ascorbic',indication:'Minh họa thông tin thuốc.',contraindication:'Chưa có thông tin minh họa.',side_effect:'Chưa có thông tin minh họa.',warning:'Dữ liệu mẫu không phải khuyến cáo dùng thuốc.'}
]
