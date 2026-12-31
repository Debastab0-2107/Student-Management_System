package com.example.demo.service;

import com.example.demo.dto.request.ContactMessageRequest;

public interface ContactEmailService {

    void sendContactMessage(ContactMessageRequest request);
}
