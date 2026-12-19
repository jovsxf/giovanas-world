# Como atualizar o portfólio

Todo o conteúdo profissional fica na pasta `content/`, em arquivos JSON pequenos. Você não precisa mexer no código do jogo: um registro novo aparece sozinho no lugar certo.

Há duas formas de editar, e as duas gravam nos mesmos arquivos:

- **Painel** (recomendado): formulários no navegador.
- **Arquivos**: editar o JSON direto no editor de código.

## Antes de começar

Na pasta do projeto, uma única vez:

```powershell
npm install
```

Para abrir o painel:

```powershell
npm run painel
```

O navegador abre em `http://127.0.0.1:5173/admin/`. O painel só funciona no seu computador e não existe no site publicado, por isso não tem senha. Para encerrar, pressione `Ctrl+C` no terminal.

Para ver o jogo enquanto edita, abra `http://127.0.0.1:5173` em outra aba. Ele recarrega quando você salva.

## Onde cada conteúdo aparece

| Pasta ou arquivo | O que é | Onde aparece no jogo |
| --- | --- | --- |
| `content/perfil.json` | Nome, título, apresentação, interesses | Casa |
| `content/formacao/` | Formação acadêmica | Casa |
| `content/projetos/` | Projetos | Oficina |
| `content/habilidades/` | Habilidades | Biblioteca, estantes |
| `content/cursos/` e `content/certificacoes/` | Cursos e certificações | Biblioteca, vitrine |
| `content/experiencias/` | Experiências | Centro comunitário, mural |
| `content/premiacoes/` | Premiações | Centro comunitário, estante |
| `content/links.json` | LinkedIn, GitHub, e-mail, currículo | Estação de trem |
| `content/mundo/falas.json` | Falas dos moradores e placas | Vilarejo |

## Regras que valem para todos os registros

- **Um arquivo por registro.** O nome do arquivo é igual ao `id`: `meu-projeto.json` tem `"id": "meu-projeto"`. Use letras minúsculas, números e hífens. No painel, o `id` é criado a partir do nome.
- **`ativo`**: `false` esconde do jogo sem apagar.
- **`destaque`**: projetos em destaque ganham as primeiras bancadas da Oficina.
- **`ordem`**: números menores aparecem primeiro. Deixe folga (10, 20, 30) para encaixar algo no meio.
- **Campo sem informação**: use `null` (texto) ou `[]` (lista). Ele não aparece para o visitante, e o painel o mostra em amarelo.
- **Datas**: `"2025"` ou `"2025-03"`.
- **Texto em dois idiomas (opcional)**: no lugar de `"Olá"`, use `{ "pt": "Olá", "en": "Hello" }`. Hoje o jogo mostra o português; o inglês fica guardado para uma versão futura.

## Adicionar um projeto

**No painel:** Projetos, Adicionar, preencha, Salvar.

**No arquivo:** crie `content/projetos/meu-projeto.json`. Só `id` e `nome` são obrigatórios.

```json
{
  "id": "meu-projeto",
  "ativo": true,
  "destaque": true,
  "ordem": 40,
  "nome": "Nome do projeto",
  "contexto": "Projeto pessoal",
  "periodo": { "inicio": "2026-02", "fim": null, "atual": true },
  "objetivo": "O problema que o projeto resolve.",
  "descricao": "O que ele é e como funciona.",
  "tecnologias": ["Python", "React"],
  "participacao": "Seu papel no projeto.",
  "contribuicoes": ["Uma entrega sua", "Outra entrega sua"],
  "funcionalidades": ["Primeira funcionalidade", "Segunda funcionalidade"],
  "desafios": ["Um desafio técnico e como foi tratado"],
  "aprendizados": ["O que você levou do projeto"],
  "imagens": [],
  "links": [{ "rotulo": "Código no GitHub", "url": "https://github.com/usuario/projeto" }],
  "observacao": null
}
```

Se o repositório for privado, deixe `links` vazio e explique em `observacao`, como no TCC.

As tecnologias ligam o projeto à Biblioteca: escreva o nome igual ao da habilidade.

A Oficina tem seis bancadas. Do sétimo projeto em diante, todos continuam no arquivo da Oficina, que lista e filtra tudo.

## Editar um projeto

**No painel:** Projetos, clique no nome, altere, Salvar.

**No arquivo:** abra `content/projetos/nutriplan.json` e troque os valores `null` e `[]`. Mantenha o `id`.

## Adicionar uma experiência

Crie `content/experiencias/minha-experiencia.json`. O `tipo` é `"academica"` ou `"profissional"`.

```json
{
  "id": "minha-experiencia",
  "ativo": true,
  "destaque": false,
  "ordem": 50,
  "nome": "Nome da experiência",
  "organizacao": "Empresa ou instituição",
  "funcao": "Sua função",
  "tipo": "profissional",
  "periodo": { "inicio": "2026-01", "fim": null, "atual": true },
  "descricao": "Resumo em uma ou duas frases.",
  "atividades": ["Atividade do dia a dia"],
  "responsabilidades": ["Responsabilidade"],
  "tecnologias": ["SQL"],
  "links": []
}
```

Quando todas as experiências têm data de início, o mural fica em ordem cronológica. Enquanto faltar alguma, vale a `ordem`.

## Adicionar uma habilidade

Crie `content/habilidades/kubernetes.json`:

```json
{
  "id": "kubernetes",
  "ativo": true,
  "destaque": false,
  "ordem": 100,
  "nome": "Kubernetes",
  "categoria": "DevOps",
  "descricao": "Organiza e escala aplicações em contêineres.",
  "contexto": "Onde você usou."
}
```

