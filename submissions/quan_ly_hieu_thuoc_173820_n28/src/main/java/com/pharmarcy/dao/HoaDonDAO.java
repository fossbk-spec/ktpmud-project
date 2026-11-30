/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.pharmarcy.dao;

import com.pharmarcy.utils.DatabaseConnect;
import java.sql.Connection;
import java.sql.PreparedStatement;
import javax.swing.table.DefaultTableModel;

/**
 *
 * @author LENOVO
 */
public class HoaDonDAO {
    public boolean luuHoaDonTransaction(String maHD, String maKH, long tongTien, String hinhThuc, DefaultTableModel model) {
        Connection conn = null;
        PreparedStatement psHD = null;
        PreparedStatement psCT = null;
        PreparedStatement psTruKho = null;
        
        try {
            conn = DatabaseConnect.getConnection();
            conn.setAutoCommit(false); 

            String sqlHD = "INSERT INTO HoaDon (maHoaDon, maKhachHang, ngayLap, tongTien, hinhThucThanhToan) VALUES (?, ?, GETDATE(), ?, ?)";
            psHD = conn.prepareStatement(sqlHD);
            psHD.setString(1, maHD);

            if (maKH != null && !maKH.trim().isEmpty()) {
                psHD.setString(2, maKH);
            } else {
                psHD.setNull(2, java.sql.Types.NVARCHAR);
            }
            
            psHD.setLong(3, tongTien);
            psHD.setString(4, hinhThuc);
            psHD.executeUpdate();

            String sqlCT = "INSERT INTO ChiTietHoaDon (maHoaDon, maThuoc, soLuongBan, thanhTien) VALUES (?, ?, ?, ?)";
            String sqlTruKho = "UPDATE Thuoc SET soLuongTon = soLuongTon - ? WHERE maThuoc = ?";
            
            psCT = conn.prepareStatement(sqlCT);
            psTruKho = conn.prepareStatement(sqlTruKho);

            for (int i = 0; i < model.getRowCount(); i++) {
                String maThuoc = model.getValueAt(i, 0).toString().trim();
                int slBan = Integer.parseInt(model.getValueAt(i, 2).toString());
                long thanhTien = Long.parseLong(model.getValueAt(i, 5).toString());

                psCT.setString(1, maHD);
                psCT.setString(2, maThuoc);
                psCT.setInt(3, slBan);
                psCT.setLong(4, thanhTien);
                psCT.executeUpdate();

                psTruKho.setInt(1, slBan);
                psTruKho.setString(2, maThuoc);
                psTruKho.executeUpdate();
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
            try { if (psHD != null) psHD.close(); } catch (Exception ex) {}
            try { if (psCT != null) psCT.close(); } catch (Exception ex) {}
            try { if (psTruKho != null) psTruKho.close(); } catch (Exception ex) {}
            
            try { 
                if (conn != null) { 
                    conn.setAutoCommit(true); 
                    conn.close(); 
                } 
            } catch (Exception ex) { }
        }
    } 
}
