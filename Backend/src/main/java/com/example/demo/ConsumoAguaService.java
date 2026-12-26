package com.example.demo;

import org.springframework.stereotype.Service;

@Service
public class ConsumoAguaService {

    private static final double LITROS_POTAVEIS_POR_PESSOA_DIA = 4.0;
    private static final double LITROS_POTAVEIS_POR_PET_DIA = 1.0;
    private static final double LITROS_POR_GARRAFAO = 20.0;
    private static final double DIAS_NO_MES = 30.0;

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

        double volumeUtil = arredondar(config.capacidadeCaixaLitros() * config.fatorVolumeUtil());
        double litrosCaixaPorPessoa = config.modoConsumo().getLitroPessoasPorDia() - LITROS_POTAVEIS_POR_PESSOA_DIA;
        double consumoDiarioCaixa = arredondar(litrosCaixaPorPessoa * config.pessoas());
        double autonomiaCaixaDias = arredondar(volumeUtil / consumoDiarioCaixa);

        double consumoPotavel = arredondar(
            (config.pessoas() * LITROS_POTAVEIS_POR_PESSOA_DIA)
                + (config.pets() * LITROS_POTAVEIS_POR_PET_DIA)
        );
        double autonomiaGarrafoes = arredondar(
            (config.garrafoesLacrados() * LITROS_POR_GARRAFAO) / consumoPotavel
        );
        double garrafoesPorMes = (consumoPotavel * DIAS_NO_MES) / LITROS_POR_GARRAFAO;
        double gastoMensal = arredondar(garrafoesPorMes * config.precoGarrafao());
        String alerta = definirAlertaReposicao(config.garrafoesLacrados(), autonomiaGarrafoes);

        return new DashboardResumo(
            config.pessoas(),
            volumeUtil,
            consumoDiarioCaixa,
            autonomiaCaixaDias,
            config.garrafoesLacrados(),
            consumoPotavel,
            autonomiaGarrafoes,
            gastoMensal,
            alerta
        );
    }

    private String definirAlertaReposicao(int garrafoesLacrados, double autonomiaGarrafoes) {
        if (garrafoesLacrados == 0 || autonomiaGarrafoes < 1.0) {
            return "CRITICO";
        }
        if (garrafoesLacrados <= 1 || autonomiaGarrafoes < 2.0) {
            return "ATENCAO";
        }
        return "OK";
    }

    private double arredondar(double valor) {
        return Math.round(valor * 100.0) / 100.0;
    }
}
