package com.example.app.payment;

import com.example.app.shared.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The payments API for controllers and other domains: takes and returns DTOs, never entities. */
@Service
public class PaymentService {

    private final PaymentRepository repository;

    PaymentService(PaymentRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public PaymentResponse create(PaymentRequest request) {
        Payment payment = repository.save(new Payment(request.amount(), request.currency()));
        return PaymentResponse.from(payment);
    }

    @Transactional(readOnly = true)
    public PaymentResponse get(Long id) {
        return repository
                .findById(id)
                .map(PaymentResponse::from)
                .orElseThrow(() -> new NotFoundException("Payment " + id + " not found"));
    }
}
