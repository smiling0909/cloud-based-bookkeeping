package com.ledger.config;

// 因为 application.properties 中已经排除了 SecurityAutoConfiguration，
// 所以即使这个类存在，也不会被加载。但为避免冲突，我们将其内容清空。

// @Configuration
// @EnableWebSecurity
public class SecurityConfig {
    // 所有内容都不需要，Spring 不会加载这个类
}
