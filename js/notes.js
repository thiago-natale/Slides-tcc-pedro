// Notas do apresentador — aparecem só no modo apresentador (tecla P).
window.TCC = window.TCC || {};
TCC.notes = [
  // 01 Capa
  `Apresentar-se, o orientador e o tema.
• O gráfico à direita já é resultado do trabalho: o pace de cada grupo ao longo dos 9 segmentos da prova.`,
  // 02 Origem
  `• 490 a.C.: segundo Heródoto, Filípides correu ~240 km de Atenas a Esparta pedindo ajuda militar. A corrida de ~40 km até Atenas aparece só em relatos posteriores.
• 1894: Michel Bréal propõe a prova.
• 1981: o COI aprova a maratona feminina.
• Até 1984, a prova olímpica mais longa para mulheres era de 1.500 m.`,
  // 03 Pacing
  `• Desempenho em maratona é multifatorial.
• Pacing = como a atleta distribui e regula o ritmo ao longo da prova.
• Três padrões possíveis: constante, aceleração progressiva e desaceleração.
• Lembrar: pace é tempo por km, então valor MAIOR = MAIS LENTO.`,
  // 04 CV
  `• O CV mede o quanto o ritmo oscila em relação à média da própria atleta.
• Etapa 1: Gardadi (10ª): pontos colados na média → CV baixo.
• Etapa 2: Julien (74ª): começou rápido e perdeu ritmo → CV alto.
• Etapa 3: embaralhar os trechos — o CV NÃO muda. Por isso o CV não diz QUANDO a oscilação aconteceu (limitação discutida depois).`,
  // 05 Justificativa
  `• No masculino de Paris 2024 (Santos, 2025), os mais bem classificados variaram menos. Falta olhar a prova feminina.
• O percurso de Paris tem subidas e descidas relevantes.
• Mulheres são 34% dos participantes na ciência do esporte e só 6% dos estudos são exclusivamente femininos.
• A participação feminina subiu de 39% para 43,95% na última década: a disparidade persiste.
• Fechar com a pergunta de pesquisa.`,
  // 06 Objetivos
  `• Geral: analisar a variabilidade do ritmo e sua relação com o nível de desempenho.
• Específicos: caracterizar (tempo, pace médio, CV) e comparar o CV entre os 4 grupos.`,
  // 07 Amostra
  `• Estudo observacional, retrospectivo, dados públicos da World Athletics.
• 80 atletas que concluíram a prova; DNF excluídas.
• 4 grupos de 20 pela classificação final: G1 1ª–20ª, G2 21ª–40ª, G3 41ª–60ª, G4 61ª–80ª.
• As cores dos grupos se repetem em todos os gráficos.
• Possível pergunta: a classificação usada é a publicada no dia da prova (80 concluintes). Depois, uma atleta (Meringor, ROU, 7ª) foi desclassificada por doping e a página oficial hoje lista 79.`,
  // 08 Pipeline
  `Exemplo com a campeã, Sifan Hassan:
1. Tempos de passagem nos km 5, 10, ..., 40 e na chegada.
2. Subtração → 9 segmentos (oito de 5 km e um de 2,195 km).
3. Pace de cada segmento em s/km (o último normalizado pela distância).
4. CV = DP ÷ média × 100, com DP amostral.
• A meia-maratona não entrou como segmento.`,
  // 09 Estatística
  `• Média ± DP.
• Levene indicou variâncias heterogêneas → por isso ANOVA de Welch, que não exige variâncias iguais.
• Post hoc de Games-Howell, adequado para variâncias desiguais.
• p < 0,05; análises no Jamovi.`,
  // 10 Tabela
  `• O tempo total médio aumenta de G1 para G4.
• O CV: G1 4,1%, G2 3,9%, G3 5,1%, G4 7,9%.
• O DP grande do G4 (tempo e CV) vem da atleta com tempo muito superior às demais.`,
  // 11 Comparação
  `• ANOVA de Welch: F = 9,66; p < 0,001.
• G1 < G3 (p = 0,007) e G4 (p = 0,013).
• G2 < G3 (p = 0,001) e G4 (p = 0,009).
• Sem diferença entre G1 e G2 (p = 0,829) nem entre G3 e G4 (p = 0,099).`,
  // 12 Distribuição
  `• G1 e G2 concentrados; G4 com a maior dispersão.
• O ponto isolado é Kinzang Lhamo (Butão), 80ª, 3:52:59, CV 26,6%: no último trecho o pace dela foi 68% mais lento que a própria média.
• Passar o mouse sobre qualquer ponto mostra a atleta.`,
  // 13 Segmentos
  `• Acima de 100% = mais lenta que a própria média; abaixo = mais rápida.
• Início: os grupos de pior classificação passaram os primeiros 15 km bem mais rápidos que a própria média (o G4 a ~92%) e depois perderam ritmo.
• Final: G3 e G4 terminam mais lentos que a própria média.
• Todos os grupos oscilam nos mesmos trechos (15–20 e 25–30 km).
• Análise descritiva, sem testes entre segmentos.`,
  // 14 Discussão 1
  `• G1 e G2 com CV ~4%, menor que G3 e G4.
• Concorda com Santos-Lozano (2014) e Ristanović (2023).
• Tática: as 5 primeiras correram juntas, como um bloco — perfis praticamente idênticos. Em prova de elite, o ritmo também é decisão tática (Renfree; Hanley).`,
  // 15 Discussão 2
  `• Santos (2025), masculino de Paris: mesma direção, mas os números e os sexos não são comparáveis.
• Percurso com subidas e descidas: oscilar mais pode ser adaptação ao terreno, não necessariamente estratégia ruim.
• O CV resume a oscilação, mas não diz sentido, momento nem causa.
• CV do pace ≠ CV da velocidade em valor numérico.`,
  // 16 Limitações
  `Uma prova; grupos pela própria classificação; sem ajuste para inclinação, clima ou tática; segmentos longos; último trecho com o mesmo peso; uma atleta do G4 muito acima das demais.`,
  // 17 Conclusão
  `• A variabilidade do pace diferiu entre os grupos.
• As 40 primeiras tiveram CV menor que as atletas da 41ª à 80ª posição.
• Regularidade associada a melhor classificação — associação, não causalidade.
• Altimetria e tática precisam entrar na interpretação.`,
  // 18 Referências
  `Referências usadas na apresentação.`,
  // 19 Obrigado
  `Agradecer e abrir para perguntas. Esc abre a grade para voltar a qualquer slide.`
];
