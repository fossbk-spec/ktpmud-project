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
import java.util.List;

/**
 *
 * @author LENOVO
 */
public class NhaCungCapDAO {
    public List<Object[]> layDanhSach() {
        List<Object[]> list = new ArrayList<>();
        String sql = "SELECT * FROM NhaCungCap";
        try (Connection conn = DatabaseConnect.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            
            while (rs.next()) {
                list.add(new Object[]{
                    rs.getString("maNhaCungCap"),
                    rs.getString("tenNhaCungCap"),
                    rs.getString("sdt"),
                    rs.getString("diaChi")
                });
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean themNCC(String ma, String ten, String sdt, String diaChi) {
        String sql = "INSERT INTO NhaCungCap (maNhaCungCap, tenNhaCungCap, sdt, diaChi) VALUES (?, ?, ?, ?)";
        try (Connection conn = DatabaseConnect.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, ma);
            ps.setString(2, ten);
            ps.setString(3, sdt);
            ps.setString(4, diaChi);
            return ps.executeUpdate() > 0;
            
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean capNhatNCC(String ma, String ten, String sdt, String diaChi) {
        String sql = "UPDATE NhaCungCap SET tenNhaCungCap = ?, sdt = ?, diaChi = ? WHERE maNhaCungCap = ?";
        try (Connection conn = DatabaseConnect.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, ten);
            ps.setString(2, sdt);
            ps.setString(3, diaChi);
            ps.setString(4, ma);
            return ps.executeUpdate() > 0;
            
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean xoaNCC(String ma) {
        String sql = "DELETE FROM NhaCungCap WHERE maNhaCungCap = ?";
        try (Connection conn = DatabaseConnect.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, ma);
            return ps.executeUpdate() > 0;
            
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
}
