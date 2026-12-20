/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.pharmarcy.dao;

import com.pharmarcy.utils.DatabaseConnect;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 *
 * @author LENOVO
 */
public class PhieuNhapDAO {
    private String formatNgaySQL(String ngayVN) {
        if (ngayVN == null || ngayVN.isEmpty() || ngayVN.equals("dd/MM/yyyy")) return null;
        try {
            ngayVN = ngayVN.replace("-", "/");
            String[] parts = ngayVN.split("/");
            return parts[2] + "-" + parts[1] + "-" + parts[0];
        } catch (Exception e) {
            return null;
        }
    }

    public boolean lapPhieuNhapTransaction(String maPhieu, String ngayLap, String maNCC, long tongTien, javax.swing.table.DefaultTableModel modelChiTiet) {
        Connection conn = null;
        try {
            conn = DatabaseConnect.getConnection();
            conn.setAutoCommit(false);
            
            String sqlPhieu = "INSERT INTO PhieuNhap (maPhieuNhap, ngayLap, maNhaCungCap, tongTien) VALUES (?, ?, ?, ?)";
            PreparedStatement psPhieu = conn.prepareStatement(sqlPhieu);
            psPhieu.setString(1, maPhieu);
            psPhieu.setString(2, formatNgaySQL(ngayLap)); 

            if (maNCC != null && !maNCC.isEmpty()) {
                psPhieu.setString(3, maNCC);
            } else {
                psPhieu.setNull(3, java.sql.Types.NVARCHAR);
            }
            psPhieu.setLong(4, tongTien);
            psPhieu.executeUpdate();

            String sqlChiTiet = "INSERT INTO ChiTietPhieuNhap (maPhieuNhap, maThuoc, soLuongNhap, thanhTien) VALUES (?, ?, ?, ?)";
            String sqlUpdateKho = "UPDATE Thuoc SET soLuongTon = soLuongTon + ?, hanSD = ?, donGiaNhap = ? WHERE maThuoc = ?";
            
            PreparedStatement psChiTiet = conn.prepareStatement(sqlChiTiet);
            PreparedStatement psUpdateKho = conn.prepareStatement(sqlUpdateKho);

            for (int i = 0; i < modelChiTiet.getRowCount(); i++) {
                String maThuoc = String.valueOf(modelChiTiet.getValueAt(i, 1));
                int soLuong = Integer.parseInt(String.valueOf(modelChiTiet.getValueAt(i, 4)));
                
                long donGia = Long.parseLong(String.valueOf(modelChiTiet.getValueAt(i, 5)).replaceAll("[^0-9]", ""));
                long thanhTien = Long.parseLong(String.valueOf(modelChiTiet.getValueAt(i, 6)).replaceAll("[^0-9]", ""));
                String hanSD = formatNgaySQL(String.valueOf(modelChiTiet.getValueAt(i, 7)));

                psChiTiet.setString(1, maPhieu);
                psChiTiet.setString(2, maThuoc);
                psChiTiet.setInt(3, soLuong);
                psChiTiet.setLong(4, thanhTien);
                psChiTiet.executeUpdate();

                psUpdateKho.setInt(1, soLuong);
                if (hanSD != null) {
                    psUpdateKho.setString(2, hanSD);
                } else {
                    psUpdateKho.setNull(2, java.sql.Types.DATE);
                }
                psUpdateKho.setLong(3, donGia);
                psUpdateKho.setString(4, maThuoc);
                psUpdateKho.executeUpdate();
            }

            conn.commit(); 
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            try {
                if (conn != null) conn.rollback(); 
            } catch (Exception ex) { 
                ex.printStackTrace();
            }
            return false;
        } finally {
            try {
                if (conn != null) {
                    conn.setAutoCommit(true);
                    conn.close();
                }
            } catch (Exception ex) { 
                ex.printStackTrace();
            }
        }
    }

