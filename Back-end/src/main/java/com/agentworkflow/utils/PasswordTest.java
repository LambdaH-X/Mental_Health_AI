package com.agentworkflow.utils;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordTest {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        // Test password
        String rawPassword = "123";
        
        // Encrypted passwords from database
        String encodedPassword1 = "$2a$10$IJ1qcZw75SeXofL/yfHd1uTtx/2y7G.Y9L.gnUQlq7sBRg2fhKVfm"; // user
        String encodedPassword2 = "$2a$10$JQUrIpWGOlXEJ9HmBw4VxeESolCGvpi5zy4vPF5WW/fwOLMpEg2aW"; // testuser123
        String encodedPassword3 = "$2a$10$jsroc7l1F563vDUQxDFBtuNeF/l73haVkSUdW42Pd7yGqd/4iH42y"; // user1
        
        // Verify passwords
        System.out.println("Password '123' matches user's password: " + encoder.matches(rawPassword, encodedPassword1));
        System.out.println("Password '123' matches testuser123's password: " + encoder.matches(rawPassword, encodedPassword2));
        System.out.println("Password '123' matches user1's password: " + encoder.matches(rawPassword, encodedPassword3));
        
        // Generate new password (for testing)
        System.out.println("New encoded password for '123': " + encoder.encode(rawPassword));
    }
}