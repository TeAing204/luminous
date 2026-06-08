package com.luminous.api.service.interfaces;

import com.luminous.api.payload.DashboardSummaryDTO;
import com.luminous.api.payload.VariantSalesDTO;

import java.time.LocalDateTime;
import java.util.List;

public interface DashboardService {
    DashboardSummaryDTO getSummary(LocalDateTime from, LocalDateTime to);
    List<VariantSalesDTO> getTopVariants(LocalDateTime from, LocalDateTime to, int limit);
}
