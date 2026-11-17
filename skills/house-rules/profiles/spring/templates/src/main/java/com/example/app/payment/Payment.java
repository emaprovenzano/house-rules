package com.example.app.payment;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import java.math.BigDecimal;

@Entity
class Payment {

    @Id
    @GeneratedValue
    private Long id;

    private BigDecimal amount;
    private String currency;

    protected Payment() {}

    Payment(BigDecimal amount, String currency) {
        this.amount = amount;
        this.currency = currency;
    }

    Long getId() {
        return id;
    }

    BigDecimal getAmount() {
        return amount;
    }

    String getCurrency() {
        return currency;
    }
}
