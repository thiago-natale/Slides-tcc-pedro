// Notas do apresentador — aparecem só no modo apresentador (tecla P).
// Chave = data-fx do slide no index.html.
window.TCC = window.TCC || {};
TCC.notes = {
  cover: `Apresentar-se, o orientador e o tema.
• O gráfico à direita já é resultado do trabalho: o pace de cada grupo ao longo dos 9 segmentos da prova.`,
  timeline: `• 490 a.C.: segundo Heródoto, Filípides correu ~240 km de Atenas a Esparta pedindo ajuda militar. A corrida de ~40 km até Atenas aparece só em relatos posteriores.
• 1894: Michel Bréal propõe a prova.
• 1981: o COI aprova a maratona feminina.
• Até 1984, a prova olímpica mais longa para mulheres era de 1.500 m.`,
  pacing: `Fala do Pedro:
"O desempenho na maratona depende da capacidade física, do percurso e das decisões durante a prova. Uma dessas decisões é o pacing, ou seja, como a corredora distribui e regula o ritmo ao longo da corrida. Esse padrão pode ser constante, de aceleração progressiva ou de desaceleração."`,
  cv: `Fala do Pedro:
"Para medir quanto o ritmo oscila, usamos o coeficiente de variação, o CV. Ele relaciona a dispersão dos ritmos parciais com a média da própria atleta. Diferente do tempo final, ele mostra o quanto o ritmo variou entre os trechos."
• Etapa 1: fórmula · Etapa 2: tempo final × CV.`,
  just: `• No masculino de Paris 2024 (Santos, 2025), os mais bem classificados variaram menos. Falta olhar a prova feminina.
• O percurso de Paris tem subidas e descidas relevantes.
• Mulheres são 34% dos participantes na ciência do esporte e só 6% dos estudos são exclusivamente femininos.
• A participação feminina subiu de 39% para 43,95% na última década: a disparidade persiste.
• Fechar com a pergunta de pesquisa.`,
  obj: `• Geral: analisar a variabilidade do ritmo e sua relação com o nível de desempenho.
• Específicos: caracterizar (tempo, pace médio, CV) e comparar o CV entre os 4 grupos.`,
  sample: `• Estudo observacional, retrospectivo, dados públicos da World Athletics.
• 80 atletas que concluíram a prova; DNF excluídas.
• 4 grupos de 20 pela classificação final: G1 1ª–20ª, G2 21ª–40ª, G3 41ª–60ª, G4 61ª–80ª.
• As cores dos grupos se repetem em todos os gráficos.
• Possível pergunta: a classificação usada é a publicada no dia da prova (80 concluintes). Depois, uma atleta (Meringor, ROU, 7ª) foi desclassificada por doping e a página oficial hoje lista 79.`,
  pipe: `Exemplo com a campeã, Sifan Hassan:
1. Tempos de passagem nos km 5, 10, ..., 40 e na chegada.
2. Subtração → 9 segmentos (oito de 5 km e um de 2,195 km).
3. Pace de cada segmento em s/km (o último normalizado pela distância).
4. CV = DP ÷ média × 100, com DP amostral.
• A meia-maratona não entrou como segmento.`,
  stats: `• Média ± DP.
• Levene indicou variâncias heterogêneas → por isso ANOVA de Welch, que não exige variâncias iguais.
• Post hoc de Games-Howell, adequado para variâncias desiguais.
• p < 0,05; análises no Jamovi.`,
  table: `• O tempo total médio aumenta de G1 para G4.
• O CV: G1 4,1%, G2 3,9%, G3 5,1%, G4 7,9%.
• O DP grande do G4 (tempo e CV) vem da atleta com tempo muito superior às demais.`,
  cmp: `• ANOVA de Welch: F = 9,66; p < 0,001.
• G1 < G3 (p = 0,007) e G4 (p = 0,013).
• G2 < G3 (p = 0,001) e G4 (p = 0,009).
• Sem diferença entre G1 e G2 (p = 0,829) nem entre G3 e G4 (p = 0,099).`,
  box: `• G1 e G2 concentrados; G4 com a maior dispersão.
• O ponto isolado é Kinzang Lhamo (Butão), 80ª, 3:52:59, CV 26,6%: no último trecho o pace dela foi 68% mais lento que a própria média.
• Passar o mouse sobre qualquer ponto mostra a atleta.`,
  seg: `• Acima de 100% = mais lenta que a própria média; abaixo = mais rápida.
• Início: os grupos de pior classificação passaram os primeiros 15 km bem mais rápidos que a própria média (o G4 a ~92%) e depois perderam ritmo.
• Final: G3 e G4 terminam mais lentos que a própria média.
• Todos os grupos oscilam nos mesmos trechos (15–20 e 25–30 km).
• Análise descritiva, sem testes entre segmentos.`,
  disc1: `Fala do Pedro:
"O principal achado deste estudo foi que as atletas mais bem classificadas apresentaram menor variabilidade do pace entre os segmentos da prova. Os dois primeiros grupos tiveram CV médio próximo de 4%, inferior ao dos dois últimos grupos. Isso responde à nossa pergunta norteadora: existe diferença na oscilação relativa do ritmo conforme a classificação final."`,
  disc2: `Fala do Pedro:
"Esse resultado converge com a literatura. Santos-Lozano e colaboradores, em 2014, encontraram menor CV da velocidade entre os melhores corredores da Maratona de Nova York. Ristanović e colaboradores, em 2023, observaram menores mudanças de velocidade nos grupos mais rápidos, inclusive entre mulheres. E Santos, em 2025, analisando a maratona olímpica masculina de Paris 2024, também registrou menor CV entre os melhores colocados. Essas medidas não são idênticas à nossa, por isso não comparamos valores nem diferenças entre os sexos: é uma aproximação temática, não uma comparação estatística direta."`,
  disc3: `Fala do Pedro:
"É importante ter cuidado na interpretação, que é associativa. Nossos dados não mostram que reduzir a variabilidade produz melhor desempenho. Além disso, em provas de elite o ritmo também tem um componente tático: Renfree e St Clair Gibson, e Hanley, apontam que a formação de grupos e a perda de contato influenciam o pacing. Ou seja, o ritmo não depende só de atributos fisiológicos individuais.
O percurso também importa. Paris 2024 teve subidas importantes e descidas, e isso pode explicar parte da oscilação entre os segmentos. Maior oscilação não significa, necessariamente, estratégia inadequada: ajustar o ritmo ao relevo pode ser uma resposta apropriada. Por isso, a menor variabilidade das melhores não deve ser generalizada como condição universal para qualquer terreno."`,
  lim: `Uma prova; grupos pela própria classificação; sem ajuste para inclinação, clima ou tática; segmentos longos; último trecho com o mesmo peso; uma atleta do G4 muito acima das demais.`,
  concl: `• A variabilidade do pace diferiu entre os grupos.
• As 40 primeiras tiveram CV menor que as atletas da 41ª à 80ª posição.
• Regularidade associada a melhor classificação — associação, não causalidade.
• Altimetria e tática precisam entrar na interpretação.`,
  refs: `Referências usadas na apresentação.`,
  photo: `Montagem com pessoas que fizeram parte da trajetória.`,
  end: `Agradecer e abrir para perguntas. Esc abre a grade para voltar a qualquer slide.`
};
