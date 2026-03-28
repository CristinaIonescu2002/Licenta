package com.adoptipet.service;

public interface EmailService {
    void sendCodeEmail(String to, String code);
}
