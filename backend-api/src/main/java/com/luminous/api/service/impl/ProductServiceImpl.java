package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.enums.ProductStatus;
import com.luminous.api.exception.APIException;
import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.*;
import com.luminous.api.payload.*;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private VariantOptionRepository variantOptionRepository;

    @Autowired
    private VariantValueRepository variantValueRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ImageSearchService imageSearchService;

    // ==================== TẠO SẢN PHẨM ====================
    @Override
    @Transactional
    public ProductDTO createProduct(ProductDTO dto) {
        Product product = new Product();
        mapDTOToEntity(dto, product);

        // Xử lý ảnh
        if (dto.getImages() != null && !dto.getImages().isEmpty()) {
            for (ProductImageDTO imgDTO : dto.getImages()) {
                ProductImage image = new ProductImage();
                image.setImageUrl(imgDTO.getImageUrl());
                image.setIsMain(imgDTO.getIsMain() != null ? imgDTO.getIsMain() : false);
                image.setProduct(product);
                product.getImages().add(image);
            }
        }

        // Xử lý biến thể
        if (dto.getVariants() != null && !dto.getVariants().isEmpty()) {
            for (ProductVariantDTO varDTO : dto.getVariants()) {
                ProductVariant variant = new ProductVariant();
                variant.setSku(varDTO.getSku());
                variant.setPrice(varDTO.getPrice());
                variant.setSalePrice(varDTO.getSalePrice());
                variant.setStockQuantity(varDTO.getStockQuantity() != null ? varDTO.getStockQuantity() : 0);
                variant.setImageUrl(varDTO.getImageUrl());
                variant.setProduct(product);

                // Map variant values
                if (varDTO.getVariantValues() != null) {
                    Set<VariantValue> values = resolveVariantValues(varDTO.getVariantValues());
                    variant.setVariantValues(values);
                }

                product.getVariants().add(variant);
            }
        }

        Product saved = productRepository.save(product);
        
        // Cập nhật trạng thái tự động theo tồn kho ban đầu
        updateProductStatusBasedOnStock(saved.getProductId());
        
        // Auto-index embedding cho image search (async)
        imageSearchService.indexProduct(saved.getProductId());
        
        Product updatedProduct = productRepository.findById(saved.getProductId()).orElse(saved);
        return mapEntityToDTO(updatedProduct);
    }

    // ==================== LẤY SẢN PHẨM THEO ID ====================
    @Override
    public ProductDTO getProductById(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));
        return mapEntityToDTO(product);
    }

    // ==================== DANH SÁCH SẢN PHẨM (PAGING + FILTER) ====================
    @Override
    public PagedResponse<ProductDTO> getAllProducts(int pageNumber, int pageSize, String sortBy, String sortDir,
                                          String keyword, Long categoryId, Long brandId, String status,
                                          BigDecimal minPrice, BigDecimal maxPrice) {
        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);

        // Parse status string to enum (null-safe)
        ProductStatus productStatus = null;
        if (status != null && !status.isBlank()) {
            try {
                productStatus = ProductStatus.valueOf(status);
            } catch (IllegalArgumentException ignored) {
                // Invalid status string → ignore filter
            }
        }

        // Normalize empty strings to null for JPQL IS NULL checks
        String kw = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        // normalizedKw: bỏ dấu tiếng Việt → dùng để match với slug column
        String normalizedKw = kw != null ? normalizeVietnamese(kw) : null;

        Page<Product> productPage = productRepository.findByFilters(kw, normalizedKw, categoryId, brandId, productStatus, minPrice, maxPrice, pageable);
        return buildPagedResponse(productPage);
    }

    // ==================== CẬP NHẬT SẢN PHẨM ====================
    @Override
    @Transactional
    public ProductDTO updateProduct(Long productId, ProductDTO dto) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

        if (product.getDeletedAt() != null) {
            throw new APIException("Sản phẩm đã bị xóa, không thể cập nhật!");
        }

        mapDTOToEntity(dto, product);

        // CẬP NHẬT ẢNH:
        List<ProductImage> oldImages = new ArrayList<>(product.getImages());
        product.getImages().clear();
        if (dto.getImages() != null) {
            for (ProductImageDTO imgDTO : dto.getImages()) {
                ProductImage image = null;
                if (imgDTO.getImageId() != null) {
                     image = oldImages.stream().filter(i -> imgDTO.getImageId().equals(i.getImageId())).findFirst().orElse(null);
                }
                if (image == null && imgDTO.getImageUrl() != null) {
                     image = oldImages.stream().filter(i -> imgDTO.getImageUrl().equals(i.getImageUrl())).findFirst().orElse(null);
                }
                if (image == null) {
                    image = new ProductImage();
                }
                image.setImageUrl(imgDTO.getImageUrl());
                image.setIsMain(imgDTO.getIsMain() != null ? imgDTO.getIsMain() : false);
                image.setProduct(product);
                product.getImages().add(image);
            }
        }

        // CẬP NHẬT BIẾN THỂ:
        List<ProductVariant> oldVariants = new ArrayList<>(product.getVariants());
        product.getVariants().clear();

        if (dto.getVariants() != null) {
            for (ProductVariantDTO varDTO : dto.getVariants()) {
                ProductVariant variant = null;
                
                if (varDTO.getVariantId() != null) {
                    variant = oldVariants.stream()
                        .filter(v -> varDTO.getVariantId().equals(v.getVariantId()))
                        .findFirst()
                        .orElse(null);
                }

                if (variant == null && varDTO.getSku() != null) {
                    variant = oldVariants.stream()
                        .filter(v -> varDTO.getSku().equals(v.getSku()))
                        .findFirst()
                        .orElse(null);
                }

                if (variant == null) {
                    variant = new ProductVariant();
                }

                variant.setSku(varDTO.getSku());
                variant.setPrice(varDTO.getPrice());
                variant.setSalePrice(varDTO.getSalePrice());
                variant.setStockQuantity(varDTO.getStockQuantity() != null ? varDTO.getStockQuantity() : 0);
                variant.setImageUrl(varDTO.getImageUrl());
                variant.setProduct(product);

                if (varDTO.getVariantValues() != null) {
                    Set<VariantValue> values = resolveVariantValues(varDTO.getVariantValues());
                    variant.setVariantValues(values);
                }

                product.getVariants().add(variant);
            }
        }

        Product saved = productRepository.save(product);
        
        // Cập nhật lại status theo tồn kho mới nhất
        updateProductStatusBasedOnStock(saved.getProductId());
        
        // Auto-index embedding cho image search (async)
        imageSearchService.indexProduct(saved.getProductId());
        
        // Reload lại từ DB để trả về DTO chuẩn
        Product updatedProduct = productRepository.findById(saved.getProductId()).orElse(saved);
        return mapEntityToDTO(updatedProduct);
    }

    // ==================== XÓA MỀM ====================
    @Override
    @Transactional
    public ProductDTO softDeleteProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));
        product.setDeletedAt(LocalDateTime.now());
        product.setStatus(ProductStatus.INACTIVE);
        return mapEntityToDTO(productRepository.save(product));
    }

    @Override
    @Transactional
    public int softDeleteProducts(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new APIException("Danh sách ID không được để trống!");
        }
        return productRepository.softDeleteByIds(ids);
    }

    // ==================== KHÔI PHỤC ====================
    @Override
    @Transactional
    public ProductDTO restoreProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));
        if (product.getDeletedAt() == null) {
            throw new APIException("Sản phẩm này chưa bị xóa!");
        }
        product.setDeletedAt(null);
        product.setStatus(ProductStatus.ACTIVE);
        return mapEntityToDTO(productRepository.save(product));
    }

    @Override
    @Transactional
    public int restoreProducts(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new APIException("Danh sách ID không được để trống!");
        }
        return productRepository.restoreByIds(ids);
    }

    // ==================== XÓA VĨNH VIỄN ====================
    @Override
    @Transactional
    public void permanentDeleteProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));
        if (product.getDeletedAt() == null) {
            throw new APIException("Chỉ có thể xóa vĩnh viễn sản phẩm đã nằm trong thùng rác!");
        }
        productRepository.delete(product);
    }

    // ==================== THÙNG RÁC ====================
    @Override
    public PagedResponse<ProductDTO> getDeletedProducts(int pageNumber, int pageSize) {
        Pageable pageable = PageRequest.of(pageNumber, pageSize, Sort.by("deletedAt").descending());
        Page<Product> productPage = productRepository.findByDeletedAtIsNotNull(pageable);
        return buildPagedResponse(productPage);
    }

    // ==================== TÌM KIẾM & LỌC ====================
    @Override
    public PagedResponse<ProductDTO> searchProducts(String keyword, int pageNumber, int pageSize) {
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        String normalizedKeyword = normalizeVietnamese(keyword);
        Page<Product> productPage = productRepository.searchProducts(keyword, normalizedKeyword, pageable);
        return buildPagedResponse(productPage);
    }

    @Override
    public PagedResponse<ProductDTO> getProductsByCategory(Long categoryId, int pageNumber, int pageSize) {
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        Page<Product> productPage = productRepository.findByCategoryCategoryIdAndDeletedAtIsNull(categoryId, pageable);
        return buildPagedResponse(productPage);
    }

    @Override
    public PagedResponse<ProductDTO> getProductsByBrand(Long brandId, int pageNumber, int pageSize) {
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        Page<Product> productPage = productRepository.findByBrandBrandIdAndDeletedAtIsNull(brandId, pageable);
        return buildPagedResponse(productPage);
    }

    // ==================== HELPER: Page → PagedResponse<ProductDTO> ====================
    private PagedResponse<ProductDTO> buildPagedResponse(Page<Product> productPage) {
        List<ProductDTO> productDTOs = productPage.getContent().stream()
                .map(this::mapEntityToDTO)
                .collect(Collectors.toList());

        PagedResponse<ProductDTO> response = new PagedResponse<ProductDTO>();
        response.setContent(productDTOs);
        response.setPageNumber(productPage.getNumber());
        response.setPageSize(productPage.getSize());
        response.setTotalElements(productPage.getTotalElements());
        response.setTotalPages(productPage.getTotalPages());
        response.setLastPage(productPage.isLast());
        return response;
    }

    // ==================== HELPER: DTO -> Entity ====================
    private void mapDTOToEntity(ProductDTO dto, Product product) {
        product.setName(dto.getName());
        product.setSlug(generateSlug(dto.getName()));
        product.setDescription(dto.getDescription());
        product.setShortDescription(dto.getShortDescription());
        product.setFullDescription(dto.getFullDescription());
        product.setPrice(dto.getPrice());
        product.setSalePrice(dto.getSalePrice());

        if (dto.getStatus() != null) {
            product.setStatus(ProductStatus.valueOf(dto.getStatus()));
        }

        // Set category
        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "categoryId", dto.getCategoryId()));
            product.setCategory(category);
        }

        // Set brand
        if (dto.getBrandId() != null) {
            Brand brand = brandRepository.findById(dto.getBrandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand", "brandId", dto.getBrandId()));
            product.setBrand(brand);
        }
    }

    // ==================== HELPER: Entity -> DTO ====================
    private ProductDTO mapEntityToDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setProductId(product.getProductId());
        dto.setName(product.getName());
        dto.setSlug(product.getSlug());
        dto.setDescription(product.getDescription());
        // Short description: fallback to description if not set
        dto.setShortDescription(product.getShortDescription() != null ? product.getShortDescription() : product.getDescription());
        dto.setFullDescription(product.getFullDescription());
        dto.setPrice(product.getPrice());
        dto.setSalePrice(product.getSalePrice());
        dto.setStatus(product.getStatus().name());
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());

        if (product.getBrand() != null) {
            dto.setBrandId(product.getBrand().getBrandId());
            dto.setBrandName(product.getBrand().getName());
        }
        if (product.getCategory() != null) {
            dto.setCategoryId(product.getCategory().getCategoryId());
            dto.setCategoryName(product.getCategory().getName());
        }

        // Images
        if (product.getImages() != null) {
            dto.setImages(product.getImages().stream().map(img -> {
                ProductImageDTO imgDTO = new ProductImageDTO();
                imgDTO.setImageId(img.getImageId());
                imgDTO.setImageUrl(img.getImageUrl());
                imgDTO.setIsMain(img.getIsMain());
                return imgDTO;
            }).collect(Collectors.toList()));
        }

        // Variants
        if (product.getVariants() != null) {
            int totalStock = 0;
            List<ProductVariantDTO> variantDTOs = new ArrayList<>();

            for (ProductVariant variant : product.getVariants()) {
                ProductVariantDTO varDTO = new ProductVariantDTO();
                varDTO.setVariantId(variant.getVariantId());
                varDTO.setSku(variant.getSku());
                varDTO.setPrice(variant.getPrice());
                varDTO.setSalePrice(variant.getSalePrice());
                varDTO.setStockQuantity(variant.getStockQuantity());
                varDTO.setImageUrl(variant.getImageUrl());
                totalStock += (variant.getStockQuantity() != null ? variant.getStockQuantity() : 0);

                // Variant values
                if (variant.getVariantValues() != null) {
                    varDTO.setVariantValues(variant.getVariantValues().stream().map(vv -> {
                        VariantValueDTO vvDTO = new VariantValueDTO();
                        vvDTO.setValueId(vv.getValueId());
                        vvDTO.setValueName(vv.getValue());
                        if (vv.getOption() != null) {
                            vvDTO.setOptionId(vv.getOption().getOptionId());
                            vvDTO.setOptionName(vv.getOption().getName());
                        }
                        return vvDTO;
                    }).collect(Collectors.toList()));
                }

                variantDTOs.add(varDTO);
            }

            dto.setVariants(variantDTOs);
            dto.setTotalStock(totalStock);
        }

        return dto;
    }

    // ==================== HELPER: Resolve Variant Values ====================
    // Tìm hoặc tạo mới VariantOption + VariantValue dựa trên tên
    private Set<VariantValue> resolveVariantValues(List<VariantValueDTO> valueDTOs) {
        Set<VariantValue> result = new HashSet<>();

        for (VariantValueDTO vvDTO : valueDTOs) {
            if (vvDTO.getValueId() != null) {
                // Nếu có ID, lookup trực tiếp
                VariantValue existing = variantValueRepository.findById(vvDTO.getValueId())
                        .orElseThrow(() -> new ResourceNotFoundException("VariantValue", "valueId", vvDTO.getValueId()));
                result.add(existing);
            } else {
                // Tìm hoặc tạo VariantOption theo tên
                String optionName = vvDTO.getOptionName();
                String valueName = vvDTO.getValueName();

                if (optionName == null || valueName == null) {
                    throw new APIException("Biến thể phải có cả tên thuộc tính (optionName) và giá trị (valueName)!");
                }

                // Dùng query theo tên thay vì findAll() để tránh N+1 problem
                VariantOption option = variantOptionRepository.findByNameIgnoreCase(optionName.trim())
                        .orElseGet(() -> {
                            VariantOption newOption = new VariantOption();
                            newOption.setName(optionName.trim());
                            return variantOptionRepository.save(newOption);
                        });

                VariantValue value = option.getValues().stream()
                        .filter(v -> v.getValue().equalsIgnoreCase(valueName.trim()))
                        .findFirst()
                        .orElseGet(() -> {
                            VariantValue newValue = new VariantValue();
                            newValue.setValue(valueName.trim());
                            newValue.setOption(option);
                            return variantValueRepository.save(newValue);
                        });

                result.add(value);
            }
        }

        return result;
    }

    // ==================== HELPER: Normalize tiếng Việt (bỏ dấu) ====================
    // Dùng để tạo normalized keyword → match với slug column trong tìm kiếm
    private String normalizeVietnamese(String input) {
        if (input == null) return "";
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        return normalized
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replaceAll("đ", "d").replaceAll("Đ", "d")
                .toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .trim();
    }

    // ==================== HELPER: Generate Slug ====================
    private String generateSlug(String name) {
        if (name == null) return "";
        String normalized = Normalizer.normalize(name, Normalizer.Form.NFD);
        String slug = normalized.replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replaceAll("đ", "d").replaceAll("Đ", "D")
                .toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("[\\s]+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");

        // Nếu slug đã tồn tại, thêm timestamp
        if (productRepository.findBySlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis();
        }

        return slug;
    }

    // ==================== HOMEPAGE ====================

    @Override
    public List<ProductDTO> getProductsByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) return Collections.emptyList();

        List<Product> products = productRepository.findAllById(ids);

        // Tạo map để giữ đúng thứ tự admin đã chọn
        Map<Long, Product> productMap = products.stream()
                .collect(Collectors.toMap(Product::getProductId, p -> p));

        return ids.stream()
                .filter(productMap::containsKey)
                .map(id -> mapEntityToDTO(productMap.get(id)))
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductDTO> getBestSellingProducts(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        List<Object[]> results = orderItemRepository.findBestSellingProductIds(pageable);

        if (results.isEmpty()) {
            // Fallback: lấy sản phẩm mới nhất nếu chưa có đơn hàng COMPLETED
            Page<Product> fallback = productRepository.findAll(
                    PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt")));
            return fallback.getContent().stream()
                    .map(this::mapEntityToDTO)
                    .collect(Collectors.toList());
        }

        List<Long> productIds = results.stream()
                .map(row -> (Long) row[0])
                .collect(Collectors.toList());

        return getProductsByIds(productIds);
    }

    @Override
    public List<ProductDTO> getBestSellingProductsByCategory(Long categoryId, int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        List<Object[]> results = orderItemRepository.findBestSellingProductIdsByCategory(categoryId, pageable);

        if (results.isEmpty()) {
            // Fallback: lấy sản phẩm mới nhất trong category
            Page<Product> fallback = productRepository.findByCategoryCategoryIdAndDeletedAtIsNull(
                    categoryId, PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt")));
            return fallback.getContent().stream()
                    .map(this::mapEntityToDTO)
                    .collect(Collectors.toList());
        }

        List<Long> productIds = results.stream()
                .map(row -> (Long) row[0])
                .collect(Collectors.toList());

        return getProductsByIds(productIds);
    }

    @Override
    @Transactional
    public void updateProductStatusBasedOnStock(Long productId) {
        Product product = productRepository.findById(productId).orElse(null);
        if (product == null) return;

        // Bỏ qua nếu sản phẩm đang bị nháp hoặc ẩn (chỉ tự động đổi khi nó là ACTIVE hoặc OUT_OF_STOCK)
        if (product.getStatus() == ProductStatus.DRAFT || product.getStatus() == ProductStatus.INACTIVE) {
            return;
        }

        int totalStock = product.getVariants().stream()
                .mapToInt(v -> v.getStockQuantity() != null ? v.getStockQuantity() : 0)
                .sum();

        if (totalStock <= 0 && product.getStatus() != ProductStatus.OUT_OF_STOCK) {
            product.setStatus(ProductStatus.OUT_OF_STOCK);
            productRepository.save(product);
        } else if (totalStock > 0 && product.getStatus() == ProductStatus.OUT_OF_STOCK) {
            product.setStatus(ProductStatus.ACTIVE);
            productRepository.save(product);
        }
    }
}
