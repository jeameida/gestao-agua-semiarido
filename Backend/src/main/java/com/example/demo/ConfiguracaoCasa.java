package com.example.demo;

public record ConfiguracaoCasa(int pessoas, int pets, double capacidadeCaixaLitros, double fatorVolumeUtil, ModoConsum modoConsumo, int garrafoesLacrados, double precoGarrafao) {

    public ConfiguracaoCasa {
        if(pessoas <= 0){throw new IllegalArgumentException("mensagem objetiva");}
        if(pets < 0){throw new IllegalArgumentException("mensagem objetiva");}
        if(capacidadeCaixaLitros <= 0){throw new IllegalArgumentException("mensagem objetiva");}
        if(fatorVolumeUtil <= 0 || fatorVolumeUtil > 1){throw new IllegalArgumentException("mensagem objetiva");}
        if(modoConsumo == null){throw new IllegalArgumentException("mensagem objetiva");}
        if(garrafoesLacrados < 0){throw new IllegalArgumentException("mensagem objetiva");}
        if(precoGarrafao < 0){throw new IllegalArgumentException("mensagem objetiva");}
    }
}

