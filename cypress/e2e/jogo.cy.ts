/// <reference types="cypress" />
interface Jogo { ler: () => any; mudar: (p: object) => void; emitir: (e: string, v?: unknown) => void; cena: () => any }
const jogo = () => cy.window().its('__jogo') as unknown as Cypress.Chainable<Jogo>;
const abrir = (opcoes: Partial<Cypress.VisitOptions> = {}) => {
  cy.visit('/', { ...opcoes, onBeforeLoad(w) {
    cy.stub(w.console, 'error').as('erros');
    if (!w.localStorage.getItem('giovanas-world:preferencias')) w.localStorage.setItem('giovanas-world:preferencias', JSON.stringify({ idioma: 'pt' }));
    opcoes.onBeforeLoad?.(w);
  } });
  cy.contains('button', 'Novo jogo', { timeout: 20000 }).should('be.visible');
};
const comecar = () => {
  cy.contains('button', 'Novo jogo').click(); jogo().should(j => { expect(j.ler().tela).to.eq('jogo'); expect(j.ler().janela?.tipo).to.eq('personagem') });
  cy.contains('button', 'Salvar personagem').click(); jogo().should(j => expect(j.ler().janela).to.eq(null)); cy.wait(300);
};
const tecla = (code: string, ms: number) => { cy.window().then(w => { w.dispatchEvent(new w.KeyboardEvent('keydown', { code })) }); cy.wait(ms); cy.window().then(w => { w.dispatchEvent(new w.KeyboardEvent('keyup', { code })) }) };
const ir = (a: string) => { jogo().then(j => { j.mudar({ janela: null, dialogo: null }); j.emitir('viajar', a) }); jogo().should(j => { expect(j.ler().area).to.eq(a); expect(j.ler().escuro).to.eq(false) }) };
afterEach(() => { cy.get('@erros').should('not.have.been.called') });

