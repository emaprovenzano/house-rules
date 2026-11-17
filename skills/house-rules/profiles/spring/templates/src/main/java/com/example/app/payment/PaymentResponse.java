package com.example.app.payment;

import java.math.BigDecimal;

public record PaymentResponse(Long id, BigDecimal amount, String currency) {

    static PaymentResponse from(Payment payment) {
        return new PaymentResponse(payment.getId(), payment.getAmount(), payment.getCurrency());
    }
}
