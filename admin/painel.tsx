import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/nunito-sans/latin-400.css';
import '@fontsource/nunito-sans/latin-700.css';
import './painel.css';
import type { Colecao } from '../src/portfolio/esquemas';
import { FORMULARIOS, gerarId, pendencias, type Campo } from './campos';

type Reg = Record<string, unknown> & { id: string; ativo: boolean; destaque: boolean; ordem: number };
type Perfil = { nome: string; titulo: unknown; resumo: unknown[]; interesses: string[] };
type Link = { id: string; rotulo: string; descricao: unknown; url: string | null };
type Dados = { perfil: Perfil; links: Link[] } & Record<Colecao, Reg[]>;
type Secao = Colecao | 'perfil' | 'links';

const COLECOES = Object.keys(FORMULARIOS) as Colecao[];
async function api<T = unknown>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  const arquivo = corpo instanceof File;
  const r = await fetch(`/api/painel/${caminho}`, { method: metodo, headers: { 'x-painel': '1', ...(corpo !== undefined && !arquivo ? { 'Content-Type': 'application/json' } : {}) }, body: corpo === undefined ? undefined : arquivo ? corpo : JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({ erro: 'O servidor do painel não respondeu.' })) as T & { erro?: string };
  if (!r.ok) throw new Error(j.erro ?? 'Falha ao salvar.');
  return j;
}
/** Textos podem ser simples ou { pt, en }: o painel edita o português e preserva a tradução. */
const pt = (v: unknown) => v && typeof v === 'object' ? (v as { pt: string }).pt : (v as string | null) ?? '';
const comPt = (antigo: unknown, novo: string) => antigo && typeof antigo === 'object' ? { ...antigo, pt: novo } : novo || null;

function Enviar({ aoEnviar, aceita, rotulo, erro }: { aoEnviar: (arq: string) => void; aceita: string; rotulo: string; erro: (m: string) => void }) {
  return <label>{rotulo}<input type="file" accept={aceita} onChange={async e => {
    const f = e.target.files?.[0]; if (!f) return;
    try { aoEnviar((await api<{ arquivo: string }>('POST', `arquivo/${encodeURIComponent(f.name)}`, f)).arquivo) } catch (x) { erro((x as Error).message) }
    e.target.value = '';
  }} /></label>;
}
function Linhas({ valor, mudar, id, className }: { valor: string[]; mudar: (v: string[]) => void; id: string; className?: string }) {
  const [txt, setTxt] = useState(valor.join('\n'));
  return <textarea id={id} className={className} value={txt} onChange={e => { setTxt(e.target.value); mudar(e.target.value.split('\n').map(x => x.trim()).filter(Boolean)) }} />;
}
function CampoForm({ c, v, mudar, erro }: { c: Campo; v: unknown; mudar: (v: unknown) => void; erro: (m: string) => void }) {
  const id = `campo-${c.id}`, vazio = v === null || v === '' || (Array.isArray(v) && !v.length) ? 'vazio' : undefined;
  const data = (valor: string | null, f: (v: string | null) => void, rotulo: string) => <label>{rotulo}<input value={valor ?? ''} placeholder="AAAA-MM" inputMode="numeric" onChange={e => f(e.target.value.trim() || null)} /></label>;
  switch (c.tipo) {
    case 'curto': return <label htmlFor={id}>{c.rotulo}{c.obrigatorio && ' (obrigatório)'}{c.dica && <small>{c.dica}</small>}<input id={id} className={vazio} value={pt(v)} onChange={e => mudar(c.id === 'categoria' ? e.target.value : comPt(v, e.target.value))} /></label>;
    case 'longo': return <label htmlFor={id}>{c.rotulo}{c.dica && <small>{c.dica}</small>}<textarea id={id} className={vazio} value={pt(v)} onChange={e => mudar(comPt(v, e.target.value))} /></label>;
    case 'lista': return <label htmlFor={id}>{c.rotulo}<small>{c.dica ?? 'Um item por linha'}</small><Linhas id={id} className={vazio} valor={v as string[]} mudar={mudar} /></label>;
    case 'data': return data(v as string | null, mudar, c.rotulo);
    case 'tipo': return <label htmlFor={id}>{c.rotulo}<select id={id} value={v as string} onChange={e => mudar(e.target.value)}><option value="academica">Acadêmica</option><option value="profissional">Profissional</option></select></label>;
    case 'periodo': {
      const p = v as { inicio: string | null; fim: string | null; atual: boolean };
      return <fieldset><legend>{c.rotulo}</legend><div className="linha">{data(p.inicio, inicio => mudar({ ...p, inicio }), 'Início')}{data(p.fim, fim => mudar({ ...p, fim }), 'Fim')}</div><label style={{ margin: 0 }}><input type="checkbox" checked={p.atual} onChange={e => mudar({ ...p, atual: e.target.checked })} /> Em andamento</label></fieldset>;
    }
    case 'documento': return <fieldset><legend>{c.rotulo}</legend><label>Endereço<input value={(v as string | null) ?? ''} placeholder="https:// ou envie um PDF abaixo" onChange={e => mudar(e.target.value.trim() || null)} /></label><Enviar rotulo="Enviar arquivo" aceita=".pdf,.png,.jpg,.jpeg,.webp" aoEnviar={mudar} erro={erro} /></fieldset>;
    case 'links': {
      const l = v as { rotulo: string; url: string }[], troca = (i: number, p: object) => mudar(l.map((x, j) => j === i ? { ...x, ...p } : x));
      return <fieldset><legend>{c.rotulo}</legend>{l.map((x, i) => <div className="linha" key={i}><label>Texto<input value={x.rotulo} onChange={e => troca(i, { rotulo: e.target.value })} /></label><label>Endereço<input value={x.url} placeholder="https://" onChange={e => troca(i, { url: e.target.value.trim() })} /></label><button type="button" className="b" onClick={() => mudar(l.filter((_, j) => j !== i))}>Remover</button></div>)}<button type="button" className="b" onClick={() => mudar([...l, { rotulo: '', url: '' }])}>Adicionar link</button></fieldset>;
    }
    case 'imagens': {
      const l = v as { arquivo: string; descricao: string }[];
      return <fieldset><legend>{c.rotulo}</legend>{l.map((x, i) => <div className="linha" key={x.arquivo + i}><img src={`/${x.arquivo}`} alt="" style={{ flex: 'none', width: 90, maxHeight: 64, objectFit: 'cover' }} /><label>Descrição da imagem (obrigatório)<input value={x.descricao} onChange={e => mudar(l.map((y, j) => j === i ? { ...y, descricao: e.target.value } : y))} /></label><button type="button" className="b" onClick={() => mudar(l.filter((_, j) => j !== i))}>Remover</button></div>)}<Enviar rotulo="Adicionar imagem" aceita=".png,.jpg,.jpeg,.webp" aoEnviar={arquivo => mudar([...l, { arquivo, descricao: '' }])} erro={erro} /></fieldset>;
    }
  }
}

