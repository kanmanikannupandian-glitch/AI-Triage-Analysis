package com.swasthya.gateway.controller;

import com.swasthya.gateway.security.JwtValidator;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.util.Collections;
import java.util.Enumeration;
import java.util.Map;

@RestController
public class ProxyController {

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private JwtValidator jwtValidator;

    @Value("${services.auth}")
    private String authServiceUrl;

    @Value("${services.patients}")
    private String patientServiceUrl;

    @Value("${services.doctors}")
    private String doctorServiceUrl;

    @Value("${services.triage}")
    private String triageServiceUrl;

    @Value("${services.appointments}")
    private String appointmentServiceUrl;

    @Value("${services.consultations}")
    private String consultationServiceUrl;

    @Value("${services.prescriptions}")
    private String prescriptionServiceUrl;

    @RequestMapping("/api/v1/**")
    public ResponseEntity<?> proxyRequest(@RequestBody(required = false) byte[] body, HttpMethod method, HttpServletRequest request) {
        String path = request.getRequestURI();
        String queryString = request.getQueryString();

        // 1. OPTIONS preflight requests bypass JWT and return 200 OK
        if (HttpMethod.OPTIONS.equals(method)) {
            return ResponseEntity.ok().build();
        }

        // 2. Identify target microservice base URL
        String targetBaseUrl;
        if (path.startsWith("/api/v1/auth")) {
            targetBaseUrl = authServiceUrl;
        } else if (path.startsWith("/api/v1/patients")) {
            targetBaseUrl = patientServiceUrl;
        } else if (path.startsWith("/api/v1/doctors")) {
            targetBaseUrl = doctorServiceUrl;
        } else if (path.startsWith("/api/v1/triage") || path.startsWith("/api/v1/ai")) {
            targetBaseUrl = triageServiceUrl;
        } else if (path.startsWith("/api/v1/appointments")) {
            targetBaseUrl = appointmentServiceUrl;
        } else if (path.startsWith("/api/v1/consultations")) {
            targetBaseUrl = consultationServiceUrl;
        } else if (path.startsWith("/api/v1/prescriptions")) {
            targetBaseUrl = prescriptionServiceUrl;
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Route not found"));
        }

        // 3. Extract and Validate JWT Token if Authorization header is provided
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            if (jwtValidator.validateToken(token)) {
                Claims claims = jwtValidator.getClaims(token);
                if (claims != null) {
                    String role = claims.get("role") != null ? claims.get("role").toString().toUpperCase() : "";
                    
                    // Admin Endpoint RBAC check (if explicitly targeting admin routes)
                    boolean isAdminOnlyEndpoint = (
                        path.startsWith("/api/v1/admin") ||
                        path.equals("/api/v1/doctors/applications")
                    );

                    if (isAdminOnlyEndpoint && !"ADMIN".equals(role)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Forbidden: Admin authority required"));
                    }
                }
            }
        }

        // 4. Forward Request cleanly to Target Microservice preserving Authorization header
        String targetUrl = targetBaseUrl + path + (queryString != null ? "?" + queryString : "");

        HttpHeaders headers = new HttpHeaders();
        Enumeration<String> headerNames = request.getHeaderNames();
        if (headerNames != null) {
            while (headerNames.hasMoreElements()) {
                String headerName = headerNames.nextElement();
                if (!headerName.equalsIgnoreCase("host") && !headerName.equalsIgnoreCase("content-length")) {
                    headers.put(headerName, Collections.list(request.getHeaders(headerName)));
                }
            }
        }

        HttpEntity<byte[]> httpEntity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<byte[]> response = restTemplate.exchange(new URI(targetUrl), method, httpEntity, byte[].class);
            
            HttpHeaders respHeaders = new HttpHeaders();
            if (response.getHeaders() != null) {
                response.getHeaders().forEach((hName, hValues) -> {
                    if (!hName.equalsIgnoreCase("Access-Control-Allow-Origin") &&
                        !hName.equalsIgnoreCase("Access-Control-Allow-Methods") &&
                        !hName.equalsIgnoreCase("Access-Control-Allow-Headers") &&
                        !hName.equalsIgnoreCase("Access-Control-Allow-Credentials") &&
                        !hName.equalsIgnoreCase("Access-Control-Max-Age")) {
                        respHeaders.put(hName, hValues);
                    }
                });
            }

            return new ResponseEntity<>(response.getBody(), respHeaders, response.getStatusCode());
        } catch (HttpStatusCodeException e) {
            HttpHeaders errHeaders = new HttpHeaders();
            if (e.getResponseHeaders() != null) {
                e.getResponseHeaders().forEach((hName, hValues) -> {
                    if (!hName.equalsIgnoreCase("Access-Control-Allow-Origin") &&
                        !hName.equalsIgnoreCase("Access-Control-Allow-Methods") &&
                        !hName.equalsIgnoreCase("Access-Control-Allow-Headers") &&
                        !hName.equalsIgnoreCase("Access-Control-Allow-Credentials") &&
                        !hName.equalsIgnoreCase("Access-Control-Max-Age")) {
                        errHeaders.put(hName, hValues);
                    }
                });
            }
            return ResponseEntity.status(e.getStatusCode()).headers(errHeaders).body(e.getResponseBodyAsByteArray());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Gateway Proxy Error: " + e.getMessage()));
        }
    }
}
