/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.pharmarcy.dao;

import com.pharmarcy.utils.DatabaseConnect;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 *
 * @author LENOVO
 */
public class ThongKeDAO {
    public long layDoanhThuTheoKhoang(String tuNgay, String denNgay) {
        long tongTien = 0;
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "SELECT SUM(tongTien) FROM HoaDon WHERE ngayLap BETWEEN ? AND ?";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            pstmt.setString(1, tuNgay);
            pstmt.setString(2, denNgay + " 23:59:59"); 
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                tongTien = rs.getLong(1);
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) { e.printStackTrace(); }
        return tongTien;
    }

    public long layTongChiTheoKhoang(String tuNgay, String denNgay) {
        long tongChi = 0;
        try {
            Connection conn = DatabaseConnect.getConnection();
            String sql = "SELECT SUM(tongTien) FROM PhieuNhap WHERE ngayLap BETWEEN ? AND ?";
            PreparedStatement pstmt = conn.prepareStatement(sql);
            pstmt.setString(1, tuNgay);
            pstmt.setString(2, denNgay + " 23:59:59");
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                tongChi = rs.getLong(1);
            }
            rs.close(); pstmt.close(); conn.close();
        } catch (Exception e) { e.printStackTrace(); }
        return tongChi;
    }

    public Map<String, Long> layDuLieuBieuDoTheoKhoang(String tuNgay, String denNgay) {
        Map<String, Long> data = new LinkedHashMap<>();
        try {
            Connection conn = DatabaseConnect.getConnection();
            
            String sql = "SELECT CONVERT(varchar(5), ngayLap, 103) AS Ngay, SUM(tongTien) AS DoanhThu " +
                         "FROM HoaDon WHERE ngayLap >= ? AND ngayLap <= ? " +
                         "GROUP BY CONVERT(varchar(5), ngayLap, 103) " +
                         "ORDER BY MIN(ngayLap)";
                         
            PreparedStatement pstmt = conn.prepareStatement(sql);
            
            pstmt.setString(1, tuNgay + " 00:00:00");
            pstmt.setString(2, denNgay + " 23:59:59");
            
            ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                data.put(rs.getString("Ngay"), rs.getLong("DoanhThu"));
            }
            rs.close(); 
            pstmt.close(); 
            conn.close();
            
        } catch (Exception e) { 
            e.printStackTrace(); 
        }
        return data;
    }
}
