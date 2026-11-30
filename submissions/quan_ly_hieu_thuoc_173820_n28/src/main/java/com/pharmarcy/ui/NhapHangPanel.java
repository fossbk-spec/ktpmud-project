/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/GUIForms/JPanel.java to edit this template
 */
package com.pharmarcy.ui;

import com.pharmarcy.dao.PhieuNhapDAO;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import javax.swing.JOptionPane;
import javax.swing.table.DefaultTableModel;

/**
 *
 * @author LENOVO
 */
public class NhapHangPanel extends javax.swing.JPanel {
    private static final java.util.logging.Logger logger = java.util.logging.Logger.getLogger(NhapHangPanel.class.getName());
    private DefaultTableModel modelChiTiet;
    private int stt = 1;

    private PhieuNhapDAO phieuNhapDAO = new PhieuNhapDAO();
    private java.util.Map<String, String> mapNhaCungCap;
    /**
     * Creates new form NhapHangPanel
     */
    public NhapHangPanel() {
        initComponents();
        initCustomSetup();
    }
    
    private void initCustomSetup() {
        modelChiTiet = (DefaultTableModel) tblChiTietPhieuNhap.getModel();
        modelChiTiet.setRowCount(0);

        loadDataToComboBox();

        txtNgayLap.setText(LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
        txtHanSD.setText("dd/MM/yyyy");
        txtTongTienNhap.setEditable(false);
        txtTongTienNhap.setText("0 đ");
        txtMaPhieuNhap.addActionListener(e -> hienThiPhieuNhapCu());

        btnThemDongThuoc.addActionListener(e -> themDongThuoc());
        btnXoaDongThuoc.addActionListener(e -> xoaDongThuoc());
        btnLapPhieu.addActionListener(e -> lapPhieu());
        btnChinhSua.addActionListener(e -> capNhatPhieu());
        btnXoaPhieu.addActionListener(e -> lamMoiForm()); 
        btnLamMoi.addActionListener(e -> lamMoiForm());

        tblChiTietPhieuNhap.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting()) {
                hienThiDongDangChon();
            }
        });
        modelChiTiet.addTableModelListener(new javax.swing.event.TableModelListener() {
        @Override
        public void tableChanged(javax.swing.event.TableModelEvent e) {
            tinhTongTien();
        }
    });
    }

    private void loadDataToComboBox() {
        mapNhaCungCap = phieuNhapDAO.layDanhSachNhaCungCap();
        
        cboNhaCungCap.removeAllItems();
        cboNhaCungCap.addItem("Chọn nhà cung cấp");

        for (String tenNCC : mapNhaCungCap.keySet()) {
            cboNhaCungCap.addItem(tenNCC);
        }
    }

    private String layMaNCC(String tenNCC) {
        return mapNhaCungCap.get(tenNCC);
    }
    
    private void hienThiPhieuNhapCu() {
        String maPhieu = txtMaPhieuNhap.getText().trim();
        
        if (maPhieu.isEmpty()) {
            return;
        }

        java.util.Map<String, Object> data = phieuNhapDAO.layThongTinPhieuCu(maPhieu);

        if (data == null) {
            JOptionPane.showMessageDialog(this, "Không tìm thấy phiếu nhập có mã: " + maPhieu);
            lamMoiForm();
            txtMaPhieuNhap.setText(maPhieu); 
            return;
        }

        txtNgayLap.setText((String) data.get("ngayLap"));
        String maNCC = (String) data.get("maNCC");
        cboNhaCungCap.setSelectedItem(layTenNCC(maNCC));

        modelChiTiet.setRowCount(0); 
        
        @SuppressWarnings("unchecked")
        java.util.List<Object[]> chiTiet = (java.util.List<Object[]>) data.get("chiTiet");
        
        for (Object[] row : chiTiet) {
            modelChiTiet.addRow(row); 
        }

        capNhatSTT();
        tinhTongTien();
        
        JOptionPane.showMessageDialog(this, "Đã tải dữ liệu phiếu nhập: " + maPhieu);
    }
    private String layTenNCC(String maNCC) {
        if (maNCC == null || mapNhaCungCap == null) return "Chọn nhà cung cấp";
        
        for (java.util.Map.Entry<String, String> entry : mapNhaCungCap.entrySet()) {
            if (maNCC.equals(entry.getValue())) {
                return entry.getKey();
            }
        }
        return "Chọn nhà cung cấp";
    }

    private void themDongThuoc() {
        try {
            String maThuoc = txtMaThuoc.getText().trim();
            String tenThuoc = txtTenThuoc.getText().trim();
            String donVi = txtDonViTinh.getText().trim();
            String hanSD = txtHanSD.getText().trim();

            if (maThuoc.isEmpty() || tenThuoc.isEmpty() || donVi.isEmpty() || hanSD.isEmpty() || hanSD.equals("dd/MM/yyyy")) {
                JOptionPane.showMessageDialog(this, "Vui lòng nhập đầy đủ thông tin thuốc, bao gồm cả Hạn SD.");
                return;
            }

            int soLuong = docSoNguyenDuong(txtSoLuongNhap.getText(), "Số lượng nhập");
            long donGia = docTien(txtDonGiaNhap.getText(), "Đơn giá nhập");
            long thanhTien = soLuong * donGia;

            modelChiTiet.addRow(new Object[]{
                stt++,
                maThuoc,
                tenThuoc,
                donVi,
                soLuong,
                dinhDangTien(donGia),
                dinhDangTien(thanhTien),
                hanSD
            });

            tinhTongTien();
            xoaOThuoc();

        } catch (IllegalArgumentException ex) {
            JOptionPane.showMessageDialog(this, ex.getMessage());
        }
    }

    private void capNhatPhieu() {
        String maPhieu = txtMaPhieuNhap.getText().trim();
        String ngayLap = txtNgayLap.getText().trim();

        if (maPhieu.isEmpty() || ngayLap.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Vui lòng nhập mã phiếu hoặc gõ Enter để tải phiếu cũ lên trước khi sửa.");
            return;
        }

        if (cboNhaCungCap.getSelectedIndex() == 0) {
            JOptionPane.showMessageDialog(this, "Vui lòng chọn nhà cung cấp.");
            return;
        }

        if (modelChiTiet.getRowCount() == 0) {
            JOptionPane.showMessageDialog(this, "Phiếu nhập chưa có thuốc nào. Nếu muốn xóa phiếu, vui lòng nhấn nút Xóa.");
            return;
        }

        int confirm = JOptionPane.showConfirmDialog(
            this, 
            "Bạn có chắc muốn cập nhật thay đổi của phiếu này vào cơ sở dữ liệu không?", 
            "Xác nhận cập nhật phiếu", 
            JOptionPane.YES_NO_OPTION
        );
        
        if (confirm != JOptionPane.YES_OPTION) {
            return;
        }

        String tenNCC = (String) cboNhaCungCap.getSelectedItem();
        String maNCC = layMaNCC(tenNCC); 
        long tongTien = docTien(txtTongTienNhap.getText(), "Tổng tiền");

        boolean success = phieuNhapDAO.capNhatPhieuNhapTransaction(maPhieu, ngayLap, maNCC, tongTien, modelChiTiet);

        if (success) {
            JOptionPane.showMessageDialog(this, "Cập nhật phiếu nhập và điều chỉnh kho thuốc thành công!");
            lamMoiForm();
        } else {
            JOptionPane.showMessageDialog(this, "Lỗi! Không thể cập nhật phiếu. Vui lòng kiểm tra lại.");
        }
    }

    private void xoaDongThuoc() {
        int row = tblChiTietPhieuNhap.getSelectedRow();
        if (row == -1) {
            JOptionPane.showMessageDialog(this, "Vui lòng chọn dòng thuốc cần xóa.");
            return;
        }

        int confirm = JOptionPane.showConfirmDialog(this, "Bạn có chắc muốn xóa dòng thuốc này không?", "Xác nhận xóa", JOptionPane.YES_NO_OPTION);
        if (confirm == JOptionPane.YES_OPTION) {
            modelChiTiet.removeRow(row);
            capNhatSTT();
            tinhTongTien();
            xoaOThuoc();
        }
    }

    private void lapPhieu() {
        String maPhieu = txtMaPhieuNhap.getText().trim();
        String ngayLap = txtNgayLap.getText().trim();

        if (maPhieu.isEmpty() || ngayLap.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Vui lòng nhập mã phiếu và ngày lập.");
            return;
        }

        if (cboNhaCungCap.getSelectedIndex() == 0) {
            JOptionPane.showMessageDialog(this, "Vui lòng chọn nhà cung cấp.");
            return;
        }

        if (modelChiTiet.getRowCount() == 0) {
            JOptionPane.showMessageDialog(this, "Phiếu nhập chưa có thuốc nào.");
            return;
        }

        String tenNCC = (String) cboNhaCungCap.getSelectedItem();
        String maNCC = layMaNCC(tenNCC); 
        long tongTien = docTien(txtTongTienNhap.getText(), "Tổng tiền");

        boolean success = phieuNhapDAO.lapPhieuNhapTransaction(maPhieu, ngayLap, maNCC, tongTien, modelChiTiet);

        if (success) {
            JOptionPane.showMessageDialog(this, "Lập phiếu và thêm thuốc vào kho thành công!");
            lamMoiForm(); 
        } else {
            JOptionPane.showMessageDialog(this, "Lỗi! Vui lòng kiểm tra lại (Mã phiếu có thể bị trùng hoặc lỗi kết nối DB).");
        }
    }

    private void lamMoiForm() {
        txtMaPhieuNhap.setText("");
        txtNgayLap.setText(LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
        if (cboNhaCungCap.getItemCount() > 0) {
            cboNhaCungCap.setSelectedIndex(0);
        }
        xoaOThuoc();
        modelChiTiet.setRowCount(0);
        stt = 1;
        txtTongTienNhap.setText("0 đ");
    }

    private void xoaOThuoc() {
        txtMaThuoc.setText("");
        txtTenThuoc.setText("");
        txtDonViTinh.setText("");
        txtSoLuongNhap.setText("");
        txtDonGiaNhap.setText("");
        txtHanSD.setText("dd/MM/yyyy");
        tblChiTietPhieuNhap.clearSelection();
    }

    private void hienThiDongDangChon() {
        int row = tblChiTietPhieuNhap.getSelectedRow();
        if (row == -1) return;

        txtMaThuoc.setText(String.valueOf(modelChiTiet.getValueAt(row, 1)));
        txtTenThuoc.setText(String.valueOf(modelChiTiet.getValueAt(row, 2)));
        txtDonViTinh.setText(String.valueOf(modelChiTiet.getValueAt(row, 3)));
        txtSoLuongNhap.setText(String.valueOf(modelChiTiet.getValueAt(row, 4)));
        txtDonGiaNhap.setText(String.valueOf(modelChiTiet.getValueAt(row, 5)).replace(" đ", "").replace(".", ""));
        txtHanSD.setText(String.valueOf(modelChiTiet.getValueAt(row, 7)));
    }

    private void tinhTongTien() {
        long tongTien = 0;
        for (int i = 0; i < modelChiTiet.getRowCount(); i++) {
            String thanhTienText = String.valueOf(modelChiTiet.getValueAt(i, 6));
            tongTien += docTien(thanhTienText, "Thành tiền");
        }
        txtTongTienNhap.setText(dinhDangTien(tongTien));
    }

    private void capNhatSTT() {
        for (int i = 0; i < modelChiTiet.getRowCount(); i++) {
            modelChiTiet.setValueAt(i + 1, i, 0);
        }
        stt = modelChiTiet.getRowCount() + 1;
    }

    private int docSoNguyenDuong(String text, String tenTruong) {
        try {
            int value = Integer.parseInt(text.trim());
            if (value <= 0) throw new IllegalArgumentException(tenTruong + " phải lớn hơn 0.");
            return value;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(tenTruong + " phải là số nguyên hợp lệ.");
        }
    }

    private long docTien(String text, String tenTruong) {
        String cleaned = text.replaceAll("[^0-9]", "");
        if (cleaned.isEmpty()) throw new IllegalArgumentException(tenTruong + " không được để trống.");
        try {
            long value = Long.parseLong(cleaned);
            if (value <= 0) throw new IllegalArgumentException(tenTruong + " phải lớn hơn 0.");
            return value;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(tenTruong + " phải là số hợp lệ.");
        }
    }

    private String dinhDangTien(long value) {
        return String.format("%,d", value).replace(",", ".") + " đ";
    }
    /**
     * This method is called from within the constructor to initialize the form.
     * WARNING: Do NOT modify this code. The content of this method is always
     * regenerated by the Form Editor.
     */
    @SuppressWarnings("unchecked")
    // <editor-fold defaultstate="collapsed" desc="Generated Code">//GEN-BEGIN:initComponents
    private void initComponents() {

        jPanel2 = new javax.swing.JPanel();
        jLabel1 = new javax.swing.JLabel();
        jLabel2 = new javax.swing.JLabel();
        txtMaPhieuNhap = new javax.swing.JTextField();
        jLabel3 = new javax.swing.JLabel();
        txtNgayLap = new javax.swing.JTextField();
        jLabel4 = new javax.swing.JLabel();
        cboNhaCungCap = new javax.swing.JComboBox<>();
        jLabel6 = new javax.swing.JLabel();
        txtMaThuoc = new javax.swing.JTextField();
        jLabel7 = new javax.swing.JLabel();
        jLabel8 = new javax.swing.JLabel();
        jLabel9 = new javax.swing.JLabel();
        jLabel10 = new javax.swing.JLabel();
        txtTenThuoc = new javax.swing.JTextField();
        txtDonViTinh = new javax.swing.JTextField();
        txtSoLuongNhap = new javax.swing.JTextField();
        txtDonGiaNhap = new javax.swing.JTextField();
        btnThemDongThuoc = new javax.swing.JButton();
        btnXoaDongThuoc = new javax.swing.JButton();
        jScrollPane1 = new javax.swing.JScrollPane();
        tblChiTietPhieuNhap = new javax.swing.JTable();
        jLabel11 = new javax.swing.JLabel();
        txtTongTienNhap = new javax.swing.JTextField();
        btnLapPhieu = new javax.swing.JButton();
        btnChinhSua = new javax.swing.JButton();
        btnXoaPhieu = new javax.swing.JButton();
        btnLamMoi = new javax.swing.JButton();
        jLabel5 = new javax.swing.JLabel();
        txtHanSD = new javax.swing.JTextField();

        jPanel2.setBackground(new java.awt.Color(135, 199, 199));

        jLabel1.setFont(new java.awt.Font("Segoe UI", 1, 20)); // NOI18N
        jLabel1.setText("QUẢN LÝ NHẬP HÀNG");

        jLabel2.setText("Mã phiếu nhập:");

        txtMaPhieuNhap.addActionListener(this::txtMaPhieuNhapActionPerformed);

        jLabel3.setText("Ngày lập:");

        txtNgayLap.addActionListener(this::txtNgayLapActionPerformed);

        jLabel4.setText("Nhà cung cấp:");

        cboNhaCungCap.setModel(new javax.swing.DefaultComboBoxModel<>(new String[] { "Chọn nhà cung cấp", "NCC001 - Hoa Linh", "NCC002 - Traphaco", "NCC003 - Dược Hậu Giang" }));
        cboNhaCungCap.addActionListener(this::cboNhaCungCapActionPerformed);

        jLabel6.setText("Mã thuốc: ");

        txtMaThuoc.addActionListener(this::txtMaThuocActionPerformed);

        jLabel7.setText("Tên thuốc: ");

        jLabel8.setText("Đơn vị: ");

        jLabel9.setText("Số lượng nhập:");

        jLabel10.setText("Đơn giá nhập:");

        txtDonViTinh.addActionListener(this::txtDonViTinhActionPerformed);

        txtSoLuongNhap.addActionListener(this::txtSoLuongNhapActionPerformed);

        btnThemDongThuoc.setText("Thêm vào phiếu ");
        btnThemDongThuoc.addActionListener(this::btnThemDongThuocActionPerformed);

        btnXoaDongThuoc.setText("Xóa dòng thuốc");
        btnXoaDongThuoc.addActionListener(this::btnXoaDongThuocActionPerformed);

        tblChiTietPhieuNhap.setModel(new javax.swing.table.DefaultTableModel(
            new Object [][] {
                {null, null, null, null, null, null, null, null},
                {null, null, null, null, null, null, null, null},
                {null, null, null, null, null, null, null, null},
                {null, null, null, null, null, null, null, null}
            },
            new String [] {
                "STT", "Mã thuốc ", "Tên thuốc ", "Đơn vị ", "Số lượng nhập ", "Đơn giá ", "Thành tiền", "Hạn sử dụng"
            }
        ));
        jScrollPane1.setViewportView(tblChiTietPhieuNhap);

        jLabel11.setText("Tổng tiền:");

        txtTongTienNhap.setEditable(false);
        txtTongTienNhap.addActionListener(this::txtTongTienNhapActionPerformed);

        btnLapPhieu.setText("Lập phiếu ");

        btnChinhSua.setText("Chỉnh sửa ");
        btnChinhSua.addActionListener(this::btnChinhSuaActionPerformed);

        btnXoaPhieu.setText("Xóa");

        btnLamMoi.setText("Làm mới");
        btnLamMoi.addActionListener(this::btnLamMoiActionPerformed);

        jLabel5.setText("Hạn sử dụng:");

        javax.swing.GroupLayout jPanel2Layout = new javax.swing.GroupLayout(jPanel2);
        jPanel2.setLayout(jPanel2Layout);
        jPanel2Layout.setHorizontalGroup(
            jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(javax.swing.GroupLayout.Alignment.TRAILING, jPanel2Layout.createSequentialGroup()
                .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.TRAILING)
                    .addGroup(javax.swing.GroupLayout.Alignment.LEADING, jPanel2Layout.createSequentialGroup()
                        .addGap(20, 20, 20)
                        .addComponent(jScrollPane1))
                    .addGroup(javax.swing.GroupLayout.Alignment.LEADING, jPanel2Layout.createSequentialGroup()
                        .addGap(350, 350, 350)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
                            .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.TRAILING)
                                .addComponent(jLabel2, javax.swing.GroupLayout.PREFERRED_SIZE, 87, javax.swing.GroupLayout.PREFERRED_SIZE)
                                .addComponent(jLabel4, javax.swing.GroupLayout.PREFERRED_SIZE, 87, javax.swing.GroupLayout.PREFERRED_SIZE))
                            .addComponent(jLabel6, javax.swing.GroupLayout.PREFERRED_SIZE, 79, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel7)
                            .addComponent(jLabel8, javax.swing.GroupLayout.PREFERRED_SIZE, 60, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel9, javax.swing.GroupLayout.PREFERRED_SIZE, 87, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel10, javax.swing.GroupLayout.PREFERRED_SIZE, 87, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel5, javax.swing.GroupLayout.PREFERRED_SIZE, 78, javax.swing.GroupLayout.PREFERRED_SIZE))
                        .addGap(157, 157, 157)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
                            .addComponent(txtSoLuongNhap, javax.swing.GroupLayout.PREFERRED_SIZE, 152, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addGroup(jPanel2Layout.createSequentialGroup()
                                .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.TRAILING, false)
                                    .addComponent(cboNhaCungCap, javax.swing.GroupLayout.Alignment.LEADING, 0, 1, Short.MAX_VALUE)
                                    .addComponent(txtTenThuoc)
                                    .addComponent(txtMaThuoc)
                                    .addComponent(txtDonGiaNhap)
                                    .addComponent(txtMaPhieuNhap)
                                    .addComponent(txtHanSD, javax.swing.GroupLayout.Alignment.LEADING)
                                    .addComponent(txtDonViTinh, javax.swing.GroupLayout.PREFERRED_SIZE, 152, javax.swing.GroupLayout.PREFERRED_SIZE))
                                .addGap(45, 45, 45)
                                .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
                                    .addComponent(jLabel3, javax.swing.GroupLayout.PREFERRED_SIZE, 57, javax.swing.GroupLayout.PREFERRED_SIZE)
                                    .addComponent(jLabel1)
                                    .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.TRAILING, false)
                                        .addComponent(txtNgayLap, javax.swing.GroupLayout.Alignment.LEADING)
                                        .addComponent(btnXoaDongThuoc, javax.swing.GroupLayout.Alignment.LEADING, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
                                        .addComponent(btnThemDongThuoc, javax.swing.GroupLayout.Alignment.LEADING, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE))))))
                    .addGroup(javax.swing.GroupLayout.Alignment.LEADING, jPanel2Layout.createSequentialGroup()
                        .addGap(60, 60, 60)
                        .addComponent(jLabel11)
                        .addGap(4, 4, 4)
                        .addComponent(txtTongTienNhap, javax.swing.GroupLayout.PREFERRED_SIZE, 150, javax.swing.GroupLayout.PREFERRED_SIZE)
                        .addGap(67, 67, 67)
                        .addComponent(btnLapPhieu)
                        .addGap(18, 18, 18)
                        .addComponent(btnChinhSua)
                        .addGap(18, 18, 18)
                        .addComponent(btnXoaPhieu)
                        .addGap(18, 18, 18)
                        .addComponent(btnLamMoi)))
                .addGap(20, 20, 20))
        );
        jPanel2Layout.setVerticalGroup(
            jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(jPanel2Layout.createSequentialGroup()
                .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
                    .addGroup(jPanel2Layout.createSequentialGroup()
                        .addGap(59, 59, 59)
                        .addComponent(jLabel3)
                        .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                        .addComponent(txtNgayLap, javax.swing.GroupLayout.PREFERRED_SIZE, 31, javax.swing.GroupLayout.PREFERRED_SIZE)
                        .addGap(132, 132, 132))
                    .addGroup(jPanel2Layout.createSequentialGroup()
                        .addGap(9, 9, 9)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                            .addComponent(txtMaPhieuNhap, javax.swing.GroupLayout.PREFERRED_SIZE, 28, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel2)
                            .addComponent(jLabel1))
                        .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                            .addComponent(cboNhaCungCap, javax.swing.GroupLayout.PREFERRED_SIZE, 22, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel4))
                        .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                            .addComponent(txtMaThuoc, javax.swing.GroupLayout.PREFERRED_SIZE, 28, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel6, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE))
                        .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                            .addComponent(txtTenThuoc, javax.swing.GroupLayout.PREFERRED_SIZE, 28, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel7, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE))
                        .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                            .addComponent(jLabel8)
                            .addComponent(txtDonViTinh, javax.swing.GroupLayout.PREFERRED_SIZE, 28, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(btnThemDongThuoc))
                        .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                            .addComponent(jLabel9, javax.swing.GroupLayout.PREFERRED_SIZE, 22, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(txtSoLuongNhap, javax.swing.GroupLayout.PREFERRED_SIZE, 30, javax.swing.GroupLayout.PREFERRED_SIZE))
                        .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                        .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                            .addComponent(txtDonGiaNhap, javax.swing.GroupLayout.PREFERRED_SIZE, 32, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(jLabel10, javax.swing.GroupLayout.PREFERRED_SIZE, 30, javax.swing.GroupLayout.PREFERRED_SIZE)
                            .addComponent(btnXoaDongThuoc))))
                .addGap(6, 6, 6)
                .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                    .addComponent(txtHanSD, javax.swing.GroupLayout.PREFERRED_SIZE, 32, javax.swing.GroupLayout.PREFERRED_SIZE)
                    .addComponent(jLabel5))
                .addGap(50, 50, 50)
                .addComponent(jScrollPane1, javax.swing.GroupLayout.PREFERRED_SIZE, 259, javax.swing.GroupLayout.PREFERRED_SIZE)
                .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
                    .addGroup(jPanel2Layout.createParallelGroup(javax.swing.GroupLayout.Alignment.BASELINE)
                        .addComponent(btnLapPhieu)
                        .addComponent(btnChinhSua)
                        .addComponent(btnXoaPhieu)
                        .addComponent(btnLamMoi)
                        .addComponent(txtTongTienNhap, javax.swing.GroupLayout.PREFERRED_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.PREFERRED_SIZE))
                    .addComponent(jLabel11, javax.swing.GroupLayout.Alignment.TRAILING))
                .addContainerGap())
        );

        javax.swing.GroupLayout layout = new javax.swing.GroupLayout(this);
        this.setLayout(layout);
        layout.setHorizontalGroup(
            layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(layout.createSequentialGroup()
                .addContainerGap()
                .addComponent(jPanel2, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
                .addContainerGap())
        );
        layout.setVerticalGroup(
            layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(layout.createSequentialGroup()
                .addContainerGap()
                .addComponent(jPanel2, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
                .addContainerGap())
        );
    }// </editor-fold>//GEN-END:initComponents

    private void txtMaPhieuNhapActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtMaPhieuNhapActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_txtMaPhieuNhapActionPerformed

    private void txtNgayLapActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtNgayLapActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_txtNgayLapActionPerformed

    private void cboNhaCungCapActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_cboNhaCungCapActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_cboNhaCungCapActionPerformed

    private void txtMaThuocActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtMaThuocActionPerformed
        String maThuocTimKiem = txtMaThuoc.getText().trim();
        if (maThuocTimKiem.isEmpty()) return;

        com.pharmarcy.dao.ThuocDAO thuocDao = new com.pharmarcy.dao.ThuocDAO();
        com.pharmarcy.model.Thuoc t = thuocDao.timKiemThuoc(maThuocTimKiem);

        if (t != null) {

            txtTenThuoc.setText(t.getTenThuoc());
            txtDonViTinh.setText(t.getDonViTinh()); 
            txtDonGiaNhap.setText(String.valueOf(t.getDonGiaNhap())); 

            txtSoLuongNhap.requestFocus(); 
        } else {

            JOptionPane.showMessageDialog(this, "Không tìm thấy thuốc có mã: " + maThuocTimKiem + "\nĐây là thuốc mới, vui lòng nhập tay toàn bộ thông tin!");
            txtTenThuoc.setText("");
            txtDonViTinh.setText("");
            txtDonGiaNhap.setText("");
            txtTenThuoc.requestFocus();
        }
    }//GEN-LAST:event_txtMaThuocActionPerformed

    private void txtSoLuongNhapActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtSoLuongNhapActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_txtSoLuongNhapActionPerformed

    private void btnThemDongThuocActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_btnThemDongThuocActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_btnThemDongThuocActionPerformed

    private void btnXoaDongThuocActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_btnXoaDongThuocActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_btnXoaDongThuocActionPerformed

    private void txtTongTienNhapActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtTongTienNhapActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_txtTongTienNhapActionPerformed

    private void btnChinhSuaActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_btnChinhSuaActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_btnChinhSuaActionPerformed

    private void btnLamMoiActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_btnLamMoiActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_btnLamMoiActionPerformed

    private void txtDonViTinhActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtDonViTinhActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_txtDonViTinhActionPerformed


    // Variables declaration - do not modify//GEN-BEGIN:variables
    private javax.swing.JButton btnChinhSua;
    private javax.swing.JButton btnLamMoi;
    private javax.swing.JButton btnLapPhieu;
    private javax.swing.JButton btnThemDongThuoc;
    private javax.swing.JButton btnXoaDongThuoc;
    private javax.swing.JButton btnXoaPhieu;
    private javax.swing.JComboBox<String> cboNhaCungCap;
    private javax.swing.JLabel jLabel1;
    private javax.swing.JLabel jLabel10;
    private javax.swing.JLabel jLabel11;
    private javax.swing.JLabel jLabel2;
    private javax.swing.JLabel jLabel3;
    private javax.swing.JLabel jLabel4;
    private javax.swing.JLabel jLabel5;
    private javax.swing.JLabel jLabel6;
    private javax.swing.JLabel jLabel7;
    private javax.swing.JLabel jLabel8;
    private javax.swing.JLabel jLabel9;
    private javax.swing.JPanel jPanel2;
    private javax.swing.JScrollPane jScrollPane1;
    private javax.swing.JTable tblChiTietPhieuNhap;
    private javax.swing.JTextField txtDonGiaNhap;
    private javax.swing.JTextField txtDonViTinh;
    private javax.swing.JTextField txtHanSD;
    private javax.swing.JTextField txtMaPhieuNhap;
    private javax.swing.JTextField txtMaThuoc;
    private javax.swing.JTextField txtNgayLap;
    private javax.swing.JTextField txtSoLuongNhap;
    private javax.swing.JTextField txtTenThuoc;
    private javax.swing.JTextField txtTongTienNhap;
    // End of variables declaration//GEN-END:variables
}