function Painel() {
  const [d, setD] = useState<Dados | null>(null), [s, setS] = useState<Secao>('projetos'), [ed, setEd] = useState<Reg | null>(null), [novo, setNovo] = useState(false), [sujo, setSujo] = useState(false), [msg, setMsg] = useState<{ t: string; erro: boolean } | null>(null), [excluir, setExcluir] = useState<Reg | null>(null), caixa = useRef<HTMLDialogElement>(null);
  const avisar = (t: string, erro = false) => setMsg({ t, erro }), recarregar = async () => setD(await api<Dados>('GET', 'tudo'));
  useEffect(() => { recarregar().catch((e: Error) => avisar(e.message, true)) }, []);
  useEffect(() => { if (!msg) return; const i = setTimeout(() => setMsg(null), msg.erro ? 9000 : 2600); return () => clearTimeout(i) }, [msg]);
  useEffect(() => { if (excluir) caixa.current?.showModal(); else caixa.current?.close() }, [excluir]);
  useEffect(() => { const f = (e: BeforeUnloadEvent) => { if (sujo) e.preventDefault() }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f) }, [sujo]);
  if (!d) return <p style={{ padding: 24 }}>{msg?.erro ? msg.t : 'Carregando...'}</p>;

  const tentar = async (f: () => Promise<unknown>, ok: string) => { try { await f(); await recarregar(); avisar(ok); return true } catch (e) { avisar((e as Error).message, true); return false } };
  const sair = (f: () => void) => { if (!sujo || window.confirm('Descartar as alterações que não foram salvas?')) { setSujo(false); f() } };
  const abrirSecao = (x: Secao) => sair(() => { setS(x); setEd(null); setNovo(false) });
  const gravar = (c: Colecao, r: Reg) => api('PUT', `registro/${c}/${r.id}`, r);

  const colecao = (c: Colecao) => {
    const f = FORMULARIOS[c], regs = d[c];
    const mover = (i: number, p: number) => tentar(async () => { const l = [...regs], [x] = l.splice(i, 1); l.splice(i + p, 0, x!); for (const [k, r] of l.entries()) if (r.ordem !== (k + 1) * 10) await gravar(c, { ...r, ordem: (k + 1) * 10 }) }, 'Ordem atualizada');
    const criar = () => sair(() => { setNovo(true); setEd({ id: '', ativo: true, destaque: false, ordem: (regs.at(-1)?.ordem ?? 0) + 10, nome: '', ...structuredClone(f.novo) }) });
    const salvar = async () => { if (!ed) return; const nome = pt(ed.nome).trim(); if (!nome) { avisar('Preencha o nome.', true); return } const r = novo ? { ...ed, id: gerarId(nome, regs.map(x => x.id)) } : ed; if (await tentar(() => gravar(c, r), 'Salvo. O jogo já mostra a mudança.')) { setEd(r); setNovo(false); setSujo(false) } };
    return <>
      <section className="lista"><header><div><h2>{f.titulo}</h2><small>Aparece em: {f.onde}</small></div><button className="b p" onClick={criar}>Adicionar</button></header>
        {!regs.length && <p>Nenhum registro ainda.</p>}
        <ul>{regs.map((r, i) => { const n = pendencias(r, f.campos).length; return <li key={r.id} className={`${r.id === ed?.id ? 'sel' : ''} ${r.ativo ? '' : 'inativo'}`}>
          <button onClick={() => sair(() => { setEd(structuredClone(r)); setNovo(false) })}>{pt(r.nome)}{n > 0 && <small>{n === 1 ? '1 campo a preencher' : `${n} campos a preencher`}</small>}</button>
          <div className="acoes"><button className="b" disabled={!i || sujo} onClick={() => void mover(i, -1)}>Subir</button><button className="b" disabled={i === regs.length - 1 || sujo} onClick={() => void mover(i, 1)}>Descer</button><button className="b" aria-pressed={r.ativo} disabled={sujo} onClick={() => { void tentar(() => gravar(c, { ...r, ativo: !r.ativo }), r.ativo ? 'Oculto no jogo' : 'Visível no jogo'); setEd(null) }}>{r.ativo ? 'Visível' : 'Oculto'}</button>{c === 'projetos' && <button className="b" aria-pressed={r.destaque} disabled={sujo} onClick={() => { void tentar(() => gravar(c, { ...r, destaque: !r.destaque }), 'Destaque atualizado'); setEd(null) }}>{r.destaque ? 'Em destaque' : 'Destacar'}</button>}</div></li> })}</ul></section>
      <section className="ficha">{!ed ? <p>Escolha um registro para editar ou adicione um novo.</p> : <form key={`${c}-${ed.id}-${novo}`} onSubmit={e => { e.preventDefault(); void salvar() }}>
        <header><h2>{novo ? `Adicionar ${f.singular}` : pt(ed.nome)}</h2><div className="acoes">{!novo && <button type="button" className="b perigo" onClick={() => setExcluir(ed)}>Excluir</button>}<button className="b p">Salvar</button></div></header>
        <p style={{ marginBottom: 16 }}>Campos em amarelo estão vazios e não aparecem para o visitante.</p>
        {f.campos.map(k => <CampoForm key={k.id} c={k} v={ed[k.id]} erro={m => avisar(m, true)} mudar={v => { setEd(a => a && { ...a, [k.id]: v }); setSujo(true) }} />)}<button className="b p">Salvar</button></form>}</section>
      <dialog ref={caixa} onClose={() => setExcluir(null)}><h2>Excluir {excluir && pt(excluir.nome)}?</h2><p>O registro sai do jogo. Uma cópia fica na pasta .lixeira do projeto, caso precise recuperar.</p><div className="linha"><button className="b" onClick={() => setExcluir(null)}>Cancelar</button><button className="b perigo" onClick={() => { const r = excluir!; setExcluir(null); void tentar(() => api('DELETE', `registro/${c}/${r.id}`), 'Excluído').then(() => { setEd(null); setSujo(false) }) }}>Excluir</button></div></dialog>
    </>;
  };
  return (
    <div className="grade">
      <aside><h1>Painel</h1><nav>{([['perfil', 'Perfil'], ['links', 'Links e currículo'], ...COLECOES.map(c => [c, FORMULARIOS[c].titulo])] as [Secao, string][]).map(([k, n]) => <button key={k} aria-current={s === k} onClick={() => abrirSecao(k)}>{n}{k !== 'perfil' && <span>{d[k].length}</span>}</button>)}</nav><p>Tudo é gravado na pasta content. O site público só muda quando você publicar.</p></aside>
      {s === 'perfil' ? <FichaPerfil key="perfil" p={d.perfil} sujar={setSujo} salvar={p => tentar(() => api('PUT', 'perfil', p), 'Perfil salvo')} />
        : s === 'links' ? <FichaLinks key="links" l={d.links} sujar={setSujo} erro={m => avisar(m, true)} salvar={l => tentar(() => api('PUT', 'links', l), 'Links salvos')} /> : colecao(s)}
      {msg && <p className={msg.erro ? 'estado erro' : 'estado'} role="status">{msg.t}</p>}
    </div>
  );
}
function FichaPerfil({ p, salvar, sujar }: { p: Perfil; salvar: (p: Perfil) => Promise<boolean>; sujar: (v: boolean) => void }) {
  const [v, set] = useState(p), m = (x: Partial<Perfil>) => { set({ ...v, ...x }); sujar(true) };
  return <section className="ficha" style={{ gridColumn: '2 / -1' }}><form onSubmit={e => { e.preventDefault(); void salvar(v).then(ok => { if (ok) sujar(false) }) }}><header><h2>Perfil</h2><button className="b p">Salvar</button></header>
    <label htmlFor="p-nome">Nome<input id="p-nome" value={v.nome} onChange={e => m({ nome: e.target.value })} /></label><label htmlFor="p-titulo">Título profissional<input id="p-titulo" value={pt(v.titulo)} onChange={e => m({ titulo: comPt(v.titulo, e.target.value) })} /></label>
    <label htmlFor="p-resumo">Apresentação<small>Um parágrafo por linha</small><Linhas id="p-resumo" valor={v.resumo.map(pt)} mudar={l => m({ resumo: l.map((x, i) => comPt(v.resumo[i], x)) })} /></label><label htmlFor="p-int">Interesses<small>Um por linha</small><Linhas id="p-int" valor={v.interesses} mudar={interesses => m({ interesses })} /></label></form></section>;
}
function FichaLinks({ l, salvar, sujar, erro }: { l: Link[]; salvar: (l: Link[]) => Promise<boolean>; sujar: (v: boolean) => void; erro: (m: string) => void }) {
  const [v, set] = useState(l), m = (x: Link[]) => { set(x); sujar(true) }, troca = (i: number, p: Partial<Link>) => m(v.map((y, j) => j === i ? { ...y, ...p } : y));
  // digitar só o e-mail ou o domínio já funciona
  const arrumar = (u: string | null) => { const x = u?.trim(); return !x ? null : /^[^\s@/:]+@[^\s@]+$/.test(x) ? `mailto:${x}` : /^(www\.)?[\w-]+\.[\w.-]+(\/|$)/.test(x) && !x.startsWith('conteudo/') ? `https://${x}` : x };
  return <section className="ficha" style={{ gridColumn: '2 / -1' }}><form onSubmit={e => { e.preventDefault(); const n = v.map(x => ({ ...x, url: arrumar(x.url) })); set(n); void salvar(n).then(ok => { if (ok) sujar(false) }) }}><header><h2>Links e currículo</h2><button className="b p">Salvar</button></header><p style={{ marginBottom: 16 }}>Sem endereço, o destino aparece na estação como “Em breve”.</p>
    {v.map((x, i) => <fieldset key={x.id}><legend>{x.rotulo || 'Novo link'}</legend><div className="linha"><label>Nome<input value={x.rotulo} onChange={e => troca(i, { rotulo: e.target.value })} /></label><label>Descrição<input value={pt(x.descricao)} onChange={e => troca(i, { descricao: comPt(x.descricao, e.target.value) })} /></label></div><label>Endereço<input id={`link-${x.id}`} className={x.url ? undefined : 'vazio'} value={x.url ?? ''} placeholder={x.id === 'email' ? 'voce@exemplo.com' : x.id === 'curriculo' ? 'Envie o PDF abaixo' : 'https://'} onChange={e => troca(i, { url: e.target.value || null })} /></label>{x.id === 'curriculo' ? <Enviar rotulo="Enviar currículo em PDF" aceita=".pdf" aoEnviar={url => troca(i, { url })} erro={erro} /> : !['linkedin', 'github', 'email'].includes(x.id) && <button type="button" className="b perigo" onClick={() => m(v.filter((_, j) => j !== i))}>Remover</button>}</fieldset>)}
    <button type="button" className="b" onClick={() => m([...v, { id: gerarId('link', v.map(x => x.id)), rotulo: '', descricao: null, url: null }])}>Adicionar link</button></form></section>;
}
createRoot(document.getElementById('painel')!).render(<Painel />);
