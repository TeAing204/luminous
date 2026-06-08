package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.enums.UserStatus;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.Order;
import com.luminous.api.model.User;
import com.luminous.api.payload.AdminOrderListDTO;
import com.luminous.api.payload.CustomerDTO;
import com.luminous.api.payload.CustomerDetailDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CustomerServiceImpl implements CustomerService {

    @Autowired
    private UserRepository userRepository;

    private static final BigDecimal VIP_THRESHOLD = new BigDecimal("3000.00");

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<CustomerDTO> getCustomers(String keyword, String status, int pageNumber, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);

        boolean hasKeyword = keyword != null && !keyword.trim().isEmpty();
        boolean hasStatus = status != null && !status.trim().isEmpty();

        Page<User> users;
        if (hasKeyword && hasStatus) {
            UserStatus userStatus = UserStatus.valueOf(status.toUpperCase());
            users = userRepository.searchCustomersWithStatus("CUSTOMER", keyword.trim(), userStatus, pageable);
        } else if (hasKeyword) {
            users = userRepository.searchCustomers("CUSTOMER", keyword.trim(), pageable);
        } else if (hasStatus) {
            UserStatus userStatus = UserStatus.valueOf(status.toUpperCase());
            users = userRepository.findByRoleNameAndStatus("CUSTOMER", userStatus, pageable);
        } else {
            users = userRepository.findByRoleName("CUSTOMER", pageable);
        }

        List<CustomerDTO> content = users.getContent().stream()
                .map(this::mapToCustomerDTO)
                .collect(Collectors.toList());

        PagedResponse<CustomerDTO> response = new PagedResponse<>();
        response.setContent(content);
        response.setPageNumber(users.getNumber());
        response.setPageSize(users.getSize());
        response.setTotalElements(users.getTotalElements());
        response.setTotalPages(users.getTotalPages());
        response.setLastPage(users.isLast());
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerDetailDTO getCustomerById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new APIException("Khách hàng không tồn tại"));
        if (!"CUSTOMER".equals(user.getRole().getName())) {
            throw new APIException("Người dùng này không phải là khách hàng");
        }
        return mapToCustomerDetailDTO(user);
    }

    @Override
    @Transactional
    public void toggleCustomerStatus(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new APIException("Khách hàng không tồn tại"));
        if (!"CUSTOMER".equals(user.getRole().getName())) {
            throw new APIException("Không thể khóa tài khoản không phải là khách hàng qua API này");
        }
        if (user.getStatus() == UserStatus.ACTIVE || user.getStatus() == UserStatus.PENDING) {
            user.setStatus(UserStatus.BANNED);
        } else {
            user.setStatus(UserStatus.ACTIVE);
        }
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void updateAdminNotes(Long id, Map<String, String> request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new APIException("Khách hàng không tồn tại"));
        if (!"CUSTOMER".equals(user.getRole().getName())) {
            throw new APIException("Chỉ có thể ghi chú cho khách hàng");
        }
        user.setAdminNotes(request.get("notes"));
        userRepository.save(user);
    }

    private CustomerDTO mapToCustomerDTO(User user) {
        CustomerDTO dto = new CustomerDTO();
        dto.setId(user.getUserId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setStatus(user.getStatus().name());
        dto.setCreatedAt(user.getCreatedAt());

        List<Order> validOrders = user.getOrders().stream()
                .filter(o -> "SHIPPED".equals(o.getStatus().name()) || "COMPLETED".equals(o.getStatus().name()))
                .collect(Collectors.toList());

        dto.setTotalOrders(validOrders.size());
        BigDecimal totalSpent = validOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setTotalSpent(totalSpent);
        dto.setIsVip(totalSpent.compareTo(VIP_THRESHOLD) >= 0);

        return dto;
    }

    private CustomerDetailDTO mapToCustomerDetailDTO(User user) {
        CustomerDetailDTO dto = new CustomerDetailDTO();
        dto.setId(user.getUserId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setStatus(user.getStatus().name());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setAdminNotes(user.getAdminNotes());

        List<Order> validOrders = user.getOrders().stream()
                .filter(o -> "SHIPPED".equals(o.getStatus().name()) || "COMPLETED".equals(o.getStatus().name()))
                .collect(Collectors.toList());

        dto.setTotalOrders(validOrders.size());
        BigDecimal totalSpent = validOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setTotalSpent(totalSpent);

        if (!validOrders.isEmpty()) {
            dto.setAvgOrderValue(totalSpent.divide(new BigDecimal(validOrders.size()), 2, RoundingMode.HALF_UP));
        } else {
            dto.setAvgOrderValue(BigDecimal.ZERO);
        }

        dto.setIsVip(totalSpent.compareTo(VIP_THRESHOLD) >= 0);
        dto.setRewardPoints(totalSpent.divide(new BigDecimal("10"), 0, RoundingMode.DOWN).intValue());

        java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("MMM dd, yyyy");
        List<AdminOrderListDTO> orderSummaries = user.getOrders().stream()
                .sorted((o1, o2) -> o2.getCreatedAt().compareTo(o1.getCreatedAt()))
                .map(o -> {
                    AdminOrderListDTO orderDTO = new AdminOrderListDTO();
                    orderDTO.setId(o.getOrderId());
                    orderDTO.setAmount(o.getTotalAmount());
                    orderDTO.setStatus(o.getStatus().name());
                    if (o.getCreatedAt() != null) {
                        orderDTO.setDate(o.getCreatedAt().format(formatter));
                    }
                    if (o.getPayment() != null) {
                        orderDTO.setPaymentMethod(o.getPayment().getMethod().name());
                        orderDTO.setPaymentStatus(o.getPayment().getStatus().name());
                    }
                    return orderDTO;
                })
                .collect(Collectors.toList());

        dto.setRecentOrders(orderSummaries);
        return dto;
    }
}
