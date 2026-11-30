/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/GUIForms/JPanel.java to edit this template
 */
package com.pharmarcy.ui;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.table.DefaultTableModel;
import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.util.LinkedHashMap;
import java.util.Map;
/**
 *
 * @author ADMIN
 */
public class BaoCaoThongKeView extends javax.swing.JPanel {

    private DefaultTableModel modelBaoCao;
    private SimpleChartPanel chartPanel;

    public BaoCaoThongKeView() {
        initComponents();
        setupBaoCaoThongKeHeThong();
    }

    private void setupBaoCaoThongKeHeThong() {
        modelBaoCao = new DefaultTableModel(new Object[]{"Mục báo cáo", "Giá trị"}, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };
        tblBaoCaoDoanhThu.setModel(modelBaoCao);

        chartPanel = new SimpleChartPanel();
        pnlBieuDo.setLayout(new java.awt.BorderLayout());
        pnlBieuDo.removeAll();
        pnlBieuDo.add(chartPanel, java.awt.BorderLayout.CENTER);
        pnlBieuDo.revalidate();
        pnlBieuDo.repaint();

        hienThiBaoCaoVaBieuDo();
    }

    private String chuyenDoiDinhDangNgay(String ngayNhap) {
        try {
            ngayNhap = ngayNhap.replace("-", "/");
            String[] parts = ngayNhap.split("/");
            return parts[2] + "-" + parts[1] + "-" + parts[0];
        } catch (Exception e) {
            return null; 
        }
    }
    
    private void hienThiBaoCaoVaBieuDo() {
        String tuNgayStr = txtTuNgay.getText().trim();
        String denNgayStr = txtDenNgay.getText().trim();

        String tuNgaySQL = chuyenDoiDinhDangNgay(tuNgayStr);
        String denNgaySQL = chuyenDoiDinhDangNgay(denNgayStr);

        if (tuNgaySQL == null || denNgaySQL == null) {
            javax.swing.JOptionPane.showMessageDialog(this, "Vui lòng nhập ngày dạng dd/mm/yyyy (Ví dụ: 01/05/2026)");
            return;
        }

        com.pharmarcy.dao.ThongKeDAO dao = new com.pharmarcy.dao.ThongKeDAO();
        long tongDoanhThu = dao.layDoanhThuTheoKhoang(tuNgaySQL, denNgaySQL);
        long tongChi = dao.layTongChiTheoKhoang(tuNgaySQL, denNgaySQL);
        long loiNhuan = tongDoanhThu - tongChi;

        modelBaoCao.setRowCount(0);
        modelBaoCao.addRow(new Object[]{"Kỳ báo cáo", tuNgayStr + " -> " + denNgayStr});
        modelBaoCao.addRow(new Object[]{"Tổng doanh thu", dinhDangTien(tongDoanhThu)});
        modelBaoCao.addRow(new Object[]{"Tổng chi phí nhập", dinhDangTien(tongChi)});
        modelBaoCao.addRow(new Object[]{"Lợi nhuận ròng", dinhDangTien(loiNhuan)});

        Map<String, Long> dataBieuDo = dao.layDuLieuBieuDoTheoKhoang(tuNgaySQL, denNgaySQL);
        if (dataBieuDo.isEmpty()) {
            dataBieuDo.put("Không có số liệu", 0L);
        }
        chartPanel.setData(dataBieuDo);
        chartPanel.repaint(); 
    }

    private String dinhDangTien(long value) {
        //return String.format("%,d", value).replace(",", ".") + " đ";
        return String.valueOf(value);
    }

    private class SimpleChartPanel extends JPanel {
        private Map<String, Long> data = new LinkedHashMap<>();

        public void setData(Map<String, Long> data) {
            this.data = data;
        }

