package com.luminous.api.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "user_addresses")
public class UserAddress {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "address_id")
    private Long addressId;

    @NotBlank
    @Size(max = 100)
    @Column(name = "full_name")
    private String fullName;

    @Size(max = 20)
    @Column(name = "phone")
    private String phone;

    @NotBlank
    @Column(name = "address_line")
    private String addressLine;

    @Column(name = "ward")
    private String ward;

    @NotBlank
    @Column(name = "district")
    private String district;

    @NotBlank
    @Column(name = "city")
    private String city;

    @Column(name = "is_default")
    private Boolean isDefault = false;

    // === Relationships ===

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;
}
