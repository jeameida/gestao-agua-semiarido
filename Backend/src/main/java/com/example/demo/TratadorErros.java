package com.example.demo;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class TratadorErros {
    
     @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> tratarArgumentoInvalido(IllegalArgumentException ex) {
        String mensagem = ex.getMessage() != null ? ex.getMessage() : "Parâmetro inválido.";
        return ResponseEntity.badRequest().body(Map.of("erro", mensagem));
    }
}