        @Override
        protected void paintComponent(Graphics g) {
            super.paintComponent(g);
            Graphics2D g2 = (Graphics2D) g;
            g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

            int w = getWidth();
            int h = getHeight();

            g2.setColor(new Color(135, 199, 199));
            g2.fillRect(0, 0, w, h);

            g2.setColor(Color.BLACK);
            g2.setFont(new Font("Arial", Font.BOLD, 24));
            g2.drawString("Biểu Đồ Doanh Thu", w / 2 - 100, 40);

            if (data == null || data.isEmpty()) {
                g2.setFont(new Font("Arial", Font.PLAIN, 14));
                g2.drawString("Chưa có dữ liệu", w / 2 - 50, h / 2);
                return;
            }

            int left = 50;
            int bottom = 60;
            int top = 80;
            int chartHeight = h - top - bottom;
            int chartWidth = w - 100;

            g2.setColor(Color.WHITE);
            g2.drawLine(left, top, left, top + chartHeight);
            g2.drawLine(left, top + chartHeight, left + chartWidth, top + chartHeight);

            long max = 0;
            for (long v : data.values()) {
                if (v > max) max = v;
            }
            if (max == 0) max = 1;

            int count = data.size();
            int gap = 20;

            int computedWidth = (chartWidth - gap * (count + 1)) / count;

            int barWidth = Math.max(25, Math.min(computedWidth, 80));

            int totalWidthOfBars = (barWidth + gap) * count;

            int offset = (chartWidth - totalWidthOfBars) / 2;
            
            int i = 0;
            for (Map.Entry<String, Long> entry : data.entrySet()) {
                String label = entry.getKey();
                long value = entry.getValue();

                int barHeight = (int) ((double) value / max * (chartHeight - 40));
                int x = left + offset + i * (barWidth + gap);
                int y = top + chartHeight - barHeight;

                g2.setColor(Color.WHITE);
                g2.fillRect(x, y, barWidth, barHeight);

                g2.setColor(Color.BLACK);
                g2.drawRect(x, y, barWidth, barHeight);

                g2.setFont(new Font("Arial", Font.PLAIN, 11));
                g2.drawString(label, x, top + chartHeight + 20);

                String shortMoney = String.valueOf(value / 1000) + "k";
                g2.drawString(shortMoney, x, y - 5);

                i++;
            }
        }
    }
    /**
     * This method is called from within the constructor to initialize the form.
     * WARNING: Do NOT modify this code. The content of this method is always
     * regenerated by the Form Editor.
     */
    @SuppressWarnings("unchecked")
    // <editor-fold defaultstate="collapsed" desc="Generated Code">//GEN-BEGIN:initComponents
    private void initComponents() {

        jScrollPane1 = new javax.swing.JScrollPane();
        jTable1 = new javax.swing.JTable();
        pnlBaoCaoDoanhThu = new javax.swing.JPanel();
        jScrollPane2 = new javax.swing.JScrollPane();
        tblBaoCaoDoanhThu = new javax.swing.JTable();
        pnlBieuDo = new javax.swing.JPanel();
        lblBieuDo = new javax.swing.JLabel();
        jPanel1 = new javax.swing.JPanel();
        jLabel2 = new javax.swing.JLabel();
        txtTuNgay = new javax.swing.JTextField();
        jLabel1 = new javax.swing.JLabel();
        txtDenNgay = new javax.swing.JTextField();
        jPanel2 = new javax.swing.JPanel();
        btnBaoCaoDoanhThu = new javax.swing.JButton();

        jTable1.setModel(new javax.swing.table.DefaultTableModel(
            new Object [][] {
                {null, null, null, null},
                {null, null, null, null},
                {null, null, null, null},
                {null, null, null, null}
            },
            new String [] {
                "Title 1", "Title 2", "Title 3", "Title 4"
            }
        ));
        jScrollPane1.setViewportView(jTable1);

        pnlBaoCaoDoanhThu.setBackground(new java.awt.Color(135, 199, 199));

        tblBaoCaoDoanhThu.setModel(new javax.swing.table.DefaultTableModel(
            new Object [][] {
                {null, null},
                {null, null},
                {null, null},
                {null, null}
            },
            new String [] {
                "Mục", "Giá trị"
            }
        ));
        jScrollPane2.setViewportView(tblBaoCaoDoanhThu);

        javax.swing.GroupLayout pnlBaoCaoDoanhThuLayout = new javax.swing.GroupLayout(pnlBaoCaoDoanhThu);
        pnlBaoCaoDoanhThu.setLayout(pnlBaoCaoDoanhThuLayout);
        pnlBaoCaoDoanhThuLayout.setHorizontalGroup(
            pnlBaoCaoDoanhThuLayout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(pnlBaoCaoDoanhThuLayout.createSequentialGroup()
                .addContainerGap()
                .addComponent(jScrollPane2, javax.swing.GroupLayout.DEFAULT_SIZE, 388, Short.MAX_VALUE)
                .addContainerGap())
        );
        pnlBaoCaoDoanhThuLayout.setVerticalGroup(
            pnlBaoCaoDoanhThuLayout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(pnlBaoCaoDoanhThuLayout.createSequentialGroup()
                .addContainerGap()
                .addComponent(jScrollPane2, javax.swing.GroupLayout.DEFAULT_SIZE, 150, Short.MAX_VALUE)
                .addGap(6, 6, 6))
        );

        pnlBieuDo.setBackground(new java.awt.Color(135, 199, 199));

        lblBieuDo.setFont(new java.awt.Font("Segoe UI", 1, 24)); // NOI18N
        lblBieuDo.setForeground(new java.awt.Color(255, 255, 255));
        lblBieuDo.setText("Biểu Đồ");

        javax.swing.GroupLayout pnlBieuDoLayout = new javax.swing.GroupLayout(pnlBieuDo);
        pnlBieuDo.setLayout(pnlBieuDoLayout);
        pnlBieuDoLayout.setHorizontalGroup(
            pnlBieuDoLayout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(javax.swing.GroupLayout.Alignment.TRAILING, pnlBieuDoLayout.createSequentialGroup()
                .addContainerGap(javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
                .addComponent(lblBieuDo)
                .addContainerGap(javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE))
        );
        pnlBieuDoLayout.setVerticalGroup(
            pnlBieuDoLayout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(pnlBieuDoLayout.createSequentialGroup()
                .addContainerGap()
                .addComponent(lblBieuDo, javax.swing.GroupLayout.PREFERRED_SIZE, 30, javax.swing.GroupLayout.PREFERRED_SIZE)
                .addContainerGap(239, Short.MAX_VALUE))
        );

        jLabel2.setText("Từ ngày:");
        jPanel1.add(jLabel2);

        txtTuNgay.setText("01-01-1999");
        txtTuNgay.addActionListener(this::txtTuNgayActionPerformed);
        jPanel1.add(txtTuNgay);

        jLabel1.setText("Đến ngày:");
        jPanel1.add(jLabel1);

        txtDenNgay.setText("01-01-1999");
        txtDenNgay.setToolTipText("1999");
        txtDenNgay.addActionListener(this::txtDenNgayActionPerformed);
        jPanel1.add(txtDenNgay);

        btnBaoCaoDoanhThu.setBackground(new java.awt.Color(0, 60, 60));
        btnBaoCaoDoanhThu.setForeground(new java.awt.Color(255, 255, 255));
        btnBaoCaoDoanhThu.setText("Báo cáo doanh thu");
        btnBaoCaoDoanhThu.addActionListener(this::btnBaoCaoDoanhThuActionPerformed);
        jPanel2.add(btnBaoCaoDoanhThu);

        javax.swing.GroupLayout layout = new javax.swing.GroupLayout(this);
        this.setLayout(layout);
        layout.setHorizontalGroup(
            layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addComponent(jPanel1, javax.swing.GroupLayout.Alignment.TRAILING, javax.swing.GroupLayout.DEFAULT_SIZE, 793, Short.MAX_VALUE)
            .addComponent(jPanel2, javax.swing.GroupLayout.Alignment.TRAILING, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
            .addGroup(javax.swing.GroupLayout.Alignment.TRAILING, layout.createSequentialGroup()
                .addGap(57, 57, 57)
                .addComponent(pnlBieuDo, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
                .addGap(57, 57, 57))
            .addGroup(javax.swing.GroupLayout.Alignment.TRAILING, layout.createSequentialGroup()
                .addContainerGap(javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
                .addComponent(pnlBaoCaoDoanhThu, javax.swing.GroupLayout.PREFERRED_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.PREFERRED_SIZE)
                .addContainerGap(javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE))
        );
        layout.setVerticalGroup(
            layout.createParallelGroup(javax.swing.GroupLayout.Alignment.LEADING)
            .addGroup(layout.createSequentialGroup()
                .addGap(29, 29, 29)
                .addComponent(jPanel2, javax.swing.GroupLayout.PREFERRED_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.PREFERRED_SIZE)
                .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.UNRELATED)
                .addComponent(jPanel1, javax.swing.GroupLayout.PREFERRED_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.PREFERRED_SIZE)
                .addPreferredGap(javax.swing.LayoutStyle.ComponentPlacement.RELATED)
                .addComponent(pnlBaoCaoDoanhThu, javax.swing.GroupLayout.PREFERRED_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.PREFERRED_SIZE)
                .addGap(18, 18, 18)
                .addComponent(pnlBieuDo, javax.swing.GroupLayout.DEFAULT_SIZE, javax.swing.GroupLayout.DEFAULT_SIZE, Short.MAX_VALUE)
                .addGap(57, 57, 57))
        );
    }// </editor-fold>//GEN-END:initComponents

    private void btnBaoCaoDoanhThuActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_btnBaoCaoDoanhThuActionPerformed
        hienThiBaoCaoVaBieuDo();
    }//GEN-LAST:event_btnBaoCaoDoanhThuActionPerformed

    private void txtTuNgayActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtTuNgayActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_txtTuNgayActionPerformed

    private void txtDenNgayActionPerformed(java.awt.event.ActionEvent evt) {//GEN-FIRST:event_txtDenNgayActionPerformed
        // TODO add your handling code here:
    }//GEN-LAST:event_txtDenNgayActionPerformed


    // Variables declaration - do not modify//GEN-BEGIN:variables
    private javax.swing.JButton btnBaoCaoDoanhThu;
    private javax.swing.JLabel jLabel1;
    private javax.swing.JLabel jLabel2;
    private javax.swing.JPanel jPanel1;
    private javax.swing.JPanel jPanel2;
    private javax.swing.JScrollPane jScrollPane1;
    private javax.swing.JScrollPane jScrollPane2;
    private javax.swing.JTable jTable1;
    private javax.swing.JLabel lblBieuDo;
    private javax.swing.JPanel pnlBaoCaoDoanhThu;
    private javax.swing.JPanel pnlBieuDo;
    private javax.swing.JTable tblBaoCaoDoanhThu;
    private javax.swing.JTextField txtDenNgay;
    private javax.swing.JTextField txtTuNgay;
    // End of variables declaration//GEN-END:variables
}
