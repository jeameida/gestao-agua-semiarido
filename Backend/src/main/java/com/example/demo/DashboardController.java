package com.example.demo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {
     private ConsumoAguaService service;

     public DashboardController(ConsumoAguaService service){
        this.service = service;
     }

    @GetMapping("/dashboard")
    public DashboardResumo obterResumo() {
        return service.obterResumoAtual();
    }

    @PutMapping("/configuracao")
    public DashboardResumo atualizarConfiguracao(@RequestBody ConfiguracaoCasa novaConfiguracaoCasa){
        return service.atualizarConfiguracao(novaConfiguracaoCasa);
    }
}
