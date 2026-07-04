package com.ledger.controller;

import com.ledger.dto.request.LoginRequest;
import com.ledger.dto.request.RegisterRequest;
import com.ledger.dto.response.LoginResponse;
import com.ledger.entity.User;
import com.ledger.service.UserService;
import com.ledger.util.JwtTokenUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        System.out.println("✅ register 方法被调用了！");
        User user = userService.register(request.getUsername(), request.getPassword(), request.getEmail());
        String token = jwtTokenUtil.generateToken(user.getUsername());
        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setUserId(user.getId());
        response.setUsername(user.getUsername());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        User user = userService.authenticate(request.getUsername(), request.getPassword());
        String token = jwtTokenUtil.generateToken(user.getUsername());
        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setUserId(user.getId());
        response.setUsername(user.getUsername());
        return ResponseEntity.ok(response);
    }
}