Categorias atuais: `Linguagens`, `Backend`, `Frontend`, `Bancos de dados`, `Testes`, `DevOps`, `Monitoramento`, `Dados e IA`, `Fundamentos`, `Ferramentas`, `Idiomas`. Uma categoria com nome novo cria uma seção nova na Biblioteca. As quatro estantes dividem as categorias entre si, pela `ordem` das habilidades.

Não existe campo de nível de proficiência, de propósito. O `contexto` mostra onde você usou.

## Adicionar um curso ou uma certificação

Curso, em `content/cursos/nome-do-curso.json`:

```json
{
  "id": "nome-do-curso",
  "ativo": true,
  "ordem": 10,
  "nome": "Nome do curso",
  "instituicao": "Instituição",
  "data": "2026-03",
  "cargaHoraria": "40 horas",
  "descricao": null,
  "documento": "conteudo/certificado-do-curso.pdf"
}
```

Certificação, em `content/certificacoes/nome-da-certificacao.json`: igual, mas com `"validade": "2029-03"` (ou `null`) no lugar de `cargaHoraria`.

Premiação, em `content/premiacoes/`: igual, sem `cargaHoraria` e sem `validade`.

`documento` aceita um link `https://` ou um arquivo enviado. O primeiro curso ou certificação enche a vitrine da Biblioteca, que hoje aparece vazia.

## Atualizar LinkedIn, GitHub e e-mail

**No painel:** Links e currículo, preencha, Salvar.

**No arquivo:** em `content/links.json`, troque o `url`:

```json
{ "id": "linkedin", "rotulo": "LinkedIn", "descricao": "Trajetória e contatos profissionais", "url": "https://www.linkedin.com/in/seu-usuario" }
```

Para o e-mail, o endereço começa com `mailto:`, por exemplo `"mailto:voce@exemplo.com"`. No painel, basta digitar o e-mail. Enquanto `url` for `null`, a estação mostra “Em breve”.

O e-mail ficará público. Use um que você queira divulgar.

## Adicionar imagens

**No painel:** abra o projeto, campo Imagens, escolha o arquivo e escreva a descrição.

**No arquivo:** copie a imagem para `public/conteudo/` e cite no projeto:

```json
"imagens": [{ "arquivo": "conteudo/nutriplan-tela-inicial.png", "descricao": "Tela inicial do NutriPlan" }]
```

Aceita PNG, JPG e WEBP de até 12 MB. Prefira larguras perto de 1600 px. A descrição é obrigatória, porque é lida por leitores de tela.

Tudo em `public/` vai para o site. Não coloque ali nada que não possa ser público.

## Alterar o currículo

**No painel:** Links e currículo, Enviar currículo em PDF, Salvar.

**No arquivo:** copie o PDF para `public/conteudo/curriculo-giovana-fonseca.pdf` e, em `content/links.json`, use `"url": "conteudo/curriculo-giovana-fonseca.pdf"` no item `curriculo`.

Para trocar por uma versão nova, envie com o mesmo nome. Confira se o PDF não tem endereço residencial ou documentos pessoais.

## Excluir e recuperar

No painel, Excluir move o arquivo para a pasta `.lixeira/`. Para recuperar, devolva o arquivo à pasta da coleção com o nome `id.json`. Para apenas esconder, use o botão Visível.

## Versão em inglês

O visitante escolhe o idioma no botão PT/EN da tela inicial, do Menu ou das Configurações. Os textos em inglês do conteúdo ficam em `content/traducoes/en.json`. Cada linha liga o texto em português, igual ao que está no registro, à versão em inglês:

    "Projeto em equipe": "Team project"

Se você mudar um texto em português, inclua a versão em inglês nesse arquivo. Até lá, o modo inglês mostra o texto em português. O `npm run validar` lista os textos que ainda não têm tradução.

## Conferir e publicar

1. Confira o conteúdo. O comando aponta o arquivo e o campo com problema:

```powershell
npm run validar
```

2. Rode os testes:

```powershell
npm test
```

3. Gere o site na pasta `dist/`:

```powershell
npm run build
```

4. Veja exatamente o que será publicado, em `http://127.0.0.1:4173`:

```powershell
npm run preview
```

5. Publique. A pasta `dist/` é um site estático e funciona em qualquer um destes:

| Serviço | Como configurar |
| --- | --- |
| Netlify ou Vercel | Conecte o repositório. Comando `npm run build`, pasta `dist`. |
| GitHub Pages | Envie o projeto para o GitHub, branch `main`. Em Settings, Pages, Source, escolha GitHub Actions. O arquivo `.github/workflows/publicar.yml` já está pronto. |

Depois da primeira configuração, atualizar o portfólio é salvar, fazer commit e enviar ao GitHub.

## Mensagens comuns

| Mensagem | Solução |
| --- | --- |
| `use AAAA ou AAAA-MM` | Data em outro formato. Troque `03/2025` por `2025-03`. |
| `use https://, mailto: ou conteudo/arquivo` | O link está sem `https://`. |
| `Unrecognized key` | Nome de campo errado. Compare com os exemplos acima. |
| `descreva a imagem` | Preencha a descrição da imagem. |
| `Found another Vite dev process` ou `Port 5173 is in use` | O jogo já está aberto em outro terminal. Use `http://localhost:5173` ou feche o outro com `Ctrl+C` e rode de novo. |
