// Tudo que muda no site fica aqui. Horários no fuso de Brasília.
const CONFIG = {
  api: "https://api.l2dona.com.br", // serviço de contas na VPS. Vazio = cadastro e painel avisam "Em breve"
  doacao: true, // true = doação aberta para todos (Bruno, 30/12). false = "Em breve", menos para quem abriu o site com ?painel=teste
  apiTeste: "https://api.l2dona.com.br", // usado só por quem abre o site com ?painel=teste, se api estiver vazio
  discord: { convite: "https://discord.gg/GGt5GU2Qke", widgetId: "", segundos: 20 }, // convite permanente. widgetId: 1587299245440897044, só depois de ligar o widget no Discord (Config. do servidor > Engajamento)
  abertura: "2027-03-01T19:00:00-03:00", // inauguração: 1º de março de 2027, 19h de Brasília
  aberturaExemplo: false,                 // mude para false quando a data for a real
  status: "Já dá para criar a conta e jogar",
  downloads: [ // nome, texto, tamanho, [serviço, endereço]; sem endereço mostra "Disponível em breve"
    ["Launcher L2DONA", "Baixa o cliente e o patch, instala tudo e atualiza sozinho. Alguns antivírus podem bloquear este programa. Já estamos cuidando disso.", "1,6 MB", [["Baixar", "https://l2dona.com.br/comingsoon/launcher/L2DONA-Launcher.exe"]]],
    ["Cliente Interlude", "O jogo limpo, sem os arquivos do L2DONA. O launcher já baixa este arquivo: use o botão só para instalar por conta própria.", "3,1 GB", [["MediaFire", "https://www.mediafire.com/file/ezls5h252kxvdne/L2DONA-Cliente-Interlude.zip/file"]]],
    ["Patch L2DONA", "Os arquivos do L2DONA, para quem prefere instalar sem o launcher. Extraia por cima do cliente. Versão de 31/12/2026.", "3,2 GB", [["MediaFire", "https://www.mediafire.com/file/c33cnq4bjdeoi1l/L2DONA-Patch-2026-12-31.7z/file"]]],
    ["WinRAR", "Só para quem instala sem o launcher. O botão abre o site oficial do WinRAR.", "", [["Site oficial", "https://www.win-rar.com/download.html?&L=9"]]]
  ],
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
  // Mapa vivo: castelo, posição no mapa (%), dono, desde quando. Donos de EXEMPLO até o servidor abrir.
  donosExemplo: true,
  castelos: [
    ["Gludio", 53.27, 57.21, "Corvos"], ["Dion", 64.55, 68.09, "Vigília"], ["Giran", 88.63, 64.86, "Aurora"], ["Oren", 78.26, 39.0, "Legado"], ["Aden", 93.03, 35.15, "Aurora"],
    ["Innadril", 93.61, 90.38, "Vigília"], ["Goddard", 91.36, 25.41, "Legado"], ["Rune", 58.97, 26.33, "Aurora"], ["Schuttgart", 72.94, 8.44, "Corvos"]
  ],
  clas: { "Aurora": "#e3bd6d", "Legado": "#ff6a5a", "Vigília": "#6fb4ff", "Corvos": "#a87bff" },
  siege: { dia: 6, hora: "16:00", semanas: 2 }, // 6 = sábado
  // Kits iniciais, definidos por Bruno em 28/12/2026. Cada item segue a ordem das figuras em img/kit-itens.webp.
  // Em "tem": 0 = não vem no kit, 1 = vem (aparece ✓), texto = o que aparece à direita, ["1x", "5d"] = quantidade antes do nome.
  kits: {
    exemplo: false, ate: "2027-01-11T23:59:00-03:00",
    itens: ["Ticket Armor A Grade", "Ticket Weapon A Grade", "Ticket Jewel A Grade", "Lucky Rune", "Status VIP", "Status Noblesse", "1000x CP Potion"],
    lista: [
      { nome: "Basic", frase: "Para começar bem", tem: ["+6", "+6", "+6", "12h", 0, 0, 0], de: 99.99, por: 49.99 },
      { nome: "Improved", frase: "Para subir na frente", tem: ["+6", "+6", "+6", "12h", ["1x", "5d"], 0, 0], de: 149.99, por: 69.99 },
      { nome: "Premium", frase: "Para já chegar brigando", tem: ["+6", "+6", "+6", "12h", ["1x", "15d"], 1, 0], de: 199.99, por: 99.99 },
      { nome: "Elite", frase: "Para quem quer o trono", tem: ["+6", "+6", "+6", "12h", ["2x", "15d"], 1, 1], de: 299.99, por: 119.99, selo: "Mais completo" }
    ]
  },
  // Hall dos Heróis de EXEMPLO: estátua, nome, classe, clã, vitórias na Olimpíada
  heroisExemplo: true,
  herois: [["muse", "Isolde", "Mystic Muse", "Vigília", 41], ["duelist", "Velkarion", "Duelist", "Aurora", 47], ["screamer", "Nyssara", "Storm Screamer", "Aurora", 52], ["templar", "Mirelle", "Eva's Templar", "Aurora", 38], ["hiero", "Lunareth", "Hierophant", "Vigília", 36]],
  // Streamers: metas e canais de EXEMPLO. Não dizemos qual é o prêmio.
  streamers: {
    exemplo: true, metas: [["Tempo ao vivo", "3 horas", 78], ["Média de público", "10 pessoas", 60], ["L2DONA no título da live", "Sim", 100]],
    canais: [["Dreymor", "Twitch", "Siege de treino em Giran", 214, "castelo"], ["Kaelthor", "YouTube", "Subindo de Titan do zero", 132, "dragao"], ["Lunareth", "Twitch", "PvP na madrugada", 87, "noite"]]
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
  // Ranking de exemplo: trocar pelos dados do banco quando o servidor abrir.
  ranking: [
    ["Velkarion", "Aurora", 1284, 31, "12d 4h"], ["Nyssara", "Aurora", 1197, 12, "11d 20h"], ["Dreymor", "Legado", 1105, 88, "13d 2h"],
    ["Isolde", "Vigília", 968, 9, "9d 15h"], ["Kaelthor", "Legado", 921, 142, "10d 7h"], ["Sombrio", "Corvos", 874, 203, "12d 18h"],
    ["Lunareth", "Vigília", 803, 4, "8d 11h"], ["Thargon", "Corvos", 756, 67, "9d 3h"], ["Mirelle", "Aurora", 702, 17, "7d 22h"], ["Orvak", "Legado", 655, 54, "8d 1h"]
  ],
  bonus: [[50, 10], [500, 15], [1000, 20]], // [a partir de, % de bônus] exemplo
  noticias: [
    ["30 de dezembro de 2026", "L2DONA está aberto para testes", "Qualquer pessoa já pode criar a conta, baixar o jogo e entrar. A inauguração oficial continua marcada para 1º de março de 2027, às 19h."],
    ["28 de dezembro de 2026", "L2DONA entra em teste fechado", "O servidor já sobe e estamos ajustando cliente, eventos e balanceamento antes de abrir as portas. A inauguração é no dia 1º de março de 2027, às 19h."],
    ["28 de dezembro de 2026", "Vai ser 200x", "Experiência e SP em 200x, adena em 2x e drop em 1x. Você chega rápido ao fim da subida e o resto se decide na luta."]
  ],
  regras: [
    ["Respeito", "Racismo, xenofobia, assédio e ameaça não são tolerados em nenhum chat."],
    ["Nada de bot ou programa externo", "O auto farm do servidor é o único automático permitido."],
    ["Bug se avisa", "Achou uma falha? Conte para a equipe. Usar em benefício próprio dá punição."],
    ["Ninguém da equipe pede sua senha", "Quem pedir está tentando roubar sua conta."],
    ["Não se passe pela equipe", "Fingir ser GM ou suporte dá banimento."],
    ["1 conta por PC", "Cada computador joga com uma conta só. Vale para todo mundo."],
    ["Doação não compra perdão", "Quem doa segue as mesmas regras."]
  ]
};
