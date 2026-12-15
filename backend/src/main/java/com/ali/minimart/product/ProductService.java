package com.ali.minimart.product;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listActiveProducts() {
        return productRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        String sku = request.sku().trim();
        if (productRepository.findBySku(sku).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }

        String barcode = request.barcode() != null && !request.barcode().isBlank()
                ? request.barcode().trim()
                : null;
        if (barcode != null && productRepository.findByBarcode(barcode).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Barcode already exists");
        }

        Product product = new Product();
        product.setSku(sku);
        product.setBarcode(barcode);
        product.setName(request.name().trim());
        product.setCostPrice(request.costPrice());
        product.setSellPrice(request.sellPrice());
        product.setStockQty(request.stockQty());
        product.setReorderLevel(request.reorderLevel());

        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse restock(Long id, RestockRequest request) {
        Product product = findOrThrow(id);
        product.setStockQty(product.getStockQty() + request.quantity());
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updatePrices(Long id, UpdatePriceRequest request) {
        Product product = findOrThrow(id);
        product.setCostPrice(request.costPrice());
        product.setSellPrice(request.sellPrice());
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse deactivate(Long id) {
        Product product = findOrThrow(id);
        product.setActive(false);
        return ProductResponse.from(productRepository.save(product));
    }

    private Product findOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }
}
