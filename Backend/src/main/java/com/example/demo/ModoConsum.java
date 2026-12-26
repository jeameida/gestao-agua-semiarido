package com.example.demo;

public enum ModoConsum {
    NORMAL(130.0),
    RODIZIO_MODERADO(50.0),
    RACIONAMENTO_SEVERO(15.0);

    private final double litroPessoasPorDia;

    ModoConsum(double litroPessoasPorDia){
        this.litroPessoasPorDia = litroPessoasPorDia;
    }

    public double getLitroPessoasPorDia() {
        return litroPessoasPorDia;
    }
}