it('abre, anda, colide e entra em uma construção pela porta', () => {
  abrir(); cy.contains('h1', 'Giovana’s World'); cy.contains('button', 'Continuar').should('not.exist'); comecar();
  tecla('KeyD', 500); jogo().then(j => expect(j.cena().posicao().x).to.be.greaterThan(405));
  jogo().then(j => { const p = j.cena().mapa.portas.find((q: any) => q.nome === 'biblioteca'), g = j.cena().jogador; g.x = p.x + p.w / 2; g.y = p.y + p.h + 24 });
  tecla('ArrowUp', 900); jogo().should(j => expect(j.ler().area).to.eq('biblioteca'));
});
it('visita os cinco lugares, salva e continua de onde parou', () => {
  abrir(); comecar(); for (const a of ['casa', 'biblioteca', 'oficina', 'centro', 'estacao']) ir(a);
  cy.contains('Explorador do vilarejo'); cy.contains('button', 'Objetivos 5/5'); cy.reload();
  cy.contains('button', 'Continuar', { timeout: 20000 }).click(); jogo().should(j => { expect(j.ler().area).to.eq('estacao'); expect(j.ler().progresso.visitados).to.have.length(5) });
});
it('mostra o conteúdo nas janelas e fecha com Esc', () => {
  abrir(); comecar();
  jogo().then(j => j.mudar({ janela: { tipo: 'projetos' } })); cy.contains('button', 'NutriPlan').click(); cy.contains('h2', 'NutriPlan');
  jogo().then(j => j.mudar({ janela: { tipo: 'projetos', id: 'tcc-evasao-academica' } })); cy.contains('O repositório deste projeto é privado.'); cy.get('dialog a[href*="github"]').should('not.exist');
  jogo().then(j => j.mudar({ janela: { tipo: 'contato' } })); cy.contains('Toda grande jornada começa em algum lugar');
  cy.get('dialog').trigger('cancel'); cy.get('dialog[open]').should('not.exist');
});
it('menu, mapa com viagem rápida e preferências persistem', () => {
  abrir(); comecar(); tecla('KeyM', 50); cy.get('.mapa').contains('button', 'Oficina').click(); jogo().should(j => { expect(j.ler().area).to.eq('oficina'); expect(j.ler().escuro).to.eq(false) });
  tecla('Escape', 50); cy.get('.menu').contains('button', 'Configurações').click(); cy.contains('.opcao', /anima/i).find('input').check(); cy.get('html').should('have.class', 'calmo');
  cy.reload(); cy.get('html', { timeout: 20000 }).should('have.class', 'calmo');
});
it('sem rolagem lateral em telas pequenas e com o portfólio em texto', () => {
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [820, 1180]] as const) { cy.viewport(w, h); abrir(); cy.document().should(d => expect(d.documentElement.scrollWidth).to.be.at.most(w)) }
  cy.viewport(390, 844); cy.contains('button', 'Portfólio em texto').click(); cy.get('dialog').contains('Predição do risco').scrollIntoView().should('be.visible');
  cy.get('.conteudo').then(e => expect(e[0]!.scrollWidth).to.be.at.most(e[0]!.clientWidth));
});
it('no toque, o joystick anda e girar a tela mantém a proporção', () => {
  cy.viewport(390, 844); abrir(); comecar(); cy.window().then(w => { w.dispatchEvent(new w.Event('touchstart')) });
  const o = { eventConstructor: 'PointerEvent', pointerId: 1, pointerType: 'touch', isPrimary: true } as object;
  cy.get('.joystick').trigger('pointerdown', 'center', o).trigger('pointermove', 'left', o); cy.wait(500); cy.get('.joystick').trigger('pointerup', 'left', { ...o, force: true });
  jogo().then(j => { const x = j.cena().posicao().x; expect(x).to.be.lessThan(370); cy.wait(300); jogo().then(k => expect(k.cena().posicao().x).to.be.closeTo(x, 8)) });
  for (const [w, h] of [[844, 390], [390, 844]] as const) { cy.viewport(w, h); cy.get('canvas').should(c => { const r = c[0]!.getBoundingClientRect(), k = c[0] as HTMLCanvasElement; expect(r.width).to.be.closeTo(w, 2); expect(r.height).to.be.closeTo(h, 2); expect(k.width / k.height).to.be.closeTo(w / h, .02) }) }
});
it('troca o idioma da interface e do conteúdo', () => {
  abrir(); cy.contains('button', 'EN').click(); cy.contains('button', 'New game'); cy.get('html').should('have.attr', 'lang', 'en');
  cy.contains('button', 'New game').click(); jogo().should(j => expect(j.ler().tela).to.eq('jogo'));
  cy.contains('button', 'Save character').click(); cy.contains('button', 'Objectives'); jogo().then(j => j.mudar({ janela: { tipo: 'projetos', id: 'nutriplan' } })); cy.contains('Course: Software Engineering');
  cy.get('dialog button[aria-label="Close window"]').click(); cy.get('dialog[open]').should('not.exist');
});
it('senta no banco e levanta ao andar', () => {
  abrir(); comecar();
  jogo().then(j => { const g = j.cena().jogador; g.x = 332; g.y = 219 }); cy.wait(200);
  tecla('KeyE', 50); jogo().should(j => expect(j.ler().sentado).to.eq(true));
  tecla('KeyS', 300); jogo().should(j => { expect(j.ler().sentado).to.eq(false); expect(j.cena().mapa.grade.livre(j.cena().jogador.x, j.cena().jogador.y)).to.eq(true) });
});
it('o X volta para a janela anterior e o visual escolhido fica salvo', () => {
  abrir(); comecar();
  jogo().then(j => j.mudar({ janela: { tipo: 'sobre' } })); cy.contains('dialog button', 'Projetos').click(); cy.contains('h2', 'Arquivo de projetos');
  cy.get('dialog .fechar').click(); cy.contains('h2', 'Oi, eu sou Giovana Fonseca'); cy.get('dialog .fechar').click(); cy.get('dialog[open]').should('not.exist');
  jogo().then(j => j.mudar({ janela: { tipo: 'personagem' } })); cy.contains('[role=tab]', 'Cabelo').click(); cy.get('button[aria-label=Loiro]').click();
  cy.contains('Alterações não salvas'); cy.window().then(w => expect(JSON.parse(w.localStorage.getItem('giovanas-world:preferencias') ?? '{}').visual?.corCabelo).not.to.eq('loiro'));
  cy.contains('button', 'Salvar personagem').click(); cy.get('dialog[open]').should('not.exist');
  cy.window().then(w => expect(JSON.parse(w.localStorage.getItem('giovanas-world:preferencias')!).visual.corCabelo).to.eq('loiro'));
});
it('personagem: abas, aleatório, redefinir, regras e as três vistas iguais', () => {
  abrir(); comecar();
  jogo().then(j => j.mudar({ janela: { tipo: 'personagem' } }));
  cy.contains('[role=tab]', 'Acessórios').click(); cy.get('[role=tabpanel]').should('contain', 'Óculos').and('not.contain', 'Tom de pele');
  cy.contains('.miniatura', 'Gorro').should('have.class', 'trancada').click(); cy.contains('Ache a lembrança “Pedra do lago”');
  jogo().then(j => j.mudar({ progresso: { ...j.ler().progresso, itens: ['pedra'] } })); cy.contains('.miniatura', 'Gorro').should('not.have.class', 'trancada');
  cy.contains('.miniatura', 'Laço').click(); cy.contains('.miniatura', 'Gorro').click(); cy.contains('O laço saiu para o chapéu caber.');
  cy.contains('.miniatura', 'Nenhum').should('have.attr', 'aria-pressed', 'false'); cy.contains('h3', 'Cor do chapéu');
  cy.contains('button', 'Redefinir').click(); cy.contains('h3', 'Cor do chapéu').should('not.exist'); cy.contains('button', 'Redefinir').should('be.disabled');
  cy.contains('button', 'Aleatório').click(); cy.contains('Visual sorteado');
  cy.get('button[aria-label="Girar para a direita"]').click().click(); cy.contains('.sr', 'Costas');
  cy.get('dialog .fechar').click(); jogo().should(j => expect(j.ler().janela).to.eq(null));
});
