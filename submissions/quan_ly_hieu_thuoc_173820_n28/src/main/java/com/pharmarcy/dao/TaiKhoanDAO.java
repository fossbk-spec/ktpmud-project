/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.pharmarcy.dao;

import com.pharmarcy.model.TaiKhoan;
import com.pharmarcy.utils.DatabaseConnect;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

/**
 *
 * @author LENOVO
 */
public class TaiKhoanDAO {
    public TaiKhoan checkDangNhap(String username, String password) {
        TaiKhoan tk = null;
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "SELECT * FROM TaiKhoan WHERE tenDangNhap = ? AND matKhau = ?";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            pstmt.setString(1, username);
            pstmt.setString(2, password);
            
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                tk = new TaiKhoan(
                    rs.getString("tenDangNhap"),
                    rs.getString("matKhau"),
                    rs.getString("vaiTro")
                );
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return tk; 
    }
    
    public boolean themTaiKhoan(TaiKhoan tk) {
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "INSERT INTO TaiKhoan (tenDangNhap, matKhau, vaiTro) VALUES (?, ?, ?)";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            
            pstmt.setString(1, tk.getTenDangNhap());
            pstmt.setString(2, tk.getMatKhau());
            pstmt.setString(3, tk.getVaiTro());
            
            int rows = pstmt.executeUpdate();
            pstmt.close(); conn.close();
            return rows > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
    
    public boolean xoaTaiKhoan(String tenDangNhap) {
        try {
            java.sql.Connection conn = DatabaseConnect.getConnection();
            String sql = "DELETE FROM TaiKhoan WHERE tenDangNhap=?";
            java.sql.PreparedStatement pstmt = conn.prepareStatement(sql);
            pstmt.setString(1, tenDangNhap);
            int rows = pstmt.executeUpdate();
            pstmt.close(); conn.close();
            return rows > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    public java.util.List<String> layDanhSachTenTaiKhoan() {
        java.util.List<String> list = new java.util.ArrayList<>();
        try {
            java.sql.Connection conn = DatabaseConnect.getConnection();
            String sql = "SELECT tenDangNhap FROM TaiKhoan";
            java.sql.PreparedStatement pstmt = conn.prepareStatement(sql);
            java.sql.ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                list.add(rs.getString("tenDangNhap"));
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return list;
    }
    
    public boolean doiMatKhau(String tenDangNhap, String matKhauMoi) {
        try {
            java.sql.Connection conn = DatabaseConnect.getConnection();
            String sql = "UPDATE TaiKhoan SET matKhau = ? WHERE tenDangNhap = ?";
            java.sql.PreparedStatement pstmt = conn.prepareStatement(sql);
            
            pstmt.setString(1, matKhauMoi);
            pstmt.setString(2, tenDangNhap);
            
            int rows = pstmt.executeUpdate();
            pstmt.close(); conn.close();
            return rows > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
}
