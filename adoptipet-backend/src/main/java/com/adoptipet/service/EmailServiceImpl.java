package com.adoptipet.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Override
    public void sendCodeEmail(String to, String code) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject("Cod de verificare - AdoptiPet");
            String htmlContent = """
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
                    <div style="text-align: center;">
                        <img src="https://adoptipet-bucket-cristina.s3.eu-north-1.amazonaws.com/logo.png" alt="AdoptiPet" style="margin-left: 20px;" />
                        <h2 style="color: #5e3bb4;">Codul tău de verificare</h2>
                        <p style="font-size: 16px; color: #333;">Folosește codul de mai jos pentru a reseta parola:</p>
                        <div style="font-size: 28px; font-weight: bold; margin: 20px 0; color: #000;">%s</div>
                        <p style="font-size: 14px; color: #777;">Codul este valabil timp de 5 minute.</p>
                        <hr style="margin: 30px 0;">
                        <p style="font-size: 12px; color: #aaa;">Acest email a fost generat automat de platforma AdoptiPet.</p>
                    </div>
                </div>
            </div>
        """.formatted(code);

            helper.setText(htmlContent, true);
            mailSender.send(message);

        } catch (Exception e) {
            throw new RuntimeException("Eroare la trimiterea emailului: " + e.getMessage());
        }
    }
}
