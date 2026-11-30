/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 */

package com.pharmarcy.main;

import com.pharmarcy.ui.DangNhapUI;

/**
 *
 * @author LENOVO
 */
public class Pharmarcy {

    public static void main(String[] args) {
        try {
            javax.swing.UIManager.setLookAndFeel(new com.formdev.flatlaf.FlatIntelliJLaf());
        } catch (Exception ex) {
            System.err.println("Failed to initialize LaF");
        }
        
        DangNhapUI loginForm = new DangNhapUI();
        
        loginForm.setLocationRelativeTo(null);
        loginForm.setVisible(true);
    }
}
