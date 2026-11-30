package com.pharmarcy.utils;

import java.sql.Connection;
import java.sql.DriverManager;

public class DatabaseConnect {
    public static Connection getConnection() throws Exception {
        String url = "jdbc:sqlserver://localhost:1433;databaseName=Pharmacy;encrypt=false;trustServerCertificate=true;";
        String user = "sa";
        String password = "123";
        
        return DriverManager.getConnection(url, user, password);
    }
}