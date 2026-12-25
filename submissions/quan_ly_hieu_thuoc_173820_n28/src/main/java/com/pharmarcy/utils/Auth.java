/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.pharmarcy.utils;

import com.pharmarcy.model.TaiKhoan;
import javax.swing.JButton;
import javax.swing.JComponent;

/**
 *
 * @author LENOVO
 */
public class Auth {
    public static TaiKhoan user = null; 

    public static boolean isAdmin() {
        return Auth.user != null  && Auth.user.getVaiTro().equalsIgnoreCase("Admin");
    }

    public static void khoaChucNangNhanVien(JButton... buttons) {
        if (!isAdmin()) { 
            for (JButton btn : buttons) {
                if (btn != null) {
                    btn.setEnabled(false); 
                }
            }
        }
    }

    public static void anMenuNhanVien(JComponent... components) {
        if (!isAdmin()) {
            for (JComponent comp : components) {
                if (comp != null) {
                    comp.setVisible(false);
                }
            }
        }
    }
}
