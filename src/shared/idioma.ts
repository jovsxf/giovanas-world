/**
 * Idioma da interface. O texto em português é a própria chave: sem tradução, aparece o português.
 * Para um texto novo da interface, escreva tr("Texto") e inclua a versão em inglês em EN.
 */
export type Idioma = 'pt' | 'en';
let atual: Idioma = 'pt';
export const idioma = () => atual;
export function definirIdioma(i: Idioma) { atual = i; if (typeof document !== 'undefined') document.documentElement.lang = i === 'en' ? 'en' : 'pt-BR' }
export const idiomaDoNavegador = (): Idioma => typeof navigator === 'undefined' || /^pt\b/i.test(navigator.language) ? 'pt' : 'en';

/** Troca {nome} pelos valores. */
export function tr(pt: string, v?: Record<string, string | number>) {
  let s = atual === 'en' ? EN[pt] ?? pt : pt;
  if (v) for (const [k, x] of Object.entries(v)) s = s.replaceAll(`{${k}}`, String(x));
  return s;
}

export const EN: Record<string, string> = {
  // título e carregamento
  'Bem-vindo ao mundo da Giovana!': 'Welcome to Giovana’s World!',
  'Toda jornada começa com um pouco de curiosidade.': 'Every journey begins with a little curiosity.',
  'Começar de novo apaga seu progresso salvo.': 'Starting over erases your saved progress.',
  'Começar de novo': 'Start over', 'Cancelar': 'Cancel', 'Continuar': 'Continue', 'Novo jogo': 'New game',
  'Som ligado': 'Sound on', 'Som desligado': 'Sound off', 'Configurações': 'Settings', 'Portfólio em texto': 'Text portfolio',
  'Idioma': 'Language', 'Recarregar': 'Reload', 'Preparando o vilarejo...': 'Getting the village ready...',
  'Não foi possível iniciar o jogo. Recarregue a página.': 'The game could not start. Please reload the page.',
  'Não foi possível carregar “{arquivo}”. Verifique a conexão e recarregue a página.': 'Could not load “{arquivo}”. Check your connection and reload the page.',
  // HUD
  'Atalhos do jogo': 'Game shortcuts', 'Mapa': 'Map', 'Menu': 'Menu', 'Objetivos': 'Objectives', 'Interagir': 'Interact', 'Levantar': 'Stand up',
  'Fechar': 'Close', 'Fechar janela': 'Close window', 'Voltar': 'Back',
  'Arraste o círculo para andar. Siga os objetivos para conhecer a Giovana.': 'Drag the circle to walk. Follow the objectives to get to know Giovana.',
  'ou setas para andar, {e} para interagir. Siga os objetivos para conhecer a Giovana.': 'or arrow keys to walk, {e} to interact. Follow the objectives to get to know Giovana.',
  // lugares
  'Casa': 'House', 'Biblioteca': 'Library', 'Oficina': 'Workshop', 'Centro comunitário': 'Community center', 'Estação de trem': 'Train station',
  'Sobre mim': 'About me', 'Habilidades': 'Skills', 'Projetos': 'Projects', 'Experiências': 'Experience', 'Contato': 'Contact',
  // mapa
  'Mapa do vilarejo': 'Village map', 'Escolha um lugar para ir direto': 'Pick a place to go straight there',
  'Você está aqui': 'You are here', 'Visitado': 'Visited', 'Ainda não visitado': 'Not visited yet', 'Voltar para a vila': 'Back to the village',
  // objetivos
  'Conheça a Giovana': 'Get to know Giovana', 'Desafios extras': 'Extra challenges', 'Lembranças escondidas': 'Hidden keepsakes',
  '{n} de {total} concluídos': '{n} of {total} done', 'Concluído': 'Done', 'Encontrada': 'Found', 'Ainda não encontrada': 'Not found yet',
  'Entre na Casa e descubra quem é a Giovana': 'Enter the House and find out who Giovana is',
  'Consulte os livros de habilidades na Biblioteca': 'Browse the skill books in the Library',
  'Abra o arquivo de projetos na Oficina': 'Open the project archive in the Workshop',
  'Leia a trajetória no Centro comunitário': 'Read her journey in the Community center',
  'Pegue os contatos e o currículo na Estação de trem': 'Get her contacts and résumé at the Train station',
  'Primeiros passos': 'First steps', 'Dê os primeiros passos na praça': 'Take your first steps in the square',
  'Mente curiosa': 'Curious mind', 'Abra 3 livros de habilidades': 'Open 3 skill books',
  'Mão na massa': 'Hands-on builder', 'Conheça 2 projetos': 'Check out 2 projects',
  'Boa vizinhança': 'Good neighbor', 'Converse com 3 moradores': 'Talk to 3 villagers',
  'Novos horizontes': 'New horizons', 'Visite a estação de trem': 'Visit the train station',
  'Explorador do vilarejo': 'Village explorer', 'Visite as cinco construções': 'Visit all five buildings',
  'Conquista: {nome}': 'Achievement: {nome}', 'Lembrança: {nome}': 'Keepsake: {nome}',
  // lembranças
  'Pétala de ipê': 'Ipê petal', 'Cai devagar e ilumina o chão da praça.': 'It falls slowly and brightens the square.', 'Perto do ipê amarelo, a oeste da praça': 'Near the yellow ipê tree, west of the square',
  'Pedra do lago': 'Lake pebble', 'Lisa e redonda. Ótima para explicar um problema em voz alta.': 'Smooth and round. Great for explaining a problem out loud.', 'Na ponta do deque': 'At the end of the deck',
  'Parafuso reserva': 'Spare screw', 'Sempre sobra um. O projeto funciona mesmo assim.': 'There is always one left over. The project works anyway.', 'Ao lado das caixas da oficina': 'Next to the workshop crates',
  'Marcador de página': 'Bookmark', 'Para lembrar onde a curiosidade parou.': 'To remember where curiosity left off.', 'No banco perto da biblioteca': 'On the bench near the library',
  'Bilhete de trem': 'Train ticket', 'Destino em branco. Você escolhe.': 'Destination left blank. You choose.', 'Na plataforma da estação': 'On the station platform',
  // personagem
  'Personagem': 'Character', 'Monte o visual de quem vai visitar a vila': 'Choose how you look while visiting the village', 'Cabelo': 'Hair', 'Comprido': 'Long', 'Curto': 'Short', 'Cacheado': 'Curly', 'Corpo': 'Body', 'Mulher': 'Woman', 'Homem': 'Man', 'Olhos': 'Eyes',
  'Castanho claro': 'Light brown', 'Castanhos': 'Brown', 'Escuros': 'Dark brown', 'Verdes': 'Green', 'Azuis': 'Blue', 'Cinzas': 'Gray', 'Verde-água': 'Teal',
  'Cor do cabelo': 'Hair color', 'Tom de pele': 'Skin tone', 'Roupa': 'Outfit', 'Pronto': 'Done',
  'Castanho': 'Brown', 'Preto': 'Black', 'Loiro': 'Blond', 'Ruivo': 'Red', 'Rosa': 'Pink', 'Azul': 'Blue', 'Clara': 'Light', 'Morena': 'Medium', 'Escura': 'Dark', 'Porcelana': 'Porcelain', 'Bege': 'Beige', 'Canela': 'Cinnamon', 'Retinta': 'Deep',
  'Lilás': 'Lilac', 'Verde': 'Green', 'Amarela': 'Yellow', 'Vermelha': 'Red',
  'Pele': 'Skin', 'Experimentar': 'Try it on', 'Experimentando: {nome}. Gostou? É só salvar.': 'Trying on: {nome}. Like it? Just save.', 'Novo acessório liberado: {nome}!': 'New accessory unlocked: {nome}!', 'bloqueado': 'locked', 'Libera: {nome}': 'Unlocks: {nome}', 'Liberou: {nome}': 'Unlocked: {nome}',
  'Ache a lembrança “{nome}” para liberar. Dica: {pista}': 'Find the “{nome}” keepsake to unlock it. Hint: {pista}', 'Frente': 'Front', 'Lado': 'Side', 'Costas': 'Back', 'Pré-visualização': 'Preview', 'Perspectiva': 'View', 'Girar para a esquerda': 'Turn left', 'Girar para a direita': 'Turn right',
  'Aleatório': 'Random', 'Redefinir': 'Reset', 'Salvar personagem': 'Save character', 'Alterações não salvas': 'Unsaved changes', 'Tudo salvo': 'All saved',
  'Visual sorteado. Gostou? É só salvar.': 'Random look ready. Like it? Just save.', 'Aparência padrão restaurada.': 'Default look restored.',
  'Modelo e comprimento': 'Style and length', 'Textura': 'Texture', 'Médio': 'Medium', 'Rabo de cavalo': 'Ponytail', 'Coque': 'Bun', 'Liso': 'Straight', 'Ondulado': 'Wavy',
  'Rosto': 'Face', 'Cor dos olhos': 'Eye color', 'Bochechas': 'Cheeks', 'Naturais': 'Natural', 'Coradas': 'Rosy', 'Sardas': 'Freckles', 'Sem sardas': 'No freckles', 'Com sardas': 'Freckles',
  'Roupas': 'Clothes', 'Blusa': 'Top', 'Calça ou saia': 'Pants or skirt', 'Calça': 'Pants', 'Saia': 'Skirt', 'Bermuda': 'Shorts', 'Cor da peça de baixo': 'Bottoms color', 'Sapatos': 'Shoes',
  'Acessórios': 'Accessories', 'Chapéu': 'Hat', 'Nenhum': 'None', 'Nenhuma': 'None', 'Gorro': 'Beanie', 'Boné': 'Cap', 'Chapéu de palha': 'Straw hat', 'Cor do chapéu': 'Hat color',
  'Óculos': 'Glasses', 'Redondos': 'Round', 'De sol': 'Sunglasses', 'Cor da armação': 'Frame color', 'Laço': 'Bow', 'Cor do laço': 'Bow color', 'Mochila': 'Backpack', 'Cor da mochila': 'Backpack color',
  'Grisalho': 'Gray', 'Amarelo': 'Yellow', 'Vermelho': 'Red', 'Branco': 'White', 'Marrom': 'Brown', 'Jeans': 'Denim', 'Cáqui': 'Khaki', 'Grafite': 'Charcoal', 'Vinho': 'Burgundy',
  'Terracota': 'Terracotta', 'Palha': 'Straw', 'Cinza': 'Gray', 'Dourado': 'Gold',
  'O laço saiu para o chapéu caber.': 'The bow came off so the hat fits.', 'O chapéu saiu para o laço aparecer.': 'The hat came off so the bow shows.',
  // menu e configurações
  'Tela inicial': 'Title screen', 'Música ambiente': 'Background music', 'Efeitos sonoros': 'Sound effects', 'Volume': 'Volume', 'Reduzir animações': 'Reduce motion',
  'para andar, {e} para interagir, {esc} para o menu. O progresso é salvo sozinho.': 'to walk, {e} to interact, {esc} for the menu. Progress saves automatically.',
  'ou setas': 'or arrow keys',
  // interações
  'Entrar: {lugar}': 'Enter: {lugar}', 'Conversar com {nome}': 'Talk to {nome}', 'Fazer carinho': 'Pet', 'Ler a placa': 'Read the sign', 'Observar: {nome}': 'Look: {nome}',
  'Pegar: {nome}': 'Pick up: {nome}', 'Projeto: {nome}': 'Project: {nome}', 'Bancada livre': 'Empty workbench', 'Livros: {lista}': 'Books: {lista}', 'Estante reservada': 'Reserved shelf',
  'Portão fechado': 'Closed gate', 'Abrir': 'Open', 'Sentar': 'Sit down',
  'Ligar o computador': 'Turn on the computer', 'Ver o diploma': 'Look at the diploma', 'Abrir o arquivo de projetos': 'Open the project archive', 'Consultar o catálogo': 'Check the catalog',
  'Olhar a vitrine': 'Look at the display case', 'Ler o mural': 'Read the board', 'Ver a estante de prêmios': 'See the award shelf', 'Ver todos os contatos': 'See all contacts',
  // janelas de conteúdo
  'Oi, eu sou {nome}': 'Hi, I’m {nome}', 'Interesses': 'Interests', 'Formação': 'Education',
  'Arquivo de projetos': 'Project archive', '{n} projetos': '{n} projects', 'Todos': 'All', 'Filtrar por tecnologia': 'Filter by technology', 'Tecnologias': 'Technologies',
  'Disciplina: {nome}': 'Course: {nome}', 'Objetivo': 'Goal', 'Descrição': 'Description', 'Minha participação': 'My role', 'Contribuições': 'Contributions',
  'Funcionalidades': 'Features', 'Desafios': 'Challenges', 'Aprendizados': 'Lessons learned', 'Links': 'Links', 'Os detalhes deste projeto chegam em breve.': 'Details about this project are coming soon.',
  'Biblioteca de habilidades': 'Skill library', 'Escolha um livro': 'Pick a book', 'Categorias': 'Categories', 'Onde usei': 'Where I used it',
  'Projetos relacionados': 'Related projects', 'Experiências relacionadas': 'Related experience',
  'Mural de experiências': 'Experience board', 'Trajetória acadêmica e profissional': 'Academic and professional journey', 'Tipo de experiência': 'Type of experience',
  'Todas': 'All', 'Acadêmicas': 'Academic', 'Profissionais': 'Professional', 'Experiência acadêmica': 'Academic experience', 'Experiência profissional': 'Professional experience',
  'Atividades': 'Activities', 'Responsabilidades': 'Responsibilities',
  'Vitrine de certificados': 'Certificate display', 'Cursos e certificações': 'Courses and certifications', 'Certificações': 'Certifications', 'Cursos': 'Courses', 'Tipo': 'Type',
  'A vitrine está limpa e pronta. Os primeiros cursos e certificações aparecem aqui assim que forem cadastrados.': 'The display case is clean and ready. Courses and certifications will show up here once they are added.',
  'Buscar por nome, instituição ou ano': 'Search by name, institution or year', 'Nenhum registro encontrado com esse filtro.': 'Nothing matches this filter.', 'Ver documento': 'See document',
  'válida até {data}': 'valid until {data}', 'Estante de prêmios': 'Award shelf', 'Prateleiras polidas, à espera da primeira conquista.': 'Polished shelves, waiting for the first award.',
  'Formação acadêmica': 'Education', 'Premiações': 'Awards',
  'Adorei o seu visual! Achou os acessórios pelo vilarejo?': 'Love your look! Did you find the accessories around the village?', 'Que chapéu de palha bonito! Estamos combinando, igual girassol e sol.': 'What a lovely straw hat! We match, like a sunflower and the sun.', 'Belo chapéu! Mas, para jardinagem, nada vence um de palha.': 'Nice hat! But for gardening, nothing beats a straw one.', 'Adorei o seu laço! Agora somos o clube do laço.': 'Love your bow! Now we’re the bow club.', 'Boné maneiro! Já pode entrar para o time do boné.': 'Cool cap! You can join the cap team now.', 'Gorro quentinho! Perfeito para pescar bugs de madrugada.': 'Cozy beanie! Perfect for fishing bugs late at night.', 'Sardas! Igual às minhas. Dizem que dão sorte na pescaria.': 'Freckles! Just like mine. They say they bring luck when fishing.', 'Óculos escuros! Você tem cara de quem já viajou o mundo.': 'Sunglasses! You look like someone who has traveled the world.', 'Óculos redondos... sinal de quem lê bastante. Já é de casa aqui.': 'Round glasses... the sign of a big reader. You’ll feel at home here.', 'Que coque bonito! É o penteado oficial de quem estuda história.': 'What a nice bun! The official hairstyle of history lovers.', 'Óculos redondos e gorro? Ei, esse visual é meu!': 'Round glasses and a beanie? Hey, that’s my look!', 'Boné na cabeça e bilhete na mão: pronto para viajar!': 'Cap on your head and ticket in hand: ready to travel!',
  'Quadro de destinos': 'Departures board', 'Escolha para onde ir': 'Choose where to go', 'Baixar': 'Download', 'Baixar PDF': 'Download PDF', 'Baixar currículo em PDF': 'Download résumé (PDF)', 'Embarcar': 'Board', 'Em breve': 'Coming soon',
  'Toda grande jornada começa em algum lugar. Talvez a nossa comece aqui.': 'Every great journey starts somewhere. Maybe ours starts here.',
  // datas
  'até hoje': 'present',
};
