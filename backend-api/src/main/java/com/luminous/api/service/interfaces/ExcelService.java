package com.luminous.api.service.interfaces;

import com.luminous.api.model.Order;
import com.luminous.api.model.User;
import com.luminous.api.repository.OrderRepository;
import com.luminous.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

public interface ExcelService {
    public ByteArrayInputStream exportCustomersToExcel();
    public ByteArrayInputStream exportOrdersToExcel();
}