    public Map<String, Object> layThongTinPhieuCu(String maPhieu) {
        Map<String, Object> result = new HashMap<>();
        List<Object[]> listThuoc = new ArrayList<>();
        
        try (Connection conn = DatabaseConnect.getConnection()) {

            String sqlPhieu = "SELECT FORMAT(ngayLap, 'dd/MM/yyyy') as ngayLapVN, maNhaCungCap FROM PhieuNhap WHERE maPhieuNhap = ?";
            PreparedStatement ps1 = conn.prepareStatement(sqlPhieu);
            ps1.setString(1, maPhieu);
            ResultSet rs1 = ps1.executeQuery();
            
            if (rs1.next()) {
                result.put("ngayLap", rs1.getString("ngayLapVN"));
                result.put("maNCC", rs1.getString("maNhaCungCap"));
            } else {
                return null; 
            }

            String sqlChiTiet = "SELECT ct.maThuoc, t.tenThuoc, t.donViTinh, ct.soLuongNhap, t.donGiaNhap, ct.thanhTien, FORMAT(t.hanSD, 'dd/MM/yyyy') as hanSDVN "
                              + "FROM ChiTietPhieuNhap ct JOIN Thuoc t ON ct.maThuoc = t.maThuoc WHERE ct.maPhieuNhap = ?";
            PreparedStatement ps2 = conn.prepareStatement(sqlChiTiet);
            ps2.setString(1, maPhieu);
            ResultSet rs2 = ps2.executeQuery();
            
            int stt = 1;
            while (rs2.next()) {
                listThuoc.add(new Object[]{
                    stt++,
                    rs2.getString("maThuoc"),
                    rs2.getString("tenThuoc"),
                    rs2.getString("donViTinh"),
                    rs2.getInt("soLuongNhap"),
                    String.format("%,d", rs2.getLong("donGiaNhap")).replace(",", ".") + " đ",
                    String.format("%,d", rs2.getLong("thanhTien")).replace(",", ".") + " đ",
                    rs2.getString("hanSDVN") != null ? rs2.getString("hanSDVN") : ""
                });
            }
            result.put("chiTiet", listThuoc);
            
        } catch (Exception e) {
            e.printStackTrace();
        }
        return result;
    }

