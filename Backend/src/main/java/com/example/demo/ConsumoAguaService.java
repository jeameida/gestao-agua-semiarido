package com.example.demo;

import org.springframework.stereotype.Service;

@Service
public class ConsumoAguaService {

    private static final double LITROS_POTAVEIS_POR_PESSOA_DIA = 4.0;

    private ConfiguracaoCasa configuracaoAtual = new ConfiguracaoCasa(
        5,
        0,
        500.0,
        0.90,
        ModoConsum.RODIZIO_MODERADO,
        4,
        10.0
    );

    public DashboardResumo obterResumoAtual() {
        return calcularResumo(configuracaoAtual);
    }

    public DashboardResumo atualizarConfiguracao(ConfiguracaoCasa novaConfiguracao) {
        if (novaConfiguracao == null) {
            throw new IllegalArgumentException("A configuração da casa não pode ser nula.");
        }
        this.configuracaoAtual = novaConfiguracao;
        return calcularResumo(configuracaoAtual);
    }

    public DashboardResumo calcularResumo(ConfiguracaoCasa config) {
        if (config == null) {
            throw new IllegalArgumentException("A configuração da casa não pode ser nula.");
        }

        double volumeUtil = config.capacidadeCaixaLitros() * config.fatorVolumeUtil();
        double litrosCaixaPorPessoa = config.modoConsumo().getLitroPessoasPorDia() - LITROS_POTAVEIS_POR_PESSOA_DIA;
        double consumoDiarioCaixa = litrosCaixaPorPessoa * config.pessoas();
        double autonomiaCaixaDias = Math.round((volumeUtil / consumoDiarioCaixa) * 100.0) / 100.0;

        return new DashboardResumo(
            config.pessoas(),
            volumeUtil,
            consumoDiarioCaixa,
            autonomiaCaixaDias,
            config.garrafoesLacrados()
        );
    }
}

