// Tudo que muda no site fica aqui. Horários no fuso de Brasília.
const CONFIG = {
  discord: { convite: "", widgetId: "", segundos: 20 }, // convite: "https://discord.gg/xxxx". Vazio, o site esconde todos os botões do Discord
  abertura: "2027-03-01T19:00:00-03:00", // inauguração: 1º de março de 2027, 19h de Brasília
  status: "Em teste fechado",
  eventos: [
    { nome: "Team vs Team", horas: ["11:00", "14:00", "17:00", "20:00", "23:00"], texto: "Dois times, cinco minutos de luta." },
    { nome: "Capture the Flag", horas: ["00:00", "13:00", "18:00"], texto: "Roube a bandeira e volte vivo." },
    { nome: "Deathmatch", horas: ["12:00", "15:00", "21:00"], texto: "Todos contra todos." },
    { nome: "Solo Boss", horas: ["19:00", "19:05", "19:12"], texto: "Três chefes em Giran Harbor, sete minutos cada." }
  ],
  // nome, texto, selo, imagem de fundo, enquadramento. Com imagem, vira cena de tela inteira.
  recursos: [
    ["Torneio", "Arenas 1x1, 3x3 e 9x9 com ranking próprio.", "Em breve", "terraco", "28% 30%"],
    ["Vote PvP Zone", "Os jogadores votam no mapa. A luta roda todos os dias, em partidas de 30 minutos.", "", "maga", "20% 40%"],
    ["Kill the Boss", "Chefe para a party a cada 6 horas.", "", "dragao", "60% 30%"],
    ["Dungeon", "Modo solo e modo de 9 jogadores, com recompensa no fim.", "", "noite", "85% 40%"],
    ["Caça ao tesouro", "Um novo tesouro no mapa a cada 10 minutos."],
    ["Auto farm", "Ligue pelo comando dentro do jogo e continue evoluindo."],
    ["Skins", "Troque a aparência sem mudar os atributos."],
    ["Loja offline", "Feche o jogo e sua loja continua vendendo por até 10 dias."]
  ],
  info: [
    ["Rates", [["Experiência", "200x"], ["SP", "200x"], ["Adena", "2x"], ["Drop", "1x"], ["Spoil", "1x"]]],
    ["Começo", [["Crônica", "Interlude"], ["Adena inicial", "5.000.000"], ["Subclasse", "Sem quest, em qualquer cidade"], ["Skills", "Aprendizado automático"], ["Auto loot", "Ligado, menos em raid"]]],
    ["Enchant", [["Seguro", "+3"], ["Máximo", "+16"], ["Chance de +4 a +16", "70%"], ["Scrolls", "Normal, Blessed e Gold"]]],
    ["Olimpíada", [["Período", "2 semanas"], ["Horário", "18:00 às 00:00"], ["Lutas mínimas para herói", "9"], ["Enchant máximo", "+6"]]],
    ["Castle Siege", [["Dia", "Sábado, 16:00"], ["Duração", "2 horas"], ["Intervalo", "A cada 2 semanas"], ["Nível do clã", "4 ou mais"]]],
    ["Regras de jogo", [["Buffs", "30 espaços"], ["Contas por PC", "1"], ["Clãs por aliança", "2"], ["Reinício diário", "05:10"]]]
  ],
  enchant: { seguro: 3, maximo: 16, chance: 70 }, // igual ao enchants.xml do servidor
  castelos: [ // nome, posição no mapa (%); o quarto valor é o clã dono
    ["Gludio", 53.27, 57.21], ["Dion", 64.55, 68.09], ["Giran", 88.63, 64.86], ["Oren", 78.26, 39.0], ["Aden", 93.03, 35.15],
    ["Innadril", 93.61, 90.38], ["Goddard", 91.36, 25.41], ["Rune", 58.97, 26.33], ["Schuttgart", 72.94, 8.44]
  ],
  clas: {}, // cor de cada clã no mapa
  siege: { dia: 6, hora: "16:00", semanas: 2 }, // 6 = sábado
  // Kits iniciais. Cada item segue a ordem das figuras em img/kit-itens.webp.
  // Em "tem": 0 = não vem no kit, 1 = vem (aparece ✓), texto = o que aparece à direita, ["1x", "5d"] = quantidade antes do nome.
  kits: {
    ate: "", // fim da promoção, ex. "2027-03-31T23:59:00-03:00"; vazio não mostra prazo
    itens: ["Ticket Armor A Grade", "Ticket Weapon A Grade", "Ticket Jewel A Grade", "Lucky Rune", "Status VIP", "Status Noblesse", "1000x CP Potion"],
    lista: [
      { nome: "Basic", frase: "Para começar bem", tem: ["+6", "+6", "+6", "12h", 0, 0, 0], de: 99.99, por: 49.99 },
      { nome: "Improved", frase: "Para subir na frente", tem: ["+6", "+6", "+6", "12h", ["1x", "5d"], 0, 0], de: 149.99, por: 69.99 },
      { nome: "Premium", frase: "Para já chegar brigando", tem: ["+6", "+6", "+6", "12h", ["1x", "15d"], 1, 0], de: 199.99, por: 99.99 },
      { nome: "Elite", frase: "Para quem quer o trono", tem: ["+6", "+6", "+6", "12h", ["2x", "15d"], 1, 1], de: 299.99, por: 119.99, selo: "Mais completo" }
    ]
  },
  // Vitrine grade S, dos modelos originais do Interlude: botão, nome no jogo, atributo, imagem, espessura e limite do giro
  armas: [
    ["Espada", "Forgotten Blade", "P. Atk. 281", "a-espada", 0.036],
    ["Arco", "Draconic Bow", "Grade S, duas mãos", "a-arco", 0.06],
    ["Cajado", "Imperial Staff", "Grade S, duas mãos", "a-cajado", 0.035],
    ["Adaga", "Angel Slayer", "P. Atk. 246", "a-adaga", 0.036],
    ["Maça", "Arcana Mace", "Grade S, para magos", "a-maca", 0.05],
    ["Montante", "Heaven's Divider", "Grade S, duas mãos", "a-montante", 0.036],
    ["Lança", "Saint Spear", "Grade S, golpe em área", "a-lanca", 0.028],
    ["Martelo", "Basalt Battlehammer", "Grade S, uma mão", "a-martelo", 0.1],
    ["Duplas", "Tallum Blade e Dark Legion's Edge", "Grade S, uma em cada mão", "a-duplas", 0.034, 0.7],
    ["Escudo", "Imperial Crusader Shield", "Grade S, com asas de prata", "a-escudo", 0.07],
    ["Set pesado", "Imperial Crusader", "Peitoral com P. Def. 205", "a-s-imperial", 0.075, 0.34],
    ["Set leve", "Draconic Leather", "Grade S, para arqueiros e adagas", "a-s-draconic", 0.06, 0.34],
    ["Set de mago", "Major Arcana", "Grade S, para quem conjura", "a-s-arcana", 0.05, 0.34]
  ],
  noticias: [
    ["28 de dezembro de 2026", "L2DONA entra em teste fechado", "Estamos ajustando cliente, eventos e balanceamento antes de abrir as portas. A inauguração é no dia 1º de março de 2027, às 19h."],
    ["28 de dezembro de 2026", "Vai ser 200x", "Experiência e SP em 200x, adena em 2x e drop em 1x. Você chega rápido ao fim da subida e o resto se decide na luta."]
  ]
};
