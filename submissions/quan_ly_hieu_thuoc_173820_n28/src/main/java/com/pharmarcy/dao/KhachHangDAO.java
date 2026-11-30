/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.pharmarcy.dao;

import com.pharmarcy.model.KhachHang;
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
public class KhachHangDAO {
    public boolean themKhachHang(KhachHang kh) {
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "INSERT INTO KhachHang (maKhachHang, tenKhachHang, sdt, ghiChu) VALUES (?, ?, ?, ?)";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            
            pstmt.setString(1, kh.getMaKH());
            pstmt.setString(2, kh.getTenKH());
            pstmt.setString(3, kh.getSoDienThoai());
            pstmt.setString(4, kh.getGhiChu()); 
            
            int rows = pstmt.executeUpdate();
            pstmt.close(); conn.close();
            return rows > 0; 
        } catch (Exception e) {
            e.printStackTrace();
            return false; 
        }
    }

    public boolean capNhatKhachHang(KhachHang kh) {
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "UPDATE KhachHang SET tenKhachHang=?, sdt=?, ghiChu=? WHERE maKhachHang=?";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            
            pstmt.setString(1, kh.getTenKH());
            pstmt.setString(2, kh.getSoDienThoai());
            pstmt.setString(3, kh.getGhiChu());
            pstmt.setString(4, kh.getMaKH());
            
            int rows = pstmt.executeUpdate();
            pstmt.close(); conn.close();
            return rows > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean xoaKhachHang(String maKH) {
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "DELETE FROM KhachHang WHERE maKhachHang=?";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            pstmt.setString(1, maKH);
            int rows = pstmt.executeUpdate();
            pstmt.close(); conn.close();
            return rows > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<KhachHang> layDanhSachKhachHang() {
        List<KhachHang> list = new ArrayList<>();
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "SELECT * FROM KhachHang";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            java.sql.ResultSet rs = pstmt.executeQuery();
            
            while (rs.next()) {
                KhachHang kh = new KhachHang();
                kh.setMaKH(rs.getString("maKhachHang"));
                kh.setTenKH(rs.getString("tenKhachHang"));
                kh.setSoDienThoai(rs.getString("sdt"));
                kh.setGhiChu(rs.getString("ghiChu")); 
                list.add(kh); 
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return list;
    }

    public List<KhachHang> timKiemKhachHang(String maKH, String tenKH, String sdt, String ghiChu) {
        List<KhachHang> list = new ArrayList<>();
        try {
            Connection conn = DatabaseConnect.getConnection();
            StringBuilder sql = new StringBuilder("SELECT * FROM KhachHang WHERE 1=1 ");
            List<Object> params = new ArrayList<>();

            if (maKH != null && !maKH.trim().isEmpty()) {
                sql.append("AND maKhachHang LIKE ? ");
                params.add("%" + maKH.trim() + "%");
            }
            if (tenKH != null && !tenKH.trim().isEmpty()) {
                sql.append("AND tenKhachHang LIKE ? ");
                params.add("%" + tenKH.trim() + "%");
            }
            if (sdt != null && !sdt.trim().isEmpty()) {
                sql.append("AND sdt LIKE ? ");
                params.add("%" + sdt.trim() + "%");
            }
            if (ghiChu != null && !ghiChu.trim().isEmpty()) {
                sql.append("AND ghiChu LIKE ? ");
                params.add("%" + ghiChu.trim() + "%");
            }

            PreparedStatement pstmt = conn.prepareStatement(sql.toString());
            for (int i = 0; i < params.size(); i++) {
                pstmt.setObject(i + 1, params.get(i));
            }

            java.sql.ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                KhachHang kh = new KhachHang();
                kh.setMaKH(rs.getString("maKhachHang"));
                kh.setTenKH(rs.getString("tenKhachHang"));
                kh.setSoDienThoai(rs.getString("sdt"));
                kh.setGhiChu(rs.getString("ghiChu"));
                list.add(kh);
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return list; 
    } 
    
    public String[] timKiemTheoSDT(String sdt) {
        String sql = "SELECT maKhachHang, tenKhachHang, ghiChu FROM KhachHang WHERE sdt = ?";
        try (Connection conn = DatabaseConnect.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, sdt);
            ResultSet rs = ps.executeQuery();
            
            if (rs.next()) {
                return new String[] {
                    rs.getString("maKhachHang"),
                    rs.getString("tenKhachHang"),
                    rs.getString("ghiChu") == null ? "Không có ghi chú" : rs.getString("ghiChu")
                };
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null; 
    }
}
