package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.model.Order;
import com.luminous.api.model.User;
import com.luminous.api.repository.OrderRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ExcelServiceImpl implements ExcelService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private OrderRepository orderRepository;

    public ByteArrayInputStream exportCustomersToExcel() {
        List<User> customers = userRepository.findAll();
        
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("KhachHang");

            // Tiêu đề
            String[] headers = {"ID", "Họ Tên", "Email", "Điện thoại", "Trạng thái", "Ngày tạo"};
            Row headerRow = sheet.createRow(0);

            for (int col = 0; col < headers.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(headers[col]);
            }

            int rowIdx = 1;
            for (User user : customers) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(user.getUserId());
                row.createCell(1).setCellValue(user.getName() != null ? user.getName() : "Không tên");
                row.createCell(2).setCellValue(user.getEmail());
                row.createCell(3).setCellValue(user.getPhone() != null ? user.getPhone() : "");
                row.createCell(4).setCellValue(user.getStatus() != null && user.getStatus().name().equals("ACTIVE") ? "Hoạt động" : "Bị khóa");
                row.createCell(5).setCellValue(user.getCreatedAt() != null ? user.getCreatedAt().toString() : "");
            }

            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi xuất file Excel Khách hàng: " + e.getMessage());
        }
    }

    public ByteArrayInputStream exportOrdersToExcel() {
        List<Order> orders = orderRepository.findAll();
        
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("DonHang");

            String[] headers = {"Mã Đơn", "Khách hàng", "Số điện thoại", "Tổng tiền", "Phương thức TT", "Trạng thái ĐH", "Trạng thái TT", "Ngày đặt"};
            Row headerRow = sheet.createRow(0);

            for (int col = 0; col < headers.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(headers[col]);
            }

            int rowIdx = 1;
            for (Order order : orders) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(order.getOrderId());
                row.createCell(1).setCellValue(order.getUser() != null ? order.getUser().getName() : "Khách vãng lai");
                
                String phone = "";
                if (order.getShipping() != null && order.getShipping().getAddress() != null && order.getShipping().getAddress().getPhone() != null) {
                    phone = order.getShipping().getAddress().getPhone();
                }
                row.createCell(2).setCellValue(phone);
                
                row.createCell(3).setCellValue(order.getTotalAmount() != null ? order.getTotalAmount().doubleValue() : 0);
                
                String paymentMethod = "N/A";
                if (order.getPayment() != null && order.getPayment().getMethod() != null) {
                    paymentMethod = order.getPayment().getMethod().name();
                }
                row.createCell(4).setCellValue(paymentMethod);
                
                row.createCell(5).setCellValue(order.getStatus() != null ? order.getStatus().name() : "");
                row.createCell(6).setCellValue(order.getPaymentStatus() != null ? order.getPaymentStatus().name() : "");
                row.createCell(7).setCellValue(order.getCreatedAt() != null ? order.getCreatedAt().toString() : "");
            }

            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi xuất file Excel Đơn hàng: " + e.getMessage());
        }
    }
}

