package com.example.demo;

public record DashboardResumo(
    int pessoas,
    double volumeUtilLitros,
    double consumoDiarioCaixaLitros,
    double autonomiaCaixaDias,
    int garrafoesLacrados,
    double consumoDiarioPotavelLitros,
    double autonomiaGarrafoesDias,
    double gastoMensalGarrafoes,
    String alertaReposicaoGarrafao
) {}