    public boolean xoaPhieuNhapTransaction(String maPhieu) {
        Connection conn = null;
        try {
            conn = DatabaseConnect.getConnection();
            conn.setAutoCommit(false);

            String sqlSelect = "SELECT maThuoc, soLuongNhap FROM ChiTietPhieuNhap WHERE maPhieuNhap = ?";
            PreparedStatement psSelect = conn.prepareStatement(sqlSelect);
            psSelect.setString(1, maPhieu);
            ResultSet rs = psSelect.executeQuery();

            String sqlUpdateKho = "UPDATE Thuoc SET soLuongTon = soLuongTon - ? WHERE maThuoc = ?";
            PreparedStatement psUpdateKho = conn.prepareStatement(sqlUpdateKho);
            
            while (rs.next()) {
                psUpdateKho.setInt(1, rs.getInt("soLuongNhap"));
                psUpdateKho.setString(2, rs.getString("maThuoc"));
                psUpdateKho.executeUpdate();
            }

            String sqlDeleteChiTiet = "DELETE FROM ChiTietPhieuNhap WHERE maPhieuNhap = ?";
            PreparedStatement psDelChiTiet = conn.prepareStatement(sqlDeleteChiTiet);
            psDelChiTiet.setString(1, maPhieu);
            psDelChiTiet.executeUpdate();

            String sqlDeletePhieu = "DELETE FROM PhieuNhap WHERE maPhieuNhap = ?";
            PreparedStatement psDelPhieu = conn.prepareStatement(sqlDeletePhieu);
            psDelPhieu.setString(1, maPhieu);
            psDelPhieu.executeUpdate();

            conn.commit();
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            try { if (conn != null) conn.rollback(); } catch (Exception ex) { }
            return false;
        } finally {
            try { if (conn != null) { conn.setAutoCommit(true); conn.close(); } } catch (Exception ex) { }
        }
    }
    public Map<String, String> layDanhSachNhaCungCap() {
        Map<String, String> mapNCC = new java.util.LinkedHashMap<>(); 
        
        String sql = "SELECT maNhaCungCap, tenNhaCungCap FROM NhaCungCap";
        try (Connection conn = DatabaseConnect.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
             
            while (rs.next()) {
                mapNCC.put(rs.getString("tenNhaCungCap"), rs.getString("maNhaCungCap"));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return mapNCC;
    }
    public boolean capNhatPhieuNhapTransaction(String maPhieu, String ngayLap, String maNCC, long tongTien, javax.swing.table.DefaultTableModel modelChiTiet) {
        Connection conn = null;
        try {
            conn = DatabaseConnect.getConnection();
            conn.setAutoCommit(false);

            String sqlGetOld = "SELECT maThuoc, soLuongNhap FROM ChiTietPhieuNhap WHERE maPhieuNhap = ?";
            PreparedStatement psGetOld = conn.prepareStatement(sqlGetOld);
            psGetOld.setString(1, maPhieu);
            ResultSet rsOld = psGetOld.executeQuery();

            String sqlRevertKho = "UPDATE Thuoc SET soLuongTon = soLuongTon - ? WHERE maThuoc = ?";
            PreparedStatement psRevertKho = conn.prepareStatement(sqlRevertKho);
            while (rsOld.next()) {
                psRevertKho.setInt(1, rsOld.getInt("soLuongNhap"));
                psRevertKho.setString(2, rsOld.getString("maThuoc"));
                psRevertKho.executeUpdate();
            }

            String sqlDeleteOldDetails = "DELETE FROM ChiTietPhieuNhap WHERE maPhieuNhap = ?";
            PreparedStatement psDelOld = conn.prepareStatement(sqlDeleteOldDetails);
            psDelOld.setString(1, maPhieu);
            psDelOld.executeUpdate();

            String sqlUpdatePhieu = "UPDATE PhieuNhap SET ngayLap = ?, maNhaCungCap = ?, tongTien = ? WHERE maPhieuNhap = ?";
            PreparedStatement psUpdatePhieu = conn.prepareStatement(sqlUpdatePhieu);
            psUpdatePhieu.setString(1, formatNgaySQL(ngayLap));
            if (maNCC != null && !maNCC.isEmpty()) {
                psUpdatePhieu.setString(2, maNCC);
            } else {
                psUpdatePhieu.setNull(2, java.sql.Types.NVARCHAR);
            }
            psUpdatePhieu.setLong(3, tongTien);
            psUpdatePhieu.setString(4, maPhieu);
            psUpdatePhieu.executeUpdate();

            String sqlInsertNew = "INSERT INTO ChiTietPhieuNhap (maPhieuNhap, maThuoc, soLuongNhap, thanhTien) VALUES (?, ?, ?, ?)";
            String sqlUpdateKho = "UPDATE Thuoc SET soLuongTon = soLuongTon + ?, hanSD = ?, donGiaNhap = ? WHERE maThuoc = ?";
            PreparedStatement psInsertNew = conn.prepareStatement(sqlInsertNew);
            PreparedStatement psUpdateKho = conn.prepareStatement(sqlUpdateKho);

            for (int i = 0; i < modelChiTiet.getRowCount(); i++) {
                String maThuoc = String.valueOf(modelChiTiet.getValueAt(i, 1));
                int soLuong = Integer.parseInt(String.valueOf(modelChiTiet.getValueAt(i, 4)));
                long donGia = Long.parseLong(String.valueOf(modelChiTiet.getValueAt(i, 5)).replaceAll("[^0-9]", ""));
                long thanhTien = Long.parseLong(String.valueOf(modelChiTiet.getValueAt(i, 6)).replaceAll("[^0-9]", ""));
                String hanSD = formatNgaySQL(String.valueOf(modelChiTiet.getValueAt(i, 7)));

                psInsertNew.setString(1, maPhieu);
                psInsertNew.setString(2, maThuoc);
                psInsertNew.setInt(3, soLuong);
                psInsertNew.setLong(4, thanhTien);
                psInsertNew.executeUpdate();

                psUpdateKho.setInt(1, soLuong);
                if (hanSD != null) {
                    psUpdateKho.setString(2, hanSD);
                } else {
                    psUpdateKho.setNull(2, java.sql.Types.DATE);
                }
                psUpdateKho.setLong(3, donGia);
                psUpdateKho.setString(4, maThuoc);
                psUpdateKho.executeUpdate();
            }

            conn.commit(); 
            return true;

        } catch (Exception e) {
            e.printStackTrace();
            try { if (conn != null) conn.rollback(); } catch (Exception ex) {}
            return false;
        } finally {
            try { if (conn != null) { conn.setAutoCommit(true); conn.close(); } } catch (Exception ex) {}
        }
    }
}
