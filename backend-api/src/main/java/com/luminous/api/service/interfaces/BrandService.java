package com.luminous.api.service.interfaces;

import com.luminous.api.payload.BrandDTO;
import com.luminous.api.payload.response.PagedResponse;

import java.util.List;

public interface BrandService {
    BrandDTO createBrand(BrandDTO brandDTO);
    PagedResponse<BrandDTO> getAllBrands(int pageNumber, int pageSize, String sortBy, String sortDir);
    List<BrandDTO> getAllBrandsList();
    BrandDTO getBrandById(Long brandId);
    BrandDTO updateBrand(Long brandId, BrandDTO brandDTO);
    BrandDTO deleteBrand(Long brandId);
}
