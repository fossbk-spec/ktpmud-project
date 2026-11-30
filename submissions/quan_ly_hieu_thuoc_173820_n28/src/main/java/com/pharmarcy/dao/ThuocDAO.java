/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.pharmarcy.dao;

import com.pharmarcy.model.Thuoc;
import com.pharmarcy.utils.DatabaseConnect;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

/**
 *
 * @author LENOVO
 */
public class ThuocDAO {
    public List<String> layThuocSapHetHan() {
        List<String> list = new ArrayList<>();
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "SELECT tenThuoc FROM Thuoc WHERE hanSD <= DATEADD(day, 30, GETDATE())";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            ResultSet rs = pstmt.executeQuery();
            
            while (rs.next()) {
                list.add(rs.getString("tenThuoc")); 
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) { 
            e.printStackTrace(); 
        }
        return list;
    }

    public List<String> layThuocSapHetHang() {
        List<String> list = new ArrayList<>();
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "SELECT tenThuoc FROM Thuoc WHERE soLuongTon <= 10";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            ResultSet rs = pstmt.executeQuery();
            
            while (rs.next()) {
                list.add(rs.getString("tenThuoc")); 
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) { 
            e.printStackTrace(); 
        }
        return list;
    }
    
    public Thuoc timKiemThuoc(String tuKhoa) {
        String sql = "SELECT * FROM Thuoc WHERE maThuoc = ? OR tenThuoc LIKE ?";
        try (Connection conn = DatabaseConnect.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, tuKhoa);
            ps.setString(2, "%" + tuKhoa + "%");
            ResultSet rs = ps.executeQuery();
            
            if (rs.next()) {
                Thuoc t = new Thuoc();
                
                t.setMaThuoc(rs.getString("maThuoc"));
                t.setTenThuoc(rs.getString("tenThuoc"));
                t.setSoLuongTon(rs.getInt("soLuongTon"));
                t.setDonGia(rs.getInt("donGia"));
                t.setDonViTinh(rs.getString("donViTinh")); 
                t.setDonGiaNhap(rs.getInt("donGiaNhap"));
                
                return t; 
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }
}
