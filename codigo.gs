// App de Transferências entre Lojas bb básico — v2.32.5 (2026-12-09). Gerado por build.js; não editar à mão.
var ADMIN = "admin-teste-0000";
var LOJA_TOK = {"flamb-teste-0000":43,"terr-teste-0000":45,"shop-teste-0000":1097};
var REDE = [{"filial":13,"nome":"Gilberto Salomão","loja":"gilb-loja-0000","franq":"gilb-franq-0000"},{"filial":1012,"nome":"Salvador Barra","loja":"salv-loja-0000","franq":"salv-franq-0000"},{"filial":1,"nome":"Gávea","loja":"gav-loja-0000","franq":"gav-franq-0000"}];
var FORN = [{"id":"mx","nome":"MX Têxtil","codigo":"000299","tok":"mx-forn-0000","gestor":"mx-gestor-0000"}];

// ===== 00_base.gs =====
// App de Transferências entre Lojas bb básico — base: planilha, parâmetros, datas e registro.
// Tokens (LOJA_TOK: token → filial; ADMIN) vêm do build.js (secrets.json, fora do git).

var TZ = 'America/Sao_Paulo';
var ABAS = {
  Parametros: ['chave', 'valor', 'obs'],
  Itens: ['id', 'criado_em', 'sku', 'ref', 'descricao', 'cor', 'tamanho', 'de', 'para', 'qtd', 'tipo', 'motivo', 'cob_origem', 'status', 'lote', 'pai', 'qtd_bipada', 'qtd_nao_encontrada', 'excluir', 'atualizado_em', 'obs', 'prio', 'origem', 'estq_origem', 'estq_data'],
  Lotes: ['id', 'de', 'para', 'liberado_em', 'motivo', 'status', 'romaneio', 'romaneio_em', 'de_acordo_em', 'enviado_em', 'recebido_em', 'recebido_obs', 'saida_ok', 'entrada_em', 'validado_em', 'atualizado_em', 'levou', 'levou_nome', 'prestador', 'frete', 'frete_pago_em', 'busca', 'saiu_reg',
    'via', 'via_chegou_em', 'via_chegou_reg', 'via_saiu_em', 'via_saiu_reg', 'via_levou', 'via_levou_nome', 'via_prestador', 'via_frete', 'via_frete_pago_em', // v2.11: passagem por outra loja
    'deixado_em', 'deixado_reg', 'deixado_com', // v2.17: o Raphael registrou que o saco chegou à loja de destino (a loja ainda não confirmou)
    'romaneio_reg'], // v2.29: quem digitou ou corrigiu o número do romaneio (e quando)
  Bipagens: ['quando', 'lote', 'contagem', 'codigo', 'sku', 'resultado'],
  Contagens: ['id', 'aberta_em', 'filial', 'ref', 'cor', 'etapa', 'origem', 'grade', 'sistema_data', 'fisico', 'bipado', 'status', 'contada_em', 'resultado', 'atualizado_em', 'info', 'aviso'],
  Divergencias: ['id', 'quando', 'tipo', 'lote', 'romaneio', 'de', 'para', 'detalhe', 'status', 'atualizado_em'],
  Rupturas: ['data', 'para', 'sku', 'ref', 'descricao', 'cor', 'tamanho', 'motivo', 'venda_rede'],
  Alertas: ['quando', 'tipo', 'chave', 'detalhe'],
  Reservadas: ['filial', 'sku', 'qtd', 'nota', 'atualizado_em'],
  Log: ['quando', 'acao', 'detalhe'],
  Prestadores: ['id', 'nome', 'pix', 'obs', 'status', 'criado_em', 'atualizado_em'],
  Rede: ['filial', 'nome', 'carga_ate', 'resumo', 'atualizado_em'],
  Fila: ['filial', 'ordem', 'ref', 'cor', 'descricao', 'classe', 'motivo', 'skus', 'venda_cor', 'atualizado_em', 'caminho'],
  Historico: ['quando', 'pedido', 'lote', 'ref', 'sku', 'produto', 'de', 'para', 'evento', 'campo', 'antes', 'depois', 'quem', 'obs'], // v2.29: só recebe linhas, nunca apaga
  Notas: ['chave', 'numero', 'emissao', 'emit_cnpj', 'emit_nome', 'dest_cnpj', 'dest_nome', 'filial', 'situacao', 'valor_nota', 'obs', 'item', 'cprod', 'xprod', 'ref', 'cor', 'tam', 'qtd', 'vun', 'texto_mx'], // v2.30: notas da MX lidas dos XML (provisório, até a lista do outro chat)
  Conferencias: ['id', 'quando', 'filial', 'nota', 'fornecedor', 'pecas_nota', 'contadas', 'bipadas', 'resumo', 'itens', 'fora', 'fotos', 'quem'], // v2.30: conferência da nota que chegou na loja
  ConfParcial: ['filial', 'nota', 'quando', 'quem', 'dados', 'fotos'], // v2.31: conferência salva no meio ("salvar e continuar depois"), uma linha por loja e nota
  Seguradas: ['filial', 'sku', 'ref', 'produto', 'nota', 'emissao', 'venda_ano', 'giro', 'dias', 'ate', 'desde', 'status', 'atualizado_em'], // v2.31: transferência que a nota a caminho segurou
  Simulacao: ['gerado_em', 'rota', 'lote', 'ordem', 'ref', 'descricao', 'cor', 'tamanho', 'qtd', 'tipo', 'categoria', 'venda_rede', 'venda_cor_destino', 'item']
};
var PARAMS_PADRAO = [
  ['GATILHO_ATIVO', 'sim', 'Pedir automaticamente tudo que está zerado e tem doador (sim/nao)'],
  ['MIN_ORIGEM', '1', 'Peças que a loja de origem mantém'],
  ['JANELA_COB', '90', 'Dias de venda para a cobertura'],
  ['LIMITE_MOV', '2', 'Máximo de peças por SKU em cada movimento'],
  ['LOTE_GO', '20', 'Tamanho do lote: Flamboyant–Goiânia Shopping (peças)'],
  ['LOTE_TERR', '20', 'Tamanho do lote: rotas com o Terraço (peças)'],
  ['PRAZO_LOTE', '7', 'Dias para liberar o lote incompleto'],
  ['PRAZO_SEPARAR', '2', 'Dias: lote liberado e não separado = atrasado'],
  ['PRAZO_SAIDA', '2', 'Dias: lançado no sistema e ainda não saiu da loja = atrasado'],
  ['TRANSITO_GO', '2', 'Dias: saiu da loja e não foi recebido (Goiânia)'],
  ['TRANSITO_TERR', '7', 'Dias: saiu da loja e não foi recebido (rotas com o Terraço)'],
  ['PRAZO_CONFIRMAR', '1', 'Dias: saco deixado na loja de destino e a loja não confirmou o recebimento = atrasado'],
  ['PRAZO_CONTAGEM', '2', 'Dias para contar'],
  ['CONTA_NEG_DIA', '10', 'Contagens de estoque negativo abertas ao mesmo tempo por loja (0 = desliga)'],
  ['CONTA_PARADO_DIA', '0', 'Lojas próprias: contagens de saldo parado em cor que vende abertas ao mesmo tempo por loja (0 = desliga)'],
  ['CONTA_REDE_DIA', '10', 'Lojas da rede (só contagem): contagens automáticas abertas ao mesmo tempo por loja (0 = desliga)'],
  ['PRAZO_ENTRADA', '1', 'Dias depois do "recebido" sem entrada no sistema = cobrança à Alterdata'],
  ['GRADE_ATIVO', 'sim', 'Juntar grade furada entre as lojas (sim/nao)'],
  ['JANELA_GRADE', '365', 'Dias de venda da referência e da cor para juntar grade (quem mais vende; loja que trabalha a cor)'],
  ['CAMINHO_MAX', '30', 'Dias: transferência feita no sistema e ainda sem entrada conta como a caminho (o destino não pede de novo)'],
  ['PRAZO_NOTA_FORN', '1', 'Fornecedor: dias com a separação fechada esperando a nota fiscal = atrasado'],
  ['PRAZO_PEDIDO_FORN', '7', 'Fornecedor: dias sem nota num pedido com peça pendente = pedido parado (conta da inclusão do pedido ou da última nota)'],
  ['LOJAS_LIGADAS', '43,45,1097', 'Lojas ligadas para contagem e movimentação dentro da loja (números das filiais, separados por vírgula). Franquia nasce desligada. Pedido ao fornecedor vale para qualquer loja, ligada ou não'],
  ['BLOQ_TRANSF', '', 'Não transferir entre as lojas (exceções): referências e coleções separadas por ponto e vírgula; coleção com "col:" na frente (ex.: 16084; col:VERAO 2026)'],
  ['PEDIDO_COLECAO', 'nao', 'Fornecedor: pedido de coleção com a tela de conferência (estoque, disponível, já pedido) antes de gerar (sim/nao)'],
  ['NOTAS_CHEGOU', 'nao', 'Fornecedor: marcar em cada nota emitida no app se o XML chegou (lista de notas recebidas no banco, tabela notas_recebidas) (sim/nao)'],
  ['REPOSICAO_GRADE', 'nao', 'Fornecedor: gerar pedido de reposição pelo mínimo de cada loja (sim/nao). Ligado, o painel libera "Gerar pedido"; nada vai sozinho'],
  ['ROMANEIO_UNICO', 'sim', 'Recusar número de romaneio que já está em outro saco da mesma loja de origem (sim/nao)'],
  ['HISTORICO_PEDIDO', 'sim', 'Guardar cada mudança dos pedidos entre lojas e dos sacos na aba Historico, que só recebe linhas (sim/nao)'],
  ['CONTAGEM_FRANQ', 'sim', 'Painel: abrir contagem de uma referência também nas franquias ligadas (sim/nao)'],
  ['PEDE_CONT_DONA', 'nao', 'Painel da dona da franquia: botão "Pedir uma contagem" (sim/nao)'],
  ['FOTOS_TODAS', 'sim', 'Fornecedor: fotos da contagem no painel e no link do gestor: todas, com as miniaturas em blocos ao rolar (nao = só as 60 mais recentes de 30 dias, como antes) (sim/nao)'],
  ['NOTAS_A_CHEGAR', 'nao', 'Notas do fornecedor: o painel abre a nota pelo número com o nosso código de cada item, e a loja vê o que está a chegar e confere o que chegou (sim/nao)'],
  ['DEPARA_NOTA', '02294;VERDE BANDEIRA;VERDE | 16196;ROSA;ROSA CHICLETE | 15748;CRU;OFF WHITE', 'Notas do fornecedor: cor da nota que é outra cor no cadastro, uma regra por trecho: referência;cor na nota;cor no cadastro, separadas por | (referência vazia vale para todas)'],
  ['CNPJ_LOJAS', '13450197000102=43; 16621638000180=45; 26344922000100=1097', 'Notas do fornecedor: CNPJ do destinatário = número da filial, separados por ponto e vírgula'],
  ['CARGA_HORA_DOM', '', 'Hora (HH:MM) da carga completa no domingo, se for outra (vazio = a mesma de CARGA_HORA)'],
  ['NOTA_SEGURA', 'nao', 'Nota do fornecedor a caminho segura a transferência do mesmo código para a loja que vai receber a nota, pelo prazo de NOTA_DIAS_ALTO ou NOTA_DIAS_BAIXO contado da emissão (sim/nao). Precisa de "Notas a chegar" ligado e dos três números preenchidos'],
  ['NOTA_GIRO_CORTE', '', 'Nota a caminho: peças vendidas no último ano do código, na loja que vai receber, a partir das quais o código é de alto giro (vazio = não segura nada)'],
  ['NOTA_DIAS_ALTO', '', 'Nota a caminho: dias, contados da emissão, que a nota segura a transferência de código de alto giro (0 = não segura; vazio = não segura nada)'],
  ['NOTA_DIAS_BAIXO', '', 'Nota a caminho: dias, contados da emissão, que a nota segura a transferência de código de baixo giro (0 = não segura; vazio = não segura nada)'],
  ['CARGA_HORA', '22:00', 'Hora (HH:MM) a partir da qual a carga do banco conta o dia inteiro: carga feita antes disso no próprio dia traz o dia pela metade e a rotina espera'],
  ['INICIO', '', 'Primeiro dia considerado (vazio = a rotina usa ontem na primeira execução)'],
  ['ULTIMO_DIA', '', 'Último dia processado (a rotina preenche)']
];
var PARAMS_NUM = ['MIN_ORIGEM', 'JANELA_COB', 'LIMITE_MOV', 'LOTE_GO', 'LOTE_TERR', 'PRAZO_LOTE', 'PRAZO_SEPARAR', 'PRAZO_SAIDA', 'TRANSITO_GO', 'TRANSITO_TERR', 'PRAZO_CONFIRMAR', 'PRAZO_CONTAGEM', 'PRAZO_ENTRADA', 'CAMINHO_MAX', 'JANELA_GRADE', 'CONTA_NEG_DIA', 'CONTA_PARADO_DIA', 'CONTA_REDE_DIA', 'PRAZO_PEDIDO_FORN'];
var SIMULANDO = false; // remontagem simulada: calcula tudo e não grava nas abas de operação nem nos alertas

function plan_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')); }
function agora_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'); }
function hoje_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function novoId_(p) { return p + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function txt_(v, fz) {
  if (v instanceof Date) { fz = fz || TZ; return Utilities.formatDate(v, fz, Utilities.formatDate(v, fz, 'HH:mm') != '00:00' ? 'yyyy-MM-dd HH:mm:ss' : 'yyyy-MM-dd'); }
  if (typeof v == 'string' && /^'\d{4}-\d\d-\d\d/.test(v)) return v.slice(1); // v2.27: hora do Registro gravada com apóstrofo que ficou na célula
  return v === null || v === undefined ? '' : v;
}

// Versão das abas: a primeira chamada depois de publicar uma versão nova cria abas, colunas e parâmetros novos na hora
// (antes só a rotina da madrugada criava, e o painel ficava sem o parâmetro novo até lá).
var VERSAO = '2.32.1';
function garanteVersao_() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('ABAS_V') == VERSAO) return;
  comTrava_(function () { garanteAbas_(); if (FORN.length) garanteAbasF_(); p.setProperty('ABAS_V', VERSAO); });
}

// Cria as abas que faltarem, com o cabeçalho e formato texto (a planilha não pode converter datas nem códigos).
function garanteAbas_() {
  var ss = plan_();
  Object.keys(ABAS).forEach(function (n) {
    var sh = ss.getSheetByName(n);
    if (!sh) {
      sh = ss.insertSheet(n);
      sh.getRange(1, 1, sh.getMaxRows(), ABAS[n].length).setNumberFormat('@');
      sh.getRange(1, 1, 1, ABAS[n].length).setValues([ABAS[n]]);
      sh.setFrozenRows(1);
    } else {
      var cab = sh.getRange(1, 1, 1, ABAS[n].length).getValues()[0];
      if (cab.join('|') != ABAS[n].join('|')) sh.getRange(1, 1, 1, ABAS[n].length).setValues([ABAS[n]]); // coluna nova (sempre no fim)
    }
  });
  var t = tabela_('Parametros'), tem = {}, validos = {}, n = t.linhas.length;
  PARAMS_PADRAO.forEach(function (p) { validos[p[0]] = p[2]; });
  t.linhas = t.linhas.filter(function (l) { return validos[l.chave] !== undefined; }); // parâmetro que saiu do app (ex.: ZERADA_TRANSF, 21/11)
  t.linhas.forEach(function (l) { tem[l.chave] = 1; if (l.obs != validos[l.chave]) { l.obs = validos[l.chave]; t.mudou = true; } });
  PARAMS_PADRAO.forEach(function (p) { if (!tem[p[0]]) t.add({ chave: p[0], valor: p[1], obs: p[2] }); });
  if (t.mudou || t.linhas.length != n) t.grava();
  if (typeof semeiaNotas_ == 'function') semeiaNotas_(); // v2.30: notas da MX de nov/dez na aba Notas (só se a aba estiver vazia)
}

// Tabela em memória: lê tudo, altera objetos, grava de uma vez (com a trava do script em volta de quem chama).
function tabela_(nome) { return tabelaEm_(plan_().getSheetByName(nome), ABAS[nome], nome); }
// v2.8: a mesma tabela em memória serve à planilha do estoque dos fornecedores (outro arquivo).
function tabelaEm_(sh, cab, nome) {
  var n = sh.getLastRow(), vals = n > 1 ? sh.getRange(2, 1, n - 1, cab.length).getValues() : [], fz = fusoPlan_(sh); // v2.27: data que a planilha converteu sozinha é lida no fuso dela
  var linhas = vals.filter(function (r) { return r.some(function (x) { return x !== ''; }); }).map(function (r) {
    var o = {}; cab.forEach(function (c, i) { o[c] = txt_(r[i], fz); }); return o;
  });
  var hist = HIST_CAMPOS[nome] && cab === ABAS[nome] && !SIMULANDO && histLigado_() ? fotoHist_(nome, linhas) : null; // v2.29: histórico de cada pedido e de cada saco
  var t = {
    nome: nome, linhas: linhas, mudou: false,
    add: function (o) { var x = {}; cab.forEach(function (c) { x[c] = o[c] === undefined ? '' : o[c]; }); t.linhas.push(x); t.mudou = true; return x; },
    acha: function (f) { for (var i = 0; i < t.linhas.length; i++) if (f(t.linhas[i])) return t.linhas[i]; return null; },
    filtra: function (f) { return t.linhas.filter(f); },
    grava: function () {
      var m = t.linhas.map(function (o) { return cab.map(function (c) { var v = o[c]; return v === undefined || v === null ? '' : (typeof v == 'object' ? JSON.stringify(v) : v); }); });
      var tot = Math.max(n - 1, 0);
      if (m.length) { sh.getRange(2, 1, m.length, cab.length).setNumberFormat('@'); sh.getRange(2, 1, m.length, cab.length).setValues(m); }
      if (tot > m.length) sh.getRange(2 + m.length, 1, tot - m.length, cab.length).clearContent();
      n = m.length + 1; t.mudou = false;
      if (hist && !SIMULANDO) hist = gravaHist_(nome, hist, t.linhas);
    }
  };
  return t;
}

function params_() {
  var o = {};
  tabela_('Parametros').linhas.forEach(function (l) { o[l.chave] = String(l.valor); });
  PARAMS_PADRAO.forEach(function (p) { if (o[p[0]] === undefined) o[p[0]] = p[1]; });
  PARAMS_NUM.forEach(function (k) { o[k] = Number(o[k]); });
  return o;
}
function gravaParam_(chave, valor) {
  var t = tabela_('Parametros'), l = t.acha(function (x) { return x.chave == chave; });
  if (l) l.valor = valor; else t.add({ chave: chave, valor: valor, obs: '' });
  t.grava();
}
function log_(acao, detalhe) {
  try { logTexto_(acao, detalhe); } catch (e) { } // v2.27: grava como texto (antes a planilha lia a hora no fuso dela, 3 horas a menos)
}
function comTrava_(fn) {
  var lk = LockService.getScriptLock();
  lk.waitLock(30000);
  try { return fn(); } finally { lk.releaseLock(); }
}
// Quem é o dono do link: painel (admin), loja própria, bipador de loja da rede (cont), painel do franqueado (franq) ou fornecedor (forn, v2.8).
function papel_(tok) {
  if (!tok) return null;
  if (tok === ADMIN) return { tipo: 'admin' };
  if (LOJA_TOK[tok]) return { tipo: 'loja', filial: Number(LOJA_TOK[tok]) };
  for (var i = 0; i < REDE.length; i++) {
    if (REDE[i].loja === tok) return { tipo: 'cont', filial: Number(REDE[i].filial) };
    if (REDE[i].franq === tok) return { tipo: 'franq', filial: Number(REDE[i].filial) };
  }
  for (var j = 0; j < FORN.length; j++) if (FORN[j].tok === tok) return { tipo: 'forn', forn: FORN[j].id }; // v2.8: fornecedor
  for (var g = 0; g < FORN.length; g++) if (FORN[g].gestor && FORN[g].gestor === tok) return { tipo: 'forng', forn: FORN[g].id }; // v2.21: gestor do fornecedor
  return null;
}
function lojaDoToken_(tok) {
  if (tok && tok === ADMIN) return 'admin';
  var f = LOJA_TOK[tok];
  return f ? Number(f) : null;
}

// ===== 10_sql.gs =====
// Consultas ao MotherDuck (bb_erp). Datas no banco são texto 'YYYY-MM-DD'.
// estoque_diario guarda só os dias em que o saldo mudou: o saldo numa data é a última linha até ela (arg_max).
// Toda consulta devolve a coluna tot = count(*) OVER () para a paginação conferir que nada foi cortado.

// Carga: última data de estoque, venda e kardex nas 3 lojas.
var SQL_CARGA = "SELECT (SELECT max(data) FROM estoque_diario WHERE filial IN (43,45,1097)) AS estoque," +
  " (SELECT max(data) FROM itens WHERE filial IN (43,45,1097)) AS vendas," +
  " (SELECT max(data) FROM kardex WHERE filial IN (43,45,1097)) AS kardex," +
  // v2.28.1: hora da carga mais antiga entre a última de vendas e a última de kardex (registro de cargas do banco); vazio = sem registro
  " (SELECT min(m) FROM (SELECT max(carregado_em) AS m FROM _arquivos WHERE tipo IN ('vendas', 'kardex') GROUP BY tipo)) AS carregado, 1 AS tot";

// Situação de uma lista de SKUs nas 3 lojas em ATE: estoque, venda na janela, bloqueio de saldo inflado, cadastro,
// venda da cor (todos os tamanhos) em cada loja e quantos tamanhos da cor cada loja tem em estoque.
// Saldo inflado (regra herdada da skill de remanejamento): penúltima foto do ERP × estoque reconstruído na mesma data;
// foto − reconstruído < 0 = o saldo subiu mais do que os documentos explicam → a loja não doa esse SKU.
var SQL_SITUACAO = "WITH s(sku) AS (VALUES {{SKUS}}),\n" +
  "lj(filial) AS (VALUES (43), (45), (1097)),\n" +
  "est AS (SELECT e.filial, e.sku, arg_max(e.saldo, e.data) AS estq FROM estoque_diario e WHERE e.filial IN (43,45,1097) AND e.sku IN (SELECT sku FROM s) AND e.data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  "v AS (SELECT filial, sku, sum(qtd_liq) AS v FROM itens WHERE filial IN (43,45,1097) AND sku IN (SELECT sku FROM s) AND data > '{{DJAN}}' AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  "fd AS (SELECT filial, data FROM (SELECT DISTINCT filial, data FROM estoque_foto WHERE filial IN (43,45,1097)) QUALIFY row_number() OVER (PARTITION BY filial ORDER BY data DESC) = 2),\n" +
  "fo AS (SELECT f.filial, f.sku, f.saldo FROM estoque_foto f JOIN fd USING (filial, data) WHERE f.sku IN (SELECT sku FROM s)),\n" +
  "rc AS (SELECT e.filial, e.sku, arg_max(e.saldo, e.data) AS saldo FROM estoque_diario e JOIN fd ON fd.filial = e.filial AND e.data <= fd.data WHERE e.sku IN (SELECT sku FROM s) GROUP BY 1, 2),\n" +
  "bq AS (SELECT coalesce(fo.filial, rc.filial) AS filial, coalesce(fo.sku, rc.sku) AS sku FROM fo FULL JOIN rc ON rc.filial = fo.filial AND rc.sku = fo.sku WHERE coalesce(fo.saldo, 0) - coalesce(rc.saldo, 0) < 0),\n" +
  "p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1),\n" +
  "cr AS (SELECT DISTINCT referencia, cor FROM p WHERE sku IN (SELECT sku FROM s)),\n" +
  "ac AS (SELECT p.sku, p.referencia, p.cor FROM p JOIN cr ON cr.referencia = p.referencia AND cr.cor IS NOT DISTINCT FROM p.cor),\n" +
  "ecr AS (SELECT x.filial, ac.referencia, ac.cor, count(*) FILTER (WHERE x.s > 0) AS tams FROM (SELECT filial, sku, arg_max(saldo, data) AS s FROM estoque_diario WHERE filial IN (43,45,1097) AND sku IN (SELECT sku FROM ac) AND data <= '{{ATE}}' GROUP BY 1, 2) x JOIN ac USING (sku) GROUP BY ALL),\n" +
  "vcr AS (SELECT i.filial, ac.referencia, ac.cor, sum(i.qtd_liq) AS v FROM itens i JOIN ac USING (sku) WHERE i.filial IN (43,45,1097) AND i.data > '{{DJAN}}' AND i.data <= '{{ATE}}' GROUP BY ALL)\n" +
  "SELECT s.sku, lj.filial, coalesce(est.estq, 0) AS estq, coalesce(v.v, 0) AS v, (bq.sku IS NOT NULL) AS bloq, coalesce(vcr.v, 0) AS v_cor, coalesce(ecr.tams, 0) AS tams_cor,\n" +
  " coalesce(ltrim(p.referencia, '0'), '') AS ref, coalesce(p.descricao, '') AS descricao, coalesce(p.cor, '') AS cor, coalesce(p.tamanho, '') AS tamanho, coalesce(p.fornecedor_nome, '') AS forn, count(*) OVER () AS tot\n" +
  "FROM s CROSS JOIN lj LEFT JOIN est ON est.filial = lj.filial AND est.sku = s.sku LEFT JOIN v ON v.filial = lj.filial AND v.sku = s.sku\n" +
  " LEFT JOIN bq ON bq.filial = lj.filial AND bq.sku = s.sku LEFT JOIN p ON p.sku = s.sku\n" +
  " LEFT JOIN vcr ON vcr.filial = lj.filial AND vcr.referencia = p.referencia AND vcr.cor IS NOT DISTINCT FROM p.cor\n" +
  " LEFT JOIN ecr ON ecr.filial = lj.filial AND ecr.referencia = p.referencia AND ecr.cor IS NOT DISTINCT FROM p.cor";

// Equivalência de tamanho (só alerta): a loja zerou um código, mas tem estoque no código equivalente (6G = 08; letras da Feito Feltro).
var SQL_EQUIV = "WITH ev(filial, sku) AS (VALUES {{EV}}),\n" +
  "pe AS (SELECT ev.filial, ev.sku, p.referencia, p.cor, upper(trim(p.tamanho)) AS t, upper(coalesce(p.fornecedor_nome, '')) LIKE '%FEITO FELTRO%' AS ff FROM ev JOIN produtos p USING (sku)),\n" +
  "cn AS (SELECT *, CASE WHEN t = '6G' THEN '08' WHEN ff AND t IN ('PP','P','M','G','GG') THEN ['02','04','06','08','10'][list_position(['PP','P','M','G','GG'], t)] ELSE t END AS c FROM pe),\n" +
  "p2 AS (SELECT p.sku, p.referencia, p.cor, upper(trim(p.tamanho)) AS t, upper(coalesce(p.fornecedor_nome, '')) LIKE '%FEITO FELTRO%' AS ff FROM produtos p WHERE p.referencia IN (SELECT referencia FROM pe)),\n" +
  "c2 AS (SELECT *, CASE WHEN t = '6G' THEN '08' WHEN ff AND t IN ('PP','P','M','G','GG') THEN ['02','04','06','08','10'][list_position(['PP','P','M','G','GG'], t)] ELSE t END AS c FROM p2),\n" +
  "par AS (SELECT cn.filial, cn.sku, cn.t, c2.sku AS sku2, c2.t AS t2 FROM cn JOIN c2 ON c2.referencia = cn.referencia AND c2.cor IS NOT DISTINCT FROM cn.cor AND c2.c = cn.c AND c2.sku <> cn.sku),\n" +
  "e2 AS (SELECT e.filial, e.sku, arg_max(e.saldo, e.data) AS s FROM estoque_diario e WHERE e.sku IN (SELECT sku2 FROM par) AND e.filial IN (43,45,1097) AND e.data <= '{{ATE}}' GROUP BY 1, 2)\n" +
  "SELECT par.filial, par.sku, par.t, par.sku2, par.t2, e2.s, count(*) OVER () AS tot FROM par JOIN e2 ON e2.filial = par.filial AND e2.sku = par.sku2 WHERE e2.s > 0";

// A caminho: transferência entre as 3 lojas feita no sistema há até CAMINHO_MAX dias e ainda sem entrada. O destino não está
// zerado de verdade (a peça está no caminho, ou chegou e a Alterdata não lançou a entrada): não pede de novo nem entra na lista de compra.
var SQL_CAM = "cam AS (SELECT DISTINCT t.recebe AS filial, k.sku FROM transferencias t JOIN kardex k ON k.filial = t.envia AND ltrim(k.documento, '0') = ltrim(t.romaneio, '0')\n" +
  "  AND k.operacao = 'TRANSFERENCIA_SAIDA' AND k.data > '{{DCAM}}'\n" +
  "  WHERE t.envia IN (43,45,1097) AND t.recebe IN (43,45,1097) AND coalesce(t.entrada, '') = '' AND t.saida > '{{DCAM}}' AND t.saida <= '{{ATE}}')";

// Demandas do dia (decisão de 21/11): tudo que está zerado numa loja agora e tem outra com MIN_ORIGEM+1 ou mais ({{MIN}}),
// não só o que zerou ontem. Se uma carga falhar, o dia seguinte recupera sozinho. Só (loja, SKU) que já teve estoque na loja.
var SQL_ZERADOS = "WITH atual AS (SELECT filial, sku, arg_max(saldo, data) AS s FROM estoque_diario WHERE filial IN (43,45,1097) AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  SQL_CAM + "\n" +
  "SELECT a.filial, a.sku, count(*) OVER () AS tot FROM atual a WHERE a.s <= 0\n" +
  " AND EXISTS (SELECT 1 FROM atual b WHERE b.sku = a.sku AND b.filial <> a.filial AND b.s >= {{MIN}})\n" +
  " AND NOT EXISTS (SELECT 1 FROM cam WHERE cam.filial = a.filial AND cam.sku = a.sku)";

// Lista de compra (retrato do dia): zerado numa loja, nenhuma outra com {{MIN}} ou mais, a rede vendeu o SKU na janela e nada a caminho.
var SQL_RUPTURAS = "WITH atual AS (SELECT filial, sku, arg_max(saldo, data) AS s FROM estoque_diario WHERE filial IN (43,45,1097) AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  SQL_CAM + ",\n" +
  "v AS (SELECT filial, sku, sum(qtd_liq) AS v FROM itens WHERE filial IN (43,45,1097) AND data > '{{DJAN}}' AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  "vr AS (SELECT sku, sum(v) AS v FROM v GROUP BY 1),\n" +
  "z AS (SELECT a.filial, a.sku, vr.v AS v_rede, coalesce(vd.v, 0) AS v_dest FROM atual a JOIN vr USING (sku) LEFT JOIN v vd ON vd.filial = a.filial AND vd.sku = a.sku\n" +
  "  WHERE a.s <= 0 AND vr.v > 0 AND NOT EXISTS (SELECT 1 FROM atual b WHERE b.sku = a.sku AND b.filial <> a.filial AND b.s >= {{MIN}})\n" +
  "  AND NOT EXISTS (SELECT 1 FROM cam WHERE cam.filial = a.filial AND cam.sku = a.sku))\n" +
  "SELECT z.filial, z.sku, z.v_rede, z.v_dest, coalesce(ltrim(p.referencia, '0'), '') AS ref, coalesce(p.descricao, '') AS descricao, coalesce(p.cor, '') AS cor, coalesce(p.tamanho, '') AS tamanho, count(*) OVER () AS tot\n" +
  "FROM z LEFT JOIN (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1) p USING (sku)";

// Juntar grade: SKUs (tamanhos com estoque na rede) das referências+cores com peças em 2 ou mais lojas e 2 ou mais tamanhos,
// fora as que têm transferência a caminho. Uma linha por SKU, com cada loja em colunas (_43, _45, _1097): estoque, venda do SKU na janela de cobertura ({{DJAN}}),
// saldo inflado, venda da referência e da cor na janela da grade ({{DGRADE}}, 12 meses) e da cor na janela de cobertura.
var SQL_GRADE_REDE = "WITH atual AS (SELECT filial, sku, arg_max(saldo, data) AS s FROM estoque_diario WHERE filial IN (43,45,1097) AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  SQL_CAM + ",\n" +
  "p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1),\n" +
  "pos AS (SELECT a.filial, a.sku, a.s, p.referencia, p.cor FROM atual a JOIN p USING (sku) WHERE a.s > 0),\n" +
  "cc AS (SELECT referencia, cor FROM pos GROUP BY ALL HAVING count(DISTINCT filial) >= 2 AND count(DISTINCT sku) >= 2),\n" +
  "ccam AS (SELECT DISTINCT p.referencia, p.cor FROM cam JOIN p USING (sku)),\n" +
  "c AS (SELECT * FROM cc WHERE NOT EXISTS (SELECT 1 FROM ccam WHERE ccam.referencia = cc.referencia AND ccam.cor IS NOT DISTINCT FROM cc.cor)),\n" +
  "sk AS (SELECT DISTINCT pos.sku, pos.referencia, pos.cor FROM pos JOIN c ON c.referencia = pos.referencia AND c.cor IS NOT DISTINCT FROM pos.cor),\n" +
  "fd AS (SELECT filial, data FROM (SELECT DISTINCT filial, data FROM estoque_foto WHERE filial IN (43,45,1097)) QUALIFY row_number() OVER (PARTITION BY filial ORDER BY data DESC) = 2),\n" +
  "fo AS (SELECT f.filial, f.sku, f.saldo FROM estoque_foto f JOIN fd USING (filial, data) WHERE f.sku IN (SELECT sku FROM sk)),\n" +
  "rc AS (SELECT e.filial, e.sku, arg_max(e.saldo, e.data) AS saldo FROM estoque_diario e JOIN fd ON fd.filial = e.filial AND e.data <= fd.data WHERE e.sku IN (SELECT sku FROM sk) GROUP BY 1, 2),\n" +
  "bq AS (SELECT coalesce(fo.filial, rc.filial) AS filial, coalesce(fo.sku, rc.sku) AS sku FROM fo FULL JOIN rc ON rc.filial = fo.filial AND rc.sku = fo.sku WHERE coalesce(fo.saldo, 0) - coalesce(rc.saldo, 0) < 0),\n" +
  "vs AS (SELECT filial, sku, sum(qtd_liq) AS v FROM itens WHERE filial IN (43,45,1097) AND sku IN (SELECT sku FROM sk) AND data > '{{DJAN}}' AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  "iv AS (SELECT i.filial, i.data, i.qtd_liq, p.referencia, p.cor FROM itens i JOIN p USING (sku) WHERE i.filial IN (43,45,1097) AND i.data > '{{DMIN}}' AND i.data <= '{{ATE}}' AND p.referencia IN (SELECT referencia FROM c)),\n" +
  "vr AS (SELECT filial, referencia, sum(qtd_liq) AS v FROM iv WHERE data > '{{DGRADE}}' GROUP BY ALL),\n" +
  "vc AS (SELECT filial, referencia, cor, sum(qtd_liq) FILTER (WHERE data > '{{DGRADE}}') AS v12, sum(qtd_liq) FILTER (WHERE data > '{{DJAN}}') AS v90 FROM iv GROUP BY ALL),\n" +
  "g AS (SELECT sk.sku, lj.filial, coalesce(a.s, 0) AS s, coalesce(vs.v, 0) AS v, (bq.sku IS NOT NULL) AS bloq, coalesce(vr.v, 0) AS v_ref, coalesce(vc.v12, 0) AS v_cor12, coalesce(vc.v90, 0) AS v_cor,\n" +
  " coalesce(ltrim(p.referencia, '0'), '') AS ref, coalesce(p.descricao, '') AS descricao, coalesce(p.cor, '') AS cor, coalesce(p.tamanho, '') AS tamanho, coalesce(p.fornecedor_nome, '') AS forn\n" +
  " FROM sk CROSS JOIN (VALUES (43), (45), (1097)) lj(filial) JOIN p ON p.sku = sk.sku LEFT JOIN atual a ON a.filial = lj.filial AND a.sku = sk.sku\n" +
  " LEFT JOIN vs ON vs.filial = lj.filial AND vs.sku = sk.sku LEFT JOIN bq ON bq.filial = lj.filial AND bq.sku = sk.sku\n" +
  " LEFT JOIN vr ON vr.filial = lj.filial AND vr.referencia = sk.referencia LEFT JOIN vc ON vc.filial = lj.filial AND vc.referencia = sk.referencia AND vc.cor IS NOT DISTINCT FROM sk.cor)\n" +
  // Uma linha por SKU (as 3 lojas em colunas): um terço das linhas para paginar.
  "SELECT sku, any_value(ref) AS ref, any_value(descricao) AS descricao, any_value(cor) AS cor, any_value(tamanho) AS tamanho, any_value(forn) AS forn,\n" +
  [43, 45, 1097].map(function (f) {
    return ['s', 'v', 'v_ref', 'v_cor12', 'v_cor'].map(function (c) { return " sum(" + c + ") FILTER (WHERE filial = " + f + ") AS " + c + "_" + f; }).join(',') +
      ", bool_or(bloq) FILTER (WHERE filial = " + f + ") AS bloq_" + f;
  }).join(',\n') + ",\n count(*) OVER () AS tot FROM g GROUP BY sku";

// Romaneios informados no app: cabeçalho e itens de saída (kardex). Chave = loja de origem + número (a numeração é por loja).
var SQL_ROMANEIOS = "WITH r(envia, rom) AS (VALUES {{ROMS}})\n" +
  "SELECT r.envia, r.rom, t.romaneio, t.recebe, t.saida, t.entrada, t.pecas_enviadas, t.pecas_recebidas, count(*) OVER () AS tot\n" +
  "FROM r JOIN transferencias t ON t.envia = r.envia AND ltrim(t.romaneio, '0') = r.rom";
var SQL_ROM_ITENS = "WITH r(envia, rom) AS (VALUES {{ROMS}}),\n" +
  "p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1)\n" +
  "SELECT k.filial AS envia, ltrim(k.documento, '0') AS rom, k.sku, -sum(k.qtd) AS q, any_value(ltrim(p.referencia, '0')) AS ref, any_value(p.descricao) AS descricao, any_value(p.cor) AS cor, any_value(p.tamanho) AS tamanho, count(*) OVER () AS tot\n" +
  "FROM kardex k JOIN r ON r.envia = k.filial AND ltrim(k.documento, '0') = r.rom LEFT JOIN p ON p.sku = k.sku WHERE k.operacao = 'TRANSFERENCIA_SAIDA' GROUP BY 1, 2, 3";

// Transferências entre as 3 lojas desde INICIO (para achar as feitas fora do app).
var SQL_TRANSF_DESDE = "SELECT envia, ltrim(romaneio, '0') AS rom, romaneio, recebe, saida, entrada, pecas_enviadas, count(*) OVER () AS tot\n" +
  "FROM transferencias WHERE envia IN (43,45,1097) AND recebe IN (43,45,1097) AND saida >= '{{INICIO}}'";

// Grade para contagem: SKUs da referência (e da cor, na 1ª etapa) com o saldo do sistema em ATE.
var SQL_GRADE = "WITH p AS (SELECT * FROM produtos WHERE ltrim(referencia, '0') = '{{REF}}' {{CORF}} QUALIFY row_number() OVER (PARTITION BY sku) = 1),\n" +
  "e AS (SELECT e.sku, arg_max(e.saldo, e.data) AS s FROM estoque_diario e WHERE e.filial = {{F}} AND e.sku IN (SELECT sku FROM p) AND e.data <= '{{ATE}}' GROUP BY 1)\n" +
  "SELECT p.sku, coalesce(p.descricao, '') AS descricao, coalesce(p.cor, '') AS cor, coalesce(p.tamanho, '') AS tamanho, coalesce(e.s, 0) AS s, count(*) OVER () AS tot FROM p LEFT JOIN e USING (sku)";

// Venda do dia antes da contagem (pedido do Raphael, 21/11): vendas do SKU na loja depois da data do saldo mostrado até o dia
// do "não encontrei" — a rotina confere o que a loja respondeu.
var SQL_VENDA_DIA = "SELECT coalesce(-sum(qtd), 0) AS v, 1 AS tot FROM kardex WHERE filial = {{F}} AND sku = {{SKU}} AND operacao = 'VENDA' AND data > '{{DESDE}}' AND data <= '{{ATE}}'";

// Estoque negativo (pedido do Raphael, 21/11): grupos referência + cor com SKU negativo em cada loja, com a venda da cor na loja
// na janela (prioridade). v2.7 (Raphael, 22/11): negativo com transferência a caminho também é contado (a mercadoria só é
// liberada para venda depois de conferida, então negativo é sempre erro); "cam" só marca o grupo para o aviso no ajuste.
var SQL_NEGATIVOS = "WITH atual AS (SELECT filial, sku, arg_max(saldo, data) AS s FROM estoque_diario WHERE filial IN (43,45,1097) AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  SQL_CAM + ",\n" +
  "p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1),\n" +
  // v2.5: "novo" = ficou negativo no último dia da carga (o saldo anterior era zero ou positivo): passa na frente da fila.
  "ant AS (SELECT filial, sku, arg_max(saldo, data) AS s FROM estoque_diario WHERE filial IN (43,45,1097) AND data < '{{ATE}}' GROUP BY 1, 2),\n" +
  "neg AS (SELECT a.filial, a.sku, a.s, p.referencia, p.cor, coalesce(ant.s, 0) >= 0 AS novo, cam.sku IS NOT NULL AS em_cam FROM atual a JOIN p USING (sku) LEFT JOIN ant ON ant.filial = a.filial AND ant.sku = a.sku LEFT JOIN cam ON cam.filial = a.filial AND cam.sku = a.sku WHERE a.s < 0),\n" +
  "g AS (SELECT filial, referencia, cor, count(*) AS skus, sum(s) AS pecas, CASE WHEN bool_or(novo) THEN 1 ELSE 0 END AS novo, CASE WHEN bool_or(em_cam) THEN 1 ELSE 0 END AS cam FROM neg GROUP BY ALL),\n" +
  "vc AS (SELECT i.filial, p.referencia, p.cor, sum(i.qtd_liq) AS v FROM itens i JOIN p USING (sku) WHERE i.filial IN (43,45,1097) AND i.data > '{{DJAN}}' AND i.data <= '{{ATE}}' AND p.referencia IN (SELECT referencia FROM g) GROUP BY ALL)\n" +
  "SELECT g.filial, ltrim(g.referencia, '0') AS ref, coalesce(g.cor, '') AS cor, g.skus, g.pecas, g.novo, g.cam, coalesce(vc.v, 0) AS v_cor, count(*) OVER () AS tot\n" +
  "FROM g LEFT JOIN vc ON vc.filial = g.filial AND vc.referencia = g.referencia AND vc.cor IS NOT DISTINCT FROM g.cor";

// Ajuste de estoque lançado no sistema (kardex ENTRADA/SAIDA) depois da contagem: confirma o ajuste_pendente.
var SQL_AJUSTES = "SELECT sku, sum(qtd) AS q, max(data) AS d, count(*) OVER () AS tot FROM kardex WHERE filial = {{F}} AND operacao IN ('ENTRADA', 'SAIDA')\n" +
  " AND data >= '{{DESDE}}' AND data <= '{{ATE}}' AND sku IN ({{SKUS}}) GROUP BY 1";

// Busca da gerente (pedido do Raphael, 21/11): transferências do sistema para a loja ainda sem entrada (feitas no app ou fora dele),
// com as peças pelo kardex, da referência ou do SKU procurado.
var SQL_BUSCA_CAM = "WITH t AS (SELECT * FROM transferencias WHERE recebe = {{F}} AND envia IN (43,45,1097) AND coalesce(entrada, '') = '' AND saida > '{{DCAM}}'),\n" +
  "p AS (SELECT * FROM produtos WHERE {{FILTRO}} QUALIFY row_number() OVER (PARTITION BY sku) = 1)\n" +
  "SELECT t.envia, t.romaneio, t.saida, k.sku, ltrim(p.referencia, '0') AS ref, coalesce(p.descricao, '') AS descricao, coalesce(p.cor, '') AS cor, coalesce(p.tamanho, '') AS tamanho, -sum(k.qtd) AS q, count(*) OVER () AS tot\n" +
  "FROM t JOIN kardex k ON k.filial = t.envia AND ltrim(k.documento, '0') = ltrim(t.romaneio, '0') AND k.operacao = 'TRANSFERENCIA_SAIDA' JOIN p ON p.sku = k.sku\n" +
  "GROUP BY ALL";

// Produto pelo código lido na etiqueta (mesma tolerância do CRM v37s).
var SQL_PRODUTO = "SELECT sku, ltrim(referencia, '0') AS ref, coalesce(descricao, '') AS descricao, coalesce(cor, '') AS cor, coalesce(tamanho, '') AS tamanho, 1 AS tot FROM produtos WHERE ltrim(sku, '0') IN ({{CODS}}) LIMIT 1";

function sqlTxt_(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }
function sqlValoresSku_(skus) { return skus.map(function (s) { return '(' + sqlTxt_(s) + ')'; }).join(', '); }
function preenche_(q, vars) { Object.keys(vars).forEach(function (k) { q = q.split('{{' + k + '}}').join(vars[k]); }); return q; }

// ---------- Lojas da rede: só contagem (v2.6, pedido do Raphael em 21/11) ----------
// Carga de cada loja: último dia com venda ou movimento no banco (loja com a carga parada não abre contagem).
var SQL_CARGA_REDE = "WITH lj(filial) AS (VALUES {{FS}})\n" +
  "SELECT lj.filial, (SELECT max(data) FROM estoque_diario e WHERE e.filial = lj.filial) AS estoque, (SELECT max(data) FROM itens i WHERE i.filial = lj.filial) AS vendas,\n" +
  " (SELECT max(data) FROM kardex k WHERE k.filial = lj.filial) AS kardex, count(*) OVER () AS tot FROM lj";

// Fila de contagem por referência + cor, na prioridade do Raphael:
// 1 negativou na última carga · 2 negativa e a cor vende · 3 saldo parado em cor que gira (provável estoque que não existe:
// dias sem venda > 3 × o intervalo médio entre vendas do código, mínimo 45 dias — critério da rotina de detecção de erros de estoque,
// ordenado por impacto = peças × venda de 12 meses) · 4 negativa sem venda · 5 saldo parado há mais de 12 meses.
// v2.7: código com transferência a caminho para a loja também entra (coluna caminho = 1, para o aviso no ajuste). Devolve as 80 primeiras de cada loja e o total por classe.
var SQL_FILA_REDE = "WITH lj(filial) AS (VALUES {{FS}}),\n" +
  "mx AS (SELECT filial, max(data) AS d FROM estoque_diario WHERE filial IN (SELECT filial FROM lj) AND data <= '{{ATE}}' GROUP BY 1),\n" +
  "atual AS (SELECT filial, sku, arg_max(saldo, data) AS s, min(data) AS desde FROM estoque_diario WHERE filial IN (SELECT filial FROM lj) AND data <= '{{ATE}}' GROUP BY 1, 2),\n" +
  "ant AS (SELECT e.filial, e.sku, arg_max(e.saldo, e.data) AS s FROM estoque_diario e JOIN mx ON mx.filial = e.filial WHERE e.data < mx.d GROUP BY 1, 2),\n" +
  "p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1),\n" +
  "cam AS (SELECT DISTINCT t.recebe AS filial, k.sku FROM transferencias t JOIN kardex k ON k.filial = t.envia AND ltrim(k.documento, '0') = ltrim(t.romaneio, '0') AND k.operacao = 'TRANSFERENCIA_SAIDA' AND k.data > '{{DCAM}}'\n" +
  "  WHERE t.recebe IN (SELECT filial FROM lj) AND coalesce(t.entrada, '') = '' AND t.saida > '{{DCAM}}' AND t.saida <= '{{ATE}}'),\n" +
  "vs AS (SELECT filial, sku, max(data) AS ult, min(data) AS pri, count(DISTINCT data) AS dias, sum(CASE WHEN data > '{{D365}}' THEN qtd_liq ELSE 0 END) AS v12\n" +
  "  FROM itens WHERE filial IN (SELECT filial FROM lj) AND data <= '{{ATE}}' AND qtd_liq > 0 GROUP BY 1, 2),\n" +
  "vc AS (SELECT i.filial, p.referencia, p.cor, sum(i.qtd_liq) AS v FROM itens i JOIN p USING (sku) WHERE i.filial IN (SELECT filial FROM lj) AND i.data > '{{DJAN}}' AND i.data <= '{{ATE}}' GROUP BY ALL),\n" +
  "b AS (SELECT a.filial, a.sku, a.s, p.referencia, p.cor, p.descricao, coalesce(vc.v, 0) AS v_cor, coalesce(vs.v12, 0) AS v12, cam.sku IS NOT NULL AS em_cam,\n" +
  "  CASE WHEN a.s < 0 AND coalesce(ant.s, 0) >= 0 THEN 1\n" +
  "       WHEN a.s < 0 AND coalesce(vc.v, 0) > 0 THEN 2\n" +
  "       WHEN a.s > 0 AND vs.dias >= 3 AND coalesce(vc.v, 0) > 0 AND datediff('day', CAST(vs.ult AS DATE), CAST('{{ATE}}' AS DATE)) > greatest(45, 3.0 * datediff('day', CAST(vs.pri AS DATE), CAST(vs.ult AS DATE)) / (vs.dias - 1)) THEN 3\n" +
  "       WHEN a.s < 0 THEN 4\n" +
  "       WHEN a.s > 0 AND a.desde <= '{{D365}}' AND (vs.ult IS NULL OR vs.ult <= '{{D365}}') THEN 5 END AS classe\n" +
  "  FROM atual a JOIN p USING (sku) LEFT JOIN ant ON ant.filial = a.filial AND ant.sku = a.sku LEFT JOIN vs ON vs.filial = a.filial AND vs.sku = a.sku\n" +
  "  LEFT JOIN vc ON vc.filial = a.filial AND vc.referencia = p.referencia AND vc.cor IS NOT DISTINCT FROM p.cor\n" +
  "  LEFT JOIN cam ON cam.filial = a.filial AND cam.sku = a.sku\n" +
  "  WHERE a.s <> 0),\n" +
  "g AS (SELECT filial, referencia, cor, any_value(descricao) AS descricao, min(classe) AS classe, count(*) AS skus, max(v_cor) AS v_cor, CASE WHEN bool_or(em_cam) THEN 1 ELSE 0 END AS caminho,\n" +
  "  sum(CASE WHEN classe = 3 THEN s * v12 ELSE 0 END) AS impacto, sum(CASE WHEN s > 0 THEN s ELSE 0 END) AS pos FROM b WHERE classe IS NOT NULL GROUP BY 1, 2, 3),\n" +
  "o AS (SELECT *, row_number() OVER (PARTITION BY filial ORDER BY classe, CASE classe WHEN 3 THEN impacto WHEN 5 THEN pos ELSE v_cor END DESC, referencia, cor) AS ordem,\n" +
  "  count(*) FILTER (WHERE classe = 1) OVER (PARTITION BY filial) AS n1, count(*) FILTER (WHERE classe = 2) OVER (PARTITION BY filial) AS n2, count(*) FILTER (WHERE classe = 3) OVER (PARTITION BY filial) AS n3,\n" +
  "  count(*) FILTER (WHERE classe = 4) OVER (PARTITION BY filial) AS n4, count(*) FILTER (WHERE classe = 5) OVER (PARTITION BY filial) AS n5 FROM g)\n" +
  "SELECT filial, ordem, ltrim(referencia, '0') AS ref, coalesce(cor, '') AS cor, coalesce(descricao, '') AS descricao, classe, skus, v_cor, caminho, n1, n2, n3, n4, n5, count(*) OVER () AS tot FROM o WHERE ordem <= 80";

// ===== 20_md.gs =====
// Cliente do servidor MCP do MotherDuck (mesmo do CRM, src/20_md.gs). Só leitura (ferramenta `query`).
// A chave fica na propriedade do script MOTHERDUCK_TOKEN, nunca no código.
var _ses = null;
function mcpPost_(corpo) {
  var p = PropertiesService.getScriptProperties(), h = { Authorization: 'Bearer ' + p.getProperty('MOTHERDUCK_TOKEN'), Accept: 'application/json, text/event-stream' };
  if (_ses) h['Mcp-Session-Id'] = _ses;
  return UrlFetchApp.fetch('https://api.motherduck.com/mcp', { method: 'post', contentType: 'application/json', headers: h, payload: JSON.stringify(corpo), muteHttpExceptions: true });
}
function mcpLe_(r) {
  var c = r.getResponseCode(), t = r.getContentText();
  if (c >= 300) throw new Error('MotherDuck respondeu ' + c);
  if (t.charAt(0) != '{') { var l = t.split(/\r?\n/).filter(function (x) { return x.indexOf('data:') == 0; }); t = l[l.length - 1].slice(5); }
  return JSON.parse(t);
}
function sql_(q) {
  if (!_ses) {
    var r = mcpPost_({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'transferencias-bb', version: '1' } } });
    mcpLe_(r); var h = r.getAllHeaders(); _ses = h['Mcp-Session-Id'] || h['mcp-session-id'] || null;
    mcpPost_({ jsonrpc: '2.0', method: 'notifications/initialized' });
  }
  var b = mcpLe_(mcpPost_({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'query', arguments: { database: 'bb_erp', sql: q } } }));
  if (b.error) throw new Error(String(b.error.message).slice(0, 300));
  var x = b.result.structuredContent || JSON.parse(b.result.content[0].text);
  if (b.result.isError || x.success === false) throw new Error(String(x.error || x.message || 'consulta falhou').slice(0, 300));
  return x.rows.map(function (l) { var o = {}; x.columns.forEach(function (c, i) { o[c] = l[i]; }); return o; });
}
// Pagina (o MCP corta respostas grandes) e confere o total com a coluna tot.
function consulta_(q, vars) {
  var b = preenche_(q, vars || {}), o = [], t = 0, n = 0;
  do {
    var r = sql_('SELECT * FROM (' + b + ') ORDER BY ALL LIMIT 1000 OFFSET ' + o.length);
    if (!r.length) { if (o.length < t) throw new Error('resultado cortado: ' + o.length + ' de ' + t); break; }
    t = Number(r[0].tot); o = o.concat(r);
    if (++n > 60) throw new Error('páginas demais');
  } while (o.length < t);
  if (o.length != t) throw new Error('resultado cortado: ' + o.length + ' de ' + t);
  return o;
}

// ===== 30_motor.gs =====
// Motor de transferências: funções puras (sem Apps Script), testadas em test/motor.test.js.
// Regras da especificação v1.1 (20/11/2026). Lojas: 43 Flamboyant, 1097 Goiânia Shopping (Goiânia), 45 Terraço (Brasília).

var LOJAS_IDS = [43, 45, 1097];
var GOIANIA = [43, 1097];
var TERRACO = 45;
var NOME_LOJA = { 43: 'Flamboyant', 45: 'Terraço', 1097: 'Goiânia Shopping' };
var REDE_IDS = (typeof REDE == 'undefined' ? [] : REDE).map(function (r) { NOME_LOJA[Number(r.filial)] = r.nome; return Number(r.filial); }); // lojas da rede no modo só contagem (v2.6)
function ehRede_(f) { return REDE_IDS.indexOf(Number(f)) >= 0; }
var SIGLA_LOJA = { 43: 'FLAMB', 45: 'TERR', 1097: 'SHOP' };

function irmaGoiania_(f) { return f == 43 ? 1097 : (f == 1097 ? 43 : null); }
function rotaGoiania_(de, para) { return GOIANIA.indexOf(Number(de)) >= 0 && GOIANIA.indexOf(Number(para)) >= 0; }
function chave_(f, sku) { return f + '|' + sku; }

// Estoque disponível para ceder: estoque − reservadas (nota sem conferência) − o que já está comprometido em itens abertos.
function disponivel_(estado, f, sku) {
  var e = ((estado.estq[sku] || {})[f]) || 0;
  var r = estado.reserv[chave_(f, sku)] || 0;
  var c = estado.comprometido[chave_(f, sku)] || 0;
  return e - r - c;
}

// A loja pode ceder? Precisa ficar com o mínimo (MIN_ORIGEM) e não pode estar bloqueada
// (saldo inflado, contagem aberta naquela referência/cor, ou excluída por "não encontrei").
function podeCeder_(estado, f, sku, params, excluir) {
  if (excluir && excluir.indexOf(Number(f)) >= 0) return false;
  if (estado.bloq[chave_(f, sku)]) return false;
  if (estado.contBloq && estado.contBloq(f, sku)) return false;
  return disponivel_(estado, f, sku) >= params.MIN_ORIGEM + 1;
}

// Cobertura em dias = disponível ÷ venda média diária da janela. Sem venda: infinita (peça parada é a melhor doadora).
function cobertura_(estado, f, sku, params) {
  var v = ((estado.v90[sku] || {})[f]) || 0;
  var d = disponivel_(estado, f, sku);
  if (v <= 0) return Infinity;
  return d / (v / params.JANELA_COB);
}

// Planeja UMA demanda (loja "para" zerou o "sku"). Devolve {tipo, movs, motivo, cob}.
// tipo: 'reservada' | 'ruptura' | 'direto' | 'cascata'. Não altera o estado (quem aplica é aplicaPlano_).
// max (opcional): no replanejamento, só a quantidade que faltou.
function planejaDemanda_(sku, para, estado, params, excluir, max) {
  para = Number(para);
  if ((estado.reserv[chave_(para, sku)] || 0) > 0) return { tipo: 'reservada', movs: [], motivo: 'destino tem peça reservada (nota sem conferência)' };
  var cands = LOJAS_IDS.filter(function (f) { return f != para && podeCeder_(estado, f, sku, params, excluir); });
  var cob = {};
  LOJAS_IDS.forEach(function (f) { if (f != para) cob[f] = cobertura_(estado, f, sku, params); });
  if (!cands.length) return { tipo: 'ruptura', movs: [], motivo: 'nenhuma loja pode ceder', cob: cob };
  cands.sort(function (a, b) {
    var ca = cob[a], cb = cob[b];
    if (ca != cb) return cb > ca ? 1 : -1;
    var da = disponivel_(estado, a, sku), db = disponivel_(estado, b, sku);
    if (da != db) return db - da;
    return a - b;
  });
  var best = cands[0];
  var lim = Math.min(params.LIMITE_MOV, max > 0 ? max : Infinity), min = params.MIN_ORIGEM;
  var irma = irmaGoiania_(para);
  // Cascata: a melhor origem é o Terraço, o destino é de Goiânia e a outra loja de Goiânia pode ceder.
  if (best == TERRACO && irma && cands.indexOf(irma) >= 0) {
    var q1 = Math.min(lim, disponivel_(estado, irma, sku) - min);
    var q2 = Math.min(q1, disponivel_(estado, TERRACO, sku) - min);
    return { tipo: 'cascata', cob: cob, movs: [
      { de: irma, para: para, qtd: q1, tipo: 'cascata' },
      { de: TERRACO, para: irma, qtd: q2, tipo: 'reposicao' }
    ] };
  }
  var q = Math.min(lim, disponivel_(estado, best, sku) - min);
  return { tipo: 'direto', cob: cob, movs: [{ de: best, para: para, qtd: q, tipo: 'direto' }] };
}

function aplicaPlano_(estado, sku, plano) {
  (plano.movs || []).forEach(function (m) {
    var k = chave_(m.de, sku);
    estado.comprometido[k] = (estado.comprometido[k] || 0) + m.qtd;
  });
}

// Prioridade (decisão de 21/11): potencial de venda, nesta ordem
//   categoria: 2 normal | 1 tamanho isolado (o destino não tem outro tamanho dessa cor em estoque nem vindo pelo app) | 0 parado (a rede não vendeu o SKU na janela)
//   venda da rede no SKU (as 3 lojas, janela JANELA_COB) e, no empate, venda da cor (todos os tamanhos) no destino.
// Número = categoria × 1e8 + venda da rede (até 9999) × 1e4 + venda da cor no destino (até 9999). Maior sai primeiro.
// vindo: {'para|ref|cor': {sku: 1}} = SKUs dessa cor já pedidos para o destino (itens abertos e pedidos do dia).
function prioridade_(estado, sku, para, vindo) {
  var vr = 0;
  LOJAS_IDS.forEach(function (f) { vr += ((estado.v90[sku] || {})[f]) || 0; });
  var vc = (((estado.vcor || {})[sku] || {})[para]) || 0, tc = (((estado.tams || {})[sku] || {})[para]) || 0;
  var p = (estado.prod || {})[sku] || {}, outros = 0;
  if (p.ref && vindo) { var v = vindo[para + '|' + p.ref + '|' + p.cor] || {}; outros = Object.keys(v).filter(function (s) { return s != sku; }).length; }
  var cat = vr <= 0 ? 0 : (tc + outros > 0 ? 2 : 1);
  function lim(x) { return Math.min(9999, Math.max(0, Math.round(x))); }
  return cat * 1e8 + lim(vr) * 1e4 + lim(vc);
}
var CATEGORIAS = ['parado', 'tamanho isolado', 'normal'];
function lePrioridade_(p) { p = Number(p) || 0; return { categoria: CATEGORIAS[Math.floor(p / 1e8)] || '', venda_rede: Math.floor(p / 1e4) % 1e4, venda_cor_destino: p % 1e4 }; }

// Várias demandas no mesmo dia: maior prioridade primeiro (sem prioridade: maior venda do SKU no destino);
// a soma nunca deixa a origem abaixo do mínimo.
function planejaDia_(demandas, estado, params) {
  var ord = demandas.slice().sort(function (a, b) {
    var pa = Number(a.prio || 0), pb = Number(b.prio || 0);
    if (pa != pb) return pb - pa;
    var va = ((estado.v90[a.sku] || {})[a.para]) || 0, vb = ((estado.v90[b.sku] || {})[b.para]) || 0;
    if (va != vb) return vb - va;
    return a.sku < b.sku ? -1 : (a.sku > b.sku ? 1 : a.para - b.para);
  });
  return ord.map(function (d) {
    var p = planejaDemanda_(d.sku, d.para, estado, params, d.excluir || [], d.max);
    aplicaPlano_(estado, d.sku, p);
    p.demanda = d;
    return p;
  });
}

// Trava dura: por (origem, sku), a soma comprometida nunca deixa a loja abaixo do mínimo. Lança erro se violar.
// Exceção (juntar grade): a única peça de um tamanho pode sair para fechar a grade em outra loja (estado.zeroOk = peças assim
// comprometidas); o resto continua respeitando o mínimo, e nada passa do estoque.
function confereTrava_(estado, params) {
  var v = violacoesTrava_(estado, params);
  if (v.length) throw new Error('TRAVA: ' + SIGLA_LOJA[v[0].f] + ' ' + v[0].sku + ' ficaria abaixo do mínimo');
}
// v2.28.1: a mesma conta, devolvendo a lista [{k, f, sku}] em vez de parar no primeiro (a rotina pula o código e avisa).
function violacoesTrava_(estado, params) {
  var z = estado.zeroOk || {}, out = [];
  Object.keys(estado.comprometido).forEach(function (k) {
    var p = k.split('|'), f = Number(p[0]), sku = p.slice(1).join('|');
    if (!estado.comprometido[k]) return;
    var e = ((estado.estq[sku] || {})[f]) || 0, r = estado.reserv[k] || 0, c = estado.comprometido[k], zk = z[k] || 0;
    if (e - r - (c - zk) < params.MIN_ORIGEM || e - r - c < 0) out.push({ k: k, f: f, sku: sku });
  });
  return out;
}

// ---------- Juntar grade (decisões de 21/11) ----------
// Uma referência+cor com peças em 2 ou mais lojas e 2 ou mais tamanhos na rede. c = {
//   skus: [sku de cada tamanho com estoque na rede], q: {loja: {sku: peças disponíveis}}, vref: {loja: venda da referência na janela},
//   vcor: {loja: venda da cor na janela}, trava: {'loja|sku': true} (não cede: saldo inflado), travaLoja: {loja: true} (contagem da cor) }.
// Regras: o destino é a loja que mais vende a referência, desde que tenha a cor hoje ou tenha vendido a cor na janela (12 meses);
// cada loja recebe no máximo 1 peça por tamanho que não tem, só para montar grade (fica com 2 tamanhos ou mais, senão não recebe);
// a peça sai primeiro de quem tem 2 ou mais daquele tamanho (fica com 1); a única peça só sai de loja mais abaixo na fila e com a
// grade incompleta (grade completa não se desmonta); o excesso de um tamanho fica onde está. Terraço troca com Goiânia. Entre
// origens de única peça, sai primeiro a loja mais abaixo na fila (ela não vai montar grade, então não precisa repor; tirar da
// loja do meio obrigaria a repor de outra, uma peça andando duas vezes); a mesma cidade desempata. Devolve [{de, para, sku, qtd: 1, sobra}].
function planejaGrade_(c) {
  var q = {}, skus = c.skus.slice().sort(), vref = c.vref || {}, vcor = c.vcor || {}, trava = c.trava || {}, tl = c.travaLoja || {};
  LOJAS_IDS.forEach(function (f) { q[f] = {}; skus.forEach(function (s) { q[f][s] = Math.max(0, Number(((c.q || {})[f] || {})[s]) || 0); }); });
  function tams(f) { return skus.filter(function (s) { return q[f][s] > 0; }).length; }
  function pecas(f) { return skus.reduce(function (t, s) { return t + q[f][s]; }, 0); }
  if (skus.length < 2 || !LOJAS_IDS.some(function (f) { return (vref[f] || 0) > 0; })) return [];
  var eleg = LOJAS_IDS.filter(function (f) { return !tl[f] && (tams(f) > 0 || (vcor[f] || 0) > 0); });
  eleg.sort(function (a, b) { return (vref[b] || 0) - (vref[a] || 0) || (vcor[b] || 0) - (vcor[a] || 0) || pecas(b) - pecas(a) || a - b; });
  function pos(f) { var i = eleg.indexOf(f); return i < 0 ? 99 : i; }
  var completa = {}; LOJAS_IDS.forEach(function (f) { completa[f] = tams(f) == skus.length; });
  function cidade(a, b) { return rotaGoiania_(a, b) || a == b ? 0 : 1; }
  var movs = [];
  eleg.forEach(function (s) {
    var meus = [];
    skus.forEach(function (sku) {
      if (q[s][sku] > 0) return;
      var cands = LOJAS_IDS.filter(function (d) {
        if (d == s || tl[d] || trava[d + '|' + sku]) return false;
        return q[d][sku] >= 2 || (q[d][sku] == 1 && pos(d) > pos(s) && !completa[d]);
      });
      if (!cands.length) return;
      cands.sort(function (a, b) {
        var sa = q[a][sku] >= 2 ? 0 : 1, sb = q[b][sku] >= 2 ? 0 : 1;
        return sa - sb || pos(b) - pos(a) || cidade(a, s) - cidade(b, s) || q[b][sku] - q[a][sku] || a - b;
      });
      var d = cands[0], sobra = q[d][sku] >= 2;
      q[d][sku]--; q[s][sku]++; meus.push({ de: d, para: s, sku: sku, qtd: 1, sobra: sobra });
    });
    if (meus.length && tams(s) < 2) { meus.forEach(function (m) { q[m.de][m.sku]++; q[s][m.sku]--; }); return; }
    movs = movs.concat(meus);
  });
  return movs;
}

// ---------- Lotes ----------
function diasEntre_(a, b) { // 'YYYY-MM-DD'
  var pa = String(a).slice(0, 10).split('-'), pb = String(b).slice(0, 10).split('-');
  return Math.round((Date.UTC(+pb[0], pb[1] - 1, +pb[2]) - Date.UTC(+pa[0], pa[1] - 1, +pa[2])) / 864e5);
}
function somaDias_(d, n) {
  var p = String(d).slice(0, 10).split('-'), t = new Date(Date.UTC(+p[0], p[1] - 1, +p[2]) + n * 864e5);
  return t.toISOString().slice(0, 10);
}
function tamanhoLote_(de, para, params) { return rotaGoiania_(de, para) ? params.LOTE_GO : params.LOTE_TERR; }

// Decide quais rotas liberam lote hoje. itens: [{id, de, para, qtd, criado_em, status}] só os 'acumulando'.
// rotasOcupadas: {'de>para': true} quando já existe lote em separação na rota.
function rotasParaLiberar_(itens, hoje, params, rotasOcupadas) {
  var g = {};
  itens.forEach(function (it) {
    if (it.status != 'acumulando') return;
    var k = it.de + '>' + it.para;
    if (!g[k]) g[k] = { de: Number(it.de), para: Number(it.para), qtd: 0, maisAntigo: it.criado_em, itens: [] };
    g[k].qtd += Number(it.qtd);
    if (String(it.criado_em) < String(g[k].maisAntigo)) g[k].maisAntigo = it.criado_em;
    g[k].itens.push(it);
  });
  var out = [];
  Object.keys(g).sort().forEach(function (k) {
    var r = g[k];
    if (rotasOcupadas && rotasOcupadas[k]) return;
    var tam = tamanhoLote_(r.de, r.para, params), idade = diasEntre_(r.maisAntigo, hoje), total = r.qtd;
    if (total < tam && idade < params.PRAZO_LOTE) return;
    // Lote limitado ao tamanho da rota (21/11): maior prioridade sai primeiro; o resto espera o próximo lote (nunca entra em lote de outra rota).
    r.itens.sort(function (a, b) {
      var pa = Number(a.prio || 0), pb = Number(b.prio || 0);
      if (pa != pb) return pb - pa;
      return String(a.criado_em) < String(b.criado_em) ? -1 : (String(a.criado_em) > String(b.criado_em) ? 1 : (String(a.id) < String(b.id) ? -1 : 1));
    });
    var ids = [], soma = 0;
    r.itens.forEach(function (it) { if (soma < tam) { ids.push(it.id); soma += Number(it.qtd); } });
    r.itens = ids; r.qtd = soma;
    r.motivo = total >= tam ? 'tamanho (' + soma + ' de ' + tam + ' peças' + (total > soma ? '; ' + (total - soma) + ' ficam para o próximo' : '') + ')' : 'prazo (' + idade + ' dias, ' + soma + ' peças)';
    out.push(r);
  });
  return out;
}

// ---------- Código da etiqueta ----------
// Mesma tolerância do CRM v37s: zeros à esquerda a mais ou a menos; com 12 ou 14 dígitos, pode ter um dígito de controle no fim.
function codigosEtiqueta_(codigo) {
  var c = String(codigo || '').replace(/\D/g, '');
  if (!c) return [];
  var a = c.replace(/^0+/, '') || '0', out = [a];
  if (c.length == 12 || c.length == 14) { var b = c.slice(0, -1).replace(/^0+/, '') || '0'; if (out.indexOf(b) < 0) out.push(b); }
  return out;
}
function skuCasa_(codigo, sku) {
  var s = String(sku).replace(/^0+/, '') || '0';
  return codigosEtiqueta_(codigo).indexOf(s) >= 0;
}

// ---------- Equivalência de tamanho (só alerta, decisão de 20/11) ----------
var FF_LETRAS = ['PP', 'P', 'M', 'G', 'GG'], FF_NUM = ['02', '04', '06', '08', '10'];
function tamCanonico_(tam, fornecedor) {
  var t = String(tam || '').trim().toUpperCase();
  if (t == '6G') return '08';
  if (/FEITO FELTRO/.test(String(fornecedor || '').toUpperCase()) && FF_LETRAS.indexOf(t) >= 0) return FF_NUM[FF_LETRAS.indexOf(t)];
  return t;
}

// ---------- Contagem ----------
// fisico/sistema: {sku: qtd}. "Fechar" = o total contado bate com o total do sistema.
function avaliaContagem_(fisico, sistema) {
  var skus = {}, tf = 0, ts = 0, dif = [];
  Object.keys(fisico || {}).forEach(function (s) { skus[s] = 1; });
  Object.keys(sistema || {}).forEach(function (s) { skus[s] = 1; });
  Object.keys(skus).sort().forEach(function (s) {
    var f = Number((fisico || {})[s] || 0), y = Number((sistema || {})[s] || 0);
    tf += f; ts += y;
    if (f != y) dif.push({ sku: s, fisico: f, sistema: y, diferenca: f - y });
  });
  return { fecha: tf == ts, totalFisico: tf, totalSistema: ts, diferencas: dif };
}

// Contagem em duas etapas (pedido do Raphael, 21/11): primeiro a física (cor e tamanho vistos na própria peça), depois a bipagem da etiqueta.
// Físico × etiqueta: a diferença mostra peça com etiqueta trocada (a peça é de um tamanho/cor e a etiqueta diz outro).
function comparaEtiquetas_(fisico, bipado) {
  var skus = {}, tf = 0, te = 0, dif = [];
  Object.keys(fisico || {}).forEach(function (s) { skus[s] = 1; });
  Object.keys(bipado || {}).forEach(function (s) { skus[s] = 1; });
  Object.keys(skus).filter(function (s) { return s[0] != '?'; }).sort().forEach( // v2.32.2: código sem cadastro (gravado antes como "?código") não conta
    function (s) {
    var f = Number((fisico || {})[s] || 0), e = Number((bipado || {})[s] || 0);
    tf += f; te += e;
    if (f != e) dif.push({ sku: s, fisico: f, etiqueta: e, diferenca: e - f });
  });
  return { totalFisico: tf, totalEtiquetas: te, diferencas: dif, troca: dif.length > 0 };
}

// ---------- Validação do romaneio ----------
// lote: {itens: [{sku, qtd_bipada}]}, saida: {sku: qtd} pelo kardex. Devolve lista de diferenças.
function comparaSaida_(itensLote, saidaBanco) {
  var a = {}, b = {}, dif = [];
  itensLote.forEach(function (it) { var s = String(it.sku).replace(/^0+/, ''); a[s] = (a[s] || 0) + Number(it.qtd_bipada || 0); });
  Object.keys(saidaBanco || {}).forEach(function (s) { var k = String(s).replace(/^0+/, ''); b[k] = (b[k] || 0) + Number(saidaBanco[s]); });
  var todos = {};
  Object.keys(a).forEach(function (s) { todos[s] = 1; });
  Object.keys(b).forEach(function (s) { todos[s] = 1; });
  Object.keys(todos).sort().forEach(function (s) {
    var x = a[s] || 0, y = b[s] || 0;
    if (x != y) dif.push({ sku: s, app: x, romaneio: y });
  });
  return dif;
}
function normRomaneio_(r) { return String(r || '').replace(/\D/g, '').replace(/^0+/, ''); }

// Exporta para o Node (testes); no Apps Script "module" não existe.
if (typeof module !== 'undefined') module.exports = {
  LOJAS_IDS: LOJAS_IDS, planejaDemanda_: planejaDemanda_, planejaDia_: planejaDia_, aplicaPlano_: aplicaPlano_, confereTrava_: confereTrava_, violacoesTrava_: violacoesTrava_,
  disponivel_: disponivel_, cobertura_: cobertura_, rotasParaLiberar_: rotasParaLiberar_, diasEntre_: diasEntre_, somaDias_: somaDias_,
  codigosEtiqueta_: codigosEtiqueta_, skuCasa_: skuCasa_, tamCanonico_: tamCanonico_, avaliaContagem_: avaliaContagem_, comparaEtiquetas_: comparaEtiquetas_,
  comparaSaida_: comparaSaida_, normRomaneio_: normRomaneio_, rotaGoiania_: rotaGoiania_, prioridade_: prioridade_, lePrioridade_: lePrioridade_, tamanhoLote_: tamanhoLote_, planejaGrade_: planejaGrade_
};

// ===== 40_rotina.gs =====
// Rotina de madrugada (gatilho às 5h e às 12h; a das 12h só trabalha se a das 5h não achou a carga).
// Demanda por ESTADO (decisão de 21/11): todo SKU zerado numa loja, com outra loja com MIN_ORIGEM+1 ou mais, vira pedido —
// não só o que zerou ontem. Se uma carga falhar, o dia seguinte recupera sozinho. Prioridade = potencial de venda (prioridade_).
// Ordem: trava da carga → validação dos romaneios → transferências fora do app → [remontagem] → estado → prioridade
//        → revalidação dos itens abertos → zerados e replanejamentos → lotes → contagens → retrato das rupturas → alertas.
// Itens: acumulando | lote | replanejar | cancelado | nao_encontrado | concluido.
// Lotes: separando | de_acordo | romaneio | enviado | recebido | validado | cancelado.

function rotina() {
  QUEM_ = 'rotina'; // v2.29: quem fez, no histórico
  try {
    return comTrava_(function () {
      var hoje = hoje_(), P = params_();
      if (P.ULTIMO_DIA && P.ULTIMO_DIA >= somaDias_(hoje, -1)) return { hoje: hoje, jaRodou: P.ULTIMO_DIA }; // a das 12h não repete a das 5h
      return rodar_(hoje);
    });
  }
  catch (e) {
    log_('erro', e && e.stack || e);
    alerta_('erro', 'rotina', 'A rotina falhou em ' + agora_().slice(0, 16) + ' e não gravou nada: pedidos entre lojas, lotes, conferência de romaneio, contagens, ajustes e rupturas ficam parados até ela completar. Erro: ' + (e && e.message || e));
    throw e;
  }
}

// op.remontar: desfaz os lotes ainda em separação (itens voltam para a fila) e monta de novo com as regras e o tamanho de lote atuais.
// op.simular: calcula tudo, grava só a aba Simulacao e devolve a proposta; não mexe em itens, lotes, rupturas, alertas nem parâmetros.
function rodar_(hoje, op) {
  op = op || {};
  SIMULANDO = !!op.simular;
  try { return rodarDia_(hoje, op); } finally { SIMULANDO = false; }
}

function rodarDia_(hoje, op) {
  garanteAbas_();
  var P = params_(), ontem = somaDias_(hoje, -1), sim = !!op.simular;
  var res = { hoje: hoje, ontem: ontem, simulacao: sim, remontagem: !!op.remontar, zerados: 0, ja_em_andamento: 0, demandas: 0, novos: 0, cascatas: 0, rupturas: 0,
    reservadas: 0, cancelados: 0, reduzidos: 0, replanejados: 0, desmontados: 0, lotes: [], validados: 0, divergencias: 0, contagens: 0, grade_cores: 0, grade_pecas: 0,
    vendas_conferidas: 0, contagens_venda: 0, ajustes_conferidos: 0, negativos: 0 };
  var carga = consulta_(SQL_CARGA)[0];
  if (String(carga.estoque) < ontem || String(carga.vendas) < ontem || String(carga.kardex) < ontem) {
    alerta_('carga', 'carga', 'O banco não tem a carga de ' + ontem + ' (estoque até ' + carga.estoque + ', vendas até ' + carga.vendas + ', kardex até ' + carga.kardex + '). A rotina não gerou nada.');
    log_('rotina', 'sem carga de ' + ontem); res.semCarga = true; return res;
  }
  // v2.28.1 (Raphael, 05/12): o dia só conta como fechado se a carga de vendas e de kardex foi feita depois do fechamento das lojas
  // (CARGA_HORA, 22:00) desse dia ou depois.
  // Uma carga do meio da tarde (05/12 16h01) traz o dia pela metade; sem esta conferência a rotina o trataria como dia inteiro.
  var hCarga = horaCarga_(P, ontem); // v2.30: domingo pode ter hora própria (CARGA_HORA_DOM)
  if (carga.carregado && String(carga.carregado).slice(0, 16) < ontem + ' ' + hCarga) {
    alerta_('carga', 'carga', 'A última carga do banco foi feita em ' + String(carga.carregado).slice(0, 16) + ', antes das ' + hCarga + ' de ' + ontem + ': o dia pode estar pela metade. A rotina não gerou nada e tenta de novo às 12h. Se a carga continuar incompleta, a rotina deste dia não roda e a de amanhã segue com a carga mais nova: pedidos, romaneios, contagens e ajustes são conferidos nela; só a foto de rupturas deste dia fica faltando.');
    log_('rotina', 'carga de ' + ontem + ' incompleta (feita em ' + carga.carregado + ')'); res.semCarga = true; res.cargaIncompleta = true; return res;
  }
  limpaAlerta_('carga', 'carga');
  var T = { itens: tabela_('Itens'), lotes: tabela_('Lotes'), cont: tabela_('Contagens'), div: tabela_('Divergencias'), rup: tabela_('Rupturas') };
  if (!P.INICIO) { P.INICIO = ontem; if (!sim) gravaParam_('INICIO', ontem); }

  valida_(T, P, hoje, res);
  foraDoApp_(T, P, res);
  if (op.remontar) desmonta_(T, hoje, res);

  var q = { ATE: ontem, DJAN: somaDias_(ontem, -P.JANELA_COB), MIN: P.MIN_ORIGEM + 1, DCAM: somaDias_(ontem, -P.CAMINHO_MAX), DGRADE: somaDias_(ontem, -P.JANELA_GRADE) };
  q.DMIN = q.DGRADE < q.DJAN ? q.DGRADE : q.DJAN;
  var zerados = P.GATILHO_ATIVO == 'nao' ? [] : consulta_(SQL_ZERADOS, q);
  var lig = lojasLigadas_(P); zerados = zerados.filter(function (z) { return lig[Number(z.filial)]; }); // v2.28: loja desligada não pede
  res.zerados = zerados.length;
  var abertos = T.itens.filtra(function (i) { return ['acumulando', 'lote', 'replanejar'].indexOf(i.status) >= 0; });
  var estado = montaEstado_(uniq_(zerados.map(function (z) { return String(z.sku); }).concat(abertos.map(function (i) { return String(i.sku); }))), ontem, P, T);
  // v2.28: não transferir por exceção (referência ou coleção digitada pelo Raphael) e loja desligada não cede
  var bloq = bloqueio_(P); estado.bloqRefs = bloq.refs; estado.desligadas = LOJAS_IDS.filter(function (f) { return !lig[f]; });
  zerados = zerados.filter(function (z) { var p = estado.prod[String(z.sku)]; if (p && bloq.refs[String(p.ref).replace(/^0+/, '')]) { res.bloqueados = (res.bloqueados || 0) + 1; return false; } return true; });

  atualizaPrioridade_(T, estado); // antes da revalidação: quando a origem não dá para todos, fica o de maior prioridade
  revalida_(T, estado, P, hoje, res);
  var nd = novasDemandas_(T, estado, P, hoje, zerados, res);
  if (P.GRADE_ATIVO != 'nao') juntaGrade_(T, estado, P, hoje, q, res); // depois dos zerados: a cor que já tem pedido em andamento espera
  seguraFim_(estado.segCtx); // v2.31: encerra as seguradas que nem os zerados nem o juntar grade viram hoje
  atualizaPrioridade_(T, estado); // de novo: os pedidos do dia mudam o "tamanho isolado" de outros itens da mesma cor
  var novos = formaLotes_(T, P, hoje, res);
  avaliaContagens_(T, P, ontem, res);

  if (sim) {
    res.proposta = proposta_(T, P, novos);
    gravaSimulacao_(res.proposta.linhas);
    log_('simulação', JSON.stringify(Object.assign({}, res, { proposta: res.proposta.resumo })));
    return res;
  }
  contagensNegativos_(T, P, q, ontem, res); // depois das contagens do dia: as que fecharam liberam vaga
  contagensParadas_(T, P, q, ontem, res); // v2.27: saldo parado em cor que vende, depois dos negativos
  retratoRupturas_(T, estado, nd.rupturas, q, res);
  if (nd.novas.length) alertaEquivalencia_(nd.novas, estado, ontem);
  if (!tabela_('Reservadas').linhas.length) alerta_('reservadas', 'reservadas', 'As peças reservadas (notas sem conferência, planilha Pedidos em Aberto) ainda não estão sendo lidas: a rotina considera todo o estoque disponível.');
  else limpaAlerta_('reservadas', 'reservadas');

  ['itens', 'lotes', 'cont', 'div', 'rup'].forEach(function (k) { if (T[k].mudou) T[k].grava(); });
  gravaParam_('ULTIMO_DIA', ontem);
  limpaAlerta_('erro', 'rotina');
  log_(op.remontar ? 'remontagem' : 'rotina', JSON.stringify(res));
  return res;
}

function uniq_(l) { var o = {}, r = []; l.forEach(function (x) { if (!o[x]) { o[x] = 1; r.push(x); } }); return r; }
function porId_(linhas) { var o = {}; linhas.forEach(function (l) { o[l.id] = l; }); return o; }
function fmtCob_(c) { return c === undefined ? '' : (c === Infinity ? 'sem venda' : Math.round(c) + ' dias'); }
// Item ainda em andamento para o destino: na fila, replanejando ou num lote que não foi validado nem cancelado.
function ativo_(i, lotes) {
  if (i.status == 'acumulando' || i.status == 'replanejar') return true;
  return i.status == 'lote' && !!lotes[i.lote] && ['validado', 'cancelado'].indexOf(lotes[i.lote].status) < 0;
}
function vendaRede_(estado, sku) { var v = 0; LOJAS_IDS.forEach(function (f) { v += ((estado.v90[sku] || {})[f]) || 0; }); return v; }

// ---------- Estado (estoque, venda, bloqueios) ----------
function montaEstado_(skus, ate, P, T) {
  var e = { data: ate, estq: {}, v90: {}, vcor: {}, tams: {}, bloq: {}, reserv: {}, comprometido: {}, zeroOk: {}, prod: {} };
  for (var i = 0; i < skus.length; i += 250) {
    var parte = skus.slice(i, i + 250);
    consulta_(SQL_SITUACAO, { SKUS: sqlValoresSku_(parte), ATE: ate, DJAN: somaDias_(ate, -P.JANELA_COB) }).forEach(function (r) {
      var s = String(r.sku), f = Number(r.filial);
      (e.estq[s] = e.estq[s] || {})[f] = Number(r.estq);
      (e.v90[s] = e.v90[s] || {})[f] = Number(r.v);
      (e.vcor[s] = e.vcor[s] || {})[f] = Number(r.v_cor);
      (e.tams[s] = e.tams[s] || {})[f] = Number(r.tams_cor);
      if (r.bloq === true || String(r.bloq) == 'true') e.bloq[f + '|' + s] = true;
      e.prod[s] = { ref: String(r.ref), descricao: String(r.descricao), cor: String(r.cor), tamanho: String(r.tamanho), forn: String(r.forn) };
    });
  }
  tabela_('Reservadas').linhas.forEach(function (r) { var k = Number(r.filial) + '|' + String(r.sku); e.reserv[k] = (e.reserv[k] || 0) + Number(r.qtd || 0); });
  // Contagem bloqueia a origem naquela referência/cor enquanto está aberta e, depois de contada com diferença, até o ajuste ser
  // lançado (ajuste_pendente): o saldo do sistema ali está errado, e a demanda por estado pediria de novo a peça que não existe.
  var cb = {};
  T.cont.filtra(function (c) { return ['preparar', 'aberta', 'conferir', 'ajuste_pendente'].indexOf(c.status) >= 0; }).forEach(function (c) {
    cb[Number(c.filial) + '|' + c.ref + '|' + (c.etapa == 'referencia' ? '*' : c.cor)] = true;
  });
  e.contBloq = function (f, sku) { var p = e.prod[sku]; return !!(p && (cb[f + '|' + p.ref + '|' + p.cor] || cb[f + '|' + p.ref + '|*'])); };
  return e;
}
function estqDe_(estado, f, sku) { return ((estado.estq[sku] || {})[f]) || 0; }

// ---------- Prioridade ----------
// SKUs de cada cor já pedidos para cada destino (itens em andamento + pedidos do dia): define o "tamanho isolado".
function vindo_(T, demandas, estado) {
  var o = {}, lotes = porId_(T.lotes.linhas);
  function marca(para, sku, ref, cor) { if (!ref) return; var k = para + '|' + ref + '|' + cor; (o[k] = o[k] || {})[sku] = 1; }
  T.itens.linhas.forEach(function (i) {
    if (!ativo_(i, lotes)) return;
    var p = estado.prod[String(i.sku)] || { ref: String(i.ref), cor: String(i.cor) };
    marca(Number(i.para), String(i.sku), p.ref, p.cor);
  });
  (demandas || []).forEach(function (d) { var p = estado.prod[d.sku] || {}; marca(Number(d.para), d.sku, p.ref, p.cor); });
  return o;
}
// Recalcula toda noite a prioridade dos itens na fila (a venda e o estoque mudam). Reposição herda o destino final do item pai.
function atualizaPrioridade_(T, estado) {
  var vindo = vindo_(T, [], estado), itens = porId_(T.itens.linhas);
  T.itens.linhas.forEach(function (i) {
    if (i.status != 'acumulando') return;
    var para = Number(i.para);
    if (i.tipo == 'reposicao' && itens[i.pai]) para = Number(itens[i.pai].para);
    var p = prioridade_(estado, String(i.sku), para, vindo);
    if (String(p) != String(i.prio)) { i.prio = p; T.itens.mudou = true; }
  });
}

// ---------- Remontagem (decisão de 21/11) ----------
// Lote ainda em separação volta para a fila; a peça nunca muda de rota nem entra em lote de outra rota.
function desmonta_(T, hoje, res) {
  var ag = agora_(), ids = {};
  T.lotes.linhas.forEach(function (L) {
    if (L.status != 'separando') return;
    L.status = 'cancelado'; L.motivo = (L.motivo ? L.motivo + ' | ' : '') + 'remontado em ' + hoje; L.atualizado_em = ag; ids[L.id] = 1; res.desmontados++;
    T.lotes.mudou = true;
  });
  T.itens.linhas.forEach(function (i) {
    if (i.status == 'lote' && ids[i.lote]) { i.status = 'acumulando'; i.lote = ''; i.atualizado_em = ag; T.itens.mudou = true; }
  });
}

// ---------- Revalidação dos itens que ainda não saíram ----------
function revalida_(T, estado, P, hoje, res) {
  var lotes = porId_(T.lotes.linhas), itens = porId_(T.itens.linhas), comp = estado.comprometido, ag = agora_();
  function soma(f, sku, q, i) {
    var k = f + '|' + sku; comp[k] = (comp[k] || 0) + q;
    if (i && ultimaPeca_(i)) estado.zeroOk[k] = (estado.zeroOk[k] || 0) + q;
  }
  function cancela(i, motivo) { i.status = 'cancelado'; i.obs = motivo; i.atualizado_em = ag; T.itens.mudou = true; res.cancelados++; }
  // 1) Itens já conferidos (de acordo em diante) cuja saída ainda não aparece no banco: o estoque continua na origem, então seguram o compromisso.
  T.itens.linhas.forEach(function (i) {
    if (i.status != 'lote') return;
    var L = lotes[i.lote];
    if (!(L && ['de_acordo', 'romaneio', 'enviado', 'recebido'].indexOf(L.status) >= 0 && L.saida_ok != 'sim')) return;
    // v2.28.1: se o estoque do sistema na origem já não comporta a peça do saco, a saída já foi lançada no sistema (o romaneio
    // ainda não foi digitado ou está errado no app): segura só o que o estoque ainda mostra, sem passar do mínimo.
    var de = Number(i.de), sku = String(i.sku), q = Number(i.qtd_bipada || i.qtd), k = de + '|' + sku;
    var livre = estqDe_(estado, de, sku) - (estado.reserv[k] || 0) - (comp[k] || 0) - (ultimaPeca_(i) ? 0 : P.MIN_ORIGEM);
    var qq = Math.min(q, Math.max(0, livre));
    if (qq < q) res.saida_presumida = (res.saida_presumida || 0) + (q - qq);
    if (qq > 0) soma(de, sku, qq, i);
  });
  // 2) O que ainda pode mudar: lote em separação primeiro (a loja pode já estar separando), depois a fila por prioridade; reposição por último.
  var mutaveis = T.itens.linhas.filter(function (i) {
    if (i.status == 'acumulando') return true;
    if (i.status != 'lote') return false;
    var L = lotes[i.lote]; return L && L.status == 'separando';
  }).sort(function (a, b) {
    var ra = a.tipo == 'reposicao' ? 1 : 0, rb = b.tipo == 'reposicao' ? 1 : 0;
    if (ra != rb) return ra - rb;
    var la = a.status == 'lote' ? 0 : 1, lb = b.status == 'lote' ? 0 : 1;
    if (la != lb) return la - lb;
    var pa = Number(a.prio || 0), pb = Number(b.prio || 0);
    if (pa != pb) return pb - pa;
    return a.criado_em < b.criado_em ? -1 : (a.criado_em > b.criado_em ? 1 : (a.id < b.id ? -1 : 1));
  });
  mutaveis.forEach(function (i) {
    var sku = String(i.sku), de = Number(i.de), para = Number(i.para), q = Number(i.qtd);
    if (q <= 0) return;
    if (i.tipo == 'reposicao') {
      var pai = itens[i.pai];
      if (pai && ['cancelado', 'nao_encontrado', 'replanejar'].indexOf(pai.status) >= 0) { cancela(i, 'a outra loja de Goiânia não cedeu'); return; }
      if (pai && Number(pai.qtd) < q) { i.qtd = Number(pai.qtd); q = i.qtd; i.obs = 'igual ao que a loja de Goiânia cedeu'; T.itens.mudou = true; }
      if (q <= 0) { cancela(i, 'a outra loja de Goiânia não cedeu'); return; }
    } else if (estqDe_(estado, para, sku) > 0) { cancela(i, 'destino voltou a ter estoque (' + estqDe_(estado, para, sku) + ')'); return; }
    var bloqueada = estado.contBloq(de, sku) || (i.tipo == 'grade' && (estado.contBloq(para, sku) || estado.bloq[de + '|' + sku]));
    var cap = estqDe_(estado, de, sku) - (estado.reserv[de + '|' + sku] || 0) - (comp[de + '|' + sku] || 0) - (ultimaPeca_(i) ? 0 : P.MIN_ORIGEM);
    if (bloqueada || cap <= 0) {
      var motivo = bloqueada ? 'contagem aberta ou ajuste pendente na origem' : 'origem sem estoque para ceder';
      if (i.tipo == 'reposicao') { cancela(i, 'Terraço: ' + motivo); return; }
      if (i.tipo == 'grade') { cancela(i, 'juntar grade: ' + (bloqueada ? 'contagem aberta, ajuste pendente ou saldo inflado' : 'origem sem estoque para ceder')); return; }
      i.status = 'replanejar'; i.excluir = String(de); i.obs = motivo; i.atualizado_em = ag; T.itens.mudou = true; res.replanejados++;
      return;
    }
    if (cap < q) { i.obs = 'quantidade reduzida de ' + q + ' para ' + cap + ' (estoque da origem)'; i.qtd = cap; q = cap; i.atualizado_em = ag; T.itens.mudou = true; res.reduzidos++; }
    marcaEstoque_(i, estado, T);
    soma(de, sku, q, i);
  });
  // Lote em separação que ficou sem itens: cancela.
  T.lotes.linhas.forEach(function (L) {
    if (L.status != 'separando') return;
    var vivos = T.itens.linhas.filter(function (i) { return i.lote == L.id && i.status == 'lote' && Number(i.qtd) > 0; });
    if (!vivos.length) { L.status = 'cancelado'; L.atualizado_em = ag; T.lotes.mudou = true; }
  });
}

// Saldo da loja de origem no sistema, na data da carga, para a tela Separar (pedido do Raphael, 21/11).
function marcaEstoque_(i, estado, T) {
  var s = estqDe_(estado, Number(i.de), String(i.sku));
  if (String(i.estq_origem) !== String(s) || i.estq_data != estado.data) { i.estq_origem = s; i.estq_data = estado.data; T.itens.mudou = true; }
}

// ---------- Zerados do dia e replanejamentos ----------
// Devolve {rupturas: [{para, sku, motivo}] do planejamento, novas: [{filial, sku}] para o alerta de equivalência}.
function novasDemandas_(T, estado, P, hoje, zerados, res) {
  var ag = agora_(), lotes = porId_(T.lotes.linhas), ativo = {}, dem = [], out = { rupturas: [], novas: [] };
  T.itens.linhas.forEach(function (i) { if (ativo_(i, lotes)) ativo[Number(i.para) + '|' + i.sku] = true; });
  T.itens.linhas.forEach(function (i) {
    if (i.status != 'replanejar') return;
    if (estqDe_(estado, Number(i.para), String(i.sku)) > 0) { i.status = 'cancelado'; i.obs = (i.obs ? i.obs + '; ' : '') + 'destino voltou a ter estoque'; i.atualizado_em = ag; T.itens.mudou = true; return; }
    dem.push({ sku: String(i.sku), para: Number(i.para), motivo: i.motivo, excluir: String(i.excluir || '').split(',').filter(String).map(Number).concat(estado.desligadas || []), max: Number(i.qtd), replan: i });
  });
  zerados.forEach(function (z) {
    var f = Number(z.filial), sku = String(z.sku);
    if (ativo[f + '|' + sku]) { res.ja_em_andamento++; return; }
    ativo[f + '|' + sku] = true;
    dem.push({ sku: sku, para: f, motivo: 'zerado', excluir: (estado.desligadas || []).slice() });
  });
  estado.segCtx = seguraIni_(P, hoje);
  dem = seguraPorNota_(T, dem, estado, P, hoje, res, estado.segCtx); // v2.31: nota do fornecedor a caminho segura a transferência do mesmo código (regra do giro em Ajustes)
  res.demandas = dem.length;
  var vindo = vindo_(T, dem, estado);
  dem.forEach(function (d) { d.prio = prioridade_(estado, d.sku, d.para, vindo); });
  var planos = planejaDia_(dem, estado, P);
  travaPula_(planos, estado, P, res);
  planos.forEach(function (p) {
    var d = p.demanda;
    if (p.tipo == 'trava') return; // v2.28.1: pulado hoje; o zerado volta amanhã pelo estado e o replanejamento continua esperando
    if (d.replan) { d.replan.status = 'cancelado'; d.replan.atualizado_em = ag; d.replan.obs = (d.replan.obs ? d.replan.obs + '; ' : '') + 'replanejado: ' + p.tipo; T.itens.mudou = true; }
    if (p.tipo == 'reservada') { res.reservadas++; return; }
    if (p.tipo == 'ruptura') {
      out.rupturas.push({ para: d.para, sku: d.sku, replan: !!d.replan,
        motivo: d.replan ? 'replanejamento: não encontrado na origem e nenhuma outra loja pode ceder' : 'a loja com estoque não pode ceder (contagem, saldo inflado, reserva ou já comprometido)' });
      if (!d.replan) out.novas.push({ filial: d.para, sku: d.sku });
      res.rupturas++; return;
    }
    criaItens_(T, p, estado, hoje, d.replan ? 'replanejado de ' + d.replan.id : '', d.replan ? d.replan.id : '');
    if (!d.replan) out.novas.push({ filial: d.para, sku: d.sku });
    res.novos++; if (p.tipo == 'cascata') res.cascatas++;
  });
  return out;
}

// v2.28.1 (Raphael, 05/12): a trava não para mais a rotina. Antes, um código que deixaria a loja de origem abaixo do mínimo
// lançava erro e a rotina inteira caía sem gravar nada (02 a 05/12). Agora: tira só os pedidos do dia que usam aquele código
// naquela loja, confere de novo e avisa no painel; o que sobrar vem de sacos já conferidos (não é pedido novo) e só é avisado.
function travaPula_(planos, estado, P, res) {
  var viol = violacoesTrava_(estado, P);
  res.trava_pulados = 0;
  if (!viol.length) { limpaAlerta_('trava', 'rotina'); return; }
  var ruim = {}; viol.forEach(function (v) { ruim[v.k] = true; });
  planos.forEach(function (p) {
    var sku = p.demanda.sku;
    if (!(p.movs || []).some(function (m) { return ruim[m.de + '|' + sku]; })) return;
    p.movs.forEach(function (m) { var k = m.de + '|' + sku; estado.comprometido[k] = (estado.comprometido[k] || 0) - m.qtd; });
    p.tipo = 'trava'; p.movs = []; res.trava_pulados++;
  });
  var nomes = viol.map(function (v) {
    var pr = estado.prod[v.sku] || {};
    return SIGLA_LOJA[v.f] + ' ' + v.sku + (pr.ref ? ' (ref ' + pr.ref + ' ' + pr.cor + ' ' + pr.tamanho + ')' : '');
  });
  var resto = violacoesTrava_(estado, P).length;
  res.trava_codigos = nomes.length;
  log_('trava', 'pulou ' + res.trava_pulados + ' pedido(s); códigos: ' + nomes.join('; ') + (resto ? '; ' + resto + ' só de sacos já conferidos' : ''));
  alerta_('trava', 'rotina', 'A rotina pulou ' + nomes.length + ' código(s) que deixariam a loja de origem abaixo do mínimo: ' + nomes.join('; ') +
    '. O resto foi gravado normalmente. Costuma ser saco com "de acordo" cujo romaneio já saiu no sistema e ainda não foi digitado no app.');
}

// ---------- Juntar grade (decisões de 21/11; regra em planejaGrade_) ----------
// Item de grade = tipo 'grade', 1 peça; motivo diz se é sobra (a origem fica com 1) ou a última peça do tamanho na origem.
function ultimaPeca_(i) { return i.tipo == 'grade' && /última peça/.test(String(i.motivo)); }
// A cor que tem qualquer pedido em andamento (em qualquer loja), transferência a caminho ou contagem aberta espera: o retrato do
// estoque dela ainda vai mudar. Planeja sobre o estoque do banco menos as peças reservadas (nota sem conferência).
function juntaGrade_(T, estado, P, hoje, q, res) {
  var lotes = porId_(T.lotes.linhas), ocupada = {}, linhas;
  T.itens.linhas.forEach(function (i) { if (ativo_(i, lotes)) ocupada[String(i.ref) + '|' + String(i.cor)] = 1; });
  try { linhas = consulta_(SQL_GRADE_REDE, q); } catch (e) { log_('grade', 'consulta falhou: ' + (e && e.message)); alerta_('erro', 'grade', 'Juntar grade não rodou hoje: ' + (e && e.message)); return; }
  limpaAlerta_('erro', 'grade');
  var cores = {};
  linhas.forEach(function (r) {
    var sku = String(r.sku), k = String(r.ref) + '|' + String(r.cor);
    var c = cores[k] = cores[k] || { ref: String(r.ref), cor: String(r.cor), skus: [], q: {}, vref: {}, vcor: {}, trava: {}, travaLoja: {} };
    if (c.skus.indexOf(sku) < 0) c.skus.push(sku);
    estado.prod[sku] = { ref: String(r.ref), descricao: String(r.descricao), cor: String(r.cor), tamanho: String(r.tamanho), forn: String(r.forn) };
    LOJAS_IDS.forEach(function (f) {
      var s = Number(r['s_' + f]) || 0, e = Math.max(0, s) - (estado.reserv[f + '|' + sku] || 0);
      (c.q[f] = c.q[f] || {})[sku] = Math.max(0, e);
      c.vref[f] = Number(r['v_ref_' + f]) || 0; c.vcor[f] = Number(r['v_cor12_' + f]) || 0;
      if (r['bloq_' + f] === true || String(r['bloq_' + f]) == 'true') { c.trava[f + '|' + sku] = true; estado.bloq[f + '|' + sku] = true; }
      (estado.estq[sku] = estado.estq[sku] || {})[f] = s;
      (estado.v90[sku] = estado.v90[sku] || {})[f] = Number(r['v_' + f]) || 0;
      (estado.vcor[sku] = estado.vcor[sku] || {})[f] = Number(r['v_cor_' + f]) || 0;
    });
  });
  var dem = [];
  Object.keys(cores).sort().forEach(function (k) {
    var c = cores[k];
    LOJAS_IDS.forEach(function (f) { if (estado.contBloq(f, c.skus[0]) || (estado.desligadas || []).indexOf(f) >= 0) c.travaLoja[f] = true; }); // v2.28: loja desligada não cede nem recebe
    c.skus.forEach(function (sku) { LOJAS_IDS.forEach(function (f) {
      var n = c.skus.filter(function (s) { return ((c.q[f] || {})[s] || 0) > 0; }).length;
      (estado.tams[sku] = estado.tams[sku] || {})[f] = n;
    }); });
    if (ocupada[k] || (estado.bloqRefs && estado.bloqRefs[String(c.ref).replace(/^0+/, '')])) return; // v2.28: referência bloqueada para transferência
    var movs = planejaGrade_(c);
    if (!movs.length) return;
    res.grade_cores++;
    movs.forEach(function (m) { dem.push({ sku: m.sku, para: m.para, de: m.de, sobra: m.sobra }); });
  });
  // v2.31 (Raphael, 07/12, "deve segurar"): a nota do fornecedor a caminho segura também a peça do juntar grade, mesmo código e loja.
  if (estado.segCtx) dem = seguraPorNota_(T, dem, estado, P, hoje, res, estado.segCtx);
  // Confere a trava antes de gravar qualquer item: se algo não fechar, a grade fica para outro dia e a rotina segue.
  var comp0 = JSON.stringify(estado.comprometido), zero0 = JSON.stringify(estado.zeroOk);
  dem.forEach(function (d) {
    var k = d.de + '|' + d.sku;
    estado.comprometido[k] = (estado.comprometido[k] || 0) + 1;
    if (!d.sobra) estado.zeroOk[k] = (estado.zeroOk[k] || 0) + 1;
  });
  try { confereTrava_(estado, P); }
  catch (e) {
    estado.comprometido = JSON.parse(comp0); estado.zeroOk = JSON.parse(zero0); res.grade_cores = 0;
    log_('grade', 'não gravou: ' + e.message); alerta_('erro', 'grade', 'Juntar grade não gravou hoje (' + e.message + ').'); return;
  }
  var vindo = vindo_(T, dem, estado), ag = agora_();
  dem.forEach(function (d) {
    var info = estado.prod[d.sku] || {}, prio = prioridade_(estado, d.sku, d.para, vindo);
    T.itens.add({ id: novoId_('I'), criado_em: hoje, sku: d.sku, ref: info.ref, descricao: info.descricao, cor: info.cor, tamanho: info.tamanho,
      de: d.de, para: d.para, qtd: 1, tipo: 'grade', motivo: d.sobra ? 'juntar grade (sobra da origem)' : 'juntar grade (última peça do tamanho na origem)',
      cob_origem: '', status: 'acumulando', pai: '', qtd_bipada: 0, qtd_nao_encontrada: 0, excluir: '', atualizado_em: ag, obs: '', prio: prio, origem: '',
      estq_origem: estqDe_(estado, d.de, d.sku), estq_data: estado.data });
    res.grade_pecas++;
  });
}

function criaItens_(T, p, estado, hoje, obs, origem) {
  var d = p.demanda, info = estado.prod[d.sku] || {}, ag = agora_(), pai = null;
  p.movs.forEach(function (m) {
    var it = T.itens.add({ id: novoId_('I'), criado_em: hoje, sku: d.sku, ref: info.ref, descricao: info.descricao, cor: info.cor, tamanho: info.tamanho,
      de: m.de, para: m.para, qtd: m.qtd, tipo: m.tipo, motivo: d.motivo, cob_origem: fmtCob_(p.cob && p.cob[m.de]), status: 'acumulando',
      pai: m.tipo == 'reposicao' && pai ? pai.id : '', qtd_bipada: 0, qtd_nao_encontrada: 0, excluir: '', atualizado_em: ag, obs: obs || '', prio: d.prio || 0, origem: origem || '', estq_origem: estqDe_(estado, m.de, d.sku), estq_data: estado.data });
    if (m.tipo == 'cascata') pai = it;
  });
}

// ---------- Lotes ----------
// filtro (opcional): só os itens que passam nele entram (o De acordo usa para liberar só a rota que acabou de fechar).
function formaLotes_(T, P, hoje, res, filtro) {
  var ocup = {}, ag = agora_(), itens = porId_(T.itens.linhas), novos = [];
  T.lotes.linhas.forEach(function (L) { if (L.status == 'separando') ocup[L.de + '>' + L.para] = true; });
  var acum = T.itens.filtra(function (i) { return i.status == 'acumulando' && Number(i.qtd) > 0 && (!filtro || filtro(i)); });
  rotasParaLiberar_(acum, hoje, P, ocup).forEach(function (r) {
    var L = T.lotes.add({ id: novoId_('L'), de: r.de, para: r.para, liberado_em: hoje, motivo: r.motivo, status: 'separando', saida_ok: 'nao', atualizado_em: ag });
    r.itens.forEach(function (id) { var i = itens[id]; i.status = 'lote'; i.lote = L.id; i.atualizado_em = ag; });
    T.itens.mudou = true;
    novos.push({ lote: L, itens: r.itens });
    res.lotes.push(SIGLA_LOJA[r.de] + '>' + SIGLA_LOJA[r.para] + ' ' + r.qtd + ' peças (' + r.motivo + ')');
  });
  return novos;
}

// Proposta da remontagem simulada: por rota, o lote que sai agora (lote 1) e a fila na ordem em que sairia (lotes 2, 3…,
// supondo que nada mude). Mesma regra do rotasParaLiberar_: entra item enquanto a soma não chega ao tamanho do lote.
function proposta_(T, P, novos) {
  var itens = porId_(T.itens.linhas), rotas = {}, ag = agora_();
  function rota(de, para) { var k = de + '>' + para; return rotas[k] = rotas[k] || { de: Number(de), para: Number(para), rota: NOME_LOJA[de] + ' → ' + NOME_LOJA[para], tam: tamanhoLote_(de, para, P), lote1: [], fila: [], motivo: '' }; }
  novos.forEach(function (n) { var r = rota(n.lote.de, n.lote.para); r.motivo = n.lote.motivo; r.lote1 = n.itens.map(function (id) { return itens[id]; }); });
  T.itens.linhas.forEach(function (i) { if (i.status == 'acumulando' && Number(i.qtd) > 0) rota(i.de, i.para).fila.push(i); });
  var linhas = [], resumo = [];
  Object.keys(rotas).sort().forEach(function (k) {
    var r = rotas[k], cat = { normal: 0, 'tamanho isolado': 0, parado: 0 }, n = 0, soma = 0;
    r.fila.sort(function (a, b) {
      var pa = Number(a.prio || 0), pb = Number(b.prio || 0);
      if (pa != pb) return pb - pa;
      return String(a.criado_em) < String(b.criado_em) ? -1 : (String(a.criado_em) > String(b.criado_em) ? 1 : (String(a.id) < String(b.id) ? -1 : 1));
    });
    function linha(i, lote) {
      var p = lePrioridade_(i.prio); cat[p.categoria] = (cat[p.categoria] || 0) + Number(i.qtd); n++;
      linhas.push({ gerado_em: ag, rota: r.rota, lote: lote, ordem: n, ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, qtd: Number(i.qtd), tipo: i.tipo,
        categoria: p.categoria, venda_rede: p.venda_rede, venda_cor_destino: p.venda_cor_destino, item: i.id });
    }
    r.lote1.forEach(function (i) { linha(i, 1); });
    var lt = r.lote1.length ? 2 : 1;
    r.fila.forEach(function (i) { if (soma >= r.tam) { lt++; soma = 0; } linha(i, lt); soma += Number(i.qtd); });
    var p1 = r.lote1.reduce(function (s, i) { return s + Number(i.qtd); }, 0), pf = r.fila.reduce(function (s, i) { return s + Number(i.qtd); }, 0);
    resumo.push({ rota: r.rota, tamanho_lote: r.tam, lote_agora: p1, motivo: r.motivo, fila: pf, lotes_total: (p1 ? 1 : 0) + (pf ? lt - (p1 ? 1 : 0) : 0), pecas_por_categoria: cat,
      itens_lote: r.lote1.map(function (i) { var p = lePrioridade_(i.prio); return { ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, qtd: Number(i.qtd), tipo: i.tipo, categoria: p.categoria, venda_rede: p.venda_rede, venda_cor_destino: p.venda_cor_destino }; }) });
  });
  return { resumo: resumo, linhas: linhas };
}
function gravaSimulacao_(linhas) {
  var t = tabela_('Simulacao');
  t.linhas = []; linhas.forEach(function (l) { t.add(l); }); t.mudou = true; t.grava();
}

// ---------- Retrato das rupturas (lista de compra do dia) ----------
// Substitui a aba Rupturas toda noite: zerados sem loja com MIN_ORIGEM+1 que a rede vendeu na janela (SQL_RUPTURAS) + o que o
// planejamento não conseguiu atender (doador bloqueado, reservado ou comprometido; replanejamento sem doador). Sem o que já está a caminho.
function retratoRupturas_(T, estado, doPlano, q, res) {
  var lotes = porId_(T.lotes.linhas), ativo = {}, vistos = {}, linhas = [];
  T.itens.linhas.forEach(function (i) { if (ativo_(i, lotes)) ativo[Number(i.para) + '|' + i.sku] = 1; });
  function add(r) { var k = r.para + '|' + r.sku; if (vistos[k] || ativo[k]) return; vistos[k] = 1; linhas.push(r); }
  doPlano.forEach(function (r) {
    var p = estado.prod[r.sku] || {}, vr = vendaRede_(estado, r.sku);
    if (!r.replan && vr <= 0) return; // parado sem doador não é compra
    add({ data: q.ATE, para: r.para, sku: r.sku, ref: p.ref, descricao: p.descricao, cor: p.cor, tamanho: p.tamanho, motivo: r.motivo, venda_rede: vr });
  });
  consulta_(SQL_RUPTURAS, q).forEach(function (r) {
    add({ data: q.ATE, para: Number(r.filial), sku: String(r.sku), ref: String(r.ref), descricao: String(r.descricao), cor: String(r.cor), tamanho: String(r.tamanho),
      motivo: 'nenhuma outra loja tem ' + q.MIN + ' ou mais', venda_rede: Number(r.v_rede) });
  });
  linhas.sort(function (a, b) { return b.venda_rede - a.venda_rede || (a.para - b.para) || (a.sku < b.sku ? -1 : 1); });
  T.rup.linhas = []; linhas.forEach(function (l) { T.rup.add(l); }); T.rup.mudou = true;
  res.lista_compra = linhas.length;
}

// ---------- Validação dos romaneios (banco D-1) ----------
function diverge_(T, L, tipo, detalhe, res) {
  var d = T.div.acha(function (x) { return x.lote == L.id && x.tipo == tipo && x.status != 'romaneio_corrigido'; }), ag = agora_(); // v2.29: aviso do número velho não volta
  if (d) { if (d.status == 'aberta' && d.detalhe != detalhe) { d.detalhe = detalhe; d.atualizado_em = ag; T.div.mudou = true; } return d; }
  if (res) res.divergencias++;
  return T.div.add({ id: novoId_('D'), quando: ag, tipo: tipo, lote: L.id, romaneio: L.romaneio, de: L.de, para: L.para, detalhe: detalhe, status: 'aberta', atualizado_em: ag });
}
// v2.30: aviso que deixou de valer fecha sozinho (antes ficava aberto para sempre e segurava o saco: casos 1095 e 1109).
// Fecha só o aberto ou o cobrado; o motivo e o dia ficam no próprio aviso.
function fechaSozinho_(T, L, tipo, motivo, hoje) {
  T.div.linhas.forEach(function (d) {
    if (d.lote != L.id || d.tipo != tipo || ['aberta', 'cobrada'].indexOf(d.status) < 0) return;
    d.status = 'resolvida'; d.detalhe = String(d.detalhe || '') + ' | Fechado sozinho em ' + hoje + ': ' + motivo + '.'; d.atualizado_em = agora_(); T.div.mudou = true;
  });
}
function nomeItem_(i) { return [i.descricao, i.cor, i.tamanho].filter(String).join(' ') || i.sku; }

function valida_(T, P, hoje, res) {
  var ls = T.lotes.filtra(function (L) { return L.romaneio && ['romaneio', 'enviado', 'recebido'].indexOf(L.status) >= 0; });
  if (!ls.length) return;
  // v2.29: sem repetir o par (loja, romaneio): com dois sacos no mesmo número, a consulta somava a saída duas vezes e o saco certo também ficava "diferente"
  var roms = ls.map(function (L) { return '(' + Number(L.de) + ', ' + sqlTxt_(normRomaneio_(L.romaneio)) + ')'; }).filter(function (x, i, a) { return a.indexOf(x) == i; }).join(', ');
  var cab = consulta_(SQL_ROMANEIOS, { ROMS: roms }), its = consulta_(SQL_ROM_ITENS, { ROMS: roms }), ag = agora_();
  ls.forEach(function (L) {
    var k = Number(L.de) + '|' + normRomaneio_(L.romaneio);
    var c = cab.filter(function (x) { return Number(x.envia) + '|' + String(x.rom) == k; })[0];
    var itensL = T.itens.filtra(function (i) { return i.lote == L.id && i.status == 'lote' && Number(i.qtd_bipada) > 0; });
    if (!c) {
      if (diasEntre_(String(L.romaneio_em).slice(0, 10), hoje) >= 2) diverge_(T, L, 'romaneio_nao_encontrado', 'O romaneio ' + L.romaneio + ' não aparece no sistema como saída do ' + NOME_LOJA[L.de] + '. Confira o número.', res);
      return;
    }
    if (L.saida_ok != 'sim') { L.saida_ok = 'sim'; L.atualizado_em = ag; T.lotes.mudou = true; }
    fechaSozinho_(T, L, 'romaneio_nao_encontrado', 'o romaneio apareceu no sistema', hoje); // v2.30
    if (Number(c.recebe) == Number(L.para)) fechaSozinho_(T, L, 'destino_errado', 'o destino no sistema passou a ser o do app', hoje);
    if (Number(c.recebe) != Number(L.para)) diverge_(T, L, 'destino_errado', 'No sistema o romaneio ' + L.romaneio + ' vai para ' + (NOME_LOJA[c.recebe] || c.recebe) + '; no app, para ' + NOME_LOJA[L.para] + '.', res);
    var saida = {};
    its.filter(function (x) { return Number(x.envia) + '|' + String(x.rom) == k; }).forEach(function (x) { saida[x.sku] = (saida[x.sku] || 0) + Number(x.q); });
    var dif = comparaSaida_(itensL, saida);
    if (dif.length) {
      var nomes = {}; // v2.15: nome do produto também para a peça que só está no romaneio
      its.filter(function (x) { return Number(x.envia) + '|' + String(x.rom) == k && x.descricao; }).forEach(function (x) { nomes[String(x.sku).replace(/^0+/, '')] = nomeItem_(x); });
      itensL.forEach(function (i) { nomes[String(i.sku).replace(/^0+/, '')] = nomeItem_(i); });
      diverge_(T, L, 'saida_diferente', 'Romaneio ' + L.romaneio + ' diferente do conferido no app: ' + dif.map(function (x) { return (nomes[x.sku] || x.sku) + ' (app ' + x.app + ', romaneio ' + x.romaneio + ')'; }).join('; '), res);
    }
    if (!dif.length) fechaSozinho_(T, L, 'saida_diferente', 'o romaneio no sistema passou a bater com o saco do app', hoje); // v2.30 (caso 1109)
    if (c.entrada) {
      fechaSozinho_(T, L, 'sem_entrada', 'a entrada apareceu no sistema em ' + String(c.entrada).slice(0, 10), hoje); // v2.30 (caso 1095)
      if (Number(c.pecas_recebidas) == Number(c.pecas_enviadas)) fechaSozinho_(T, L, 'entrada_diferente', 'a entrada passou a bater com a saída', hoje);
      if (L.entrada_em != String(c.entrada)) { L.entrada_em = String(c.entrada); T.lotes.mudou = true; }
      if (L.status != 'recebido') { L.status = 'recebido'; L.recebido_em = L.recebido_em || String(c.entrada); L.recebido_obs = (L.recebido_obs ? L.recebido_obs + ' | ' : '') + 'entrada lançada no sistema'; L.atualizado_em = ag; T.lotes.mudou = true; }
      if (Number(c.pecas_recebidas) != Number(c.pecas_enviadas)) diverge_(T, L, 'entrada_diferente', 'Romaneio ' + L.romaneio + ': saíram ' + Number(c.pecas_enviadas) + ' peças e entraram ' + Number(c.pecas_recebidas) + '.', res);
    } else if (L.status == 'recebido' && L.recebido_em && diasEntre_(String(L.recebido_em).slice(0, 10), hoje) > P.PRAZO_ENTRADA) {
      diverge_(T, L, 'sem_entrada', 'A loja marcou recebido em ' + String(L.recebido_em).slice(0, 10) + ', mas o sistema não mostra a entrada do romaneio ' + L.romaneio + ' (saída em ' + c.saida + '). Cobrar a Alterdata.', res);
    }
    var abertas = T.div.filtra(function (d) { return d.lote == L.id && d.status == 'aberta' && d.tipo != 'chegou_diferente'; });
    if (c.entrada && !abertas.length) {
      L.status = 'validado'; L.validado_em = hoje; L.atualizado_em = ag; T.lotes.mudou = true; res.validados++;
      T.itens.linhas.forEach(function (i) { if (i.lote == L.id && i.status == 'lote') { i.status = 'concluido'; i.atualizado_em = ag; T.itens.mudou = true; } });
    }
  });
}

function foraDoApp_(T, P, res) {
  if (!P.INICIO) return;
  var meus = {}, ja = {};
  T.lotes.linhas.forEach(function (L) { if (L.romaneio) meus[Number(L.de) + '|' + normRomaneio_(L.romaneio)] = true; });
  T.div.linhas.forEach(function (d) { if (d.tipo == 'fora_do_app') ja[d.de + '|' + normRomaneio_(d.romaneio)] = d; });
  consulta_(SQL_TRANSF_DESDE, { INICIO: P.INICIO }).forEach(function (t) {
    var k = Number(t.envia) + '|' + String(t.rom), ag = agora_();
    if (meus[k]) return;
    // v2.4: status 'info' = ainda sem entrada no destino (a loja de destino vê como pendente); 'entrou' quando a entrada aparece.
    if (ja[k]) { if (t.entrada && ja[k].status == 'info') { ja[k].status = 'entrou'; ja[k].atualizado_em = ag; T.div.mudou = true; } return; }
    T.div.add({ id: novoId_('D'), quando: ag, tipo: 'fora_do_app', lote: '', romaneio: String(t.romaneio), de: Number(t.envia), para: Number(t.recebe),
      detalhe: 'Romaneio ' + t.romaneio + ' (' + NOME_LOJA[t.envia] + ' → ' + NOME_LOJA[t.recebe] + ', ' + Number(t.pecas_enviadas) + ' peças, saída em ' + t.saida + ') feito fora do app.', status: t.entrada ? 'entrou' : 'info', atualizado_em: ag });
  });
}

// ---------- Contagens ----------
function gradeContagem_(f, ref, cor, ate) {
  var g = {};
  consulta_(SQL_GRADE, { REF: String(ref).replace(/'/g, "''"), CORF: cor ? 'AND cor IS NOT DISTINCT FROM ' + sqlTxt_(cor) : '', F: Number(f), ATE: ate }).forEach(function (r) {
    g[String(r.sku)] = { d: String(r.descricao), c: String(r.cor), t: String(r.tamanho), s: Number(r.s) };
  });
  return g;
}
// Entradas com x = etiqueta de outro produto bipada na contagem: não fazem parte do que está sendo contado.
function sistemaDaGrade_(g) { var o = {}; Object.keys(g).forEach(function (s) { if (!g[s].x) o[s] = g[s].s; }); return o; }

// v2.7: aviso = texto mostrado junto do ajuste (hoje: transferência para a loja ainda sem entrada no sistema).
var AVISO_CAMINHO = 'Há transferência para a loja ainda sem entrada no sistema nesta cor. Antes de lançar o ajuste, confira se a entrada da transferência foi dada: entrada pendente se resolve dando a entrada, não com ajuste.';
function abreContagem_(T, f, ref, cor, etapa, origem, ontem, aviso) {
  var ja = T.cont.acha(function (c) { return Number(c.filial) == f && c.ref == ref && ['preparar', 'aberta', 'conferir'].indexOf(c.status) >= 0 && (c.etapa == 'referencia' || etapa == 'cor' && c.cor == cor); });
  if (ja) return ja;
  if (ehRede_(f)) ontem = dataSaldo_(f, params_(), ontem); // v2.29: franquia com a carga dela (livre, escalada para a referência, reabertura por venda, rotina, painel)
  var ag = agora_(), c = T.cont.add({ id: novoId_('C'), aberta_em: ag, filial: f, ref: ref, cor: etapa == 'cor' ? cor : '', etapa: etapa, origem: origem, grade: '', sistema_data: '', fisico: '', status: 'preparar', atualizado_em: ag, aviso: aviso || '' });
  try { c.grade = JSON.stringify(gradeContagem_(f, ref, etapa == 'cor' ? cor : '', ontem)); c.sistema_data = ontem; c.status = 'aberta'; }
  catch (e) { log_('contagem', 'grade não carregada agora (' + (e && e.message) + '); a rotina tenta de novo'); }
  return c;
}

function fechaContagem_(T, c, a, ontem) {
  try { a.etiquetas = comparaEtiquetas_(JSON.parse(c.fisico || '{}'), JSON.parse(c.bipado || '{}')); } catch (e) { }
  c.resultado = JSON.stringify(a); c.atualizado_em = agora_(); T.cont.mudou = true;
  if (a.fecha) { c.status = a.diferencas.length || (a.etiquetas && a.etiquetas.troca) ? 'ajuste_pendente' : 'sem_diferenca'; return; }
  if (c.etapa == 'cor') {
    // Estoque negativo (v2.4): o físico nunca fica abaixo de zero, então a cor com SKU negativo não "fecha" e tudo escalaria.
    // A contagem da cor vale como base do ajuste; só escala para a referência inteira se outra cor da referência tem saldo
    // positivo na loja (candidata a etiqueta trocada entre cores).
    var g = {}; try { g = JSON.parse(c.grade || '{}'); } catch (e) { }
    var temNeg = Object.keys(g).some(function (s) { return !g[s].x && Number(g[s].s) < 0; });
    // Negativo sem outra cor com saldo na loja: a contagem da cor é a base do ajuste (como já era).
    // v2.31 (item pedido: "referência de uma cor só"; revisão de 07/12): referência com uma cor só no cadastro não tem com que cor a
    // etiqueta ter sido trocada; recontar a referência inteira não acrescenta nada (caso 1467 Laranja, Goiânia Shopping).
    var unica = corUnicaCadastro_(c.ref);
    if (unica || (temNeg && !outraCorPositiva_(c, ontem))) {
      a.obs = unica ? 'a referência tem uma cor só no cadastro; a contagem da cor é a base do ajuste' : 'estoque negativo: nenhuma outra cor da referência tem saldo na loja; a contagem da cor é a base do ajuste';
      c.resultado = JSON.stringify(a); c.status = 'ajuste_pendente'; return;
    }
    c.status = 'nao_fechou'; abreContagem_(T, Number(c.filial), c.ref, '', 'referencia', c.id, ontem); return;
  }
  c.status = 'ajuste_pendente';
}
var SQL_CORES_REF = "SELECT count(DISTINCT coalesce(cor, '')) AS n, 1 AS tot FROM produtos WHERE ltrim(referencia, '0') = {{REF}}";
function corUnicaCadastro_(ref) { // v2.31: a referência tem uma cor só no cadastro (na dúvida, não)
  try { return Number(consulta_(SQL_CORES_REF, { REF: sqlTxt_(String(ref).replace(/^0+/, '')) })[0].n) == 1; } catch (e) { log_('contagem', 'cores da referência ' + ref + ' não lidas (' + (e && e.message) + ')'); return false; }
}
function outraCorPositiva_(c, ontem) {
  try {
    var g = gradeContagem_(Number(c.filial), c.ref, '', ontem);
    return Object.keys(g).some(function (s) { return String(g[s].c) != String(c.cor) && Number(g[s].s) > 0; });
  } catch (e) { log_('contagem', 'outras cores não lidas (' + (e && e.message) + '); escala para a referência'); return true; }
}

// Venda do dia (v2.4): confere no kardex a resposta da loja no "não encontrei". Vendas no sistema depois da data do saldo até o dia
// da resposta; se o que a loja tinha cobre o saldo menos essas vendas, a venda explica a falta; senão, abre a contagem da cor.
function conferevenda_(T, c, ontem, res) {
  var x = JSON.parse(c.info || '{}'), dia = String(c.aberta_em).slice(0, 10);
  if (dia > ontem) return; // o banco ainda não tem o dia da resposta
  var v = Number(consulta_(SQL_VENDA_DIA, { F: Number(c.filial), SKU: sqlTxt_(x.sku), DESDE: String(c.sistema_data || dia).slice(0, 10), ATE: dia })[0].v) || 0;
  var ok = x.sistema !== null && x.sistema !== undefined && Number(x.achou) >= Number(x.sistema) - v;
  c.resultado = JSON.stringify({ vendas_sistema: v, vendeu_informado: x.vendeu, tinha: x.achou, sistema: x.sistema, conferido: ontem });
  c.status = ok ? 'venda_confirmada' : 'venda_nao_confirmada'; c.atualizado_em = agora_(); T.cont.mudou = true; res.vendas_conferidas++;
  if (!ok) { abreContagem_(T, Number(c.filial), c.ref, c.cor, 'cor', c.id, ontem); res.contagens_venda++; }
}

// Ajuste confirmado pelo kardex (v2.4): contagem com ajuste pendente cujas diferenças físico × sistema aparecem como ENTRADA/SAIDA
// no kardex da loja, do dia da contagem em diante, fecha como ajustada e libera a origem. Só etiqueta trocada (sem diferença de
// quantidade) continua no botão "Ajuste lançado" do painel.
function confereAjuste_(T, c, ontem, res) {
  var r = {}; try { r = JSON.parse(c.resultado || '{}'); } catch (e) { return; }
  var dif = (r.diferencas || []).filter(function (d) { return Number(d.diferenca) != 0; });
  if (!dif.length) return;
  var desde = String(c.contada_em || c.aberta_em).slice(0, 10), aj = {};
  consulta_(SQL_AJUSTES, { F: Number(c.filial), DESDE: desde, ATE: ontem, SKUS: dif.map(function (d) { return sqlTxt_(d.sku); }).join(', ') }).forEach(function (k) { aj[String(k.sku)] = Number(k.q); });
  var ok = dif.filter(function (d) { return aj[d.sku] === Number(d.diferenca); }).length;
  r.kardex = { conferido: ontem, skus_ok: ok, skus: dif.length };
  c.resultado = JSON.stringify(r); T.cont.mudou = true;
  if (ok == dif.length) { c.status = 'ajustada'; c.atualizado_em = agora_(); res.ajustes_conferidos++; }
}

function avaliaContagens_(T, P, ontem, res) {
  var ontem0 = ontem, cargaR = null;
  // v2.29: na franquia, "o banco já tem o dia" é a carga da própria loja, não o último dia das próprias (senão a contagem era
  // avaliada, a venda informada conferida e o ajuste procurado em dias que a carga da loja ainda não trouxe). A data vem do banco
  // na hora (a aba Rede só é atualizada pela rotina da rede, depois desta); se a consulta falhar, vale a da aba Rede.
  var limRede = function (f) {
    if (cargaR === null) {
      cargaR = {};
      try { consulta_(SQL_CARGA_REDE, { FS: REDE_IDS.map(function (x) { return '(' + Number(x) + ')'; }).join(', ') }).forEach(function (r) { cargaR[Number(r.filial)] = [r.vendas ? String(r.vendas) : '', r.kardex ? String(r.kardex) : ''].sort().pop().slice(0, 10); }); }
      catch (e) { cargaR = false; }
    }
    if (cargaR === false) return dataSaldo_(f, P, ontem0);
    var c = cargaR[f]; return c && c < ontem0 ? c : ontem0;
  };
  T.cont.linhas.slice().forEach(function (c) {
    var ontem = ehRede_(c.filial) && ['preparar', 'conferir', 'verificar_venda', 'ajuste_pendente'].indexOf(c.status) >= 0 ? limRede(Number(c.filial)) : ontem0;
    if (c.status == 'preparar') {
      var dc = ontem;
      try { c.grade = JSON.stringify(gradeContagem_(Number(c.filial), c.ref, c.etapa == 'cor' ? c.cor : '', dc)); c.sistema_data = dc; c.status = 'aberta'; T.cont.mudou = true; } catch (e) { }
      return;
    }
    if (c.status == 'verificar_venda') { try { conferevenda_(T, c, ontem, res); } catch (e) { log_('venda_dia', c.id + ': ' + (e && e.message)); } return; }
    if (c.status == 'ajuste_pendente') { try { confereAjuste_(T, c, ontem, res); } catch (e) { log_('ajuste', c.id + ': ' + (e && e.message)); } return; }
    if (c.status != 'conferir') return;
    var dia = String(c.contada_em).slice(0, 10);
    if (dia > ontem) return; // o banco ainda não tem o fim do dia da contagem
    var fis = JSON.parse(c.fisico || '{}'), gIni = JSON.parse(c.grade || '{}');
    var gFim = gradeContagem_(Number(c.filial), c.ref, c.etapa == 'cor' ? c.cor : '', dia);
    var fimFiltrado = {}; Object.keys(gIni).forEach(function (s) { if (!gIni[s].x) fimFiltrado[s] = gFim[s] ? gFim[s].s : 0; });
    // v2.5: o saldo do fim do dia já tem as vendas do dia; das transferências do app que estavam fora da contagem, só corrige as que o
    // sistema continua sem baixar (saída) ou sem lançar (entrada). O retrato do momento da contagem está em info.
    var info = {}; try { info = JSON.parse(c.info || '{}') || {}; } catch (e) { }
    var conta2 = {};
    (info.transf || []).forEach(function (x) {
      var lt = T.lotes.acha(function (l) { return l.id == x.lote; });
      if (!lt || fimFiltrado[x.sku] === undefined) return;
      var d = conta2[x.sku] = conta2[x.sku] || { sistema: fimFiltrado[x.sku], vendas: 0, saiu: 0, recebido: 0 };
      if (x.t == 's' && lt.saida_ok != 'sim') d.saiu += Number(x.q);
      if (x.t == 'e' && !lt.entrada_em) d.recebido += Number(x.q);
    });
    var ja2 = {}; try { ja2 = jaNoSistema_(Number(c.filial), (info.transf || []).filter(function (x) { var lt = T.lotes.acha(function (l) { return l.id == x.lote; }); return lt && lt.saida_ok != 'sim'; }), porId_(T.lotes.linhas), dia); } catch (e) { log_('contagem', c.id + ': saídas no sistema não lidas (' + (e && e.message) + ')'); }
    Object.keys(conta2).forEach(function (s) { var d = conta2[s]; d.saiu = Math.max(0, d.saiu - Number(ja2[s] || 0)); /* v2.31: saco que já saiu no sistema não desconta de novo */ d.esperado = d.sistema - d.saiu + d.recebido; fimFiltrado[s] = d.esperado; if (!d.saiu && !d.recebido) delete conta2[s]; });
    var a1 = avaliaContagem_(fis, info.esp || sistemaDaGrade_(gIni)), a2 = avaliaContagem_(fis, fimFiltrado);
    var a = a2.fecha ? a2 : (a1.fecha ? a1 : a2);
    if (a === a2) a.conta = conta2;
    else a.conta = info.det || {};
    a.referencia = a === a2 ? 'saldo do fim do dia da contagem (' + dia + ')' : 'saldo de ' + c.sistema_data + ' com as vendas informadas e as transferências em andamento';
    fechaContagem_(T, c, a, ontem); res.contagens++;
  });
}

// ---------- Contagem dos estoques negativos (v2.4, pedido do Raphael em 21/11) ----------
// Todo SKU negativo passa pela contagem do app, por referência + cor. Cada loja tem até CONTA_NEG_DIA contagens de negativo abertas
// ao mesmo tempo (a vaga se renova quando ela conta); primeiro o que negativou no último dia da carga (v2.5: erro recente é mais fácil de achar),
// depois a cor que mais vende na loja (janela de cobertura). Sem exceção de produto: código genérico de promoção também é contado (Raphael, 21/11).
// v2.7 (Raphael, 22/11): negativo com transferência a caminho também abre contagem (leva o aviso para o ajuste). Não abre: cor com
// contagem em andamento ou com ajuste pendente, e cor marcada como ajustada depois da data do banco (o ajuste ainda não aparece no saldo).
function contagensNegativos_(T, P, q, ontem, res) {
  if (!(P.CONTA_NEG_DIA > 0)) return;
  var linhas;
  try { linhas = consulta_(SQL_NEGATIVOS, q); } catch (e) { log_('negativos', 'consulta falhou: ' + (e && e.message)); alerta_('erro', 'negativos', 'A contagem dos negativos não rodou hoje: ' + (e && e.message)); return; }
  limpaAlerta_('erro', 'negativos');
  var ativas = ['preparar', 'aberta', 'conferir', 'ajuste_pendente'], vagas = {};
  LOJAS_IDS.forEach(function (f) {
    vagas[f] = P.CONTA_NEG_DIA - T.cont.filtra(function (c) { return c.origem == 'negativo' && Number(c.filial) == f && ['preparar', 'aberta'].indexOf(c.status) >= 0; }).length;
  });
  function ocupada(f, ref, cor) {
    return T.cont.linhas.some(function (c) {
      return Number(c.filial) == f && String(c.ref) == ref && (c.etapa == 'referencia' || String(c.cor) == cor)
        && (ativas.indexOf(c.status) >= 0 || c.status == 'ajustada' && String(c.atualizado_em).slice(0, 10) > ontem);
    });
  }
  linhas.sort(function (a, b) { return Number(b.novo || 0) - Number(a.novo || 0) || Number(b.v_cor) - Number(a.v_cor) || Number(a.pecas) - Number(b.pecas) || (String(a.ref) + a.cor < String(b.ref) + b.cor ? -1 : 1); });
  linhas.forEach(function (r) {
    var f = Number(r.filial), ref = String(r.ref), cor = String(r.cor);
    if (!(vagas[f] > 0) || ocupada(f, ref, cor) || !lojaLigada_(f, P)) return; // v2.28: loja desligada
    abreContagem_(T, f, ref, cor, 'cor', 'negativo', ontem, Number(r.cam) ? AVISO_CAMINHO : ''); vagas[f]--; res.negativos++;
  });
  res.negativos_fila = linhas.length;
}

// ---------- Alertas ----------
function alerta_(tipo, chave, detalhe) {
  if (SIMULANDO) return;
  var t = tabela_('Alertas'), a = t.acha(function (x) { return x.tipo == tipo && x.chave == chave; });
  if (t.acha(function (x) { return x.tipo == 'descartado' && x.chave == tipo + '|' + chave; })) return; // v2.28: descartado pelo Raphael não volta
  if (a) { if (a.detalhe == detalhe) return; a.detalhe = detalhe; a.quando = agora_(); } else t.add({ quando: agora_(), tipo: tipo, chave: chave, detalhe: detalhe });
  t.grava();
}
function limpaAlerta_(tipo, chave) {
  if (SIMULANDO) return;
  var t = tabela_('Alertas'), n = t.linhas.length;
  t.linhas = t.linhas.filter(function (x) { return !(x.tipo == tipo && x.chave == chave); });
  if (t.linhas.length != n) { t.mudou = true; t.grava(); }
}
// Só para os pedidos novos do dia (não para toda a fila), para o alerta não virar ruído.
function alertaEquivalencia_(novas, estado, ate) {
  try {
    for (var i = 0; i < novas.length; i += 400) {
      var ev = novas.slice(i, i + 400).map(function (e) { return '(' + Number(e.filial) + ', ' + sqlTxt_(e.sku) + ')'; }).join(', ');
      var lin = consulta_(SQL_EQUIV, { EV: ev, ATE: ate }), pr = prodPorSku_(lin.filter(function (r) { return !(estado.prod[String(r.sku)] || {}).descricao; }).map(function (r) { return String(r.sku); })); // v2.27: sem o produto no estado, busca no cadastro
      lin.forEach(function (r) {
        var p = estado.prod[String(r.sku)] || {}, nm = p.descricao ? nomeProd_({ ref: p.ref, descricao: p.descricao, cor: p.cor }) : nomeProd_(pr[String(r.sku)]);
        alerta_('equivalencia', r.filial + '|' + r.sku, NOME_LOJA[r.filial] + ': ' + (nm || 'código ' + r.sku) + ' zerou no tamanho ' + r.t + ', mas tem ' + Number(r.s) + ' no código ' + r.t2 + ' (' + r.sku2 + '). Confira o cadastro.');
      });
    }
  } catch (e) { log_('equivalencia', e && e.message); }
}

// ===== 50_api.gs =====
// API do app (a página fica no GitHub Pages e chama o exec com POST text/plain, como a página de voz do CRM).
// Loja: link com o token da loja. Painel: token ADMIN. Sem login (decisão de 20/11).

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.tok === ADMIN && p.acao == 'rodar') return texto_(JSON.stringify(comTrava_(function () { return rodar_(hoje_()); }), null, 1));
  if (p.tok === ADMIN && p.acao == 'remontar') return texto_(JSON.stringify(enxuga_(comTrava_(function () { return rodar_(hoje_(), { remontar: true, simular: p.simular == '1' }); })), null, 1));
  if (p.tok === ADMIN && p.acao == 'instalar') return texto_(instalar());
  return texto_('App de transferências bb básico. Use o link da sua loja.');
}
function texto_(t) { return ContentService.createTextOutput(t); }
// A lista completa da simulação fica na aba Simulacao; a resposta leva só o resumo por rota.
function enxuga_(r) { if (r && r.proposta) r.proposta = { resumo: r.proposta.resumo, linhas: r.proposta.linhas.length }; return r; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, erro: 'pedido inválido' }); }
  var pp = papel_(b.tok);
  if (!pp) return json_({ ok: false, erro: 'link inválido' });
  var quem = pp.tipo == 'admin' ? 'admin' : (pp.tipo == 'forn' ? 'forn' : pp.filial);
  try {
    garanteVersao_();
    FOTOS_RESP_ = !(pp.tipo == 'admin' && !b.forn && b.acao != 'estado'); // v2.31: no painel, a lista de fotos da MX só vai na carga; as outras respostas mantêm a que a página já tem
    QUEM_ = quemDe_(pp, b); // v2.29: quem fez, para o histórico e o registro do romaneio
    if (pp.tipo == 'admin' && ['rodar', 'passivo', 'remontar', 'rodarRede'].indexOf(b.acao) >= 0) QUEM_ = 'rotina (rodada pelo Raphael no painel)';
    AUTOR_F = 'Raphael'; // v2.21: só o link do gestor do fornecedor troca o autor dos ajustes, e só no pedido dele
    var r = pp.tipo == 'forn' ? rotaForn_(pp, b) : pp.tipo == 'forng' ? rotaFornGestor_(pp, b) : (pp.tipo == 'cont' || pp.tipo == 'franq' ? rotaRede_(pp, b) : rota_(quem, b));
    return json_(Object.assign({ ok: true }, r));
  } catch (x) {
    log_('api ' + b.acao, (x && x.message) + ' | ' + JSON.stringify(b).slice(0, 500));
    return json_({ ok: false, erro: String(x && x.message || x) });
  }
}

var ADM_FORN = ['estornar', 'pedValidar', 'pedGrade', 'pedDetalhe', 'pedIncluir', 'pedAlterar', 'pedCancelar', 'notaBaixa', 'notaVolta', 'reposicao', 'reposicaoGerar', 'notasItens', 'descartarSemCad', 'descartarOutro', 'colecaoConferir', 'colecaoGerar', 'pedAbertos', 'estoqueDisp', 'sepCancelar', 'sepDesfazer', 'sepCiente', 'notaSemBipar', 'fotosMini']; // ações do painel sobre o fornecedor (não são "ver como")
function rota_(quem, b) {
  var adm = quem == 'admin';
  if (adm && b.franq && ehRede_(b.franq)) return rotaRede_({ tipo: 'franq', filial: Number(b.franq) }, b); // painel: ver como o franqueado
  if (adm && b.loja && ehRede_(b.loja)) return rotaRede_({ tipo: 'cont', filial: Number(b.loja) }, b);     // painel: ver como a loja da rede
  if (adm && b.forn && ADM_FORN.indexOf(b.acao) < 0) return rotaForn_({ tipo: 'forn', forn: String(b.forn) }, b); // painel: ver como o fornecedor (v2.8)
  var f = adm && b.loja ? Number(b.loja) : quem;
  switch (b.acao) {
    case 'estado': return adm && !b.loja ? painel_() : { estado: estadoLoja_(f) };
    case 'produto': return { produto: produto_(b.codigo) };
    case 'naoEncontrei': return comTrava_(function () { var m = naoEncontrei_(f, b); return { estado: estadoLoja_(f), msg: m }; });
    case 'busca': return { busca: busca_(f, b.texto) };
    case 'deAcordo': return comTrava_(function () { var m = deAcordo_(f, b); return { estado: estadoLoja_(f), msg: m }; });
    case 'romaneio': return comTrava_(function () { romaneio_(f, b); return { estado: estadoLoja_(f) }; });
    case 'enviado': return comTrava_(function () { enviado_(f, b); return { estado: estadoLoja_(f) }; }); // página antiga (até a v2.4)
    case 'saiu': return comTrava_(function () { saiu_(f, b, adm ? 'painel' : 'loja'); return { estado: estadoLoja_(f) }; });
    case 'desfazSaida': return comTrava_(function () { desfazSaida_(f, b); return { estado: estadoLoja_(f) }; });
    case 'acertaLote': if (adm && !b.loja) break; // pelo painel, sem "ver como loja": segue para as ações do painel
      return comTrava_(function () { var ma = acertaLote_(f, b, adm ? 'painel' : 'loja'); return { estado: estadoLoja_(f), msg: ma }; });
    case 'viaChegou': return comTrava_(function () { viaChegou_(f, b, adm ? 'painel' : 'loja'); return { estado: estadoLoja_(f) }; });
    case 'viaSaiu': return comTrava_(function () { viaSaiu_(f, b, adm ? 'painel' : 'loja'); return { estado: estadoLoja_(f) }; });
    case 'viaDesfaz': return comTrava_(function () { viaDesfaz_(f, b); return { estado: estadoLoja_(f) }; });
    case 'recebido': return comTrava_(function () { recebido_(f, b); return { estado: estadoLoja_(f) }; });
    case 'aChegar': return { aChegar: notasAChegar_(f) }; // v2.30: notas emitidas para a loja e ainda sem entrada
    case 'conferencia': return comTrava_(function () { var m = conferenciaGrava_(f, b); return { msg: m, aChegar: notasAChegar_(f) }; }); // v2.30
    case 'confGrade': return confGrade_(f, b); // v2.31.1: o que contar em cada referência da nota (cadastro da referência)
    case 'conferenciaSalva': return comTrava_(function () { var m = conferenciaSalva_(f, b); return { msg: m, aChegar: notasAChegar_(f) }; }); // v2.31: salvar e continuar depois
    case 'contagem': return comTrava_(function () { var m = contagem_(f, b); return { estado: estadoLoja_(f), msg: m }; }); // a contagem já aberta pode ser registrada mesmo com a loja desligada (o histórico fica)
  }
  if (!adm) throw new Error('ação não permitida');
  switch (b.acao) {
    case 'param': comTrava_(function () { param_(b.chave, b.valor); }); return painel_();
    case 'rodar': case 'passivo': // "passivo" (carga inicial) virou a rotina normal: a demanda por estado já pega tudo que está zerado
      // simular: a rodada do dia sem gravar (só a aba Simulacao), para ver o que entraria na fila — ex.: juntar grade.
      var r = comTrava_(function () { return rodar_(hoje_(), { simular: !!b.simular }); }); return Object.assign(painel_(), { rodada: enxuga_(r) });
    case 'remontar': var q = comTrava_(function () { return rodar_(hoje_(), { remontar: true, simular: !!b.simular }); }); return Object.assign(painel_(), { rodada: enxuga_(q) });
    case 'ajustado': comTrava_(function () { marcaContagem_(b.id, 'ajustada'); }); return painel_();
    case 'divergencia': comTrava_(function () { marcaDivergencia_(b.id, b.status); }); return painel_();
    case 'peguei': comTrava_(function () { peguei_(b); }); return painel_();
    case 'saidaAdm': comTrava_(function () { saidaAdm_(b); }); return painel_();
    case 'acertaLote': var mac = comTrava_(function () { return acertaLote_(0, b, 'painel'); }); var pac = painel_(); pac.msg = mac; return pac;
    case 'viaAdm': comTrava_(function () { viaAdm_(b); }); return painel_();
    case 'deixei': comTrava_(function () { deixei_(b); }); return painel_(); // v2.17
    case 'naoRecebeu': comTrava_(function () { naoRecebeu_(b); }); return painel_(); // v2.18
    case 'abrirContagem': var mct = comTrava_(function () { return abrirContagemAdm_(b); }); return Object.assign(painel_(), { msg: mct }); // v2.27
    case 'linhaSaco': return { saco: linhaSaco_(b) }; // v2.27
    case 'romaneioCorrige': var mrc = comTrava_(function () { return romaneioCorrige_(b); }); return Object.assign(painel_(), { msg: mrc, saco: linhaSaco_({ lote: b.lote }) }); // v2.29
    case 'historico': return { historico: historico_(b) }; // v2.29
    case 'nota': return { nota: notaPainel_(b) }; // v2.30: abrir a nota pelo número
    case 'deparaGrava': var mdp = comTrava_(function () { return deparaGrava_(b); }); return { msg: mdp, nota: notaPainel_(b) }; // v2.30
    case 'fotosMini': return { minis: fotosMiniF_(b) }; // v2.29
    case 'rodarRede': var rr = comTrava_(function () { return rodarRede_(hoje_()); }); return Object.assign(painel_(), { rede_rodada: rr });
    case 'busco': comTrava_(function () { busco_(b); }); return painel_();
    case 'prestador': comTrava_(function () { prestador_(b); }); return painel_();
    case 'fretePago': comTrava_(function () { fretePago_(b); }); return painel_();
    case 'estornar': comTrava_(function () { estornarF_(b); }); return painel_(); // v2.8: estoque do fornecedor
    case 'descartarSemCad': var md = comTrava_(function () { return descartarSemCadF_(b); }); return Object.assign(painel_(), { msg: md }); // v2.26: só o painel do Raphael
    // v2.12: pedidos do fornecedor (só o Raphael inclui, altera e cancela)
    case 'pedValidar': return { validacao: pedValidarF_(b) };
    case 'pedGrade': return { grade: pedGradeF_(b) };
    // v2.25: mínimo de reposição por loja (importado) e reposição do fornecedor pelo mínimo
    case 'gradeValidar': return { minimo: gradeValidar_(b) };
    case 'gradeImportar': var mg = comTrava_(function () { return gradeImportar_(b); }); return { msg: mg, minimos: gradeResumo_() };
    case 'gradeVer': return { minimos: gradeResumo_() };
    case 'reposicao': return { reposicao: reposicao_(b) };
    case 'notasItens': return { itens: notasItens_(b) };
    case 'reposicaoGerar': var mr = comTrava_(function () { return reposicaoGerar_(b); }); return Object.assign(painel_(), { msg: mr, reposicao: reposicao_(b) });
    case 'pedDetalhe': return { detalhe: pedDetalheF_(b) };
    case 'pedIncluir': var mi = comTrava_(function () { return pedIncluirF_(b); }); return Object.assign(painel_(), { msg: mi });
    case 'pedAlterar': var ma = comTrava_(function () { return pedAlterarF_(b); }); return Object.assign(painel_(), { msg: ma, detalhe: pedDetalheF_(b) });
    case 'pedCancelar': var mc = comTrava_(function () { return pedCancelarF_(b); }); return Object.assign(painel_(), { msg: mc, detalhe: pedDetalheF_(b) });
    // v2.22: baixa da separação fechada com o número da nota, e volta para a separação
    case 'notaBaixa': var mn = comTrava_(function () { return notaBaixaF_(b); }); return Object.assign(painel_(), { msg: mn });
    case 'notaVolta': var mv = comTrava_(function () { return notaVoltaF_(b); }); return Object.assign(painel_(), { msg: mv });
    // v2.28
    case 'lojaLiga': var ml = comTrava_(function () { return lojaLiga_(b); }); return Object.assign(painel_(), { msg: ml });
    case 'alertaDescartar': var mad = comTrava_(function () { return alertaDescartar_(b); }); return Object.assign(painel_(), { msg: mad });
    case 'descartarOutro': var mdo = comTrava_(function () { return descartarOutroF_(b); }); return Object.assign(painel_(), { msg: mdo });
    case 'colecaoConferir': return { colecao: colecaoConferir_(b) };
    case 'colecaoGerar': var mcg = comTrava_(function () { return colecaoGerar_(b); }); return Object.assign(painel_(), { msg: mcg });
    case 'pedAbertos': return { abertos: pedAbertosF_(b) };
    case 'estoqueDisp': return { estoqueDisp: estoqueDispF_(b) };
    case 'sepCancelar': var msc = comTrava_(function () { return sepCancelarAdm_(b); }); return Object.assign(painel_(), { msg: msc });
    case 'sepDesfazer': var msd = comTrava_(function () { return sepDesfazer_(b); }); return Object.assign(painel_(), { msg: msd });
    case 'sepCiente': var msi = comTrava_(function () { return sepCiente_(b); }); return Object.assign(painel_(), { msg: msi });
    case 'notaSemBipar': var mns = comTrava_(function () { return notaSemBipar_(b); }); return Object.assign(painel_(), { msg: mns, detalhe: pedDetalheF_(b) });
  }
  throw new Error('ação desconhecida');
}

function instalar() {
  garanteAbas_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['rotina', 'rotinaRede'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  if (REDE.length) ScriptApp.newTrigger('rotinaRede').timeBased().atHour(6).everyDays(1).inTimezone(TZ).create(); // lojas da rede: fila e contagens (v2.6)
  ScriptApp.newTrigger('rotina').timeBased().atHour(5).everyDays(1).inTimezone(TZ).create();
  ScriptApp.newTrigger('rotina').timeBased().atHour(12).everyDays(1).inTimezone(TZ).create(); // repescagem da carga atrasada (21/11: era 8h)
  return 'ok: abas conferidas, rotina às 5h e às 12h' + (REDE.length ? ' e rotina das lojas da rede às 6h' : '');
}

// ---------- Estado da loja ----------
function itemView_(i) {
  return { id: i.id, sku: String(i.sku), ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, qtd: Number(i.qtd), qtd_bipada: Number(i.qtd_bipada || 0), tipo: i.tipo,
    estq: i.estq_origem === '' || i.estq_origem == null ? null : Number(i.estq_origem), estq_data: i.estq_data || '' }; // saldo da loja que separa, no sistema, na data da carga
}
function loteView_(L, itens) {
  return { id: L.id, de: Number(L.de), para: Number(L.para), deNome: NOME_LOJA[L.de], paraNome: NOME_LOJA[L.para], status: L.status, liberado_em: L.liberado_em,
    romaneio: L.romaneio, romaneio_em: L.romaneio_em, de_acordo_em: L.de_acordo_em, enviado_em: L.enviado_em, recebido_em: L.recebido_em,
    levou: quemLevou_(L), levou_tipo: L.levou || '', busca: L.busca == 'sim',
    viaPossivel: viaPossivel_(L.de, L.para), viaPossivelNome: NOME_LOJA[viaPossivel_(L.de, L.para)] || '', via: Number(L.via) || 0, viaNome: NOME_LOJA[L.via] || '', viaEtapa: viaEtapa_(L), viaTexto: viaTexto_(L),
    via_chegou_em: L.via_chegou_em || '', via_saiu_em: L.via_saiu_em || '', levou2: quemLevou2_(L),
    deixado_em: L.deixado_em || '', deixado_com: L.deixado_com || '', // v2.17
    comRaphael: comRaphael_(L), // v2.18
    itens: itens.filter(function (i) { return i.lote == L.id && i.status == 'lote' && Number(i.qtd) > 0; }).map(itemView_)
      .sort(function (a, b) { return (a.descricao + a.cor + a.tamanho) < (b.descricao + b.cor + b.tamanho) ? -1 : 1; }) };
}
// Contagens abertas da loja, sem o saldo do sistema (contagem cega). Serve às lojas próprias e ao bipador das lojas da rede.
function contagensAbertas_(f, P) {
  return tabela_('Contagens').filtra(function (c) { return Number(c.filial) == f && c.status == 'aberta'; }).map(function (c) {
    var g = JSON.parse(c.grade || '{}');
    return { id: c.id, ref: c.ref, cor: c.cor, etapa: c.etapa, aberta_em: c.aberta_em, saldo_data: (function (d) { return d > String(c.sistema_data || '') ? d : c.sistema_data; })(P.ULTIMO_DIA ? dataSaldo_(f, P) : '') /* v2.29: franquia com a data da carga dela */, motivo: ['negativo', 'fantasma'].indexOf(c.origem) >= 0 ? 'Conferência de estoque' : (c.origem == 'livre' ? 'Contagem aberta pela loja' : c.origem == 'painel' ? 'Contagem da referência inteira, pedida pelo Raphael' : c.origem == 'franq' ? 'Contagem da referência inteira, pedida pela dona da loja' : 'Peça não encontrada na separação'),
      grade: Object.keys(g).filter(function (s) { return !g[s].x; }).map(function (s) { return { sku: s, descricao: g[s].d, cor: g[s].c, tamanho: g[s].t }; }) // sem o saldo do sistema: contagem cega
        .sort(function (a, b) { return (a.cor + ordTam_(a.tamanho)) < (b.cor + ordTam_(b.tamanho)) ? -1 : 1; }) };
  });
}
function estadoLoja_(f) {
  var itens = tabela_('Itens').linhas, lotes = tabela_('Lotes').linhas, P = params_(), hoje = hoje_();
  var meus = function (st, campo) { return lotes.filter(function (L) { return Number(L[campo]) == f && st.indexOf(L.status) >= 0; }).map(function (L) { return loteView_(L, itens); }); };
  var acum = {};
  itens.forEach(function (i) {
    if (i.status != 'acumulando' || Number(i.de) != f) return;
    var k = i.para; if (!acum[k]) acum[k] = { para: Number(i.para), paraNome: NOME_LOJA[i.para], pecas: 0, lote: tamanhoLote_(f, i.para, P), desde: i.criado_em };
    acum[k].pecas += Number(i.qtd); if (i.criado_em < acum[k].desde) acum[k].desde = i.criado_em;
  });
  var cont = contagensAbertas_(f, P);
  var div = tabela_('Divergencias').linhas;
  var avisos = div.filter(function (d) { return d.status == 'aberta' && d.tipo == 'romaneio_nao_encontrado' && Number(d.de) == f; }).map(function (d) { return d.detalhe; });
  if (!lojaLigada_(f, P)) avisos.unshift(MSG_DESLIGADA); // v2.28
  // v2.4: transferências feitas no sistema fora do app para esta loja e ainda sem entrada (pendentes até a entrada).
  var fora = div.filter(function (d) { return d.tipo == 'fora_do_app' && d.status == 'info' && Number(d.para) == f; })
    .map(function (d) { return { romaneio: d.romaneio, deNome: NOME_LOJA[d.de] || String(d.de), quando: d.quando, detalhe: d.detalhe }; });
  // v2.5: "lançar no sistema" (conferido, falta o romaneio) e "saiu da loja" (lançado, a mercadoria ainda está na loja) são etapas separadas.
  // "enviar" continua na resposta para a página antiga. "saidas" = já saiu e o destino ainda não recebeu (dá para desfazer).
  var prest = tabela_('Prestadores').linhas.map(function (p) { return p.nome; }).sort();
  return { loja: f, nome: NOME_LOJA[f], hoje: hoje, separar: meus(['separando'], 'de'), enviar: meus(['de_acordo', 'romaneio'], 'de'), receber: meus(['enviado'], 'para'),
    lancar: meus(['de_acordo'], 'de'), sair: meus(['romaneio'], 'de'), saidas: meus(['enviado'], 'de'), prestadores: prest,
    passagem: meus(['enviado'], 'via'), // v2.11: lotes de outras lojas que passam por esta
    // v2.15: romaneio com peça que não foi bipada no app; a loja acerta o lote se a peça foi no saco
    acertos: div.filter(function (d) { return d.tipo == 'saida_diferente' && (d.status == 'aberta' || d.status == 'cobrada') && Number(d.de) == f && lotes.some(function (L) { return L.id == d.lote && ['romaneio', 'enviado'].indexOf(L.status) >= 0; }); })
      .map(function (d) { return { id: d.id, romaneio: d.romaneio, paraNome: NOME_LOJA[d.para], detalhe: d.detalhe }; }),
    tarefas: tarefasLoja_(f, lotes, itens, cont, P, hoje), // v2.19
    notas: String(P.NOTAS_A_CHEGAR) == 'sim' && LOJAS_IDS.indexOf(Number(f)) >= 0, // v2.30: aba "A chegar"
    contar: cont, avisos: avisos, acumulando: Object.keys(acum).map(function (k) { return acum[k]; }), aReceber: aReceber_(f, itens, lotes, hoje), foraDoApp: fora };
}

// ---------- v2.19 — tela "Hoje" da loja: o que há para fazer, por prioridade (pedido do Raphael, 26/11) ----------
// A ordem é o tipo da tarefa, do que libera mercadoria para vender ao que menos pesa; o atraso é só uma marca na linha
// ("agora estamos no início, muita coisa pode estar vencida"). Os prazos são os mesmos do painel (atrasos em 60_painel.gs).
//   1 receber (confirmar o saco e dar a entrada)  2 sair (despachar o que já saiu do estoque no sistema, e o que está de passagem)
//   3 lancar  4 separar (peça que vende primeiro, pela prioridade do motor)  5 contar (ordem da fila)
function tarefasLoja_(f, lotes, itens, cont, P, hoje) {
  var t = [], dia = function (s) { return String(s || '').slice(0, 10); };
  var pecas = {}, prio = {};
  itens.forEach(function (i) {
    if (i.status != 'lote' || !(Number(i.qtd) > 0)) return;
    pecas[i.lote] = (pecas[i.lote] || 0) + (Number(i.qtd_bipada) || Number(i.qtd));
    if (Number(i.prio || 0) > (prio[i.lote] || 0)) prio[i.lote] = Number(i.prio);
  });
  var pcs = function (L) { var n = pecas[L.id] || 0; return n + (n == 1 ? ' peça' : ' peças'); };
  var poe = function (ordem, aba, tipo, titulo, sub, desde, prazo, chave) { var d = desde ? diasEntre_(dia(desde), hoje) : 0; t.push({ ordem: ordem, aba: aba, tipo: tipo, titulo: titulo, sub: sub, dias: d, fora: d > prazo, chave: chave || 0 }); };
  lotes.forEach(function (L) {
    var de = NOME_LOJA[L.de], para = NOME_LOJA[L.para], rom = 'romaneio ' + L.romaneio, e = viaEtapa_(L);
    if (Number(L.para) == f && L.status == 'enviado' && !comRaphael_(L) && (!e || e == 'saiu')) {
      var tr = rotaGoiania_(L.de, L.para) ? P.TRANSITO_GO : P.TRANSITO_TERR;
      if (L.deixado_em) poe(1, 'receber', 'Confirmar o recebimento', 'Saco do ' + de + ' · ' + pcs(L), rom + ' · o Raphael deixou aqui em ' + dataBr_(L.deixado_em) + (L.deixado_com ? ' com ' + L.deixado_com : ''), L.deixado_em, P.PRAZO_CONFIRMAR);
      else poe(1, 'receber', 'Confirmar o recebimento', 'Saco do ' + de + ' · ' + pcs(L), rom + ' · saiu de lá em ' + dataBr_(L.via_saiu_em || L.enviado_em) + (e ? (quemLevou2_(L) ? ' com ' + quemLevou2_(L) : '') : (quemLevou_(L) ? ' com ' + quemLevou_(L) : '')) + ' · confirme quando chegar', L.via_saiu_em || L.enviado_em, tr);
    }
    if (Number(L.para) == f && L.status == 'recebido' && !L.entrada_em)
      poe(1, 'receber', 'Dar a entrada no moda UP', 'Saco do ' + de + ' · ' + pcs(L), rom + ' · recebido em ' + dataBr_(dia(L.recebido_em)) + ' · a peça só vende depois da entrada', L.recebido_em, P.PRAZO_ENTRADA);
    if (Number(L.de) == f && L.status == 'romaneio')
      poe(2, 'sair', 'Despachar', 'Saco para o ' + para + ' · ' + pcs(L), rom + ' · lançado em ' + dataBr_(dia(L.romaneio_em || L.de_acordo_em)) + (L.busca == 'sim' ? ' · o Raphael busca' : ''), L.romaneio_em || L.de_acordo_em, P.PRAZO_SAIDA);
    if (Number(L.via) == f && L.status == 'enviado' && e == 'indo')
      poe(2, 'sair', 'Saco de passagem: marcar a chegada', de + ' → ' + para + ' · ' + pcs(L), rom + ' · saiu do ' + de + ' em ' + dataBr_(L.enviado_em) + (quemLevou_(L) ? ' com ' + quemLevou_(L) : ''), L.enviado_em, P.TRANSITO_GO);
    if (Number(L.via) == f && L.status == 'enviado' && e == 'na_loja')
      poe(2, 'sair', 'Saco de passagem: despachar', 'Para o ' + para + ' · ' + pcs(L), rom + ' · está aqui desde ' + dataBr_(L.via_chegou_em), L.via_chegou_em, P.PRAZO_SAIDA);
    if (Number(L.de) == f && L.status == 'de_acordo')
      poe(3, 'lancar', 'Lançar no moda UP', 'Transferência para o ' + para + ' · ' + pcs(L), 'conferido em ' + dataBr_(dia(L.de_acordo_em)) + ' · falta o romaneio', L.de_acordo_em, P.PRAZO_SEPARAR);
    if (Number(L.de) == f && L.status == 'separando') {
      var c = lePrioridade_(prio[L.id]).categoria;
      poe(4, 'separar', 'Separar', 'Lote para o ' + para + ' · ' + pcs(L), (c == 'tamanho isolado' ? 'tamanho isolado no destino' : (c == 'parado' ? 'peça parada na rede' : 'peça que vende e falta no destino')) + ' · liberado em ' + dataBr_(L.liberado_em), L.liberado_em, P.PRAZO_SEPARAR, prio[L.id] || 0);
    }
  });
  cont.forEach(function (c, n) { poe(5, 'contar', 'Contar', 'Ref ' + c.ref + (c.cor ? ' ' + c.cor : ' (referência inteira)'), c.motivo + ' · aberta em ' + dataBr_(dia(c.aberta_em)), c.aberta_em, P.PRAZO_CONTAGEM, -n); });
  // tipo; dentro do tipo: separar pela prioridade do motor, contar pela ordem da fila, o resto pelo mais antigo
  return t.sort(function (a, b) { return a.ordem - b.ordem || (a.ordem >= 4 ? b.chave - a.chave : 0) || b.dias - a.dias; }).map(function (x) { delete x.chave; return x; });
}

// ---------- Situação de tudo que vem para a loja de destino (pedido do Raphael, 21/11) ----------
var GRUPOS_DESTINO = [
  ['enviado', 'Saiu da outra loja, a caminho', 'A mercadoria já saiu da outra loja. Quando chegar, marque "Recebido" acima e dê a entrada no sistema.'],
  ['transporte', 'Lançada no sistema, ainda na outra loja', 'A outra loja fez a transferência no sistema, mas a mercadoria ainda não saiu de lá.'],
  ['conferido', 'Conferido na outra loja', 'Peças bipadas e separadas; falta lançar a transferência no sistema.'],
  ['separacao', 'Em separação na outra loja', 'O lote já foi liberado para a outra loja separar.'],
  ['solicitado', 'Solicitado', 'Pedido feito; sai quando a rota juntar um lote ou vencer o prazo.'],
  ['nao_encontrado', 'Não encontrado na outra loja', 'A outra loja não achou a peça. Embaixo de cada uma, o que o app fez em seguida.'],
  ['cancelado', 'Cancelado (últimos 7 dias)', ''],
  ['recebido', 'Recebido (últimos 7 dias)', '']
];
var ROTULO_DESTINO = {}; GRUPOS_DESTINO.forEach(function (g) { ROTULO_DESTINO[g[0]] = g[1]; });
// Em que etapa está um item (com origem) que vem para a loja.
function situacao_(i, L) {
  if (i.status == 'acumulando') return 'solicitado';
  if (i.status == 'concluido') return 'recebido';
  if (i.status == 'nao_encontrado' || i.status == 'cancelado' || i.status == 'replanejar') return i.status;
  var lt = i.lote ? L[i.lote] : null;
  if (i.status != 'lote' || !lt) return '';
  return { separando: 'separacao', de_acordo: 'conferido', romaneio: 'transporte', enviado: 'enviado', recebido: 'recebido', validado: 'recebido' }[lt.status] || '';
}
// O que o app fez depois do "não encontrei": item de replanejamento (sem origem, origem = item não encontrado) e, dele, o novo pedido.
function desfecho_(i, filhos, L) {
  if (i.tipo == 'reposicao') return 'Era a reposição de uma peça que sua loja cedeu. Se a peça zerar aqui, o app pede de novo.';
  if (i.tipo == 'grade') return 'Era para juntar a grade da cor na sua loja. O app não pede de outra loja; a outra loja vai contar a cor.';
  var r = (filhos[i.id] || []).filter(function (x) { return !x.de; })[0];
  if (!r) return '';
  if (r.status == 'replanejar') return 'O app vai pedir de outra loja na rotina da madrugada.';
  var n = (filhos[r.id] || []).filter(function (x) { return x.de && x.tipo != 'reposicao'; })[0];
  if (n) return 'Pedido de novo ao ' + NOME_LOJA[n.de] + ' (' + String(ROTULO_DESTINO[situacao_(n, L)] || n.status).toLowerCase() + ').';
  var o = String(r.obs || '');
  if (/voltou a ter estoque/.test(o)) return 'Cancelado: sua loja voltou a ter estoque.';
  if (/reservada/.test(o)) return 'Há peça reservada para sua loja (nota ainda sem conferência).';
  if (/ruptura/.test(o)) return 'Nenhuma outra loja tem para ceder: entrou na lista de compra.';
  return 'Encerrado.';
}
function motivoCancel_(o) {
  o = String(o || '');
  var porque = /voltou a ter estoque/.test(o) ? 'sua loja voltou a ter estoque' : /contagem|ajuste pendente/.test(o) ? 'a outra loja está com contagem dessa peça em aberto'
    : /sem estoque/.test(o) ? 'a outra loja ficou sem estoque para ceder' : /não cedeu/.test(o) ? 'a loja de Goiânia não cedeu a peça, então não há o que repor' : '';
  var depois = /replanejado: (direto|cascata)/.test(o) ? 'foi pedido a outra loja' : /replanejado: ruptura/.test(o) ? 'nenhuma outra loja pode ceder (lista de compra)'
    : /replanejado: reservada/.test(o) ? 'há peça reservada para sua loja (nota ainda sem conferência)' : '';
  return [porque, depois].filter(String).join('; ') || o;
}
function aReceber_(f, itens, lotes, hoje) {
  var L = porId_(lotes), filhos = {}, lim = somaDias_(hoje, -7), g = {};
  itens.forEach(function (i) { if (i.origem) (filhos[i.origem] = filhos[i.origem] || []).push(i); });
  var porId = porId_(itens);
  function nota(i) {
    if (i.tipo == 'reposicao') return 'reposição da peça que sua loja cedeu';
    if (i.tipo == 'grade') return 'para juntar a grade da cor na sua loja';
    var o = i.origem ? porId[i.origem] : null;
    if (!o) return '';
    if (o.de) return 'pedido de novo: o ' + NOME_LOJA[o.de] + ' ficou sem estoque para ceder';
    var nf = porId[o.origem] || {};
    return 'pedido de novo: não encontrado no ' + (NOME_LOJA[nf.de] || 'outra loja');
  }
  function add(k, i, qtd, extra) {
    (g[k] = g[k] || []).push(Object.assign({ id: i.id, ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, qtd: qtd, deNome: NOME_LOJA[i.de] || '', nota: nota(i) }, extra || {}));
  }
  itens.forEach(function (i) {
    if (Number(i.para) != f || !i.de) return; // sem origem = replanejamento interno; aparece no desfecho do item não encontrado
    var k = situacao_(i, L), lt = i.lote ? L[i.lote] : null, q = Number(i.qtd), nf = Number(i.qtd_nao_encontrada || 0);
    var recente = String(i.atualizado_em).slice(0, 10) >= lim;
    if (k == 'solicitado') add(k, i, q, { data: i.criado_em });
    else if (k == 'separacao') add(k, i, q, { data: lt.liberado_em });
    else if (k == 'conferido') add(k, i, Number(i.qtd_bipada) || q, { data: lt.de_acordo_em });
    else if (k == 'transporte') add(k, i, Number(i.qtd_bipada) || q, { data: lt.romaneio_em, romaneio: lt.romaneio });
    else if (k == 'enviado') add(k, i, Number(i.qtd_bipada) || q, { data: lt.enviado_em, romaneio: lt.romaneio, levou: quemLevou_(lt) });
    else if (k == 'recebido') { var d = lt ? String(lt.recebido_em || lt.validado_em || '') : String(i.atualizado_em); if (d.slice(0, 10) >= lim) add(k, i, Number(i.qtd_bipada) || q, { data: d, romaneio: lt ? lt.romaneio : '' }); }
    else if (k == 'cancelado' && recente) add(k, i, q, { data: i.atualizado_em, motivo: motivoCancel_(i.obs) });
    if (nf > 0 && (recente || (filhos[i.id] || []).some(function (x) { return x.status == 'replanejar'; }))) add('nao_encontrado', i, nf, { data: i.atualizado_em, desfecho: desfecho_(i, filhos, L) });
  });
  return GRUPOS_DESTINO.filter(function (x) { return g[x[0]]; }).map(function (x) {
    var its = g[x[0]].sort(function (a, b) { return (a.descricao + a.cor + ordTam_(a.tamanho)) < (b.descricao + b.cor + ordTam_(b.tamanho)) ? -1 : 1; });
    return { grupo: x[0], rotulo: x[1], dica: x[2], pecas: its.reduce(function (s, a) { return s + a.qtd; }, 0), itens: its };
  });
}
// ---------- Busca da gerente (v2.4, pedido do Raphael em 21/11) ----------
// "Essa peça está vindo para a minha loja?": pela referência (números curtos) ou pelo código da etiqueta (SKU). Mostra o que o app
// pediu para a loja e ainda não chegou (com a etapa) e as transferências do sistema para a loja ainda sem entrada (feitas no app ou fora).
function busca_(f, texto) {
  var t = String(texto || '').trim(), dig = t.replace(/\D/g, '');
  if (!dig) throw new Error('digite a referência ou bipe a etiqueta');
  var sku = null, ref = null, prod = null;
  if (dig.length >= 8) { prod = produto_(dig); if (!prod.achou) return { texto: t, achou: false, msg: 'Código não encontrado no cadastro.' }; sku = prod.sku; ref = prod.ref; }
  else ref = dig.replace(/^0+/, '') || '0';
  var itens = tabela_('Itens').linhas, L = porId_(tabela_('Lotes').linhas), P = params_(), hoje = hoje_(), app = [], vistos = {};
  itens.forEach(function (i) {
    if (Number(i.para) != f || !i.de || Number(i.qtd) <= 0) return;
    if (sku ? String(i.sku) != sku : String(i.ref).replace(/^0+/, '') != ref) return;
    var k = situacao_(i, L);
    if (['solicitado', 'separacao', 'conferido', 'transporte', 'enviado'].indexOf(k) < 0) return;
    var lt = i.lote ? L[i.lote] : null;
    if (lt && lt.romaneio) vistos[Number(i.de) + '|' + normRomaneio_(lt.romaneio) + '|' + i.sku] = 1;
    app.push({ descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, qtd: Number(i.qtd_bipada) || Number(i.qtd), deNome: NOME_LOJA[i.de], etapa: ROTULO_DESTINO[k] || k, romaneio: lt ? lt.romaneio : '',
      tipo: i.tipo == 'grade' ? 'juntar grade' : (i.tipo == 'reposicao' ? 'reposição' : '') });
  });
  var sist = [];
  try {
    consulta_(SQL_BUSCA_CAM, { F: Number(f), DCAM: somaDias_(somaDias_(hoje, -1), -P.CAMINHO_MAX), FILTRO: sku ? 'sku = ' + sqlTxt_(sku) : "ltrim(referencia, '0') = " + sqlTxt_(ref) }).forEach(function (r) {
      if (vistos[Number(r.envia) + '|' + normRomaneio_(r.romaneio) + '|' + r.sku]) return; // já aparece pelo app
      sist.push({ descricao: String(r.descricao), cor: String(r.cor), tamanho: String(r.tamanho), qtd: Number(r.q), deNome: NOME_LOJA[r.envia] || String(r.envia), romaneio: String(r.romaneio), saida: String(r.saida) });
    });
  } catch (e) { log_('busca', e && e.message); }
  var ord = function (a, b) { return (a.cor + ordTam_(a.tamanho)) < (b.cor + ordTam_(b.tamanho)) ? -1 : 1; };
  return { texto: t, achou: true, ref: ref, produto: prod, app: app.sort(ord), sistema: sist.sort(ord) };
}

var ORD_TAM = ['RN', 'RN1', 'RN2', 'RN3', 'PP', 'P', 'M', 'G', 'GG', '01', '02', '03', '04', '05', '06', '6G', '08', '10', '12', '14', '16', 'U'];
function ordTam_(t) { var i = ORD_TAM.indexOf(String(t).toUpperCase()); return ('0' + (i < 0 ? 99 : i)).slice(-2) + t; }

function produto_(codigo) {
  var cods = codigosEtiqueta_(codigo);
  if (!cods.length) return { achou: false };
  var c = CacheService.getScriptCache(), k = 'prod_' + cods.join('_'), h = c.get(k);
  if (h) return JSON.parse(h);
  var r = consulta_(SQL_PRODUTO, { CODS: cods.map(sqlTxt_).join(', ') });
  var o = r.length ? { achou: true, sku: String(r[0].sku), ref: String(r[0].ref), descricao: String(r[0].descricao), cor: String(r[0].cor), tamanho: String(r[0].tamanho) } : { achou: false };
  c.put(k, JSON.stringify(o), 21600);
  return o;
}

// ---------- Ações da loja de origem ----------
function loteDa_(T, f, id, campo, status) {
  var L = T.lotes.acha(function (x) { return x.id == id; });
  if (!L || Number(L[campo]) != f) throw new Error('lote não encontrado para esta loja');
  if (status.indexOf(L.status) < 0) throw new Error('este lote já está em outra etapa (' + L.status + '); atualize a página');
  return L;
}
// "Não encontrei" (v2.4, pedido do Raphael em 21/11): antes de abrir contagem, a loja diz quantas vendeu depois da data do saldo
// mostrado (normalmente, hoje) e quantas achou na loja no total. Esperado = saldo do sistema − vendas. Achou o esperado → a venda
// explica a falta: sem contagem; a peça cai ao que dá para mandar mantendo MIN_ORIGEM na loja e o resto é pedido a outra loja.
// Não bate → contagem da cor, como antes. A rotina confere a resposta no kardex do dia (status verificar_venda).
// Sem as respostas (página antiga) ou sem o saldo do sistema no item: comportamento anterior (contagem).
function inteiro_(v, nome) {
  var n = Number(v);
  if (v === '' || v == null || !isFinite(n) || n < 0 || Math.floor(n) != n || n > 999) throw new Error('informe ' + nome + ' (número inteiro, 0 se nenhuma)');
  return n;
}
function naoEncontrei_(f, b) {
  var T = { itens: tabela_('Itens'), lotes: tabela_('Lotes'), cont: tabela_('Contagens') }, ag = agora_(), P = params_();
  var L = loteDa_(T, f, b.lote, 'de', ['separando']);
  var i = T.itens.acha(function (x) { return x.id == b.item && x.lote == L.id && x.status == 'lote'; });
  if (!i) throw new Error('peça não encontrada no lote');
  var falta = Math.min(Number(b.faltam), Number(i.qtd));
  if (!(falta > 0)) throw new Error('quantidade inválida');
  var q0 = Number(i.qtd), bipadas = q0 - falta, novaQtd = bipadas, explica = false, msg = '';
  var sist = i.estq_origem === '' || i.estq_origem == null ? null : Number(i.estq_origem);
  var temResp = b.vendeu !== undefined && b.achou !== undefined, vendeu = null, achou = null;
  if (temResp) {
    vendeu = inteiro_(b.vendeu, 'quantas a loja vendeu'); achou = inteiro_(b.achou, 'quantas a loja tem');
    if (achou < bipadas) throw new Error('Você já bipou ' + bipadas + ' e informou que a loja tem ' + achou + '. Confira os números.');
  }
  if (temResp && sist !== null && achou >= sist - vendeu) {
    explica = true;
    novaQtd = Math.max(0, Math.min(q0, achou - (ultimaPeca_(i) ? 0 : P.MIN_ORIGEM)));
    if (novaQtd >= q0) novaQtd = q0;
  }
  var tira = q0 - novaQtd;
  i.atualizado_em = ag;
  if (tira > 0) {
    i.qtd = novaQtd; i.qtd_nao_encontrada = Number(i.qtd_nao_encontrada || 0) + tira;
    if (i.qtd <= 0) i.status = 'nao_encontrado';
    if (i.tipo != 'reposicao' && i.tipo != 'grade') { // juntar grade não pede de outra loja: a rotina refaz o plano da cor depois da contagem
      T.itens.add({ id: novoId_('I'), criado_em: hoje_(), sku: i.sku, ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, de: '', para: i.para, qtd: tira,
        tipo: 'direto', motivo: i.motivo, status: 'replanejar', excluir: String(i.de), qtd_bipada: 0, qtd_nao_encontrada: 0, atualizado_em: ag,
        obs: (explica ? 'vendido no dia no ' : 'não encontrado no ') + NOME_LOJA[i.de] + ' (' + i.id + ')', prio: i.prio, origem: i.id });
      if (i.tipo == 'cascata') T.itens.linhas.forEach(function (r) {
        var Lr = r.lote ? T.lotes.acha(function (x) { return x.id == r.lote; }) : null;
        if (r.pai == i.id && (r.status == 'acumulando' || r.status == 'lote' && Lr && Lr.status == 'separando') && Number(r.qtd) > Number(i.qtd)) {
          r.qtd = Number(i.qtd); r.atualizado_em = ag; r.obs = 'igual ao que a loja de Goiânia cedeu';
          if (r.qtd <= 0) { r.status = 'cancelado'; r.obs = 'a outra loja de Goiânia não cedeu'; }
        }
      });
    }
  }
  var resp = temResp ? ' (sistema em ' + dataBr_(i.estq_data) + ': ' + (sist === null ? '?' : sist) + '; vendeu ' + vendeu + '; tem ' + achou + ')' : '';
  if (explica) {
    i.obs = (i.obs ? i.obs + '; ' : '') + 'venda do dia explica a falta' + resp + ' em ' + ag.slice(0, 10);
    if (tira > 0) T.cont.add({ id: novoId_('C'), aberta_em: ag, filial: f, ref: String(i.ref), cor: String(i.cor), etapa: 'venda', origem: i.id, grade: '', sistema_data: i.estq_data,
      fisico: '', bipado: '', status: 'verificar_venda', atualizado_em: ag,
      info: JSON.stringify({ sku: String(i.sku), descricao: i.descricao, tamanho: i.tamanho, sistema: sist, vendeu: vendeu, achou: achou, dia: ag.slice(0, 10) }) });
    msg = tira == 0 ? 'Pelas suas respostas a peça está na loja: bipe e mande ' + q0 + '.'
      : novaQtd > 0 ? 'A venda explica a diferença. Mande ' + novaQtd + ' (a loja fica com ' + (achou - novaQtd) + '). Não precisa contar.'
        : 'A venda explica a diferença. Não mande esta peça: a loja fica com ' + achou + '. Não precisa contar.';
  } else {
    i.obs = (i.obs ? i.obs + '; ' : '') + 'não encontrei ' + falta + resp + ' em ' + ag.slice(0, 10);
    abreContagem_(T, f, String(i.ref), String(i.cor), 'cor', i.id, somaDias_(hoje_(), -1));
    msg = temResp && sist !== null ? 'Não bate com o sistema (esperado ' + Math.max(0, sist - vendeu) + ', a loja tem ' + achou + '). Abrimos uma contagem desta cor na aba Contar.'
      : 'Registrado. Vai aparecer uma contagem na aba Contar.';
  }
  T.itens.mudou = true;
  if (!T.itens.linhas.some(function (x) { return x.lote == L.id && x.status == 'lote' && Number(x.qtd) > 0; })) { L.status = 'cancelado'; L.atualizado_em = ag; T.lotes.mudou = true; }
  T.itens.grava(); T.lotes.grava(); T.cont.grava();
  return msg;
}
function dataBr_(d) { d = String(d || '').slice(0, 10); return d ? d.slice(8, 10) + '/' + d.slice(5, 7) : '?'; }
function deAcordo_(f, b) {
  var T = { itens: tabela_('Itens'), lotes: tabela_('Lotes') }, ag = agora_();
  var L = loteDa_(T, f, b.lote, 'de', ['separando']);
  var its = T.itens.filtra(function (x) { return x.lote == L.id && x.status == 'lote' && Number(x.qtd) > 0; });
  if (!its.length) throw new Error('o lote não tem peças');
  var cont = b.cont || {}, falta = [];
  its.forEach(function (i) { if (Number(cont[i.id] || 0) != Number(i.qtd)) falta.push(nomeItem_(i) + ': bipou ' + Number(cont[i.id] || 0) + ' de ' + Number(i.qtd)); });
  if (falta.length) throw new Error('O lote ainda não fecha. ' + falta.join('; '));
  its.forEach(function (i) { i.qtd_bipada = Number(i.qtd); i.atualizado_em = ag; });
  L.status = 'de_acordo'; L.de_acordo_em = ag; L.atualizado_em = ag;
  T.itens.mudou = T.lotes.mudou = true; T.itens.grava(); T.lotes.grava();
  var sh = plan_().getSheetByName('Bipagens');
  (b.bip || []).slice(0, 500).forEach(function (x) { sh.appendRow([ag, L.id, '', String(x.c || ''), String(x.sku || ''), String(x.r || '')]); });
  // Rota livre: libera já o próximo lote dela, pela regra de sempre (fila revalidada de madrugada, sem consultar o banco).
  var res = { lotes: [] }, P = params_(), novos = [];
  try {
    novos = formaLotes_(T, P, hoje_(), res, function (i) { return Number(i.de) == Number(L.de) && Number(i.para) == Number(L.para); });
    if (novos.length) { T.itens.grava(); T.lotes.grava(); log_('proximo_lote', L.id + ' → ' + res.lotes.join('; ')); }
  } catch (e) { log_('proximo_lote_erro', L.id + ': ' + e.message); novos = []; }
  return 'De acordo registrado. Agora faça a transferência no sistema.'
    + (novos.length ? ' O próximo lote para ' + NOME_LOJA[L.para] + ' já está na aba Separar.' : '');
}
function romaneio_(f, b) {
  var T = { lotes: tabela_('Lotes') }, ag = agora_();
  var L = loteDa_(T, f, b.lote, 'de', ['de_acordo', 'romaneio']);
  var n = String(b.numero || '').replace(/\D/g, '');
  if (!n || n.length > 9) throw new Error('digite o número do romaneio que o sistema deu');
  var rep = String(params_().ROMANEIO_UNICO) != 'nao' && romaneioRepetido_(T, L, n); // v2.29: o mesmo número em dois sacos da mesma loja (caso do 1111, 04/12)
  if (rep) throw new Error(msgRepetido_(rep, n));
  if (L.romaneio && normRomaneio_(L.romaneio) != normRomaneio_(n)) log_('romaneio_trocado', L.id + ': ' + L.romaneio + ' → ' + n + ' por ' + QUEM_);
  L.romaneio_reg = (L.romaneio && normRomaneio_(L.romaneio) != normRomaneio_(n) ? 'trocado de ' + L.romaneio + ' para ' + n : 'digitado') + ' em ' + ag + ' por ' + QUEM_;
  L.romaneio = n; L.romaneio_em = ag; L.status = 'romaneio'; L.atualizado_em = ag; T.lotes.mudou = true; T.lotes.grava();
}
function dataOk_(d, minimo) {
  d = String(d || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error('data inválida');
  if (d > hoje_()) throw new Error('a data não pode ser depois de hoje');
  if (minimo && d < String(minimo).slice(0, 10)) throw new Error('a data não pode ser antes de ' + String(minimo).slice(0, 10));
  return d;
}
function enviado_(f, b) {
  var T = { lotes: tabela_('Lotes') }, ag = agora_();
  var L = loteDa_(T, f, b.lote, 'de', ['romaneio']);
  L.enviado_em = dataOk_(b.data, L.de_acordo_em); L.status = 'enviado'; L.atualizado_em = ag; T.lotes.mudou = true; T.lotes.grava();
}

// ---------- Saída da loja (v2.5, pedido do Raphael em 21/11) ----------
// Lançar no sistema (romaneio) não é sair da loja. A baixa da saída diz quem levou: motoboy (com prestador e custo), o Raphael ou
// outra pessoa. Cada lote pode sair com uma pessoa diferente. O frete do motoboy vira "frete a pagar" no painel; o app não paga nada.
var LEVOU = { motoboy: 'motoboy', raphael: 'Raphael', outro: 'outra pessoa' };
function quemLevou_(L) {
  if (L.levou == 'motoboy') return 'motoboy' + (L.prestador ? ' ' + L.prestador : '');
  if (L.levou == 'raphael') return 'Raphael';
  if (L.levou == 'outro') return String(L.levou_nome || 'outra pessoa');
  return '';
}
function nomeLimpo_(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
function chaveNome_(s) { return nomeLimpo_(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function achaPrest_(t, nome) { var k = chaveNome_(nome); return k ? t.acha(function (p) { return chaveNome_(p.nome) == k; }) : null; }
function valor_(v) {
  var s = String(v == null ? '' : v).replace(/[^\d.,]/g, '');
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw new Error('valor do frete inválido: use, por exemplo, 25,00');
  return Number(s).toFixed(2);
}
// v2.11 — Passagem por outra loja (pedido do Raphael, 22/11): entre Terraço e Goiânia Shopping o lote pode ir em dois trechos,
// parando no Flamboyant (ele leva até lá e o motoboy completa, ou o contrário). O lote continua "enviado" do começo ao fim;
// a loja do meio dá duas baixas simples (chegou aqui, saiu daqui), sem abrir nem conferir o saco.
var VIA_ROTA = { '45>1097': 43, '1097>45': 43 };
function viaPossivel_(de, para) { return VIA_ROTA[Number(de) + '>' + Number(para)] || 0; }
function viaEtapa_(L) { return !Number(L.via) ? '' : (L.via_saiu_em ? 'saiu' : (L.via_chegou_em ? 'na_loja' : 'indo')); }
// v2.18 (decisão do Raphael, 25/11): saco que o Raphael está levando só pode ser dado como recebido depois de ele registrar a entrega.
// Com motoboy ou outra pessoa nada muda: eles não têm o app, e a loja confirma direto.
function comRaphael_(L) {
  if (L.status != 'enviado' || L.deixado_em) return false;
  var e = viaEtapa_(L);
  return e == 'saiu' ? L.via_levou == 'raphael' : (e == 'na_loja' ? false : L.levou == 'raphael');
}
function quemLevou2_(L) { return quemLevou_({ levou: L.via_levou, levou_nome: L.via_levou_nome, prestador: L.via_prestador }); }
function viaTexto_(L) {
  var n = NOME_LOJA[L.via];
  switch (viaEtapa_(L)) {
    case 'indo': return 'a caminho do ' + n + ', de passagem';
    case 'na_loja': return 'está no ' + n + ' desde ' + dataBr_(L.via_chegou_em) + ', de passagem';
    case 'saiu': return 'passou pelo ' + n + ' e saiu de lá em ' + dataBr_(L.via_saiu_em) + (quemLevou2_(L) ? ' com ' + quemLevou2_(L) : '');
  }
  return '';
}
// Quem levou (vale para a saída da origem e para a saída da loja de passagem): valida e devolve os campos, sem gravar.
function levouValida_(b) {
  var lev = String(b.levou || ''), nome = '', prest = '', frete = '';
  if (!LEVOU[lev]) throw new Error('diga quem levou a mercadoria: motoboy, Raphael ou outra pessoa');
  if (lev == 'outro') { nome = nomeLimpo_(b.nome); if (!nome) throw new Error('escreva o nome de quem levou'); }
  if (lev == 'motoboy') {
    prest = nomeLimpo_(b.prestador);
    if (!prest) throw new Error('escolha ou escreva o nome do motoboy');
    if (b.custo !== 'sim' && b.custo !== 'nao') throw new Error('diga se a entrega teve custo');
    if (b.custo == 'sim') { frete = valor_(b.valor); if (!(Number(frete) > 0)) throw new Error('digite o valor do frete'); }
  }
  return { lev: lev, nome: nome, prest: prest, frete: frete };
}
function prestGarante_(T, prest, ag) {
  var p = achaPrest_(T.prest, prest);
  if (p) return p.nome;
  T.prest.add({ id: novoId_('P'), nome: prest, pix: '', obs: '', status: 'pendente', criado_em: ag, atualizado_em: ag }); // o Raphael completa o Pix no painel
  return prest;
}
// v2.10: corrige = o Raphael, pelo painel, corrige uma saída já marcada (quem levou, data, frete) sem desfazer antes.
function saiu_(f, b, quem, corrige) {
  var T = { lotes: tabela_('Lotes'), prest: tabela_('Prestadores') }, ag = agora_();
  var L = loteDa_(T, f, b.lote, 'de', corrige ? ['romaneio', 'enviado'] : ['romaneio']);
  if (L.status == 'enviado') {
    if (L.frete_pago_em) throw new Error('o frete deste lote já foi marcado como pago; não dá para corrigir a saída');
    if (L.via_chegou_em) throw new Error('o lote já chegou ao ' + NOME_LOJA[L.via] + ', de passagem; desfaça a passagem antes de corrigir a saída');
    log_('corrige_saida', L.id + ': era saída de ' + L.enviado_em + (quemLevou_(L) ? ' com ' + quemLevou_(L) : '') + (L.frete ? ', frete ' + L.frete : ''));
  }
  var q = levouValida_(b), via = 0;
  if (b.via) { via = viaPossivel_(L.de, L.para); if (!via) throw new Error('este lote vai direto: não há loja de passagem nesta rota'); }
  var d = dataOk_(b.data, L.de_acordo_em);
  if (q.lev == 'motoboy') q.prest = prestGarante_(T, q.prest, ag);
  L.enviado_em = d; L.status = 'enviado'; L.levou = q.lev; L.levou_nome = q.nome; L.prestador = q.prest; L.frete = q.frete; L.frete_pago_em = ''; L.saiu_reg = ag + ' ' + quem; L.atualizado_em = ag;
  L.via = via || ''; limpaVia_(L); limpaDeixado_(L);
  T.lotes.mudou = true; T.lotes.grava(); if (T.prest.mudou) T.prest.grava();
}
function limpaVia_(L) { ['via_chegou_em', 'via_chegou_reg', 'via_saiu_em', 'via_saiu_reg', 'via_levou', 'via_levou_nome', 'via_prestador', 'via_frete', 'via_frete_pago_em'].forEach(function (k) { L[k] = ''; }); }
// Loja de passagem: "chegou aqui", "saiu daqui" e desfazer o último passo.
function loteVia_(T, f, id) {
  var L = T.lotes.acha(function (x) { return x.id == id; });
  if (!L || Number(L.via) != f) throw new Error('este lote não está de passagem por esta loja');
  if (L.status != 'enviado') throw new Error('este lote já está em outra etapa (' + L.status + '); atualize a página');
  return L;
}
function viaChegou_(f, b, quem) {
  var T = { lotes: tabela_('Lotes') }, ag = agora_(), L = loteVia_(T, f, b.lote);
  if (L.via_chegou_em) throw new Error('a chegada deste lote já foi registrada');
  L.via_chegou_em = dataOk_(b.data || hoje_(), L.enviado_em); L.via_chegou_reg = ag + ' ' + quem; L.atualizado_em = ag; T.lotes.mudou = true; T.lotes.grava();
}
function viaSaiu_(f, b, quem) {
  var T = { lotes: tabela_('Lotes'), prest: tabela_('Prestadores') }, ag = agora_(), L = loteVia_(T, f, b.lote);
  if (!L.via_chegou_em) throw new Error('registre primeiro que o lote chegou aqui');
  if (L.via_frete_pago_em) throw new Error('o frete deste trecho já foi marcado como pago; não dá para corrigir');
  var q = levouValida_(b), d = dataOk_(b.data || hoje_(), L.via_chegou_em);
  if (q.lev == 'motoboy') q.prest = prestGarante_(T, q.prest, ag);
  L.via_saiu_em = d; L.via_saiu_reg = ag + ' ' + quem; L.via_levou = q.lev; L.via_levou_nome = q.nome; L.via_prestador = q.prest; L.via_frete = q.frete; L.via_frete_pago_em = ''; L.atualizado_em = ag;
  T.lotes.mudou = true; T.lotes.grava(); if (T.prest.mudou) T.prest.grava();
}
function viaDesfaz_(f, b) {
  var T = { lotes: tabela_('Lotes') }, ag = agora_(), L = loteVia_(T, f, b.lote);
  if (L.via_saiu_em) {
    if (L.via_frete_pago_em) throw new Error('o frete deste trecho já foi marcado como pago; fale com o Raphael');
    log_('desfaz_passagem', L.id + ': saída do ' + NOME_LOJA[f] + ' em ' + L.via_saiu_em + (quemLevou2_(L) ? ' com ' + quemLevou2_(L) : ''));
    ['via_saiu_em', 'via_saiu_reg', 'via_levou', 'via_levou_nome', 'via_prestador', 'via_frete', 'via_frete_pago_em'].forEach(function (k) { L[k] = ''; });
  } else if (L.via_chegou_em) {
    log_('desfaz_passagem', L.id + ': chegada ao ' + NOME_LOJA[f] + ' em ' + L.via_chegou_em);
    L.via_chegou_em = ''; L.via_chegou_reg = '';
  } else throw new Error('não há passagem registrada para desfazer');
  limpaDeixado_(L); L.atualizado_em = ag; T.lotes.mudou = true; T.lotes.grava();
}
// v2.17 — Painel: "Deixei na loja" (pedido do Raphael, 25/11). O saco chegou à loja de destino e a loja ainda não confirmou.
// Não muda a etapa do lote (segue "enviado" até a loja apertar Recebido); só registra onde o saco está, quando e com quem ficou.
function limpaDeixado_(L) { L.deixado_em = ''; L.deixado_reg = ''; L.deixado_com = ''; }
function deixei_(b) {
  var t = tabela_('Lotes'), ag = agora_(), L = t.acha(function (x) { return x.id == b.lote; });
  if (!L) throw new Error('lote não encontrado');
  if (L.status != 'enviado') throw new Error(L.status == 'romaneio' ? 'este lote ainda não saiu da loja de origem' : 'este lote já está em outra etapa (' + L.status + '); atualize a página');
  if (b.desfaz) {
    if (!L.deixado_em) throw new Error('não há entrega registrada para desfazer');
    log_('desfaz_deixei', L.id + ': deixado no ' + NOME_LOJA[L.para] + ' em ' + L.deixado_em + (L.deixado_com ? ' com ' + L.deixado_com : ''));
    limpaDeixado_(L);
  } else {
    if (L.deixado_em) throw new Error('a entrega deste lote já foi registrada');
    if (Number(L.via) && !L.via_saiu_em) throw new Error('este lote passa pelo ' + NOME_LOJA[L.via] + ': registre primeiro a chegada e a saída de lá');
    L.deixado_em = dataOk_(b.data || hoje_(), L.via_saiu_em || L.enviado_em); L.deixado_reg = ag + ' painel'; L.deixado_com = nomeLimpo_(b.com);
  }
  L.atualizado_em = ag; t.mudou = true; t.grava();
}
// Painel: o Raphael dá as baixas da passagem direto (passo = chegou | saiu | desfaz).
function viaAdm_(b) {
  var L = tabela_('Lotes').acha(function (x) { return x.id == b.lote; });
  if (!L || !Number(L.via)) throw new Error('este lote não tem passagem por outra loja');
  var f = Number(L.via);
  if (b.passo == 'chegou') viaChegou_(f, b, 'painel'); else if (b.passo == 'saiu') viaSaiu_(f, b, 'painel'); else if (b.passo == 'desfaz') viaDesfaz_(f, b); else throw new Error('passo desconhecido');
}
// "Marquei errado": o lote volta para "lançado no sistema, ainda na loja" enquanto o destino não confirmou o recebimento.
function desfazSaida_(f, b) {
  var T = { lotes: tabela_('Lotes') }, ag = agora_();
  var L = loteDa_(T, f, b.lote, 'de', ['enviado']);
  if (L.frete_pago_em) throw new Error('o frete deste lote já foi marcado como pago; fale com o Raphael');
  if (L.via_chegou_em) throw new Error('o lote já chegou ao ' + NOME_LOJA[L.via] + ', de passagem; desfaça a passagem primeiro');
  log_('desfaz_saida', L.id + ': saída de ' + L.enviado_em + (quemLevou_(L) ? ' com ' + quemLevou_(L) : '') + (L.frete ? ', frete ' + L.frete : ''));
  L.status = 'romaneio'; L.enviado_em = ''; L.levou = ''; L.levou_nome = ''; L.prestador = ''; L.frete = ''; L.saiu_reg = ''; L.atualizado_em = ag; L.via = ''; limpaVia_(L); limpaDeixado_(L);
  T.lotes.mudou = true; T.lotes.grava();
}
// v2.10 — Painel: o Raphael muda direto o que a loja marcou. saiu = true marca a saída (ou corrige a que já está marcada);
// saiu = false volta o lote para "lançado no sistema, ainda na loja". Vale enquanto o destino não confirmou o recebimento.
function saidaAdm_(b) {
  var L = tabela_('Lotes').acha(function (x) { return x.id == b.lote; });
  if (!L) throw new Error('lote não encontrado');
  if (b.saiu) saiu_(Number(L.de), b, 'painel', true); else desfazSaida_(Number(L.de), { lote: L.id });
}
// v2.15 — Acerto do lote pelo romaneio (pedido do Raphael, 25/11): a rotina acusou "saída diferente" porque uma peça está no
// romaneio do sistema e não foi bipada no app. Se a peça foi no saco, a loja de origem (ou o Raphael, no painel) iguala o lote
// ao romaneio: inclui a peça que faltou ou completa a quantidade. Só sobe o lote até o romaneio; peça bipada no app que não
// está no romaneio é erro do sistema e continua no alerta. Vale enquanto o destino não confirmou o recebimento.
function acertaLote_(f, b, quem) {
  var T = { lotes: tabela_('Lotes'), itens: tabela_('Itens'), div: tabela_('Divergencias') }, ag = agora_();
  var d = T.div.acha(function (x) { return x.id == b.div; });
  if (!d || d.tipo != 'saida_diferente' || d.status == 'resolvida') throw new Error('alerta não encontrado ou já resolvido; atualize a página');
  var L = T.lotes.acha(function (x) { return x.id == d.lote; });
  if (!L) throw new Error('lote não encontrado');
  if (f && Number(L.de) != Number(f)) throw new Error('este lote não é desta loja');
  if (['romaneio', 'enviado'].indexOf(L.status) < 0) throw new Error('o destino já confirmou o recebimento deste lote; o acerto agora é com o Raphael');
  var its = consulta_(SQL_ROM_ITENS, { ROMS: '(' + Number(L.de) + ', ' + sqlTxt_(normRomaneio_(L.romaneio)) + ')' });
  if (!its.length) throw new Error('o romaneio ' + L.romaneio + ' não aparece no sistema');
  var lim = function (s) { return String(s).replace(/^0+/, ''); }, saida = {}, info = {}, app = {}, nome = {};
  its.forEach(function (x) { var k = lim(x.sku); saida[k] = (saida[k] || 0) + Number(x.q); info[k] = x; nome[k] = x.descricao ? nomeItem_(x) : k; });
  var doLote = T.itens.filtra(function (i) { return i.lote == L.id && i.status == 'lote'; });
  doLote.forEach(function (i) { var k = lim(i.sku); app[k] = (app[k] || 0) + Number(i.qtd_bipada || 0); nome[k] = nomeItem_(i); });
  var feitos = [], sobra = [];
  Object.keys(saida).sort().forEach(function (k) {
    var falta = saida[k] - (app[k] || 0); if (falta <= 0) return;
    var it = doLote.filter(function (i) { return lim(i.sku) == k; })[0], x = info[k];
    if (it) {
      it.qtd_bipada = Number(it.qtd_bipada || 0) + falta; if (Number(it.qtd) < Number(it.qtd_bipada)) it.qtd = it.qtd_bipada;
      it.obs = (it.obs ? it.obs + ' | ' : '') + 'acerto pelo romaneio ' + L.romaneio + ': +' + falta + ' (' + quem + ')'; it.atualizado_em = ag; T.itens.mudou = true;
    } else {
      T.itens.add({ id: novoId_('I'), criado_em: hoje_(), sku: String(x.sku), ref: x.ref || '', descricao: x.descricao || '', cor: x.cor || '', tamanho: x.tamanho || '', de: L.de, para: L.para, qtd: falta,
        tipo: 'acerto', motivo: 'peça do romaneio ' + L.romaneio + ' que não tinha sido bipada', status: 'lote', lote: L.id, qtd_bipada: falta, atualizado_em: ag, obs: 'incluída pelo acerto do romaneio (' + quem + ')' });
    }
    feitos.push(nome[k] + ' +' + falta);
  });
  Object.keys(app).sort().forEach(function (k) { if (app[k] > (saida[k] || 0)) sobra.push(nome[k] + ' (app ' + app[k] + ', romaneio ' + (saida[k] || 0) + ')'); });
  if (sobra.length) d.detalhe = 'Romaneio ' + L.romaneio + ': peça bipada no app que não está no romaneio do sistema: ' + sobra.join('; ') + '. O acerto é no moda UP.';
  else d.status = 'resolvida';
  d.atualizado_em = ag; T.div.mudou = true; L.atualizado_em = ag; T.lotes.mudou = true;
  log_('acerto_lote', L.id + ' romaneio ' + L.romaneio + ' (' + quem + '): ' + (feitos.join('; ') || 'nada a incluir') + (sobra.length ? ' | fica no alerta: ' + sobra.join('; ') : ''));
  if (T.itens.mudou) T.itens.grava(); T.lotes.grava(); T.div.grava();
  return feitos.length ? 'Lote acertado pelo romaneio: ' + feitos.join('; ') + '.' + (sobra.length ? ' Ainda há peça bipada que não está no romaneio: avise o Raphael.' : '') : (sobra.length ? 'Nada a incluir. Há peça bipada que não está no romaneio: o acerto é no moda UP.' : 'O lote já batia com o romaneio. Alerta fechado.');
}
// Painel: o Raphael passou na loja e levou o lote.
function peguei_(b) {
  var L = tabela_('Lotes').acha(function (x) { return x.id == b.lote; });
  if (!L) throw new Error('lote não encontrado');
  saiu_(Number(L.de), { lote: L.id, levou: 'raphael', data: b.data || hoje_(), via: b.via }, 'painel'); // v2.11: via = deixa na loja de passagem
}
// Painel: "esse eu busco" (a loja vê no lote e não chama o motoboy). Vale até o lote sair.
function busco_(b) {
  var t = tabela_('Lotes'), L = t.acha(function (x) { return x.id == b.lote; });
  if (!L) throw new Error('lote não encontrado');
  if (['separando', 'de_acordo', 'romaneio'].indexOf(L.status) < 0) throw new Error('este lote já saiu da loja');
  L.busca = b.sim ? 'sim' : ''; L.atualizado_em = agora_(); t.mudou = true; t.grava();
}
// Painel: cadastro de quem presta o serviço de entrega (nome, Pix ou conta para depósito). A loja só escolhe o nome.
function prestador_(b) {
  var t = tabela_('Prestadores'), ag = agora_(), nome = nomeLimpo_(b.nome), p = b.id ? t.acha(function (x) { return x.id == b.id; }) : null;
  if (b.id && !p) throw new Error('prestador não encontrado');
  if (!nome) throw new Error('escreva o nome do prestador');
  var outro = achaPrest_(t, nome); if (outro && outro !== p) throw new Error('já existe um prestador com esse nome');
  var pix = String(b.pix || '').trim().slice(0, 200), obs = String(b.obs || '').trim().slice(0, 300);
  if (p) {
    if (p.nome != nome) { var tl = tabela_('Lotes'); tl.linhas.forEach(function (L) { if (L.prestador == p.nome) { L.prestador = nome; tl.mudou = true; } }); if (tl.mudou) tl.grava(); }
    p.nome = nome; p.pix = pix; p.obs = obs; p.status = pix ? 'ok' : 'pendente'; p.atualizado_em = ag; t.mudou = true;
  } else t.add({ id: novoId_('P'), nome: nome, pix: pix, obs: obs, status: pix ? 'ok' : 'pendente', criado_em: ag, atualizado_em: ag });
  t.grava();
}
// Painel: baixa do frete pago (o pagamento em si é feito fora do app).
function fretePago_(b) {
  var t = tabela_('Lotes'), L = t.acha(function (x) { return x.id == b.lote; });
  if (Number(b.trecho) == 2) { // v2.11: frete do segundo trecho (saída da loja de passagem)
    if (!L || !(Number(L.via_frete) > 0)) throw new Error('lote sem frete a pagar neste trecho');
    L.via_frete_pago_em = b.desfaz ? '' : dataOk_(b.data || hoje_(), L.via_saiu_em); L.atualizado_em = agora_(); t.mudou = true; t.grava(); return;
  }
  if (!L || !(Number(L.frete) > 0)) throw new Error('lote sem frete a pagar');
  L.frete_pago_em = b.desfaz ? '' : dataOk_(b.data || hoje_(), L.enviado_em); L.atualizado_em = agora_(); t.mudou = true; t.grava();
}

// v2.18 — Painel: "A loja não recebeu: desfazer" (pedido do Raphael, 25/11: o Terraço apertou Recebido num saco que não chegou).
// Só o painel desfaz, e só enquanto o sistema não mostra a entrada do romaneio. O lote volta para "enviado" com a saída preservada.
function naoRecebeu_(b) {
  var T = { lotes: tabela_('Lotes'), div: tabela_('Divergencias') }, ag = agora_(), L = T.lotes.acha(function (x) { return x.id == b.lote; });
  if (!L) throw new Error('lote não encontrado');
  if (L.status != 'recebido') throw new Error('este lote não está como recebido (' + L.status + '); atualize a página');
  if (L.entrada_em) throw new Error('o sistema já mostra a entrada do romaneio ' + L.romaneio + ' em ' + String(L.entrada_em).slice(0, 10) + ': o saco chegou. Se a entrada está errada, o acerto é no moda UP');
  log_('desfaz_recebido', L.id + ': romaneio ' + L.romaneio + ', ' + NOME_LOJA[L.para] + ' tinha marcado recebido em ' + String(L.recebido_em).slice(0, 10) + (L.recebido_obs ? ' (' + L.recebido_obs + ')' : ''));
  L.status = 'enviado'; L.recebido_em = ''; L.recebido_obs = ''; limpaDeixado_(L); L.atualizado_em = ag; T.lotes.mudou = true;
  // o aviso "chegou diferente" deste recebimento perde o sentido
  T.div.linhas.forEach(function (d) { if (d.lote == L.id && d.tipo == 'chegou_diferente' && d.status != 'resolvida') { d.status = 'resolvida'; d.atualizado_em = ag; T.div.mudou = true; } });
  T.lotes.grava(); if (T.div.mudou) T.div.grava();
}

// ---------- Loja de destino ----------
function recebido_(f, b) {
  var T = { lotes: tabela_('Lotes'), div: tabela_('Divergencias') }, ag = agora_();
  var L = loteDa_(T, f, b.lote, 'para', ['enviado']);
  if (comRaphael_(L)) throw new Error('este saco está com o Raphael e ele ainda não registrou a entrega aqui. Se o saco já chegou, avise o Raphael');
  L.recebido_em = dataOk_(b.data, L.enviado_em); L.status = 'recebido'; L.recebido_obs = String(b.obs || '').slice(0, 1000); L.atualizado_em = ag; T.lotes.mudou = true;
  if (b.diferente) diverge_(T, L, 'chegou_diferente', NOME_LOJA[f] + ' avisou que o lote chegou diferente: ' + (String(b.obs || '').trim() || '(sem descrição)'));
  T.lotes.grava(); if (T.div.mudou) T.div.grava();
}

// Esperado solto na loja = saldo do sistema − vendas informadas − peças de lote que o sistema ainda não baixou (saco conferido ou já saiu)
// + peças recebidas sem entrada no sistema. Só lotes do app; "transf" guarda o retrato para a conferência do dia seguinte.
function contaContagem_(f, g, ven, itens, L, ate) {
  var sai = {}, ent = {}, transf = [], esp = {}, det = {};
  itens.forEach(function (i) {
    var s = String(i.sku), q = Number(i.qtd_bipada || 0), lt = i.lote ? L[i.lote] : null;
    if (i.status != 'lote' || !lt || !(q > 0) || !g[s] || g[s].x) return;
    if (Number(i.de) == f && ['de_acordo', 'romaneio', 'enviado', 'recebido'].indexOf(lt.status) >= 0 && lt.saida_ok != 'sim') { sai[s] = (sai[s] || 0) + q; transf.push({ lote: lt.id, sku: s, q: q, t: 's' }); }
    if (Number(i.para) == f && lt.status == 'recebido' && !lt.entrada_em) { ent[s] = (ent[s] || 0) + q; transf.push({ lote: lt.id, sku: s, q: q, t: 'e' }); }
  });
  // v2.31 (revisão de 07/12): o saco ainda sem romaneio conferido que já saiu no moda UP até a data do saldo não é descontado de novo
  var ja = {}; try { ja = jaNoSistema_(f, transf, L, ate); } catch (x) { log_('contagem', 'saídas no sistema não lidas (' + (x && x.message) + ')'); }
  Object.keys(g).forEach(function (s) {
    if (g[s].x) return;
    var v = Number((ven || {})[s] || 0), o = Math.max(0, Number(sai[s] || 0) - Number(ja[s] || 0)), e = Number(ent[s] || 0);
    esp[s] = Number(g[s].s) - v - o + e;
    if (v || o || e) det[s] = { sistema: Number(g[s].s), vendas: v, saiu: o, recebido: e, esperado: esp[s] };
  });
  return { esperado: esp, det: det, transf: transf };
}

// ---------- Contagem ----------
function contagem_(f, b) {
  var T = { cont: tabela_('Contagens'), itens: tabela_('Itens') };
  var c = T.cont.acha(function (x) { return x.id == b.id; });
  if (!c || Number(c.filial) != f) throw new Error('contagem não encontrada para esta loja');
  if (c.status != 'aberta') throw new Error('esta contagem já foi registrada');
  // v2.32.2 (Raphael, 08/12: "se esta peça não existe no cadastro não faz sentido colocar ela em uma conferência de estoque"):
  // etiqueta de outro produto só entra se o código existe no cadastro; sem cadastro (ou consulta que falhou) fica de fora.
  var outrosCad = [];
  (b.outros || []).slice(0, 200).forEach(function (cod) {
    var p = null; try { p = produto_(cod); } catch (e) { log_('contagem', 'código ' + cod + ' não conferido no cadastro (' + (e && e.message) + '); ficou de fora'); }
    if (p && p.achou) outrosCad.push(p);
  });
  b.outros = outrosCad;
  if (!b.bipado && !outrosCad.length) throw new Error('falta a segunda etapa: bipar as etiquetas');
  // v2.31.1 (palavras dele, 07/12: "a contagem de estoque é obrigatório fazer os dois passos"): peça contada e nenhuma etiqueta
  // bipada não registra. A página antiga mandava bipado = {} e passava.
  var somaB_ = function (o) { return Object.keys(o || {}).reduce(function (t, k) { return t + Math.max(0, Math.floor(Number(o[k]) || 0)); }, 0); };
  if (somaB_(b.fisico) > 0 && somaB_(b.bipado) + (b.outros || []).length == 0) throw new Error('falta a segunda etapa: bipar as etiquetas das peças contadas');
  var g = JSON.parse(c.grade || '{}'), fis = {}, bip = {};
  Object.keys(g).forEach(function (s) {
    if (g[s].x) return;
    fis[s] = Math.max(0, Math.floor(Number((b.fisico || {})[s] || 0)));
    var e = Math.max(0, Math.floor(Number((b.bipado || {})[s] || 0))); if (e) bip[s] = e;
  });
  // etiquetas de outros produtos bipadas na contagem (sinal de etiqueta trocada)
  outrosCad.forEach(function (p) {
    var k = p.sku;
    bip[k] = (bip[k] || 0) + 1;
    if (!g[k]) g[k] = { d: p.descricao, c: p.cor, t: p.tamanho, s: 0, x: 1, r: p.ref };
  });
  // v2.5 (Raphael, 21/11): o batimento é feito na hora. O saldo é o da última carga; dele saem as vendas que a loja informa (depois
  // da data do saldo até agora) e as peças de lote do app que não estão soltas na loja (em saco já conferido ou já saíram) e o sistema
  // ainda não baixou; entram as peças marcadas como recebidas que ainda não têm entrada no sistema. A loja não abre saco.
  var P = params_();
  var dSaldo = P.ULTIMO_DIA ? dataSaldo_(f, P) : ''; // v2.29: na franquia, não passa da carga da própria loja
  if (dSaldo && dSaldo > String(c.sistema_data || '')) {
    try {
      var gn = gradeContagem_(f, c.ref, c.etapa == 'cor' ? c.cor : '', dSaldo);
      Object.keys(gn).forEach(function (s) { if (g[s] && !g[s].x) g[s].s = gn[s].s; });
      c.sistema_data = dSaldo;
    } catch (e) { log_('contagem', c.id + ': saldo da última carga não lido (' + (e && e.message) + '); usei o de ' + c.sistema_data); }
  }
  var ven = {}, respondeu = b.vendeu === 'sim' || b.vendeu === 'nao';
  if (b.vendeu === 'sim') Object.keys(g).forEach(function (s) { var v = Math.max(0, Math.floor(Number((b.vendas || {})[s] || 0))); if (v && !g[s].x) ven[s] = v; });
  if (b.vendeu === 'sim' && !Object.keys(ven).length) throw new Error('marque quantas peças vendeu de cada tamanho, ou responda que não vendeu');
  var ct = contaContagem_(f, g, ven, T.itens.linhas, porId_(tabela_('Lotes').linhas), c.sistema_data);
  c.info = JSON.stringify({ vendeu: respondeu ? b.vendeu : '', vendas: ven, transf: ct.transf, esp: ct.esperado, det: ct.det });
  c.grade = JSON.stringify(g); c.fisico = JSON.stringify(fis); c.bipado = JSON.stringify(bip); c.contada_em = agora_(); c.atualizado_em = c.contada_em; T.cont.mudou = true;
  var a = avaliaContagem_(fis, ct.esperado);
  a.conta = ct.det; a.saldo_data = c.sistema_data;
  if (a.fecha) { a.referencia = 'saldo de ' + c.sistema_data + (respondeu ? ', vendas informadas pela loja' : '') + ' e transferências em andamento'; fechaContagem_(T, c, a, somaDias_(hoje_(), -1)); }
  else c.status = 'conferir'; // a rotina compara também com o saldo do fim do dia, depois das vendas
  T.cont.grava();
  var sh = plan_().getSheetByName('Bipagens'), ag = agora_();
  (b.bip || []).slice(0, 500).forEach(function (x) { sh.appendRow([ag, '', c.id, String(x.c || ''), String(x.sku || ''), String(x.r || '')]); });
  return 'Contagem registrada. Obrigado!';
}

// ===== 60_painel.gs =====
// Painel do Raphael: parâmetros, atrasos, divergências (lista de cobrança à Alterdata), contagens, fila por rota (com a categoria
// de prioridade), lotes, rupturas do dia (lista de compra), remontagem dos lotes (simular e aplicar) e alertas.

function painel_() {
  var P = params_(), hoje = hoje_();
  var itens = tabela_('Itens').linhas, lotes = tabela_('Lotes').linhas, cont = tabela_('Contagens').linhas, div = tabela_('Divergencias').linhas;
  var parametros = tabela_('Parametros').linhas.map(function (l) { return { chave: l.chave, valor: l.valor, obs: l.obs }; });

  var atrasos = [];
  lotes.forEach(function (L) {
    var rota = NOME_LOJA[L.de] + ' → ' + NOME_LOJA[L.para], d;
    if (L.status == 'separando' && (d = diasEntre_(L.liberado_em, hoje)) > P.PRAZO_SEPARAR) atrasos.push({ tipo: 'Separação', rota: rota, lote: L.id, dias: d, detalhe: 'liberado em ' + L.liberado_em });
    if (L.status == 'de_acordo' && (d = diasEntre_(String(L.de_acordo_em).slice(0, 10), hoje)) > P.PRAZO_SEPARAR) atrasos.push({ tipo: 'Lançamento no sistema', rota: rota, lote: L.id, dias: d, detalhe: 'conferido em ' + String(L.de_acordo_em).slice(0, 10) + ', sem romaneio' });
    if (L.status == 'romaneio' && (d = diasEntre_(String(L.romaneio_em || L.de_acordo_em).slice(0, 10), hoje)) > P.PRAZO_SAIDA) atrasos.push({ tipo: 'Saída da loja', rota: rota, lote: L.id, dias: d, detalhe: 'romaneio ' + L.romaneio + ', lançado em ' + String(L.romaneio_em || L.de_acordo_em).slice(0, 10) + ' e ainda na loja' + (L.busca == 'sim' ? ' (o Raphael busca)' : '') });
    var tr = rotaGoiania_(L.de, L.para) ? P.TRANSITO_GO : P.TRANSITO_TERR;
    if (L.status == 'enviado' && L.deixado_em) { // v2.17: o saco já está na loja de destino; o que atrasa é a loja confirmar
      if ((d = diasEntre_(L.deixado_em, hoje)) > P.PRAZO_CONFIRMAR) atrasos.push({ tipo: 'Confirmação do recebimento', rota: rota, lote: L.id, dias: d, detalhe: 'romaneio ' + L.romaneio + ', deixado no ' + NOME_LOJA[L.para] + ' em ' + L.deixado_em + (L.deixado_com ? ' com ' + L.deixado_com : '') + '; a loja não confirmou' });
    } else if (L.status == 'enviado' && (d = diasEntre_(L.enviado_em, hoje)) > tr) atrasos.push({ tipo: 'Recebimento', rota: rota, lote: L.id, dias: d, detalhe: 'romaneio ' + L.romaneio + ', saiu em ' + L.enviado_em + (quemLevou_(L) ? ' com ' + quemLevou_(L) : '') + (viaTexto_(L) ? ' · ' + viaTexto_(L) : '') });
  });
  var lig = lojasLigadas_(P); // v2.28: loja desligada não acumula pendência no painel
  cont.forEach(function (c) {
    var d;
    if (!lig[Number(c.filial)]) return;
    if (['preparar', 'aberta'].indexOf(c.status) >= 0 && (d = diasEntre_(String(c.aberta_em).slice(0, 10), hoje)) > P.PRAZO_CONTAGEM)
      atrasos.push({ tipo: 'Contagem', rota: NOME_LOJA[c.filial], lote: c.id, dias: d, detalhe: 'ref ' + c.ref + (c.cor ? ' ' + c.cor : ' (referência inteira)') });
  });
  // v2.19: mesma ordem da tela "Hoje" da loja — o tipo primeiro (o que libera mercadoria para vender), depois o mais antigo.
  var ORD_ATRASO = { 'Confirmação do recebimento': 1, 'Recebimento': 1, 'Saída da loja': 2, 'Lançamento no sistema': 3, 'Separação': 4, 'Contagem': 5 };
  atrasos.forEach(function (a) { a.loja = a.tipo == 'Contagem' ? a.rota : (ORD_ATRASO[a.tipo] == 1 ? a.rota.split(' → ')[1] : a.rota.split(' → ')[0]); }); // de quem depende
  atrasos.sort(function (a, b) { return (ORD_ATRASO[a.tipo] || 9) - (ORD_ATRASO[b.tipo] || 9) || b.dias - a.dias; });

  var rotas = {};
  itens.forEach(function (i) {
    if (i.status != 'acumulando') return;
    var k = i.de + '>' + i.para, c = lePrioridade_(i.prio).categoria || 'normal';
    if (!rotas[k]) rotas[k] = { rota: NOME_LOJA[i.de] + ' → ' + NOME_LOJA[i.para], pecas: 0, itens: 0, lote: tamanhoLote_(i.de, i.para, P), desde: i.criado_em, normal: 0, isolado: 0, parado: 0, grade: 0 };
    rotas[k].pecas += Number(i.qtd); rotas[k].itens++; if (i.criado_em < rotas[k].desde) rotas[k].desde = i.criado_em;
    if (i.tipo == 'grade') rotas[k].grade += Number(i.qtd);
    rotas[k][c == 'tamanho isolado' ? 'isolado' : c] += Number(i.qtd);
  });

  var lim = somaDias_(hoje, -30);
  var pecasLote = function (L) { return itens.reduce(function (s, i) { return s + (i.lote == L.id && (i.status == 'lote' || i.status == 'concluido') ? (Number(i.qtd_bipada) || Number(i.qtd)) : 0); }, 0); };
  // v2.5 — Retirada: o que está pronto em cada loja para sair (lançado no sistema) e o que ainda falta lançar. Baixa lote a lote.
  var retirada = lotes.filter(function (L) { return ['de_acordo', 'romaneio'].indexOf(L.status) >= 0; }).map(function (L) {
    var desde = String(L.status == 'romaneio' ? (L.romaneio_em || L.de_acordo_em) : L.de_acordo_em).slice(0, 10);
    return { id: L.id, de: Number(L.de), deNome: NOME_LOJA[L.de], paraNome: NOME_LOJA[L.para], pronto: L.status == 'romaneio', romaneio: L.romaneio, desde: desde, dias: diasEntre_(desde, hoje), pecas: pecasLote(L), busca: L.busca == 'sim', via: viaPossivel_(L.de, L.para), viaNome: NOME_LOJA[viaPossivel_(L.de, L.para)] || '' };
  }).sort(function (a, b) { return (a.deNome + a.paraNome + a.desde) < (b.deNome + b.paraNome + b.desde) ? -1 : 1; });
  // v2.10 — o que já saiu e ainda não foi confirmado pelo destino: o Raphael pode desfazer ou corrigir a saída pelo painel.
  var aCaminho = lotes.filter(function (L) { return L.status == 'enviado'; }).map(function (L) {
    return { id: L.id, deNome: NOME_LOJA[L.de], paraNome: NOME_LOJA[L.para], romaneio: L.romaneio, enviado_em: L.enviado_em, dias: diasEntre_(L.enviado_em, hoje), levou: quemLevou_(L), lev: L.levou || '', nome: L.levou_nome || '', prestador: L.prestador || '',
      frete: Number(L.frete) || 0, pago: !!L.frete_pago_em, pecas: pecasLote(L), reg: / painel$/.test(String(L.saiu_reg || '')) ? 'painel' : 'loja' ,
      viaOk: viaPossivel_(L.de, L.para), viaOkNome: NOME_LOJA[viaPossivel_(L.de, L.para)] || '', via: Number(L.via) || 0, viaNome: NOME_LOJA[L.via] || '', viaEtapa: viaEtapa_(L), viaTexto: viaTexto_(L),
      lev2: L.via_levou || '', nome2: L.via_levou_nome || '', prestador2: L.via_prestador || '', frete2: Number(L.via_frete) || 0, pago2: !!L.via_frete_pago_em, via_chegou_em: L.via_chegou_em || '', via_saiu_em: L.via_saiu_em || '',
      deixado_em: L.deixado_em || '', deixado_com: L.deixado_com || '', deixado_dias: L.deixado_em ? diasEntre_(L.deixado_em, hoje) : 0 }; // v2.17
  }).sort(function (a, b) { return (a.deNome + a.enviado_em) < (b.deNome + b.enviado_em) ? -1 : 1; });
  // v2.17 — a loja confirmou que chegou e o sistema ainda não mostra a entrada (a rotina valida a entrada e encerra o lote).
  var noDestino = lotes.filter(function (L) { return L.status == 'recebido'; }).map(function (L) {
    var q = String(L.recebido_em || '').slice(0, 10);
    return { id: L.id, deNome: NOME_LOJA[L.de], paraNome: NOME_LOJA[L.para], romaneio: L.romaneio, recebido_em: q, dias: q ? diasEntre_(q, hoje) : 0, pecas: pecasLote(L), desfaz: !L.entrada_em };
  }).sort(function (a, b) { return (a.paraNome + a.recebido_em) < (b.paraNome + b.recebido_em) ? -1 : 1; });
  var prest = tabela_('Prestadores').linhas, pixDe = {};
  prest.forEach(function (x) { pixDe[x.nome] = x.pix; });
  var fretes = [];
  lotes.forEach(function (L) {
    if (Number(L.frete) > 0 && (!L.frete_pago_em || String(L.frete_pago_em) >= lim))
      fretes.push({ lote: L.id, trecho: 1, rota: NOME_LOJA[L.de] + ' → ' + NOME_LOJA[Number(L.via) || L.para] + (Number(L.via) ? ' (segue para ' + NOME_LOJA[L.para] + ')' : ''), romaneio: L.romaneio, saiu: L.enviado_em, prestador: L.prestador, valor: Number(L.frete), pix: pixDe[L.prestador] || '', pago_em: L.frete_pago_em || '' });
    if (Number(L.via_frete) > 0 && (!L.via_frete_pago_em || String(L.via_frete_pago_em) >= lim)) // v2.11: segundo trecho
      fretes.push({ lote: L.id, trecho: 2, rota: NOME_LOJA[L.via] + ' → ' + NOME_LOJA[L.para] + ' (veio do ' + NOME_LOJA[L.de] + ')', romaneio: L.romaneio, saiu: L.via_saiu_em, prestador: L.via_prestador, valor: Number(L.via_frete), pix: pixDe[L.via_prestador] || '', pago_em: L.via_frete_pago_em || '' });
  });
  fretes.sort(function (a, b) { return (a.pago_em ? 1 : 0) - (b.pago_em ? 1 : 0) || (a.saiu < b.saiu ? -1 : 1); });
  var lotesV = lotes.filter(function (L) { return ['validado', 'cancelado'].indexOf(L.status) < 0 || String(L.atualizado_em).slice(0, 10) >= lim; }).map(function (L) {
    var its = itens.filter(function (i) { return i.lote == L.id; });
    return { id: L.id, rota: NOME_LOJA[L.de] + ' → ' + NOME_LOJA[L.para], status: L.status, liberado_em: L.liberado_em, motivo: L.motivo, romaneio: L.romaneio, enviado_em: L.enviado_em, levou: quemLevou_(L), recebido_em: L.recebido_em, entrada_em: L.entrada_em,
      pecas: its.reduce(function (s, i) { return s + Number(i.status == 'lote' || i.status == 'concluido' ? (Number(i.qtd_bipada) || Number(i.qtd)) : 0); }, 0),
      nao_encontradas: its.reduce(function (s, i) { return s + Number(i.qtd_nao_encontrada || 0); }, 0) };
  }).sort(function (a, b) { return a.liberado_em < b.liberado_em ? 1 : -1; });

  var limR = somaDias_(hoje, -7), rup = tabela_('Rupturas').linhas; // retrato do dia (a rotina substitui a aba toda noite)
  var log = tabela_('Log').linhas.slice(-15).reverse();
  var reserv = tabela_('Reservadas').linhas;
  return {
    painel: {
      hoje: hoje, parametros: parametros, atrasos: atrasos,
      rede: redeResumo_(cont, hoje), acomp: acomp_(cont, hoje, P),
      fornecedores: fluxoPainel_(fornPainel_(P), P), // v2.8: estoque do fornecedor; v2.12: pedidos; v2.26: fluxo da MX (só aqui)
      minimos: FORN.length ? gradeResumo_() : null, // v2.25: mínimo de reposição por loja (importado)
      seguradas: tabela_('Seguradas').linhas.filter(function (l) { return l.status == 'segurando'; }).map(function (l) { return { loja: NOME_LOJA[l.filial] || l.filial, sku: l.sku, produto: l.produto, nota: l.nota, emissao: l.emissao, venda_ano: Number(l.venda_ano), giro: l.giro, dias: Number(l.dias), ate: l.ate, desde: l.desde }; }), // v2.31
      lojasChave: lojasChave_(P), bloq: bloqResumo_(P), // v2.28: lojas ligadas e desligadas; não transferir por exceção
      retirada: retirada, aCaminho: aCaminho, noDestino: noDestino, atividade: atividade_(lotes, cont, hoje, pecasLote), fretes: fretes, fretesAberto: fretes.reduce(function (s, x) { return s + (x.pago_em ? 0 : x.valor); }, 0),
      prestadores: prest.map(function (x) { return { id: x.id, nome: x.nome, pix: x.pix, obs: x.obs, status: x.status }; }).sort(function (a, b) { return a.nome < b.nome ? -1 : 1; }),
      divergencias: div.filter(function (d) { return d.status == 'aberta' || d.status == 'cobrada'; }).map(function (d) { return { id: d.id, quando: d.quando, tipo: d.tipo, rota: NOME_LOJA[d.de] + ' → ' + NOME_LOJA[d.para], romaneio: d.romaneio, detalhe: d.detalhe, status: d.status,
        acerta: d.tipo == 'saida_diferente' && lotes.some(function (L) { return L.id == d.lote && ['romaneio', 'enviado'].indexOf(L.status) >= 0; }) }; }), // v2.15
      foraDoApp: div.filter(function (d) { return d.tipo == 'fora_do_app' && (d.status == 'info' || String(d.quando).slice(0, 10) >= lim); }).map(function (d) { return (d.status == 'info' ? 'Sem entrada ainda · ' : 'Entrada lançada · ') + d.detalhe; }),
      contagens: cont.filter(function (c) { return ['ajustada', 'sem_diferenca', 'nao_fechou', 'venda_confirmada', 'venda_nao_confirmada'].indexOf(c.status) < 0 || String(c.atualizado_em).slice(0, 10) >= limR; }).map(function (c) {
        return { id: c.id, loja: NOME_LOJA[c.filial], desligada: !lig[Number(c.filial)], ref: c.ref, cor: c.cor, etapa: c.etapa, origem: c.origem, status: c.status, aberta_em: c.aberta_em, contada_em: c.contada_em, aviso: c.aviso || '', propria: [43, 45, 1097].indexOf(Number(c.filial)) >= 0, resultado: c.resultado ? JSON.parse(c.resultado) : null, grade: c.grade ? JSON.parse(c.grade) : {}, info: c.info ? JSON.parse(c.info) : null };
      }),
      negativos: [43, 1097, 45].map(function (f) { return { loja: NOME_LOJA[f], abertas: cont.filter(function (c) { return c.origem == 'negativo' && Number(c.filial) == f && ['preparar', 'aberta'].indexOf(c.status) >= 0; }).length,
        ajuste: cont.filter(function (c) { return c.origem == 'negativo' && Number(c.filial) == f && c.status == 'ajuste_pendente'; }).length }; }),
      acumulando: Object.keys(rotas).map(function (k) { return rotas[k]; }),
      lotes: lotesV,
      rupturas: { total: rup.length, data: rup.length ? rup[0].data : '', porLoja: [43, 1097, 45].map(function (f) { return { loja: NOME_LOJA[f], n: rup.filter(function (r) { return Number(r.para) == f; }).length }; }),
        lista: rup.slice().sort(function (a, b) { return Number(b.venda_rede || 0) - Number(a.venda_rede || 0); }).slice(0, 150) },
      planilha: 'https://docs.google.com/spreadsheets/d/' + PropertiesService.getScriptProperties().getProperty('SHEET_ID'),
      alertas: completaAlertas_(tabela_('Alertas').linhas.filter(function (a) { return a.tipo != 'descartado'; })), // v2.28: o descartado fica guardado e não aparece
      // v2.27: alerta antigo sem o nome do produto
      reservadas: { linhas: reserv.length, atualizado: reserv.reduce(function (m, r) { return String(r.atualizado_em) > m ? String(r.atualizado_em) : m; }, '') },
      log: log
    }
  };
}

function param_(chave, valor) {
  var def = PARAMS_PADRAO.filter(function (p) { return p[0] == chave; })[0];
  if (!def) throw new Error('parâmetro desconhecido');
  valor = String(valor == null ? '' : valor).trim();
  if (PARAMS_NUM.indexOf(chave) >= 0) {
    if (!/^\d+$/.test(valor)) throw new Error(chave + ': use um número inteiro');
    if (chave == 'JANELA_COB' && Number(valor) < 7) throw new Error('janela mínima de 7 dias');
    if (['LOTE_GO', 'LOTE_TERR', 'LIMITE_MOV'].indexOf(chave) >= 0 && Number(valor) < 1) throw new Error(chave + ': mínimo 1');
  }
  if (chave == 'LOJAS_LIGADAS') valor = valor.split(/[\s,;]+/).filter(String).map(function (x) { if (!/^\d+$/.test(x)) throw new Error('LOJAS_LIGADAS: números das filiais separados por vírgula'); return String(Number(x)); }).filter(function (x, i, l) { return l.indexOf(x) == i; }).join(','); // v2.28
  if (chave == 'BLOQ_TRANSF') valor = bloqNormaliza_(valor); // v2.28
  if (['GATILHO_ATIVO', 'GRADE_ATIVO', 'REPOSICAO_GRADE', 'PEDIDO_COLECAO', 'NOTAS_CHEGOU', 'ROMANEIO_UNICO', 'HISTORICO_PEDIDO', 'CONTAGEM_FRANQ', 'PEDE_CONT_DONA', 'FOTOS_TODAS', 'NOTAS_A_CHEGAR', 'NOTA_SEGURA'].indexOf(chave) >= 0 && ['sim', 'nao'].indexOf(valor) < 0) throw new Error(chave + ': sim ou nao');
  if (chave == 'JANELA_GRADE' && Number(valor) < 30) throw new Error('janela da grade: mínimo de 30 dias');
  if (chave == 'CNPJ_LOJAS') valor = Object.keys(cnpjLojas_(valor)).map(function (c) { return c + '=' + cnpjLojas_(valor)[c]; }).join('; '); // v2.30
  if (chave == 'CARGA_HORA' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) throw new Error('CARGA_HORA: hora HH:MM'); // v2.28.1
  if (chave == 'CARGA_HORA_DOM' && valor && !/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) throw new Error('CARGA_HORA_DOM: hora HH:MM, ou vazio'); // v2.31
  if (['NOTA_GIRO_CORTE', 'NOTA_DIAS_ALTO', 'NOTA_DIAS_BAIXO'].indexOf(chave) >= 0 && valor && !/^\d+$/.test(valor)) throw new Error(chave + ': número inteiro, ou vazio'); // v2.31
  if (['INICIO', 'ULTIMO_DIA'].indexOf(chave) >= 0 && valor && !/^\d{4}-\d{2}-\d{2}$/.test(valor)) throw new Error(chave + ': data AAAA-MM-DD');
  gravaParam_(chave, valor);
  log_('param', chave + ' = ' + valor);
}
function marcaContagem_(id, st) {
  var t = tabela_('Contagens'), c = t.acha(function (x) { return x.id == id; });
  if (!c) throw new Error('contagem não encontrada');
  c.status = st; c.atualizado_em = agora_(); t.mudou = true; t.grava();
}
function marcaDivergencia_(id, st) {
  if (['aberta', 'cobrada', 'resolvida'].indexOf(st) < 0) throw new Error('status inválido');
  var t = tabela_('Divergencias'), d = t.acha(function (x) { return x.id == id; });
  if (!d) throw new Error('divergência não encontrada');
  d.status = st; d.atualizado_em = agora_(); t.mudou = true; t.grava();
}

// v2.10 — O que cada loja fez (pedido do Raphael, 22/11): linha do tempo dos últimos 7 dias por loja, montada do que o app já
// grava (lote conferido, lançado no sistema, saída, recebimento, contagem), mais o que está parado esperando a loja.
var RES_CONT = { conferir: 'aguardando a conferência com o sistema', ajuste_pendente: 'não bateu, ajuste a lançar', sem_diferenca: 'bateu', ajustada: 'ajuste lançado e conferido', nao_fechou: 'não fechou, conta de novo' };
function atividade_(lotes, cont, hoje, pecasLote) {
  var de = somaDias_(hoje, -6), ev = {};
  var poe = function (f, q, t) { q = String(q || ''); if (!q || q.slice(0, 10) < de) return; f = Number(f); (ev[f] = ev[f] || []).push({ quando: q, texto: t }); };
  lotes.forEach(function (L) {
    var a = NOME_LOJA[L.para], o = NOME_LOJA[L.de], rm = L.romaneio ? ' (romaneio ' + L.romaneio + ')' : '';
    if (L.status != 'cancelado') poe(L.de, L.de_acordo_em, 'Conferiu o lote para ' + a + ': ' + pecasLote(L) + ' peças');
    poe(L.de, L.romaneio_em, 'Lançou no sistema o lote para ' + a + rm);
    if (L.enviado_em) {
      var reg = String(L.saiu_reg || '');
      poe(L.de, reg.slice(0, 19) || L.enviado_em, 'Saída para ' + a + rm + (quemLevou_(L) ? ', com ' + quemLevou_(L) : '') + (Number(L.via) ? ', passando pelo ' + NOME_LOJA[L.via] : '') + (reg && reg.slice(0, 10) != String(L.enviado_em) ? ', saída em ' + dataBr_(L.enviado_em) : '') + (/ painel$/.test(reg) ? ' · baixa dada por você no painel' : ''));
    }
    if (Number(L.via) && L.via_chegou_em) poe(L.via, String(L.via_chegou_reg || '').slice(0, 19) || L.via_chegou_em, 'De passagem: chegou o lote ' + o + ' → ' + a + rm + (/ painel$/.test(String(L.via_chegou_reg || '')) ? ' · baixa dada por você no painel' : ''));
    if (Number(L.via) && L.via_saiu_em) poe(L.via, String(L.via_saiu_reg || '').slice(0, 19) || L.via_saiu_em, 'De passagem: saiu o lote para ' + a + rm + (quemLevou2_(L) ? ', com ' + quemLevou2_(L) : '') + (/ painel$/.test(String(L.via_saiu_reg || '')) ? ' · baixa dada por você no painel' : ''));
    if (L.recebido_em) poe(L.para, L.recebido_em, 'Recebeu o lote do ' + o + rm + (L.recebido_obs ? ': ' + String(L.recebido_obs).slice(0, 140) : ''));
  });
  cont.forEach(function (c) {
    if (c.etapa == 'venda' || !c.contada_em) return;
    poe(c.filial, c.contada_em, 'Contou ' + c.ref + (c.cor ? ' ' + c.cor : '') + ': ' + (RES_CONT[c.status] || c.status));
  });
  var rede = typeof REDE == 'undefined' ? [] : REDE.map(function (x) { return Number(x.filial); });
  return [43, 1097, 45].concat(rede).map(function (f) {
    var e = (ev[f] || []).sort(function (x, y) { return x.quando < y.quando ? 1 : -1; }), n = function (st, campo) { return lotes.filter(function (L) { return L.status == st && Number(L[campo]) == f; }).length; };
    return { filial: f, nome: NOME_LOJA[f], propria: rede.indexOf(f) < 0, ultima: e.length ? e[0].quando : '', hoje: e.filter(function (x) { return x.quando.slice(0, 10) == hoje; }).length, semana: e.length,
      pend: { conferir: n('separando', 'de'), lancar: n('de_acordo', 'de'), sair: n('romaneio', 'de'), receber: n('enviado', 'para'),
        passagem: lotes.filter(function (L) { return L.status == 'enviado' && Number(L.via) == f && !L.via_saiu_em; }).length,
        contar: cont.filter(function (c) { return Number(c.filial) == f && (c.status == 'aberta' || c.status == 'preparar'); }).length },
      eventos: e.slice(0, 40) };
  });
}

// ===== 70_rede.gs =====
// Lojas da rede no modo "só contagem" (v2.6, pedido do Raphael em 21/11): cada loja tem um bipador (link da loja, só a aba Contar)
// e um painel do franqueado (só a loja dele). A fila de contagem sai do banco na prioridade definida em SQL_FILA_REDE. O ajuste é
// lançado no sistema da loja por quem cuida dela; o app registra a contagem, mostra a lista de ajuste e confere depois no kardex.
// Não há transferência do app nessas lojas: o batimento usa o saldo da última carga e as vendas informadas pelas boletas.

var MOTIVO_FILA = { 1: 'Ficou negativa na última carga', 2: 'Negativa e a cor vende', 3: 'Saldo parado em cor que vende: pode não existir na loja', 4: 'Negativa, sem venda recente', 5: 'Parada há mais de 12 meses' };
var PARADA_DIAS = 3;   // sem venda nem movimento no banco há mais que isso = carga parada: a loja não conta contra saldo velho
var LIVRE_MAX = 20;    // contagens abertas pela própria loja ao mesmo tempo

function redeDe_(f) { return tabela_('Rede').acha(function (x) { return Number(x.filial) == Number(f); }) || { filial: f, nome: NOME_LOJA[f], carga_ate: '', resumo: '' }; }
function paradaRede_(r, hoje) { return !r.carga_ate || diasEntre_(r.carga_ate, somaDias_(hoje, -1)) > PARADA_DIAS; }
function ocupadaCont_(T, f, ref, cor, ontem) {
  var ativas = ['preparar', 'aberta', 'conferir', 'ajuste_pendente'];
  return T.cont.linhas.some(function (c) {
    return Number(c.filial) == f && String(c.ref) == ref && (c.etapa == 'referencia' || String(c.cor) == cor)
      && (ativas.indexOf(c.status) >= 0 || c.status == 'ajustada' && String(c.atualizado_em).slice(0, 10) > ontem);
  });
}

// Rotina própria (gatilho às 6h, separado da rotina das lojas próprias para não disputar o tempo de execução).
function rotinaRede() {
  QUEM_ = 'rotina'; // v2.29
  try { return comTrava_(function () { return rodarRede_(hoje_()); }); }
  catch (e) { log_('erro rede', e && e.stack || e); alerta_('erro', 'rede', 'A rotina de contagem das lojas da rede falhou: ' + (e && e.message || e)); throw e; }
}
function rodarRede_(hoje) {
  garanteAbas_();
  var res = { hoje: hoje, lojas: REDE_IDS.length, paradas: [], fila: 0, abertas: 0 };
  if (!REDE_IDS.length) return res;
  var P = params_(), ontem = somaDias_(hoje, -1), ag = agora_(), val = function (l) { return l.map(function (f) { return '(' + Number(f) + ')'; }).join(', '); };
  var carga = {};
  consulta_(SQL_CARGA_REDE, { FS: val(REDE_IDS) }).forEach(function (r) { carga[Number(r.filial)] = [r.vendas ? String(r.vendas) : '', r.kardex ? String(r.kardex) : ''].sort().pop(); });
  var lig = lojasLigadas_(P); // v2.28: loja desligada não entra na fila nem abre contagem
  var ativos = REDE_IDS.filter(function (f) { return lig[f] && carga[f] && diasEntre_(carga[f], ontem) <= PARADA_DIAS; });
  var fila = ativos.length ? consulta_(SQL_FILA_REDE, { FS: val(ativos), ATE: ontem, DJAN: somaDias_(ontem, -P.JANELA_COB), D365: somaDias_(ontem, -365), DCAM: somaDias_(ontem, -P.CAMINHO_MAX) }) : [];
  fila.sort(function (a, b) { return Number(a.filial) - Number(b.filial) || Number(a.ordem) - Number(b.ordem); });
  var tf = tabela_('Fila'), resumo = {};
  tf.linhas = [];
  fila.forEach(function (r) {
    var f = Number(r.filial);
    resumo[f] = { c1: Number(r.n1), c2: Number(r.n2), c3: Number(r.n3), c4: Number(r.n4), c5: Number(r.n5) };
    tf.add({ filial: f, ordem: Number(r.ordem), ref: String(r.ref), cor: String(r.cor), descricao: String(r.descricao), classe: Number(r.classe), motivo: MOTIVO_FILA[Number(r.classe)], skus: Number(r.skus), venda_cor: Number(r.v_cor), atualizado_em: ag, caminho: Number(r.caminho) ? 'sim' : '' });
  });
  tf.mudou = true; tf.grava();
  var tr = tabela_('Rede');
  tr.linhas = REDE.map(function (x) {
    var f = Number(x.filial), parada = ativos.indexOf(f) < 0;
    if (!lig[f]) return { filial: f, nome: x.nome, carga_ate: carga[f] || '', resumo: JSON.stringify({ desligada: true }), atualizado_em: ag };
    if (parada) res.paradas.push(x.nome + (carga[f] ? ' (até ' + carga[f] + ')' : ' (sem dados)'));
    return { filial: f, nome: x.nome, carga_ate: carga[f] || '', resumo: JSON.stringify(parada ? { parada: true } : (resumo[f] || { c1: 0, c2: 0, c3: 0, c4: 0, c5: 0 })), atualizado_em: ag };
  });
  tr.mudou = true; tr.grava();
  res.fila = fila.length;
  // Abre as contagens automáticas: até CONTA_REDE_DIA abertas por loja, na ordem da fila.
  var T = { cont: tabela_('Contagens') };
  if (P.CONTA_REDE_DIA > 0) ativos.forEach(function (f) {
    var vagas = P.CONTA_REDE_DIA - T.cont.filtra(function (c) { return Number(c.filial) == f && ['negativo', 'fantasma'].indexOf(c.origem) >= 0 && ['preparar', 'aberta'].indexOf(c.status) >= 0; }).length;
    fila.forEach(function (r) {
      if (Number(r.filial) != f || !(vagas > 0) || ocupadaCont_(T, f, String(r.ref), String(r.cor), ontem)) return;
      abreContagem_(T, f, String(r.ref), String(r.cor), 'cor', Number(r.classe) == 3 || Number(r.classe) == 5 ? 'fantasma' : 'negativo', carga[f] && carga[f] < ontem ? carga[f] : ontem /* v2.29: saldo da carga da própria loja */, Number(r.caminho) ? AVISO_CAMINHO : ''); vagas--; res.abertas++;
    });
  });
  // contagens que ficaram "preparar" (grade não lida na hora) tentam de novo
  T.cont.linhas.forEach(function (c) {
    if (c.status != 'preparar' || !ehRede_(c.filial) || !lig[Number(c.filial)]) return;
    var dc = carga[Number(c.filial)] && carga[Number(c.filial)] < ontem ? carga[Number(c.filial)] : ontem; // v2.29
    try { c.grade = JSON.stringify(gradeContagem_(Number(c.filial), c.ref, c.etapa == 'cor' ? c.cor : '', dc)); c.sistema_data = dc; c.status = 'aberta'; T.cont.mudou = true; } catch (e) { }
  });
  if (T.cont.mudou) T.cont.grava();
  if (res.paradas.length) alerta_('carga', 'rede', 'Lojas da rede com a carga parada (sem contagem até a carga voltar): ' + res.paradas.join('; ') + '.'); else limpaAlerta_('carga', 'rede');
  limpaAlerta_('erro', 'rede');
  log_('rotina rede', JSON.stringify(res));
  return res;
}

// ---------- Bipador da loja ----------
function estadoRede_(f) {
  var P = params_(), hoje = hoje_(), r = redeDe_(f), parada = paradaRede_(r, hoje), desl = !lojaLigada_(f, P); // v2.28
  return { loja: f, nome: NOME_LOJA[f], hoje: hoje, modo: 'contagem', carga_ate: r.carga_ate, parada: parada, desligada: desl, contar: parada || desl ? [] : contagensAbertas_(f, P),
    separar: [], enviar: [], lancar: [], sair: [], saidas: [], receber: [], aReceber: [], foraDoApp: [], avisos: desl ? [MSG_DESLIGADA] : [], acumulando: [], prestadores: [],
    notas: notasNaLoja_(f, P) }; // v2.32.5: aba "A chegar" (Salvador)
}
// Contagem livre: a loja bipa (ou digita) qualquer peça e o app abre a contagem cega daquela cor.
function abrirLivre_(f, b) {
  var p = produto_(b.codigo);
  if (!p || !p.achou) throw new Error('código não encontrado no cadastro');
  var T = { cont: tabela_('Contagens') }, ontem = somaDias_(hoje_(), -1), n = T.cont.linhas.length;
  if (T.cont.filtra(function (c) { return Number(c.filial) == f && c.origem == 'livre' && ['preparar', 'aberta'].indexOf(c.status) >= 0; }).length >= LIVRE_MAX)
    throw new Error('já há ' + LIVRE_MAX + ' contagens abertas por você: registre algumas antes de abrir outra');
  if (ocupadaCont_(T, f, String(p.ref), String(p.cor), ontem) && !T.cont.acha(function (c) { return Number(c.filial) == f && String(c.ref) == String(p.ref) && String(c.cor) == String(p.cor) && c.status == 'aberta'; }))
    throw new Error('essa cor já foi contada e está aguardando a conferência ou o ajuste');
  var c = abreContagem_(T, f, String(p.ref), String(p.cor), 'cor', 'livre', ontem);
  if (T.cont.linhas.length == n) return 'Essa cor já está na lista: ' + p.descricao + ' ' + p.cor + '.';
  T.cont.grava();
  if (c.status != 'aberta') throw new Error('não consegui ler o cadastro dessa cor agora; tente de novo em um minuto');
  return 'Contagem aberta: ' + p.descricao + ' ' + p.cor + '.';
}
function rotaRede_(pp, b) {
  var f = Number(pp.filial);
  if (pp.tipo == 'franq') {
    if (b.acao == 'estado') return { franq: painelFranq_(f) };
    if (b.acao == 'pedirContagem') return comTrava_(function () { var m = contagemFranq_(f, b); return { franq: painelFranq_(f), msg: m }; }); // v2.29
    throw new Error('ação não permitida');
  }
  switch (b.acao) {
    case 'estado': return { estado: estadoRede_(f) };
    case 'produto': return { produto: produto_(b.codigo) };
    case 'abrir': return comTrava_(function () { if (!lojaLigada_(f)) throw new Error(MSG_DESLIGADA); if (paradaRede_(redeDe_(f), hoje_())) throw new Error('a carga desta loja está parada; a contagem volta quando a carga voltar'); var m = abrirLivre_(f, b); return { estado: estadoRede_(f), msg: m }; });
    // v2.32.5: notas a chegar e conferência da nota, como nas lojas próprias (Salvador)
    case 'aChegar': return { aChegar: notasAChegar_(f) };
    case 'confGrade': return confGrade_(f, b);
    case 'conferencia': return comTrava_(function () { var m = conferenciaGrava_(f, b); return { msg: m, aChegar: notasAChegar_(f) }; });
    case 'conferenciaSalva': return comTrava_(function () { var m = conferenciaSalva_(f, b); return { msg: m, aChegar: notasAChegar_(f) }; });
    case 'contagem': return comTrava_(function () { if (!lojaLigada_(f)) throw new Error(MSG_DESLIGADA); if (paradaRede_(redeDe_(f), hoje_())) throw new Error('a carga desta loja está parada; a contagem volta quando a carga voltar'); var m = contagem_(f, b); return { estado: estadoRede_(f), msg: m }; });
  }
  throw new Error('ação não permitida');
}

// ---------- Painel do franqueado (só a loja dele) e resumo para o painel do Raphael ----------
function contagensDaLoja_(f, cont, hoje) {
  var lim = somaDias_(hoje, -30), o = { abertas: [], conferir: [], ajustes: [], feitas30: 0, semDiferenca30: 0, ajustadas30: 0 };
  cont.forEach(function (c) {
    if (Number(c.filial) != Number(f)) return;
    var base = { id: c.id, ref: c.ref, cor: c.cor || '(referência inteira)', aberta_em: c.aberta_em, contada_em: c.contada_em, origem: c.origem };
    if (c.status == 'aberta' || c.status == 'preparar') { base.dias = diasEntre_(String(c.aberta_em).slice(0, 10), hoje); o.abertas.push(base); return; }
    if (c.status == 'conferir') { o.conferir.push(base); return; }
    if (c.status == 'ajuste_pendente') {
      var r = {}, g = {}; try { r = JSON.parse(c.resultado || '{}'); g = JSON.parse(c.grade || '{}'); } catch (e) { }
      base.linhas = (r.diferencas || []).map(function (d) { var x = g[d.sku] || {}; return { sku: d.sku, descricao: x.d || '', cor: x.c || '', tamanho: x.t || '', fisico: d.fisico, esperado: d.sistema, ajuste: d.diferenca }; });
      base.etiqueta = !!(r.etiquetas && r.etiquetas.troca && (r.etiquetas.diferencas || []).some(function (x) { return String(x.sku)[0] != '?'; })); /* v2.32.2 */ base.conta = r.conta || {}; base.referencia = r.referencia || '';
      base.dias = diasEntre_(String(c.contada_em || c.atualizado_em).slice(0, 10), hoje); base.aviso = c.aviso || ''; base.kardex = r.kardex || null;
      o.ajustes.push(base); return;
    }
    if (String(c.atualizado_em).slice(0, 10) < lim) return;
    if (['sem_diferenca', 'ajustada', 'nao_fechou'].indexOf(c.status) >= 0) o.feitas30++;
    if (c.status == 'sem_diferenca') o.semDiferenca30++;
    if (c.status == 'ajustada') o.ajustadas30++;
  });
  o.abertas.sort(function (a, b) { return b.dias - a.dias; });
  o.ajustes.sort(function (a, b) { return b.dias - a.dias; });
  return o;
}
// v2.7 — Acompanhamento por loja para o painel do Raphael (lojas próprias e de franqueado, mesmos indicadores): a loja está
// contando? (última contagem, contagens em 7 dias) e os ajustes estão sendo lançados? (a lançar, há quantos dias o mais antigo
// está parado, e os já lançados e conferidos no kardex nos últimos 30 dias).
function acompLoja_(f, cont, hoje, prazo) {
  var l7 = somaDias_(hoje, -6), l30 = somaDias_(hoje, -30);
  var o = { ultima: '', semana: 0, abertas: 0, atrasadas: 0, conferir: 0, aLancar: 0, aLancarDias: 0, lancados30: 0, semDif30: 0 };
  cont.forEach(function (c) {
    if (Number(c.filial) != Number(f) || c.etapa == 'venda') return;
    var dc = String(c.contada_em || '').slice(0, 10), da = String(c.atualizado_em || '').slice(0, 10);
    if (dc) { if (dc > o.ultima) o.ultima = dc; if (dc >= l7) o.semana++; }
    if (c.status == 'aberta' || c.status == 'preparar') { o.abertas++; if (diasEntre_(String(c.aberta_em).slice(0, 10), hoje) > prazo) o.atrasadas++; }
    else if (c.status == 'conferir') o.conferir++;
    else if (c.status == 'ajuste_pendente') { o.aLancar++; var d = diasEntre_(dc || da, hoje); if (d > o.aLancarDias) o.aLancarDias = d; }
    else if (da >= l30) { if (c.status == 'ajustada') o.lancados30++; if (c.status == 'sem_diferenca') o.semDif30++; }
  });
  o.diasSemContar = o.ultima ? diasEntre_(o.ultima, hoje) : -1;
  return o;
}
function acomp_(cont, hoje, P) {
  var linha = function (f, nome, extra) { var a = acompLoja_(f, cont, hoje, P.PRAZO_CONTAGEM); a.filial = Number(f); a.nome = nome; Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; }); return a; };
  return { proprias: [43, 1097, 45].map(function (f) { return linha(f, NOME_LOJA[f]); }),
    franqueados: redeResumo_(cont, hoje).map(function (x) { var a = linha(x.filial, x.nome, { carga_ate: x.carga_ate, parada: x.parada, desligada: x.desligada, resumo: x.resumo }), e = esperaCarga_(x.filial, x.carga_ate, cont); a.espera = e.n; a.esperaDesde = e.desde; return a; }) };
}
// v2.29: contagem de franquia feita num dia que a carga da loja ainda não trouxe: a rotina das 5h espera a carga (avaliaContagens_).
// Só informação para o painel (quantas e desde quando), sem prazo nem vermelho: se a carga da loja parar, ninguém mais vê a contagem andar.
function esperaCarga_(f, cargaAte, cont) {
  var o = { n: 0, desde: '' }, ca = String(cargaAte || '').slice(0, 10);
  cont.forEach(function (c) {
    if (Number(c.filial) != Number(f) || c.status != 'conferir') return;
    var d = String(c.contada_em || '').slice(0, 10);
    if (d && (!ca || d > ca)) { o.n++; if (!o.desde || d < o.desde) o.desde = d; }
  });
  return o;
}
function painelFranq_(f) {
  var hoje = hoje_(), r = redeDe_(f), res = {}; try { res = JSON.parse(r.resumo || '{}') || {}; } catch (e) { }
  var k = contagensDaLoja_(f, tabela_('Contagens').linhas, hoje);
  var fila = tabela_('Fila').filtra(function (x) { return Number(x.filial) == Number(f); }).sort(function (a, b) { return Number(a.ordem) - Number(b.ordem); }).slice(0, 40)
    .map(function (x) { return { ordem: Number(x.ordem), ref: x.ref, cor: x.cor, descricao: x.descricao, classe: Number(x.classe), motivo: x.motivo, caminho: x.caminho == 'sim' }; }); // sem o saldo: a contagem é cega
  return { loja: Number(f), nome: NOME_LOJA[f], hoje: hoje, carga_ate: r.carga_ate, parada: paradaRede_(r, hoje), desligada: !lojaLigada_(f), pedir: String(params_().PEDE_CONT_DONA) == 'sim', resumo: res, fila: fila, // v2.29: desligada esconde o "Pedir contagem"
    abertas: k.abertas, conferir: k.conferir, ajustes: k.ajustes, feitas30: k.feitas30, semDiferenca30: k.semDiferenca30, ajustadas30: k.ajustadas30,
    notas: notasFranq_(f) }; // v2.32.5: notas a chegar, só para ver
}
function redeResumo_(cont, hoje) {
  var linhas = {}; tabela_('Rede').linhas.forEach(function (l) { linhas[Number(l.filial)] = l; });
  return REDE.map(function (x) {
    var f = Number(x.filial), r = linhas[f] || { carga_ate: '', resumo: '' }, res = {}; try { res = JSON.parse(r.resumo || '{}') || {}; } catch (e) { }
    var k = contagensDaLoja_(f, cont, hoje);
    return { filial: f, nome: x.nome, carga_ate: r.carga_ate, parada: paradaRede_(r, hoje), desligada: !lojaLigada_(f), resumo: res, abertas: k.abertas.length, atrasadas: k.abertas.filter(function (a) { return a.dias > 2; }).length,
      conferir: k.conferir.length, ajustes: k.ajustes.length, feitas30: k.feitas30 };
  });
}

// ===== 80_fornecedor.gs =====
// Estoque do fornecedor (v2.8, pedido do Raphael em 22/11/2026; piloto: MX Têxtil). Parte 1: contagem por referência,
// entrada da produção, saída por nota (destino escolhido na lista das lojas) e devolução de peça boa.
// Partes seguintes: conferência da saída com a entrada na loja (parte 2). A saída por pedido (v2.12) está em 85_pedidos_forn.gs.
//
// Regras (desenho aprovado em 22/11):
// - Saldo inicial por referência: a contagem da referência SUBSTITUI o saldo (não soma nem abate o que entrou ou saiu antes);
//   os movimentos anteriores ficam só como histórico. Cor/tamanho da referência sem peça na contagem fica com saldo 0.
// - Referência ainda não contada: saídas e devoluções ficam registradas, e a posição aparece "sem saldo inicial": não há como
//   ficar negativa antes de entrar no estoque. v2.20 (regra do Raphael, 26/11): a ENTRADA da produção abre o saldo do código a
//   partir de zero (modo "entrada"); dali em diante as saídas abatem. Os outros códigos da referência seguem sem saldo até a contagem.
// - Durante a contagem de uma referência, entrada, saída e devolução dela ficam travadas. Para abrir uma contagem, não pode
//   haver entrada ou devolução aberta (o que já foi bipado e ainda não concluído não saberia se foi contado ou não).
//   v2.13 (Raphael, 23/11): a separação de pedido aberta trava só a contagem das referências do pedido (sepTravamRefF_).
// - Entrada e saída peça a peça; quantidade digitada só na contagem. Toda saída tem número de nota (único por fornecedor).
// - Código sem cadastro, peça de outro fornecedor e saída que deixa o saldo negativo: gravados com marca e listados no painel.
// - Só o Raphael estorna um movimento concluído (painel). O fornecedor cancela só o que ainda está aberto.
// Planilha própria ("Estoque dos fornecedores - dados", propriedade SHEET_FORN_ID), criada pelo app na primeira chamada.

var ABAS_F = {
  Movimentos: ['id', 'fornecedor', 'tipo', 'ref_contagem', 'destino', 'destino_nome', 'nf', 'aberto_em', 'aberto_por', 'situacao', 'concluido_em', 'quem', 'pecas', 'skus', 'parcial', 'obs', 'atualizado_em', 'modo', 'etiquetas', 'pedido', 'fechado_em', 'fechado_por', 'copia'], // v2.22; v2.28: copia = o bipado de uma separação cancelada (o gestor pode desfazer): separação fechada, esperando a nota fiscal
  Itens: ['mov', 'fornecedor', 'tipo', 'concluido_em', 'sku', 'codigo', 'ref', 'descricao', 'cor', 'tamanho', 'qtd', 'saldo_antes', 'saldo_depois', 'situacao', 'nf', 'destino', 'etiquetas', 'pedido'],
  // v2.12: uma linha por pedido e código (o número do pedido é sequencial por fornecedor)
  Pedidos: ['pedido', 'fornecedor', 'filial', 'loja', 'nome', 'origem', 'criado_em', 'sku', 'ref', 'descricao', 'cor', 'tamanho', 'qtd', 'separado', 'pendente', 'situacao', 'marca', 'motivo', 'marca_em', 'marca_por', 'ultima_nf', 'ultima_nf_em', 'cancelado_em', 'cancelado_motivo', 'atualizado_em', 'obs'],
  Posicao: ['fornecedor', 'sku', 'ref', 'descricao', 'cor', 'tamanho', 'contada_em', 'saldo_contagem', 'entradas', 'devolucoes', 'saidas', 'ajustes', 'saldo', 'ultimo_mov', 'obs', 'modo'],
  Log: ['quando', 'fornecedor', 'quem', 'acao', 'detalhe'],
  // v2.14: uma foto por referência e cor, tirada na contagem; o arquivo fica no Drive (pasta "Fotos dos fornecedores › <fornecedor>")
  Fotos: ['quando', 'fornecedor', 'ref', 'descricao', 'cor', 'arquivo', 'nome', 'url', 'quem', 'mov', 'situacao', 'mini']
};
var TIPOS_F = { contagem: 'Contagem', entrada: 'Entrada da produção', saida: 'Saída por nota', devolucao: 'Devolução' };
var SIT_F = { ok: '', sem_cadastro: 'sem cadastro', outro_fornecedor: 'outro fornecedor', saldo_negativo: 'saldo negativo', etiqueta_divergente: 'etiqueta a trocar' };
// v2.9 (Raphael, 22/11): contagem dupla, como nas lojas — 1) pela peça (digita a quantidade de cada cor/tamanho), 2) bipagem de cada
// etiqueta; o que não bate volta para recontagem; persistindo, o saldo fica o contado pela peça e o painel mostra "etiqueta a trocar".
// A rápida (bipa uma peça e digita a quantidade do pacote) continua como opção, escolhida ao abrir a contagem.
var PRAZO_ABERTO_F = 2, SEM_MOV_F = 7; // dias: movimento aberto parado / fornecedor sem movimento (alertas do painel)

var SQL_PRODUTOS_F = "WITH p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1)\n" +
  "SELECT ltrim(sku, '0') AS k, sku, ltrim(referencia, '0') AS ref, coalesce(descricao, '') AS descricao, coalesce(cor, '') AS cor, coalesce(tamanho, '') AS tamanho,\n" +
  " coalesce(fornecedor, '') AS forn, coalesce(fornecedor_nome, '') AS forn_nome, count(*) OVER () AS tot FROM p WHERE ltrim(sku, '0') IN ({{CODS}})";
var SQL_GRADE_F = "WITH p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1)\n" +
  "SELECT ltrim(sku, '0') AS k, sku, ltrim(referencia, '0') AS ref, coalesce(descricao, '') AS descricao, coalesce(cor, '') AS cor, coalesce(tamanho, '') AS tamanho,\n" +
  " coalesce(fornecedor, '') AS forn, coalesce(fornecedor_nome, '') AS forn_nome, count(*) OVER () AS tot FROM p WHERE ltrim(referencia, '0') = '{{REF}}'";
var SQL_LOJAS_F = "SELECT filial, coalesce(sigla, '') AS sigla, coalesce(nome, '') AS nome, coalesce(situacao, '') AS situacao, count(*) OVER () AS tot FROM lojas";

// ---------- Planilha ----------
function fornDe_(id) { for (var i = 0; i < FORN.length; i++) if (FORN[i].id == id) return FORN[i]; throw new Error('fornecedor não configurado'); }
function planF_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('SHEET_FORN_ID');
  if (id) return SpreadsheetApp.openById(id);
  var ss = SpreadsheetApp.create('Estoque dos fornecedores - dados');
  p.setProperty('SHEET_FORN_ID', ss.getId());
  criaAbasF_(ss);
  return ss;
}
function criaAbasF_(ss) {
  Object.keys(ABAS_F).forEach(function (n) {
    var sh = ss.getSheetByName(n), cab = ABAS_F[n];
    if (!sh) {
      sh = ss.insertSheet(n);
      sh.getRange(1, 1, sh.getMaxRows(), cab.length).setNumberFormat('@');
      sh.getRange(1, 1, 1, cab.length).setValues([cab]);
      sh.setFrozenRows(1);
    } else if (sh.getRange(1, 1, 1, cab.length).getValues()[0].join('|') != cab.join('|')) sh.getRange(1, 1, 1, cab.length).setValues([cab]);
  });
}
function garanteAbasF_() { criaAbasF_(planF_()); }
function tabF_(nome) { return tabelaEm_(planF_().getSheetByName(nome), ABAS_F[nome], nome); }
// Itens só cresce: grava no fim, sem reler a aba.
function anexaItensF_(linhas) {
  if (!linhas.length) return;
  var sh = planF_().getSheetByName('Itens'), cab = ABAS_F.Itens, n = sh.getLastRow();
  var m = linhas.map(function (o) { return cab.map(function (c) { var v = o[c]; return v === undefined || v === null ? '' : v; }); });
  sh.getRange(n + 1, 1, m.length, cab.length).setNumberFormat('@');
  sh.getRange(n + 1, 1, m.length, cab.length).setValues(m);
}
// Últimas linhas de Itens (o histórico recente sem ler a aba inteira).
function itensRecentesF_(max) {
  var sh = planF_().getSheetByName('Itens'), cab = ABAS_F.Itens, n = sh.getLastRow();
  if (n < 2) return [];
  var ini = Math.max(2, n - max + 1), vals = sh.getRange(ini, 1, n - ini + 1, cab.length).getValues();
  return vals.map(function (r) { var o = {}; cab.forEach(function (c, i) { o[c] = txt_(r[i]); }); return o; });
}
function logF_(forn, quem, acao, detalhe) {
  try { planF_().getSheetByName('Log').appendRow([agora_(), forn, String(quem || ''), acao, String(detalhe || '').slice(0, 45000)]); } catch (e) { }
}

// ---------- Cadastro e lojas ----------
function chaveCod_(c) { return String(c || '').replace(/\D/g, '').replace(/^0+/, '') || ''; }
function produtosF_(codigos) {
  var cands = {}, out = {};
  codigos.forEach(function (c) { codigosEtiqueta_(c).forEach(function (x) { cands[x] = 1; }); });
  var l = Object.keys(cands);
  if (!l.length) return out;
  var rows = [];
  for (var i = 0; i < l.length; i += 400) rows = rows.concat(consulta_(SQL_PRODUTOS_F, { CODS: l.slice(i, i + 400).map(sqlTxt_).join(', ') }));
  var porK = {}; rows.forEach(function (r) { porK[String(r.k)] = r; });
  codigos.forEach(function (c) {
    var r = null; codigosEtiqueta_(c).some(function (x) { r = porK[x] || null; return !!r; });
    out[c] = r ? { achou: true, sku: String(r.sku), ref: String(r.ref), descricao: String(r.descricao), cor: String(r.cor), tamanho: String(r.tamanho), forn: String(r.forn), forn_nome: String(r.forn_nome) } : { achou: false };
  });
  return out;
}
function produtoF_(F, codigo) {
  var k = chaveCod_(codigo);
  if (!k) return { achou: false };
  var c = CacheService.getScriptCache(), ck = 'pf_' + k, h = c.get(ck), p;
  if (h) p = JSON.parse(h); else { p = produtosF_([k])[k]; c.put(ck, JSON.stringify(p), 21600); }
  if (p.achou) p.do_fornecedor = !F.codigo || String(p.forn).replace(/^0+/, '') == String(F.codigo).replace(/^0+/, '');
  return p;
}
function gradeRefF_(ref) {
  return consulta_(SQL_GRADE_F, { REF: String(ref).replace(/'/g, "''") }).map(function (r) {
    return { sku: String(r.sku), ref: String(r.ref), descricao: String(r.descricao), cor: String(r.cor), tamanho: String(r.tamanho), forn: String(r.forn), forn_nome: String(r.forn_nome) };
  }).sort(function (a, b) { return (a.cor + ordTam_(a.tamanho)) < (b.cor + ordTam_(b.tamanho)) ? -1 : 1; });
}
function nomeLojaF_(f, nome) {
  if (NOME_LOJA[f]) return NOME_LOJA[f];
  return String(nome || f).toLowerCase().replace(/(^|\s|_)\S/g, function (x) { return x.toUpperCase(); }).replace(/_/g, ' ');
}
function lojasF_() {
  var c = CacheService.getScriptCache(), h = c.get('lojas_f');
  if (h) return JSON.parse(h);
  var l = consulta_(SQL_LOJAS_F, {}).filter(function (r) { return String(r.situacao).toUpperCase() != 'FECHADA'; })
    .map(function (r) { return { filial: Number(r.filial), nome: nomeLojaF_(Number(r.filial), r.nome) }; })
    .sort(function (a, b) { return a.nome < b.nome ? -1 : 1; });
  c.put('lojas_f', JSON.stringify(l), 21600);
  return l;
}
function refNorm_(r) { return String(r || '').trim().toUpperCase().replace(/^0+/, ''); } // como no banco: ltrim(referencia, '0')

// ---------- Estado do link do fornecedor ----------
function movViewF_(m) {
  var partes = {}; try { partes = JSON.parse(m.parcial || '{}') || {}; } catch (e) { }
  var env = Object.keys(partes).map(function (d) { var p = partes[d]; return { quem: p.quem, quando: p.quando, pecas: somaQ_(p.q) + somaQ_(p.outros) }; });
  return { id: m.id, tipo: m.tipo, rotulo: TIPOS_F[m.tipo], ref: m.ref_contagem, modo: m.modo || (m.tipo == 'contagem' ? 'rapida' : ''), destino: m.destino === '' ? null : Number(m.destino), destino_nome: m.destino_nome, nf: m.nf,
    aberto_em: m.aberto_em, aberto_por: m.aberto_por, enviados: env, pedido: m.pedido || '', fechado_em: m.fechado_em || '', fechado_por: m.fechado_por || '' };
}
function ddmmF_(s) { s = String(s || ''); return s.slice(8, 10) + '/' + s.slice(5, 7); }
function somaQ_(o) { return Object.keys(o || {}).reduce(function (s, k) { return s + Number(o[k] || 0); }, 0); }
function travadasF_(movs, forn) {
  return movs.filter(function (m) { return m.fornecedor == forn && m.situacao == 'aberto' && m.tipo == 'contagem'; }).map(function (m) { return String(m.ref_contagem); });
}
function resumoPosF_(pos, forn) {
  var r = { pecas: 0, skus: 0, refs: 0, refsSem: 0, negativos: 0, pecasDupla: 0 }, refs = {}, sem = {};
  pos.forEach(function (p) {
    if (p.fornecedor != forn) return;
    if (p.contada_em) { if (!p.ref) { /* v2.26: código sem cadastro não é referência contada */ } else if (p.modo == 'entrada') sem[p.ref] = 1; else refs[p.ref] = 1; var s = Number(p.saldo || 0); if (s > 0) { r.pecas += s; r.skus++; if (p.modo == 'dupla') r.pecasDupla += s; } if (s < 0) r.negativos++; }
    else if (p.ref) sem[p.ref] = 1;
  });
  r.refs = Object.keys(refs).length;
  r.refsSem = Object.keys(sem).filter(function (x) { return !refs[x]; }).length;
  return r;
}
function estadoForn_(F) {
  var movs = tabF_('Movimentos').linhas, pos = tabF_('Posicao').linhas, lojas = [];
  try { lojas = lojasF_(); } catch (e) { log_('lojas forn', e && e.message); }
  var ult = movs.filter(function (m) { return m.fornecedor == F.id && m.situacao == 'concluido'; }).sort(function (a, b) { return a.concluido_em < b.concluido_em ? 1 : -1; }).slice(0, 15)
    .map(function (m) { return { id: m.id, tipo: m.tipo, rotulo: TIPOS_F[m.tipo], ref: m.ref_contagem, destino_nome: m.destino_nome, nf: m.nf, concluido_em: m.concluido_em, quem: m.quem, pecas: Number(m.pecas || 0), pedido: m.pedido || '' }; });
  var sep = separacoesF_(F, movs), peds = pedidosF_(F, tabF_('Pedidos').linhas).filter(function (p) { return p.pendente > 0; }).map(function (p) { p.sep = sep[p.pedido] || null; return p; });
  return { modo: 'fornecedor', forn: F.id, nome: F.nome, hoje: hoje_(), abertos: movs.filter(function (m) { return m.fornecedor == F.id && m.situacao == 'aberto'; }).map(movViewF_),
    travadas: travadasF_(movs, F.id), lojas: lojas, resumo: resumoPosF_(pos, F.id), ultimos: ult, pedidos: peds, motivos: MOTIVOS_NE_F };
}

// ---------- Abrir, enviar parte, concluir, cancelar ----------
function abrirF_(F, b) {
  var T = tabF_('Movimentos'), quem = String(b.quem || '').trim().slice(0, 60), tipo = b.tipo, ag = agora_();
  if (!TIPOS_F[tipo]) throw new Error('tipo de movimento inválido');
  if (!quem) throw new Error('diga quem está bipando');
  var abertos = T.filtra(function (m) { return m.fornecedor == F.id && m.situacao == 'aberto'; });
  var m = { id: novoId_('F'), fornecedor: F.id, tipo: tipo, aberto_em: ag, aberto_por: quem, situacao: 'aberto', parcial: '{}', atualizado_em: ag }, grade = null;
  if (tipo == 'contagem') {
    var ref = refNorm_(b.ref);
    if (!ref && b.codigo) { var p = produtoF_(F, b.codigo); if (!p.achou) throw new Error('código não encontrado no cadastro: digite a referência'); ref = refNorm_(p.ref); }
    if (!ref) throw new Error('digite a referência ou bipe uma peça dela');
    // v2.13 (Raphael, 23/11): entrada e devolução abertas (e a saída sem pedido, da versão antiga) continuam travando toda contagem —
    // o bipado delas fica só no celular até concluir, e o servidor não sabe de quais referências é. A separação de pedido trava só
    // as referências do pedido (abaixo).
    var outros = abertos.filter(function (x) { return x.tipo == 'entrada' || x.tipo == 'devolucao' || (x.tipo == 'saida' && !x.pedido); });
    if (outros.length) throw new Error('antes de abrir a contagem, conclua ou cancele: ' + outros.map(function (x) { return TIPOS_F[x.tipo].toLowerCase() + (x.destino_nome ? ' para ' + x.destino_nome : '') + ' aberta por ' + x.aberto_por; }).join('; ')
      + '. Peça já separada e não concluída ficaria sem saber se foi contada.');
    var ja = abertos.filter(function (x) { return x.tipo == 'contagem' && String(x.ref_contagem) == ref; })[0];
    if (!ja) {
      var presos = sepTravamRefF_(F, abertos, ref);
      if (presos.length) throw new Error('a referência ' + ref + ' está ' + (presos.length == 1 ? 'no pedido ' : 'nos pedidos ') + presos.map(function (s) { return s.pedido + ' (' + s.loja + ', separação aberta por ' + s.aberto_por + ' em ' + ddmmF_(s.aberto_em) + ')'; }).join(' e ')
        + ': feche ' + (presos.length == 1 ? 'a separação' : 'as separações') + ' antes de contar (Concluir a separação > Fechar e esperar a nota) e peça ao gestor a baixa com a nota; a contagem abre depois da baixa. Não cancele: cancelar apaga o que foi bipado.'); // v2.28 (item 14, decisão de 02/12: fechar a separação antes de contar)
    }
    grade = gradeRefF_(ref);
    if (!grade.length) throw new Error('referência ' + ref + ' não encontrada no cadastro');
    var deOutro = F.codigo && !grade.some(function (g) { return String(g.forn).replace(/^0+/, '') == String(F.codigo).replace(/^0+/, ''); });
    if (deOutro) throw new Error('a referência ' + ref + ' é de outro fornecedor no cadastro (' + (grade[0].forn_nome || grade[0].forn) + ')');
    if (ja) return { mov: movViewF_(ja), grade: grade, msg: 'Essa referência já está em contagem: continue nela.' };
    m.ref_contagem = ref; m.modo = b.modo == 'rapida' ? 'rapida' : 'dupla';
  } else if (tipo == 'saida') { // v2.12: toda saída é por pedido; o destino é a loja do pedido
    var num = String(b.pedido || '').trim();
    if (!num) throw new Error('toda saída é por pedido: entre no pedido pela aba Separar pedido');
    var ped = pedidosF_(F, tabF_('Pedidos').linhas).filter(function (p) { return p.pedido == num; })[0];
    if (!ped) throw new Error('pedido ' + num + ' não encontrado');
    if (!ped.pendente) throw new Error('o pedido ' + num + ' não tem peça pendente');
    var jaS = abertos.filter(function (x) { return x.tipo == 'saida' && String(x.pedido) == num; })[0];
    if (jaS) return { mov: movViewF_(jaS), msg: 'Este pedido já está em separação (aberta por ' + jaS.aberto_por + ' em ' + String(jaS.aberto_em).slice(8, 10) + '/' + String(jaS.aberto_em).slice(5, 7) + '): continue nela.' };
    m.destino = ped.filial; m.destino_nome = ped.loja; m.pedido = num;
  } else if (b.destino) { // devolução: de qual loja voltou (opcional)
    var lj = lojasF_().filter(function (l) { return l.filial == Number(b.destino); })[0];
    if (lj) { m.destino = lj.filial; m.destino_nome = lj.nome; }
  }
  T.add(m); T.grava();
  logF_(F.id, quem, 'abrir', m.id + ' ' + tipo + (m.ref_contagem ? ' ref ' + m.ref_contagem : '') + (m.pedido ? ' pedido ' + m.pedido : '') + (m.destino_nome ? ' ' + m.destino_nome : ''));
  return { mov: movViewF_(m), grade: grade };
}
function movAbertoF_(T, F, id) {
  var m = T.acha(function (x) { return x.id == id; });
  if (!m || m.fornecedor != F.id) throw new Error('movimento não encontrado');
  if (m.situacao != 'aberto') throw new Error('este movimento já foi ' + (m.situacao == 'concluido' ? 'concluído' : m.situacao) + '; atualize a página');
  return m;
}
// Cada celular manda o que bipou até agora (substitui o que o mesmo celular mandou antes): reenviar não duplica.
function limpaQ_(o) {
  var r = {}; Object.keys(o || {}).forEach(function (k) { var c = chaveCod_(k), n = Math.round(Number(o[k])); if (c && n > 0) r[c] = (r[c] || 0) + n; }); return r;
}
function guardaParteF_(m, b) {
  var dev = m.tipo == 'saida' ? 'srv' : String(b.dev || 'x').slice(0, 40), partes = {}; try { partes = JSON.parse(m.parcial || '{}') || {}; } catch (e) { } // v2.12: separação de pedido = uma cópia só
  var ant = partes[dev] || {};
  partes[dev] = { quem: String(b.quem || '').slice(0, 60), quando: agora_(), q: limpaQ_(b.q), outros: limpaQ_(b.outros), eti: limpaQ_(b.eti), etiOutros: limpaQ_(b.etiOutros) };
  if (ant.reaberta) partes[dev].reaberta = ant.reaberta; // v2.28 (revisão): a marca "já foi fechada uma vez" não se perde na gravação automática
  m.parcial = JSON.stringify(partes); m.atualizado_em = agora_();
  return partes;
}
function parteF_(F, b) {
  var T = tabF_('Movimentos'), m = movAbertoF_(T, F, b.mov);
  if (m.tipo != 'contagem' && !(m.tipo == 'saida' && m.pedido)) throw new Error('só a contagem e a separação de pedido aceitam envio parcial');
  if (m.fechado_em) return 'Separação fechada, esperando a nota: nada foi alterado.'; // v2.22: o celular pode mandar a cópia dele atrasada
  guardaParteF_(m, b); T.mudou = true; T.grava();
  return m.tipo == 'saida' ? 'Separação guardada. Dá para continuar depois, neste ou em outro celular.' : 'Enviado. Quem concluir a contagem soma o que cada celular mandou.';
}
function cancelarF_(F, b) {
  var T = tabF_('Movimentos'), m = movAbertoF_(T, F, b.mov);
  // v2.28 (item 12): separação que já foi fechada para a nota (mesmo reaberta depois) só o gestor ou o painel cancela
  if (m.tipo == 'saida' && m.pedido && jaFechadaF_(m)) throw new Error('esta separação está fechada, esperando a nota' + (m.fechado_por ? ' (fechada por ' + m.fechado_por + ')' : '') + ': só o gestor cancela. Se a nota saiu diferente, peça ao gestor.');
  var guardou = m.tipo == 'saida' && m.pedido ? guardaCopiaF_(m, String(b.quem || '').slice(0, 60), b.q) : 0; // v2.28 (item 13): cópia do bipado
  m.situacao = 'cancelado'; m.parcial = '{}'; m.atualizado_em = agora_(); m.obs = 'cancelado por ' + String(b.quem || '').slice(0, 60);
  T.mudou = true; T.grava(); logF_(F.id, b.quem, 'cancelar', m.id + (guardou ? ' (' + guardou + ' peça(s) bipada(s) guardadas na cópia)' : ''));
  return m.pedido ? 'Separação do pedido ' + m.pedido + ' cancelada. Nada saiu do estoque e o pedido continua como estava.' + (guardou ? ' As ' + guardou + ' peças bipadas ficaram guardadas; o gestor pode desfazer.' : '') : TIPOS_F[m.tipo] + ' cancelada. Nada entrou no estoque.';
}

var CONFIRMA_NOTA = 'CONFIRMA_NOTA|'; // v2.32.1: a página entende este começo como pergunta de confirmação e manda de novo com confirmaNota
function concluirF_(F, b) {
  var T = tabF_('Movimentos'), m = movAbertoF_(T, F, b.mov), ag = agora_(), quem = String(b.quem || '').trim().slice(0, 60);
  if (!quem) throw new Error('diga quem está bipando');
  if (m.tipo == 'saida' && !m.pedido) throw new Error('toda saída é por pedido: cancele esta saída, aberta antes da versão nova, e separe pela aba Separar pedido');
  if (m.fechado_em) { var fx = {}; try { fx = (JSON.parse(m.parcial || '{}') || {}).srv || {}; } catch (e) { } b = Object.assign({}, b, { q: fx.q || {}, outros: {}, marcas: fx.marcas || {} }); } // v2.22: a baixa com a nota usa o que foi fechado, não o que o celular manda
  var partes = guardaParteF_(m, b), q = {}, outros = {}, eti = {}, etiOutros = {};
  var soma = function (alvo, o) { Object.keys(o || {}).forEach(function (k) { alvo[k] = (alvo[k] || 0) + Number(o[k]); }); };
  Object.keys(partes).forEach(function (d) { soma(q, partes[d].q); soma(outros, partes[d].outros); soma(eti, partes[d].eti); soma(etiOutros, partes[d].etiOutros); });
  var tot = somaQ_(q) + somaQ_(outros);
  if (m.tipo != 'contagem' && !tot) throw new Error('nenhuma peça bipada');
  var nf = String(b.nf || '').replace(/\D/g, '').replace(/^0+/, '');
  if (m.tipo == 'saida') {
    if (!nf) throw new Error('digite o número da nota fiscal');
    // v2.32.1: uma nota pode cobrir mais de um pedido da mesma loja (caso da NF 9687: pedidos 4 e 7 do Flamboyant).
    // A nota tem um só destinatário: o mesmo número para outra loja continua recusado (é número digitado errado).
    var dup = T.acha(function (x) { return x.fornecedor == F.id && x.tipo == 'saida' && x.situacao == 'concluido' && String(x.nf).replace(/^0+/, '') == nf && String(x.destino) != String(m.destino); });
    if (dup) throw new Error('a nota ' + nf + ' já foi registrada em ' + String(dup.concluido_em).slice(0, 10) + ' para outra loja (saída para ' + dup.destino_nome + '). Uma nota vai para uma loja só: confira o número.');
    // v2.32.1 (decidido por Raphael em 08/12, cartão "Pede confirmação"): nota já usada em outro pedido da mesma loja só passa se a pessoa confirmar
    var jaUsou = T.linhas.filter(function (x) { return x.fornecedor == F.id && x.tipo == 'saida' && x.situacao == 'concluido' && x.id != m.id && String(x.nf).replace(/^0+/, '') == nf; });
    if (jaUsou.length && !(b.confirmaNota === true || b.confirmaNota == 'sim')) {
      var usos = jaUsou.map(function (x) { var d = String(x.concluido_em).slice(0, 10).split('-'); return (x.pedido ? 'pedido ' + x.pedido : 'saída') + ' em ' + d[2] + '/' + d[1] + '/' + d[0]; });
      throw new Error(CONFIRMA_NOTA + 'A nota ' + nf + ' já foi usada para o ' + (m.destino_nome || 'mesma loja') + ' (' + usos.join('; ') + '). É a mesma nota, com mais de um pedido? Se o número foi digitado errado, toque em Cancelar e confira.');
    }
  }
  if (m.tipo == 'devolucao' && nf) m.nf = nf;
  var info = produtosF_(Object.keys(q).concat(Object.keys(outros)));
  // v2.12: a saída confere contra o pedido antes de mexer em qualquer saldo (o pedido pode ter mudado enquanto ela separava)
  var PT = null, linhasP = [], planoM = [], sepK = {};
  if (m.tipo == 'saida') {
    PT = tabF_('Pedidos');
    linhasP = linhasPedidoF_(PT, F, m.pedido).filter(function (l) { return l.situacao != 'cancelado'; });
    var porK = {}; linhasP.forEach(function (l) { porK[chaveCod_(l.sku)] = l; });
    if (Object.keys(outros).length) throw new Error('código sem cadastro não está no pedido ' + m.pedido + ': ' + Object.keys(outros).join(', ') + '. Tire essas peças.');
    var nomeK = {}, fora = [], acima = [];
    Object.keys(q).forEach(function (k) { var x = info[k], c = chaveCod_(x.achou ? x.sku : k); sepK[c] = (sepK[c] || 0) + q[k]; nomeK[c] = x.achou ? [x.descricao, x.cor, x.tamanho].join(' ') : k; });
    Object.keys(sepK).forEach(function (c) { var l = porK[c]; if (!l) fora.push(nomeK[c]); else if (sepK[c] > n_(l.pendente)) acima.push(rotuloLinhaF_(l) + ': bipadas ' + sepK[c] + ', faltam ' + n_(l.pendente)); });
    if (fora.length) throw new Error('fora do pedido ' + m.pedido + ': ' + fora.join('; ') + '. Tire essas peças.');
    if (acima.length) throw new Error('acima do que falta no pedido ' + m.pedido + ': ' + acima.join('; ') + '. Tire as peças a mais.');
    planoM = planoMarcasF_(linhasP.filter(function (l) { return n_(l.pendente) - (sepK[chaveCod_(l.sku)] || 0) > 0; }), b.marcas);
  }
  var travadas = travadasF_(T.linhas, F.id), P = tabF_('Posicao'), pos = {}, refCont = {};
  P.linhas.forEach(function (p) { if (p.fornecedor != F.id) return; pos[p.sku] = p; if (p.contada_em && p.modo != 'entrada' && (!refCont[p.ref] || p.contada_em > refCont[p.ref])) refCont[p.ref] = p.contada_em; });
  var itens = [], avisos = [], codF = String(F.codigo || '').replace(/^0+/, '');
  var linhaPos = function (sku, x) {
    var p = pos[sku];
    if (!p) { p = P.add({ fornecedor: F.id, sku: sku, ref: x.ref || '', descricao: x.descricao || '', cor: x.cor || '', tamanho: x.tamanho || '', contada_em: '', saldo_contagem: '', entradas: 0, devolucoes: 0, saidas: 0, ajustes: 0, saldo: '', ultimo_mov: '', obs: '' }); pos[sku] = p; }
    // SKU novo de uma referência já contada: nasce contado com zero (a contagem da referência valeu para toda a grade)
    if (!p.contada_em && p.ref && refCont[p.ref]) { p.contada_em = refCont[p.ref]; p.saldo_contagem = 0; p.saldo = 0; }
    return p;
  };
  var base = { mov: m.id, fornecedor: F.id, tipo: m.tipo, concluido_em: ag, nf: m.tipo == 'saida' || m.tipo == 'devolucao' ? nf : '', destino: m.destino_nome || '' };

  if (m.tipo == 'contagem') {
    var ref = String(m.ref_contagem), grade = gradeRefF_(ref), naGrade = {}, dupla = m.modo == 'dupla';
    grade.forEach(function (g) { naGrade[g.sku] = g; });
    var fora = Object.keys(q).filter(function (k) { var x = info[k]; return !x.achou || x.ref != ref; });
    if (fora.length) throw new Error('peças de outra referência na contagem da ' + ref + ': ' + fora.join(', ') + '. Tire essas peças e conclua de novo.');
    var porSku = {}; Object.keys(q).forEach(function (k) { porSku[info[k].sku] = (porSku[info[k].sku] || 0) + q[k]; });
    // Contagem dupla: etiquetas bipadas por SKU; etiqueta de outro produto do cadastro fica registrada à parte (pode ser etiqueta trocada).
    var etiSku = {}, etiFora = {};
    if (dupla) {
      var infoE = produtosF_(Object.keys(eti));
      Object.keys(eti).forEach(function (k) { var x = infoE[k]; if (x.achou && x.ref == ref) etiSku[x.sku] = (etiSku[x.sku] || 0) + eti[k]; else etiFora[k] = (etiFora[k] || 0) + eti[k]; });
      // v2.32.2 (Raphael, 08/12): etiqueta sem cadastro não entra na contagem (nem a que a página antiga mandar)
      Object.keys(eti).forEach(function (k) { if (!infoE[k].achou) delete etiFora[k]; });
      var infoO = produtosF_(Object.keys(etiOutros));
      Object.keys(etiOutros).forEach(function (k) { if (infoO[k] && infoO[k].achou) etiFora[k] = (etiFora[k] || 0) + etiOutros[k]; });
      if (somaQ_(porSku) && !somaQ_(etiSku) && !somaQ_(etiFora)) throw new Error('falta a segunda etapa: bipar as etiquetas das peças contadas');
    }
    var skus = {}; grade.forEach(function (g) { skus[g.sku] = 1; }); Object.keys(pos).forEach(function (s) { if (pos[s].ref == ref) skus[s] = 1; });
    var difs = [];
    Object.keys(skus).forEach(function (s) {
      var x = naGrade[s] || pos[s], p = linhaPos(s, x), antes = p.contada_em ? Number(p.saldo || 0) : '', n = porSku[s] || 0, ne = etiSku[s] || 0;
      p.descricao = x.descricao || p.descricao; p.cor = x.cor || p.cor; p.tamanho = x.tamanho || p.tamanho;
      p.contada_em = ag; p.saldo_contagem = n; p.entradas = 0; p.devolucoes = 0; p.saidas = 0; p.ajustes = 0; p.saldo = n; p.ultimo_mov = ag; p.modo = dupla ? 'dupla' : 'rapida';
      var diverge = dupla && n != ne;
      if (diverge) { p.obs = SIT_F.etiqueta_divergente; difs.push({ sku: s, cor: p.cor, tamanho: p.tamanho, fisico: n, etiqueta: ne }); }
      else if (p.obs == SIT_F.etiqueta_divergente) p.obs = '';
      if (n > 0 || ne > 0 || (antes !== '' && antes != 0)) itens.push(Object.assign({}, base, { sku: s, codigo: s, ref: ref, descricao: p.descricao, cor: p.cor, tamanho: p.tamanho, qtd: n, saldo_antes: antes, saldo_depois: n, situacao: diverge ? 'etiqueta_divergente' : 'ok', etiquetas: dupla ? ne : '' }));
    });
    if (dupla) {
      m.etiquetas = JSON.stringify({ dif: difs, outros: etiFora });
      if (difs.length) avisos.push(difs.length + ' tamanho(s) com etiqueta diferente da peça (' + difs.map(function (d) { return d.cor + ' ' + d.tamanho; }).join(', ') + '): o saldo ficou o contado pela peça. Separe essas peças para trocar a etiqueta.');
      if (Object.keys(etiFora).length) avisos.push(somaQ_(etiFora) + ' etiqueta(s) de outro produto bipada(s) nesta referência: confira essas peças.');
    }
    // v2.32.2 (Raphael, 08/12): código sem cadastro não entra na contagem; antes ficava registrado à parte com a marca
    if (Object.keys(outros).length) avisos.push(Object.keys(outros).length + ' código(s) sem cadastro ficaram de fora da contagem.');
  } else {
    var sinal = m.tipo == 'saida' ? -1 : 1, campo = { entrada: 'entradas', saida: 'saidas', devolucao: 'devolucoes' }[m.tipo];
    var tudo = {}; Object.keys(q).forEach(function (k) { tudo[k] = q[k]; }); Object.keys(outros).forEach(function (k) { tudo[k] = (tudo[k] || 0) + outros[k]; });
    var presas = Object.keys(tudo).filter(function (k) { return info[k].achou && travadas.indexOf(String(info[k].ref)) >= 0; });
    if (presas.length) throw new Error('referência em contagem: ' + presas.map(function (k) { return info[k].ref + ' ' + info[k].cor + ' ' + info[k].tamanho; }).join(', ') + '. Tire essas peças e bipe depois que a contagem for concluída.');
    var agreg = {};
    Object.keys(tudo).forEach(function (k) { var x = info[k], s = x.achou ? x.sku : k; (agreg[s] = agreg[s] || { x: x, n: 0, cod: k }).n += tudo[k]; });
    var neg = 0, outroF = 0, semCad = 0, abriu = 0, foraSaldo = m.modo == 'sem_bipar_fora'; // v2.28 (item 15): baixa pela nota de peças que já estavam fora do saldo
    Object.keys(agreg).forEach(function (s) {
      var a = agreg[s], x = a.x, p = linhaPos(s, x.achou ? x : { ref: '' }), antes = p.contada_em ? Number(p.saldo || 0) : '';
      if (foraSaldo) { itens.push(Object.assign({}, base, { sku: s, codigo: a.cod, ref: x.ref || '', descricao: x.descricao || '', cor: x.cor || '', tamanho: x.tamanho || '', qtd: sinal * a.n, saldo_antes: antes, saldo_depois: antes, situacao: 'fora_do_saldo' })); return; }
      var sit = !x.achou ? 'sem_cadastro' : (codF && String(x.forn).replace(/^0+/, '') != codF ? 'outro_fornecedor' : 'ok');
      // v2.20: a entrada da produção de um código nunca contado abre o saldo dele a partir de zero
      if (m.tipo == 'entrada' && sit == 'ok' && !p.contada_em) { p.contada_em = ag; p.saldo_contagem = 0; p.saldo = 0; p.entradas = 0; p.devolucoes = 0; p.saidas = 0; p.ajustes = 0; p.modo = 'entrada'; antes = 0; abriu++; }
      p[campo] = Number(p[campo] || 0) + a.n; p.ultimo_mov = ag;
      if (sit != 'ok') p.obs = SIT_F[sit];
      var depois = antes === '' ? '' : antes + sinal * a.n;
      if (depois !== '') p.saldo = depois;
      if (depois !== '' && depois < 0 && sit == 'ok') sit = 'saldo_negativo';
      if (sit == 'saldo_negativo') neg++; if (sit == 'outro_fornecedor') outroF++; if (sit == 'sem_cadastro') semCad++;
      itens.push(Object.assign({}, base, { sku: s, codigo: a.cod, ref: x.ref || '', descricao: x.descricao || '', cor: x.cor || '', tamanho: x.tamanho || '', qtd: sinal * a.n, saldo_antes: antes, saldo_depois: depois, situacao: sit }));
    });
    if (abriu) avisos.push(abriu + ' código(s) entraram no estoque pela primeira vez: o saldo deles começa nesta entrada.');
    if (neg) avisos.push(neg + ' código(s) ficaram com saldo negativo: confira a contagem dessas referências.');
    if (outroF) avisos.push(outroF + ' código(s) são de outro fornecedor no cadastro.');
    if (semCad) avisos.push(semCad + ' código(s) sem cadastro.');
  }
  var resto = '';
  if (m.tipo == 'saida') { // v2.12: soma no "separado" do pedido; o que ficou pendente leva a marca escolhida
    linhasP.forEach(function (l) {
      var n = sepK[chaveCod_(l.sku)] || 0; if (!n) return;
      l.separado = n_(l.separado) + n; l.pendente = n_(l.pendente) - n; l.ultima_nf = nf; l.ultima_nf_em = ag; l.atualizado_em = ag;
      if (!n_(l.pendente)) { l.marca = ''; l.motivo = ''; }
      l.situacao = sitLinhaF_(l);
    });
    aplicaMarcasF_(planoM, quem, ag);
    itens.forEach(function (i) { i.pedido = m.pedido; });
    var pend = planoM.reduce(function (s, x) { return s + n_(x.l.pendente); }, 0), ne = planoM.filter(function (x) { return x.m == 'nao_entrega'; }).length;
    resto = pend ? ' Ficou pendente no pedido ' + m.pedido + ': ' + pend + (pend == 1 ? ' peça' : ' peças') + ' (' + [planoM.length - ne ? (planoM.length - ne) + ' linha(s) "não tenho"' : '', ne ? ne + ' linha(s) "não vou entregar"' : ''].filter(Boolean).join(', ') + ').' : ' O pedido ' + m.pedido + ' foi todo atendido.';
  }
  m.fechado_em = m.fechado_em || ''; m.situacao = 'concluido'; m.concluido_em = ag; m.quem = quem; m.nf = m.tipo == 'saida' || m.tipo == 'devolucao' ? nf : ''; m.parcial = '{}'; m.atualizado_em = ag;
  m.pecas = tot; m.skus = itens.length;
  P.mudou = true; P.grava(); if (PT) PT.grava(); anexaItensF_(itens); T.mudou = true; T.grava();
  logF_(F.id, quem, 'concluir', m.id + ' ' + m.tipo + ' ' + tot + ' peças' + (m.nf ? ' NF ' + m.nf : '') + (m.pedido ? ' pedido ' + m.pedido : '') + (avisos.length ? ' | ' + avisos.join(' ') : ''));
  var msg = { contagem: 'Contagem da referência ' + m.ref_contagem + ' concluída: ' + tot + ' peças. O saldo da referência passou a ser o contado. Errou? Conte a referência de novo: a nova contagem substitui esta.',
    entrada: 'Entrada registrada: ' + tot + ' peças.', saida: 'Saída da nota ' + nf + ' registrada: ' + tot + ' peças para ' + m.destino_nome + ' (pedido ' + m.pedido + ').' + resto, devolucao: 'Devolução registrada: ' + tot + ' peças.' }[m.tipo];
  return msg + (avisos.length ? ' ' + avisos.join(' ') : '');
}

// ---------- v2.22 — Separado, esperando a nota fiscal (pedido do Raphael, 26/11) ----------
// Quem separa fecha a separação sem a nota; o gestor (ou quem separa, quando tiver a nota) dá a baixa com o número da nota.
// O movimento continua "aberto" (todas as travas de contagem e de pedido seguem valendo); fechado_em/fechado_por marcam a etapa.
// O estoque só baixa na nota, como sempre. A cópia fechada fica no servidor (parcial.srv, com as marcas do que ficou pendente).
function fecharSepF_(F, b) {
  var T = tabF_('Movimentos'), m = movAbertoF_(T, F, b.mov), ag = agora_(), quem = String(b.quem || '').trim().slice(0, 60);
  if (!quem) throw new Error('diga quem está bipando');
  if (m.tipo != 'saida' || !m.pedido) throw new Error('só a separação de pedido tem a etapa da nota');
  if (m.fechado_em) throw new Error('esta separação já foi fechada por ' + m.fechado_por + ' e espera a nota');
  var q = limpaQ_(b.q); if (!somaQ_(q)) throw new Error('nenhuma peça bipada: não há o que mandar para a nota');
  if (Object.keys(limpaQ_(b.outros)).length) throw new Error('há código sem cadastro na separação: tire essas peças');
  // a mesma conferência da conclusão: nada fora do pedido nem acima do que falta
  var linhasP = linhasPedidoF_(tabF_('Pedidos'), F, m.pedido).filter(function (l) { return l.situacao != 'cancelado'; }), porK = {}, fora = [], acima = [];
  linhasP.forEach(function (l) { porK[chaveCod_(l.sku)] = l; });
  Object.keys(q).forEach(function (k) { var l = porK[k]; if (!l) fora.push(k); else if (q[k] > n_(l.pendente)) acima.push(rotuloLinhaF_(l) + ': bipadas ' + q[k] + ', faltam ' + n_(l.pendente)); });
  if (fora.length) throw new Error('fora do pedido ' + m.pedido + ': ' + fora.join(', ') + '. Tire essas peças.');
  if (acima.length) throw new Error('acima do que falta no pedido ' + m.pedido + ': ' + acima.join('; ') + '. Tire as peças a mais.');
  planoMarcasF_(linhasP.filter(function (l) { return n_(l.pendente) - (q[chaveCod_(l.sku)] || 0) > 0; }), b.marcas); // valida as marcas ("não vou entregar" pede motivo)
  var partes = guardaParteF_(m, b); partes.srv.marcas = b.marcas || {}; m.parcial = JSON.stringify(partes);
  m.fechado_em = ag; m.fechado_por = quem; m.atualizado_em = ag; T.mudou = true; T.grava();
  logF_(F.id, quem, 'fechar_sep', m.id + ' pedido ' + m.pedido + ' ' + somaQ_(q) + ' peças');
  return 'Separação do pedido ' + m.pedido + ' fechada: ' + somaQ_(q) + (somaQ_(q) == 1 ? ' peça espera' : ' peças esperam') + ' a nota fiscal. A baixa é dada com o número da nota.';
}
function reabrirSepF_(F, b) {
  var T = tabF_('Movimentos'), m = movAbertoF_(T, F, b.mov), quem = String(b.quem || '').trim().slice(0, 60) || AUTOR_F;
  if (!m.fechado_em) throw new Error('esta separação não está fechada');
  logF_(F.id, quem, 'reabrir_sep', m.id + ' pedido ' + m.pedido + ' (fechada por ' + m.fechado_por + ' em ' + m.fechado_em + ')');
  var pr = {}; try { pr = JSON.parse(m.parcial || '{}') || {}; } catch (e) { } if (pr.srv) { pr.srv.reaberta = { por: quem, em: agora_(), fechado_por: m.fechado_por, fechado_em: m.fechado_em }; m.parcial = JSON.stringify(pr); } // v2.28: já foi fechada uma vez (só o gestor cancela)
  m.fechado_em = ''; m.fechado_por = ''; m.atualizado_em = agora_(); T.mudou = true; T.grava();
  return 'Separação do pedido ' + m.pedido + ' reaberta: dá para bipar de novo.';
}
// Pelo painel (Raphael ou gestor do fornecedor): só a separação já fechada por quem separa recebe a baixa ali.
function notaBaixaF_(b) {
  var F = fornDe_(b.forn), m = tabF_('Movimentos').acha(function (x) { return x.id == b.mov && x.fornecedor == F.id && x.situacao == 'aberto'; });
  if (!m) throw new Error('separação não encontrada (já teve a baixa ou foi cancelada)');
  if (!m.fechado_em) throw new Error('esta separação ainda não foi fechada por quem separa');
  return concluirF_(F, Object.assign({}, b, { quem: AUTOR_F }));
}
function notaVoltaF_(b) { return reabrirSepF_(fornDe_(b.forn), Object.assign({}, b, { quem: AUTOR_F })); }
// O que está na separação (para quem emite a nota conferir). Os nomes vêm das linhas do pedido, sem consulta ao banco.
function sepListaF_(F, m, linhasPed) {
  if (!m || m.tipo != 'saida' || !m.pedido) throw new Error('separação não encontrada');
  var q = {}; try { q = ((JSON.parse(m.parcial || '{}') || {}).srv || {}).q || {}; } catch (e) { }
  var porK = {}; linhasPed.forEach(function (l) { if (l.fornecedor == F.id && String(l.pedido) == String(m.pedido)) porK[chaveCod_(l.sku)] = l; });
  var itens = Object.keys(q).filter(function (k) { return n_(q[k]) > 0; }).map(function (k) { var l = porK[k] || {}; return { sku: l.sku || k, ref: l.ref || '', descricao: l.descricao || '', cor: l.cor || '', tamanho: l.tamanho || '', qtd: n_(q[k]) }; })
    .sort(function (a, b) { return (a.ref + a.cor + ordTam_(a.tamanho)) < (b.ref + b.cor + ordTam_(b.tamanho)) ? -1 : 1; });
  return { mov: m.id, pedido: String(m.pedido), loja: m.destino_nome, fechado_em: m.fechado_em || '', fechado_por: m.fechado_por || '', aberto_por: m.aberto_por, pecas: itens.reduce(function (s, i) { return s + i.qtd; }, 0), itens: itens };
}

// ---------- Meu estoque ----------
function estoqueRefF_(F, b) {
  var ref = refNorm_(b.ref);
  if (!ref && b.codigo) { var p0 = produtoF_(F, b.codigo); if (p0.achou) ref = refNorm_(p0.ref); }
  if (!ref) throw new Error('digite a referência ou bipe uma peça');
  var grade = gradeRefF_(ref), pos = {};
  tabF_('Posicao').linhas.forEach(function (p) { if (p.fornecedor == F.id && p.ref == ref) pos[p.sku] = p; });
  if (!grade.length && !Object.keys(pos).length) return { ref: ref, achou: false };
  var linhas = {}; grade.forEach(function (g) { linhas[g.sku] = { sku: g.sku, cor: g.cor, tamanho: g.tamanho, descricao: g.descricao }; });
  Object.keys(pos).forEach(function (s) { var p = pos[s]; linhas[s] = linhas[s] || { sku: s, cor: p.cor, tamanho: p.tamanho, descricao: p.descricao }; });
  var contada = '', semSaldo = false, abertaEntrada = '';
  var l = Object.keys(linhas).map(function (s) {
    var x = linhas[s], p = pos[s];
    if (p && p.contada_em && p.modo != 'entrada' && p.contada_em > contada) contada = p.contada_em;
    if (p && p.modo == 'entrada' && p.contada_em && (!abertaEntrada || p.contada_em < abertaEntrada)) abertaEntrada = p.contada_em;
    if (!p || !p.contada_em) semSaldo = true;
    return Object.assign(x, { saldo: p && p.contada_em ? Number(p.saldo || 0) : null, entradas: p ? Number(p.entradas || 0) : 0, saidas: p ? Number(p.saidas || 0) : 0, devolucoes: p ? Number(p.devolucoes || 0) : 0 });
  }).sort(function (a, b) { return (a.cor + ordTam_(a.tamanho)) < (b.cor + ordTam_(b.tamanho)) ? -1 : 1; });
  var lim = somaDias_(hoje_(), -30), estornados = {};
  tabF_('Movimentos').linhas.forEach(function (m) { if (m.situacao == 'estornado') estornados[m.id] = 1; });
  var hist = itensRecentesF_(5000).filter(function (i) { return i.fornecedor == F.id && i.ref == ref && String(i.concluido_em).slice(0, 10) >= lim; }).reverse().slice(0, 60)
    .map(function (i) { return { quando: i.concluido_em, tipo: i.tipo, rotulo: TIPOS_F[i.tipo], cor: i.cor, tamanho: i.tamanho, qtd: Number(i.qtd), nf: i.nf, destino: i.destino, estornado: !!estornados[i.mov] }; });
  // v2.19: quem fez a última contagem da referência (para a ficha do produto no painel)
  var ult = null; tabF_('Movimentos').linhas.forEach(function (m) { if (m.fornecedor == F.id && m.tipo == 'contagem' && refNorm_(m.ref_contagem) == ref && m.concluido_em && m.situacao != 'estornado' && (!ult || m.concluido_em > ult.concluido_em)) ult = m; });
  var total = 0, af = aFaturarF_(F), tAf = 0; l.forEach(function (x) { if (x.saldo != null) total += x.saldo; x.a_faturar = af[chaveCod_(x.sku)] || 0; tAf += x.a_faturar; x.disponivel = x.saldo == null ? null : x.saldo - x.a_faturar; }); // v2.28 (item 10): disponível = estoque − a faturar
  // v2.22: peça já separada e ainda sem nota continua no saldo; a ficha avisa quantas são
  var sepN = 0, skusRef = {}; l.forEach(function (x) { skusRef[chaveCod_(x.sku)] = 1; });
  tabF_('Movimentos').linhas.forEach(function (m) { if (m.fornecedor != F.id || m.tipo != 'saida' || m.situacao != 'aberto' || !m.pedido) return; var qq = {}; try { qq = ((JSON.parse(m.parcial || '{}') || {}).srv || {}).q || {}; } catch (e) { } Object.keys(qq).forEach(function (k) { if (skusRef[chaveCod_(k)]) sepN += n_(qq[k]); }); });
  return { ref: ref, achou: true, a_faturar: tAf, disponivel: total - tAf, descricao: (grade[0] || l[0] || {}).descricao || '', contada_em: contada, contada_por: ult ? String(ult.quem || '') : '', contada_quando: ult ? String(ult.concluido_em) : '', total: total, separadas: sepN, aberta_por_entrada: abertaEntrada, sem_saldo_inicial: semSaldo, linhas: l, historico: hist,
    em_contagem: travadasF_(tabF_('Movimentos').linhas, F.id).indexOf(ref) >= 0 };
}

// ---------- Rotas ----------
function rotaForn_(pp, b) {
  var F = fornDe_(pp.forn);
  garanteAbasF0_();
  switch (b.acao) {
    case 'estado': var e0 = estadoForn_(F); try { var q0 = fornPainel_(params_()).filter(function (x) { return x.id == F.id; })[0]; e0.tarefas = tarefasForn_(F, q0, false); e0.etapas = q0.etapas; } catch (x) { log_('tarefas forn', x && x.message); } return { estado: e0 }; // v2.21: a lista de tarefas vem na abertura da página
    case 'produto': return { produto: produtoF_(F, b.codigo) };
    case 'estoque': return { estoque: estoqueRefF_(F, b) };
    case 'abrir': return comTrava_(function () { var r = abrirF_(F, b); return { estado: estadoForn_(F), mov: r.mov, grade: r.grade, msg: r.msg, ped: r.mov.pedido ? pedidoParaSepararF_(F, r.mov.pedido) : null }; });
    case 'pedido': return { ped: pedidoParaSepararF_(F, String(b.pedido || '')) }; // v2.12: linhas pendentes do pedido para separar
    case 'marcar': return comTrava_(function () { var m = marcarF_(F, b); return { estado: estadoForn_(F), msg: m }; });
    case 'grade': var mv = tabF_('Movimentos').acha(function (x) { return x.id == b.mov && x.fornecedor == F.id; }); if (!mv || mv.tipo != 'contagem') throw new Error('contagem não encontrada'); return { grade: gradeRefF_(mv.ref_contagem), fotos: fotosRefF_(F, mv.ref_contagem) };
    case 'foto': return comTrava_(function () { return fotoF_(F, b); }); // v2.14
    case 'fotos': var mf = tabF_('Movimentos').acha(function (x) { return x.id == b.mov && x.fornecedor == F.id; }); if (!mf || mf.tipo != 'contagem') throw new Error('contagem não encontrada'); return { fotos: fotosRefF_(F, mf.ref_contagem) };
    case 'parte': return comTrava_(function () { var m = parteF_(F, b); return { estado: estadoForn_(F), msg: m }; });
    case 'concluir': return comTrava_(function () { var m = concluirF_(F, b); return { estado: estadoForn_(F), msg: m }; });
    case 'cancelar': return comTrava_(function () { var m = cancelarF_(F, b); return { estado: estadoForn_(F), msg: m }; });
    // v2.22: separado, esperando a nota fiscal
    case 'fecharSep': return comTrava_(function () { var m = fecharSepF_(F, b); return { estado: estadoForn_(F), msg: m }; });
    case 'reabrirSep': return comTrava_(function () { var m = reabrirSepF_(F, b); return { estado: estadoForn_(F), msg: m }; });
    case 'sepLista': return { lista: sepListaF_(F, tabF_('Movimentos').acha(function (x) { return x.id == b.mov && x.fornecedor == F.id; }), tabF_('Pedidos').linhas) };
  }
  throw new Error('ação não permitida');
}
var _abasF = false;
function garanteAbasF0_() { if (_abasF) return; if (!PropertiesService.getScriptProperties().getProperty('SHEET_FORN_ID')) comTrava_(function () { planF_(); }); _abasF = true; }

// ---------- v2.21 — Gestor do fornecedor (pedido do Raphael, 26/11) ----------
// Um segundo link, só do fornecedor, com o mesmo quadro de controle do painel e os mesmos ajustes: estorno, incluir, alterar e
// cancelar pedido. Cada ajuste fica no Log com o autor ("gestor MX Têxtil (Fulano)") e aparece no painel do Raphael.
var AUTOR_F = 'Raphael';
function rotaFornGestor_(pp, b) {
  var F = fornDe_(pp.forn); garanteAbasF0_();
  var nome = String(b.quem || '').replace(/[^\wÀ-ú .'-]/g, '').trim().slice(0, 40);
  AUTOR_F = 'gestor ' + F.nome + (nome ? ' (' + nome + ')' : '');
  var bb = Object.assign({}, b, { forn: F.id }), pg = function () { return { painel: painelGestorF_(F) }; }; // só o próprio fornecedor
  switch (b.acao) {
    case 'estado': if (b.forn) break; return pg(); // com "forn" é o "ver como quem bipa"
    case 'estornar': comTrava_(function () { estornarF_(bb); }); return pg();
    case 'pedValidar': return { validacao: pedValidarF_(bb) };
    case 'pedGrade': return { grade: pedGradeF_(bb) };
    case 'pedDetalhe': return { detalhe: pedDetalheF_(bb) };
    case 'pedIncluir': var mi = comTrava_(function () { return pedIncluirF_(bb); }); return Object.assign(pg(), { msg: mi });
    case 'pedAlterar': var ma = comTrava_(function () { return pedAlterarF_(bb); }); return Object.assign(pg(), { msg: ma, detalhe: pedDetalheF_(bb) });
    case 'pedCancelar': var mc = comTrava_(function () { return pedCancelarF_(bb); }); return Object.assign(pg(), { msg: mc, detalhe: pedDetalheF_(bb) });
    case 'notaBaixa': var mn = comTrava_(function () { return notaBaixaF_(bb); }); return Object.assign(pg(), { msg: mn }); // v2.22
    case 'notaVolta': var mv = comTrava_(function () { return notaVoltaF_(bb); }); return Object.assign(pg(), { msg: mv });
    case 'descartarSemCad': var md = comTrava_(function () { return descartarSemCadF_(bb); }); return Object.assign(pg(), { msg: md }); // v2.26: o gestor também descarta (decisão do Raphael, 29/11)
    // v2.28: separação protegida (itens 12, 13, 15 e 16)
    case 'sepCancelar': var sc = comTrava_(function () { return sepCancelarAdm_(bb); }); return Object.assign(pg(), { msg: sc });
    case 'sepDesfazer': var sd = comTrava_(function () { return sepDesfazer_(bb); }); return Object.assign(pg(), { msg: sd });
    case 'sepCiente': var si = comTrava_(function () { return sepCiente_(bb); }); return Object.assign(pg(), { msg: si });
    case 'notaSemBipar': var ns = comTrava_(function () { return notaSemBipar_(bb); }); return Object.assign(pg(), { msg: ns, detalhe: pedDetalheF_(bb) });
    case 'estoqueDisp': return { estoqueDisp: estoqueDispF_(bb) };
    case 'fotosMini': return { minis: fotosMiniF_(bb) }; // v2.29: as fotos do quadro do gestor também vêm em blocos
  }
  return rotaForn_({ tipo: 'forn', forn: F.id }, b); // as telas de bipagem e a ficha do produto
}
function painelGestorF_(F) {
  var q = fornPainel_(params_()).filter(function (x) { return x.id == F.id; })[0];
  q = Object.assign({}, q, { planilha: '', ajustesGestor: [], temGestor: true }); // a planilha e a lista de ajustes são só do painel do Raphael
  return { gestorForn: F.id, nome: F.nome, hoje: hoje_(), fornecedores: [q] };
}
// Ajustes feitos pelo gestor nos últimos 30 dias (para o Raphael ver no painel dele).
function ajustesGestorF_(F, lim) {
  var ROT = { descartar: 'Código descartado', estornar: 'Estorno', pedido_incluir: 'Pedido incluído', pedido_alterar: 'Pedido alterado', pedido_cancelar: 'Pedido cancelado',
    sep_cancelar: 'Separação cancelada', sep_desfazer: 'Cancelamento desfeito', sep_ciente: 'Cancelamento visto', baixa_sem_bipar: 'Baixa pela nota sem bipar' }; // v2.28
  try {
    return tabF_('Log').linhas.filter(function (l) { return l.fornecedor == F.id && /^gestor /.test(String(l.quem)) && String(l.quando).slice(0, 10) >= lim && ROT[l.acao]; })
      .map(function (l) { return { quando: l.quando, quem: l.quem, acao: ROT[l.acao], detalhe: String(l.detalhe).slice(0, 300) }; }).reverse().slice(0, 40);
  } catch (e) { return []; }
}
// O que o fornecedor tem para fazer, por tipo (a mesma ideia do "O que eu tenho que fazer" do painel). Bloco vazio não entra.
// q = quadro do fornecedor (fornPainel_); gestor = inclui o que depende de decisão (cancelar linha, cadastro).
function tarefasForn_(F, q, gestor) {
  q = q || fornPainel_(params_()).filter(function (x) { return x.id == F.id; })[0];
  var ped = (q.pedidos || {}), ab = ped.abertos || [], blocos = [], d = function (s) { return dataBr_(String(s || '').slice(0, 10)); };
  var poe = function (chave, titulo, nota, itens) { if (itens.length) blocos.push({ chave: chave, titulo: titulo, nota: nota, itens: itens }); };
  var pc = function (n) { return n + (n == 1 ? ' peça' : ' peças'); };
  // v2.24: os pedidos saíram das tarefas e foram para as etapas (etapasForn_): a separar, em separação, nota a emitir, nota emitida
  poe('abertos', 'Movimento aberto e não concluído', 'Alguém começou e não concluiu. Conclua ou cancele.', (q.abertos || []).filter(function (m) { return m.dias >= 1 && !m.pedido; })
    .map(function (m) { return { titulo: m.rotulo + (m.ref ? ' · ref ' + m.ref : '') + (m.pedido ? ' · pedido ' + m.pedido : ''), sub: 'aberto' + (m.aberto_por ? ' por ' + m.aberto_por : '') + ' em ' + d(m.aberto_em) + ' · há ' + m.dias + (m.dias == 1 ? ' dia' : ' dias'), aba: m.tipo == 'saida' ? 'pedidos' : m.tipo }; }));
  var neg = {}; (q.negativos || []).forEach(function (p) { (neg[p.ref] = neg[p.ref] || { d: p.descricao, l: [] }).l.push(p.cor + ' ' + p.tamanho + ': ' + p.saldo); });
  poe('negativos', 'Saldo negativo', 'Saiu mais do que o estoque tinha: conte a referência de novo.', Object.keys(neg).map(function (r) { return { titulo: 'Ref ' + r + ' · ' + neg[r].d, sub: neg[r].l.join(' · '), aba: 'contagem' }; }));
  var contada = {}, sem = {};
  tabF_('Posicao').linhas.forEach(function (p) { if (p.fornecedor != F.id || !p.ref) return; if (p.contada_em && p.modo != 'entrada') contada[p.ref] = 1; else (sem[p.ref] = sem[p.ref] || { d: p.descricao, n: 0 }).n++; });
  poe('semContagem', 'Referências com movimento e nunca contadas', 'O saldo só vale para a referência inteira depois da contagem.', Object.keys(sem).filter(function (r) { return !contada[r]; }).sort().map(function (r) { return { titulo: 'Ref ' + r + ' · ' + sem[r].d, sub: sem[r].n + (sem[r].n == 1 ? ' código' : ' códigos') + ' com movimento', aba: 'contagem' }; }));
  poe('etiqueta', 'Etiqueta a trocar', 'A etiqueta da peça não bate com a peça: separe e troque.', (q.etiquetaTrocar || []).map(function (p) { return { titulo: 'Ref ' + p.ref + ' · ' + p.descricao, sub: p.cor + ' ' + p.tamanho + (p.contada_em ? ' · contada em ' + d(p.contada_em) : ''), aba: 'estoque' }; }));
  if (gestor) {
    // v2.28 (item 16): separação cancelada com peças bipadas, até o gestor desfazer ou marcar "ciente"
    poe('sepCancelada', 'Separação cancelada com peças bipadas', 'O bipado ficou guardado. Desfaça se o cancelamento foi engano; se foi de propósito, marque "ciente".',
      sepCanceladasF_(F, tabF_('Movimentos').linhas, hoje_()).map(function (x) { return { titulo: x.loja + ' · pedido ' + x.pedido + ' · ' + x.pecas + (x.pecas == 1 ? ' peça bipada' : ' peças bipadas'), sub: 'cancelada por ' + x.por + ' em ' + d(x.em) + ' ' + String(x.em).slice(11, 16) + (x.fechada ? ' · estava fechada para a nota' + (x.fechado_por ? ' (por ' + x.fechado_por + ')' : '') : ''), aba: '', sepCanc: x.mov, loja: x.loja, pedido: x.pedido }; }));
    poe('naoEntrega', 'Linhas "não vou entregar" para cancelar', 'Continuam pendentes no pedido até serem canceladas.', (ped.naoEntrega || []).map(function (x) { return { titulo: x.loja + ' · pedido ' + x.pedido + ' · ' + x.descricao + ' ' + x.cor + ' ' + x.tamanho, sub: x.pendente + (x.pendente == 1 ? ' pendente' : ' pendentes') + (x.motivo ? ' · ' + x.motivo : ''), aba: 'pedidos', pedido: x.pedido, loja: x.loja }; }));
    poe('cadastro', 'Cadastro para o Raphael corrigir', 'Código sem cadastro ou de outro fornecedor no sistema da bb básico.', (q.semCadastro || []).map(function (x) { return { titulo: 'Código ' + x.codigo + ' sem cadastro', sub: 'entradas ' + x.entradas + ' · saídas ' + x.saidas, aba: '' }; })
      .concat((q.outroFornecedor || []).map(function (x) { return { titulo: 'Ref ' + x.ref + ' · ' + x.descricao + ' ' + x.cor + ' ' + x.tamanho, sub: 'no cadastro é de outro fornecedor', aba: '' }; })));
  }
  return blocos;
}

// v2.24 — Os pedidos por etapa (pedido do Raphael, 26/11: "mais direto, mais quebradinho"): a separar · em separação · nota a emitir · nota emitida.
// Vale para o Raphael, para o gestor e para quem bipa. As notas emitidas vão dos últimos 90 dias; o filtro de período e a busca são da página.
function etapasForn_(q, meus, hoje) {
  var ab = ((q.pedidos || {}).abertos) || [], bip = {}, lim = somaDias_(hoje, -90);
  meus.forEach(function (m) { if (m.situacao != 'aberto' || m.tipo != 'saida' || !m.pedido) return; var qq = {}; try { qq = ((JSON.parse(m.parcial || '{}') || {}).srv || {}).q || {}; } catch (e) { } bip[String(m.pedido)] = somaQ_(qq); });
  var base = function (p) { return { pedido: String(p.pedido), loja: p.loja, nome: p.nome || '', pecas: p.pendente, qtd: p.qtd, saiu: p.separado, criado_em: p.criado_em, dias: p.dias, parado: !!p.parado, ultima_nf: p.ultima_nf || '', ultima_nf_em: p.ultima_nf_em || '', nao_tenho: p.nao_tenho || 0 }; };
  return {
    hoje: hoje,
    separar: ab.filter(function (p) { return !p.sep; }).map(base),
    separando: ab.filter(function (p) { return p.sep && !p.sep.fechado_em; }).map(function (p) { var x = base(p); x.mov = p.sep.id; x.por = p.sep.aberto_por; x.desde = p.sep.aberto_em; x.bipadas = bip[String(p.pedido)] || 0; x.dias = diasEntre_(String(p.sep.aberto_em).slice(0, 10), hoje); return x; }),
    nota: q.aguardandoNota || [],
    emitidas: meus.filter(function (m) { return m.situacao == 'concluido' && m.tipo == 'saida' && m.nf && String(m.concluido_em).slice(0, 10) >= lim; })
      .map(function (m) { return { mov: m.id, nf: String(m.nf), loja: m.destino_nome, pedido: String(m.pedido || ''), pecas: Number(m.pecas || 0), em: String(m.concluido_em), quem: m.quem }; })
      .sort(function (a, b) { return a.em < b.em ? 1 : -1; })
  };
}

// ---------- Painel do Raphael ----------
function fornPainel_(P) {
  if (!FORN.length) return [];
  garanteAbasF0_();
  P = P || params_();
  var movs = tabF_('Movimentos').linhas, pos = tabF_('Posicao').linhas, hoje = hoje_(), lim = somaDias_(hoje, -30), pedL = tabF_('Pedidos').linhas, lojas = [];
  try { lojas = lojasF_(); } catch (e) { log_('lojas forn', e && e.message); }
  var url = 'https://docs.google.com/spreadsheets/d/' + PropertiesService.getScriptProperties().getProperty('SHEET_FORN_ID');
  var quadros = FORN.map(function (F) {
    var meus = movs.filter(function (m) { return m.fornecedor == F.id; });
    var concl = meus.filter(function (m) { return m.situacao == 'concluido' || m.situacao == 'estornado'; }).sort(function (a, b) { return a.concluido_em < b.concluido_em ? 1 : -1; });
    var ult = concl.filter(function (m) { return m.situacao == 'concluido'; })[0];
    var p7 = function (dias, tipo) { var l = somaDias_(hoje, -dias); return concl.filter(function (m) { return m.situacao == 'concluido' && m.tipo == tipo && String(m.concluido_em).slice(0, 10) > l; }).reduce(function (s, m) { return s + Number(m.pecas || 0); }, 0); };
    var minhas = pos.filter(function (p) { return p.fornecedor == F.id; });
    return {
      id: F.id, nome: F.nome, planilha: url, resumo: resumoPosF_(pos, F.id), lojas: lojas, motivos: MOTIVOS_NE_F,
      pedidos: pedidosPainelF_(F, pedL, movs, P, hoje), // v2.12
      fotos: !FOTOS_RESP_ ? null : String(P.FOTOS_TODAS) == 'nao' ? fotosPainelF_(F, lim) : fotosPainelTodasF_(F), semFotos: !FOTOS_RESP_, fotosTodas: String(P.FOTOS_TODAS) != 'nao', // v2.29: todas as fotos atuais; as miniaturas vêm em blocos (fotosMini). Desligado: como antes
      // sem movimento: o último concluído (ou, sem nenhum concluído, o primeiro aberto) tem SEM_MOV_F dias ou mais
      ultimo: ult ? ult.concluido_em : '', semMovimento: (function () { var r = ult ? String(ult.concluido_em) : meus.reduce(function (mn, m) { return !mn || String(m.aberto_em) < mn ? String(m.aberto_em) : mn; }, ''); return !!r && diasEntre_(r.slice(0, 10), hoje) >= SEM_MOV_F; })(),
      fluxo: { entradas7: p7(7, 'entrada'), saidas7: p7(7, 'saida'), entradas30: p7(30, 'entrada'), saidas30: p7(30, 'saida'), devolucoes30: p7(30, 'devolucao') },
      abertos: meus.filter(function (m) { return m.situacao == 'aberto'; }).map(function (m) { var v = movViewF_(m); v.dias = diasEntre_(String(m.aberto_em).slice(0, 10), hoje); v.parado = v.dias >= PRAZO_ABERTO_F; return v; }),
      negativos: minhas.filter(function (p) { return p.contada_em && Number(p.saldo) < 0; }).map(function (p) { return { sku: p.sku, ref: p.ref, descricao: p.descricao, cor: p.cor, tamanho: p.tamanho, saldo: Number(p.saldo) }; }),
      semCadastro: minhas.filter(function (p) { return p.obs == 'sem cadastro'; }).map(function (p) { return { codigo: p.sku, entradas: Number(p.entradas || 0), saidas: Number(p.saidas || 0), saldo: p.saldo === '' ? null : Number(p.saldo) }; }),
      outroFornecedor: minhas.filter(function (p) { return p.obs == 'outro fornecedor'; }).map(function (p) { return { sku: p.sku, ref: p.ref, descricao: p.descricao, cor: p.cor, tamanho: p.tamanho }; }),
      etiquetaTrocar: minhas.filter(function (p) { return p.obs == SIT_F.etiqueta_divergente; }).map(function (p) { return { sku: p.sku, ref: p.ref, descricao: p.descricao, cor: p.cor, tamanho: p.tamanho, contada_em: p.contada_em }; }),
      temGestor: !!F.gestor, ajustesGestor: ajustesGestorF_(F, lim), // v2.21
      aguardandoNota: meus.filter(function (m) { return m.situacao == 'aberto' && m.fechado_em; }).map(function (m) { var x = sepListaF_(F, m, pedL); x.dias = diasEntre_(String(m.fechado_em).slice(0, 10), hoje); x.fora = x.dias > (n_(P.PRAZO_NOTA_FORN) || 1); return x; })
        .sort(function (a, b) { return a.fechado_em < b.fechado_em ? -1 : 1; }), // v2.22
      movimentos: concl.filter(function (m) { return String(m.concluido_em).slice(0, 10) >= lim; }).slice(0, 80).map(function (m) {
        var et = {}; try { et = JSON.parse(m.etiquetas || '{}') || {}; } catch (e) { }
        return { id: m.id, tipo: m.tipo, rotulo: TIPOS_F[m.tipo], ref: m.ref_contagem, destino_nome: m.destino_nome, nf: m.nf, concluido_em: m.concluido_em, quem: m.quem, pecas: Number(m.pecas || 0), situacao: m.situacao, obs: m.obs, pedido: m.pedido || '',
          modo: m.tipo == 'contagem' ? (m.modo || 'rapida') : '', difEtiqueta: (et.dif || []).length, etiOutras: somaQ_(et.outros) };
      })
    };
  });
  quadros.forEach(function (q) { try { q.etapas = etapasForn_(q, movs.filter(function (m) { return m.fornecedor == q.id; }), hoje); } catch (e) { q.etapas = null; log_('etapas forn', e && e.message); } }); // v2.24
  quadros.forEach(function (q) { try { q.tarefas = tarefasForn_(fornDe_(q.id), q, true); } catch (e) { q.tarefas = []; log_('tarefas forn', e && e.message); } }); // v2.21
  return quadros;
}
// Estorno (só o Raphael): desfaz no saldo o efeito de uma entrada, saída ou devolução concluída. O que foi contado depois
// do movimento já absorveu o efeito dele: nessas referências o estorno não mexe no saldo.
function estornarF_(b) {
  var F = fornDe_(b.forn), motivo = String(b.motivo || '').trim().slice(0, 200);
  if (!motivo) throw new Error('diga o motivo do estorno');
  var T = tabF_('Movimentos'), m = T.acha(function (x) { return x.id == b.mov && x.fornecedor == F.id; });
  if (!m) throw new Error('movimento não encontrado');
  if (m.situacao != 'concluido') throw new Error('só movimento concluído pode ser estornado');
  if (m.tipo == 'contagem') throw new Error('contagem não se estorna: conte a referência de novo');
  var sh = planF_().getSheetByName('Itens'), cab = ABAS_F.Itens, n = sh.getLastRow(), itens = [];
  if (n > 1) sh.getRange(2, 1, n - 1, cab.length).getValues().forEach(function (r) { var o = {}; cab.forEach(function (c, i) { o[c] = txt_(r[i]); }); if (o.mov == m.id) itens.push(o); });
  var P = tabF_('Posicao'), campo = { entrada: 'entradas', saida: 'saidas', devolucao: 'devolucoes' }[m.tipo], ag = agora_(), mexeu = 0;
  itens.forEach(function (i) {
    var p = P.acha(function (x) { return x.fornecedor == F.id && x.sku == i.sku; });
    if (!p) return;
    if (p.contada_em && p.contada_em > m.concluido_em) return; // contado depois: a contagem já vale
    var q = Math.abs(Number(i.qtd));
    p[campo] = Number(p[campo] || 0) - q; p.ultimo_mov = ag;
    if (p.contada_em) p.saldo = Number(p.saldo || 0) - Number(i.qtd);
    mexeu++;
  });
  var volta = 0;
  if (m.pedido) { // v2.12: o estorno devolve as peças como pendentes ao pedido de origem
    var PT = tabF_('Pedidos');
    itens.forEach(function (i) {
      var l = PT.acha(function (x) { return x.fornecedor == F.id && String(x.pedido) == String(m.pedido) && chaveCod_(x.sku) == chaveCod_(i.sku); });
      if (!l) return;
      var q = Math.abs(Number(i.qtd));
      l.separado = Math.max(0, n_(l.separado) - q); l.pendente = n_(l.pendente) + q; l.marca = ''; l.motivo = '';
      l.obs = (l.obs ? l.obs + ' | ' : '') + 'estorno da NF ' + m.nf + ' em ' + ag.slice(0, 10) + ': ' + q + ' de volta ao pendente' + (l.situacao == 'cancelado' ? ' (a linha estava cancelada e foi reaberta)' : '');
      if (l.situacao == 'cancelado') l.situacao = '';
      l.situacao = sitLinhaF_(l); l.atualizado_em = ag; volta += q;
    });
    PT.mudou = true; PT.grava();
  }
  m.situacao = 'estornado'; m.obs = (m.obs ? m.obs + ' | ' : '') + 'estornado em ' + ag.slice(0, 10) + (AUTOR_F != 'Raphael' ? ' pelo ' + AUTOR_F : '') + ': ' + motivo + (m.pedido ? ' (' + volta + ' peça(s) de volta ao pendente do pedido ' + m.pedido + ')' : ''); m.atualizado_em = ag;
  P.mudou = true; P.grava(); T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'estornar', m.id + ' ' + m.tipo + ' (' + mexeu + ' códigos): ' + motivo);
}

// ---------- Fotos (v2.14) ----------
// Pedido do Raphael (24/11): na contagem, a MX tira uma foto de cada variação (referência + cor) que ainda não tem foto, porque
// às vezes ele não tem foto do produto. Opcional, não trava a contagem. Uma foto por referência + cor: a nova substitui a anterior,
// que fica na pasta com a data no nome. Arquivo no Drive da conta dona do app, pasta "Fotos dos fornecedores › <nome do fornecedor>",
// nome no padrão das fotos do Raphael: "REF Descrição - Cor.jpg". As fotos não ficam públicas: a miniatura (feita no celular) fica
// na aba Fotos e chega à MX pelo próprio app; o Raphael abre o arquivo pelo link do painel (logado na conta).
var FOTO_MAX_F = 4000000, MINI_MAX_F = 40000; // caracteres em base64: a foto já chega reduzida pelo celular (~300 KB)
function tituloF_(s) { return String(s || '').toLowerCase().replace(/(^|\s|\/|-)\S/g, function (x) { return x.toUpperCase(); }).replace(/\s+/g, ' ').trim(); }
function nomeFotoF_(ref, descricao, cor) { return (refNorm_(ref) + ' ' + tituloF_(descricao) + ' - ' + tituloF_(cor) + '.jpg').replace(/[\\/:*?"<>|]/g, '-'); }
function pastaFotosF_(F) {
  var p = PropertiesService.getScriptProperties(), k = 'FOTOS_PASTA_' + F.id, id = p.getProperty(k);
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { } }
  var rid = p.getProperty('FOTOS_RAIZ'), raiz = null;
  if (rid) { try { raiz = DriveApp.getFolderById(rid); } catch (e) { } }
  if (!raiz) { raiz = DriveApp.createFolder('Fotos dos fornecedores'); p.setProperty('FOTOS_RAIZ', raiz.getId()); }
  var pasta = raiz.createFolder(F.nome);
  p.setProperty(k, pasta.getId());
  return pasta;
}
// A aba Fotos é lida sem a coluna da miniatura (a última), para não pesar com o tempo; a miniatura é lida só nas linhas que interessam.
function fotosShF_() { return planF_().getSheetByName('Fotos'); }
function fotosIndiceF_(sh) {
  if (!sh) return [];
  var n = sh.getLastRow(), cab = ABAS_F.Fotos, nc = cab.length - 1;
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, nc).getValues().map(function (r, i) { var o = { linha: i + 2 }; for (var j = 0; j < nc; j++) o[cab[j]] = txt_(r[j]); return o; })
    .filter(function (o) { return o.fornecedor; });
}
function miniF_(sh, linha) { return txt_(sh.getRange(linha, ABAS_F.Fotos.length, 1, 1).getValues()[0][0]); }
function fotosRefF_(F, ref) {
  var sh = fotosShF_(), o = {};
  fotosIndiceF_(sh).forEach(function (l) {
    if (l.fornecedor == F.id && refNorm_(l.ref) == refNorm_(ref) && l.situacao == 'atual') o[l.cor] = { cor: l.cor, quando: l.quando, quem: l.quem, mini: miniF_(sh, l.linha) };
  });
  return o;
}
function fotoF_(F, b) {
  var T = tabF_('Movimentos'), m = movAbertoF_(T, F, b.mov);
  if (m.tipo != 'contagem') throw new Error('a foto é tirada na contagem');
  var cor = String(b.cor || ''), img = String(b.img || '').replace(/^data:image\/\w+;base64,/, ''), mini = String(b.mini || '').replace(/^data:image\/\w+;base64,/, '');
  if (!img) throw new Error('foto vazia');
  if (img.length > FOTO_MAX_F) throw new Error('foto grande demais; tire de novo');
  if (mini.length > MINI_MAX_F) mini = '';
  var g = gradeRefF_(m.ref_contagem).filter(function (i) { return i.cor == cor; });
  if (!g.length) throw new Error('a cor ' + cor + ' não é da referência ' + m.ref_contagem);
  var ref = refNorm_(m.ref_contagem), desc = g[0].descricao, nome = nomeFotoF_(ref, desc, cor), pasta = pastaFotosF_(F), ag = agora_(), quem = String(b.quem || '').trim();
  // a foto anterior da mesma variação fica na pasta, com a data no nome
  var it = pasta.getFilesByName(nome), carimbo = ag.slice(8, 10) + '-' + ag.slice(5, 7) + '-' + ag.slice(0, 4) + ' ' + ag.slice(11, 13) + ag.slice(14, 16);
  while (it.hasNext()) { var velho = it.next(); velho.setName(nome.replace(/\.jpg$/, '') + ' (substituída ' + carimbo + ').jpg'); }
  var arq = pasta.createFile(Utilities.newBlob(Utilities.base64Decode(img), 'image/jpeg', nome));
  var sh = fotosShF_(), cSit = ABAS_F.Fotos.indexOf('situacao') + 1;
  fotosIndiceF_(sh).forEach(function (l) { if (l.fornecedor == F.id && refNorm_(l.ref) == ref && l.cor == cor && l.situacao == 'atual') sh.getRange(l.linha, cSit, 1, 1).setValues([['substituida']]); });
  var nova = { quando: ag, fornecedor: F.id, ref: ref, descricao: desc, cor: cor, arquivo: arq.getId(), nome: nome, url: arq.getUrl(), quem: quem, mov: m.id, situacao: 'atual', mini: mini };
  sh.appendRow(ABAS_F.Fotos.map(function (c) { return nova[c]; }));
  logF_(F.id, quem, 'foto', nome);
  return { msg: 'Foto guardada: ' + ref + ' ' + cor + '.', foto: { cor: cor, quando: ag, quem: quem, mini: mini } };
}
// Painel: as fotos atuais dos últimos 30 dias, com link para o arquivo; miniatura só nas 24 mais recentes.
function fotosPainelF_(F, lim) {
  var sh = fotosShF_();
  return fotosIndiceF_(sh).filter(function (l) { return l.fornecedor == F.id && l.situacao == 'atual' && String(l.quando).slice(0, 10) >= lim; })
    .sort(function (a, b) { return a.quando < b.quando ? 1 : -1; }).slice(0, 60)
    .map(function (l, i) { return { ref: l.ref, descricao: l.descricao, cor: l.cor, quando: l.quando, quem: l.quem, url: l.url, nome: l.nome, mini: i < 24 ? miniF_(sh, l.linha) : '' }; });
}
// Rodar uma vez no editor do Apps Script, antes de implantar a v2.14: o Google pede a autorização para o app gravar no Drive.
function autorizarFotos() { var r = DriveApp.getRootFolder(); Logger.log('Drive autorizado: ' + r.getName()); return 'ok'; }

// ===== 85_pedidos_forn.gs =====
// v2.12 — Pedidos do fornecedor e a aba "Separar pedido" (decisões do Raphael em 22/11/2026).
// - Cada pedido é uma unidade própria (número, data, loja) e chega a qualquer momento, um de cada vez.
// - Só o Raphael inclui (painel: arquivo do consolidado ou digitando), altera e cancela linha, sempre com motivo.
// - O app confere se cada código é do fornecedor e recusa linha repetida no mesmo pedido.
// - O fornecedor entra num pedido e bipa contra ele: peça fora do pedido ou acima do que falta é recusada.
// - Pode faturar parte. O que não sai continua pendente no próprio pedido, marcado "não tenho" ou "não vou entregar"
//   (este com motivo); só o Raphael cancela. Vários pedidos podem estar em separação ao mesmo tempo, por dias.
// - v2.13: a separação aberta trava a contagem só das referências do pedido (sepTravamRefF_).
// - Toda saída é por pedido: a saída avulsa deixou de existir.
// - Pedido parado: PRAZO_PEDIDO_FORN dias sem nota e com peça pendente (conta da inclusão ou da última nota).
// - O estorno de uma saída devolve as peças como pendentes ao pedido de origem.

var MARCAS_F = { nao_tenho: 'não tenho', nao_entrega: 'não vou entregar' };
var MOTIVOS_NE_F = ['Fora de linha', 'Sem produção', 'Outro'];
var SQL_REFS_F = "WITH p AS (SELECT * FROM produtos QUALIFY row_number() OVER (PARTITION BY sku) = 1)\n" +
  "SELECT ltrim(sku, '0') AS k, sku, ltrim(referencia, '0') AS ref, coalesce(descricao, '') AS descricao, coalesce(cor, '') AS cor, coalesce(tamanho, '') AS tamanho,\n" +
  " coalesce(fornecedor, '') AS forn, coalesce(fornecedor_nome, '') AS forn_nome, count(*) OVER () AS tot FROM p WHERE ltrim(referencia, '0') IN ({{REFS}})";

function n_(v) { var x = Number(v); return isFinite(x) ? x : 0; }
function normTxtF_(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase().replace(/\s+/g, ' '); }
function normTamF_(t) { var x = normTxtF_(t); return /^\d+$/.test(x) ? String(Number(x)) : x; } // "02" e "2" são o mesmo tamanho
function sitLinhaF_(l) { if (l.situacao == 'cancelado') return 'cancelado'; if (n_(l.pendente) <= 0) return 'atendido'; return n_(l.separado) > 0 ? 'parcial' : 'aberto'; }
function rotuloLinhaF_(l) { return [l.ref ? 'ref ' + l.ref : '', l.descricao, l.cor, l.tamanho].filter(Boolean).join(' '); }

// ---------- Cadastro: cada item do pedido vira um código do fornecedor ----------
// itens: [{ sku | codigo } ou { ref, cor, tamanho }, qtd]. Devolve, na mesma ordem, { ok, sku, ref, descricao, cor, tamanho, qtd } ou { ok: false, erro }.
function resolveItensF_(F, itens) {
  var codF = String(F.codigo || '').replace(/^0+/, ''), cods = [], refs = {}, grade = {};
  itens.forEach(function (i) { if (i.sku || i.codigo) cods.push(chaveCod_(i.sku || i.codigo)); else if (i.ref) refs[refNorm_(i.ref)] = 1; });
  var info = cods.length ? produtosF_(cods) : {}, lr = Object.keys(refs);
  for (var j = 0; j < lr.length; j += 300) consulta_(SQL_REFS_F, { REFS: lr.slice(j, j + 300).map(sqlTxt_).join(', ') }).forEach(function (r) { (grade[String(r.ref)] = grade[String(r.ref)] || []).push(r); });
  return itens.map(function (i) {
    var rot = String(i.rotulo || [i.ref ? 'ref ' + i.ref : '', i.cor, i.tamanho].filter(Boolean).join(' ') || (i.sku || i.codigo || '')).slice(0, 120), q = n_(i.qtd), x = null;
    if (!(q > 0) || Math.round(q) != q) return { ok: false, rotulo: rot, qtd: i.qtd, erro: 'quantidade inválida' };
    if (i.sku || i.codigo) { var p = info[chaveCod_(i.sku || i.codigo)]; if (p && p.achou) x = p; else return { ok: false, rotulo: rot, qtd: q, erro: 'código sem cadastro' }; }
    else {
      var cands = grade[refNorm_(i.ref)] || [];
      if (!cands.length) return { ok: false, rotulo: rot, qtd: q, erro: 'referência sem cadastro' };
      var c = normTxtF_(i.cor), t = normTamF_(i.tamanho), r = cands.filter(function (y) { return normTxtF_(y.cor) == c && normTamF_(y.tamanho) == t; })[0];
      if (!r) return { ok: false, rotulo: rot, qtd: q, erro: 'cor ou tamanho sem cadastro nesta referência' };
      x = { sku: String(r.sku), ref: String(r.ref), descricao: String(r.descricao), cor: String(r.cor), tamanho: String(r.tamanho), forn: String(r.forn), forn_nome: String(r.forn_nome) };
    }
    if (codF && String(x.forn).replace(/^0+/, '') != codF) return { ok: false, rotulo: rot, qtd: q, erro: 'é de outro fornecedor (' + (x.forn_nome || x.forn) + ')' };
    return { ok: true, rotulo: rot, sku: String(x.sku), ref: String(x.ref), descricao: String(x.descricao), cor: String(x.cor), tamanho: String(x.tamanho), qtd: q };
  });
}
// Linha repetida no mesmo pedido: a primeira vale, as outras são recusadas. Ao acrescentar num pedido que já existe, o código que
// já está nele também é recusado (muda-se a quantidade da linha).
function marcaRepetidasF_(r, jaNoPedido, num) {
  var visto = {};
  r.forEach(function (x) {
    if (!x.ok) return;
    var k = chaveCod_(x.sku);
    if (jaNoPedido[k]) { x.ok = false; x.erro = 'já está no pedido ' + num + ': altere a quantidade da linha'; return; }
    if (visto[k]) { x.ok = false; x.erro = 'linha repetida no pedido'; return; }
    visto[k] = 1;
  });
  return r;
}
function linhasPedidoF_(T, F, num) { return T.filtra(function (l) { return l.fornecedor == F.id && String(l.pedido) == String(num); }); }

// ---------- Painel: conferir, incluir, alterar, cancelar ----------
// Conferir (não grava): cada aba do arquivo, ou o pedido digitado, com o resultado linha a linha.
function pedValidarF_(b) {
  var F = fornDe_(b.forn), T = tabF_('Pedidos'), ja = {};
  if (b.pedido) linhasPedidoF_(T, F, b.pedido).forEach(function (l) { ja[chaveCod_(l.sku)] = 1; });
  return (b.pedidos || []).map(function (P) {
    var r = marcaRepetidasF_(resolveItensF_(F, P.itens || []), ja, b.pedido);
    return { aba: P.aba || '', linhas: r, ok: r.filter(function (x) { return x.ok; }).length, pecas: r.filter(function (x) { return x.ok; }).reduce(function (s, x) { return s + x.qtd; }, 0), problemas: r.filter(function (x) { return !x.ok; }).length };
  });
}
// Incluir: um ou mais pedidos novos (cada um de uma loja), ou itens novos num pedido que já existe (b.pedido).
// Tudo ou nada: com qualquer linha com problema, nada é gravado e a mensagem diz quais são.
function pedIncluirF_(b) {
  var F = fornDe_(b.forn), T = tabF_('Pedidos'), ag = agora_(), lista = b.pedidos || [], msgs = [], alvo = null, ja = {};
  if (!lista.length) throw new Error('nenhum pedido para incluir');
  if (b.pedido) {
    var lp = linhasPedidoF_(T, F, b.pedido);
    if (!lp.length) throw new Error('pedido ' + b.pedido + ' não encontrado');
    alvo = lp[0]; lp.forEach(function (l) { ja[chaveCod_(l.sku)] = 1; });
    if (lista.length > 1) throw new Error('acrescente itens a um pedido de cada vez');
  }
  var lojas = alvo ? [] : lojasF_();
  var prontos = lista.map(function (P) {
    var loja = alvo ? { filial: Number(alvo.filial), nome: alvo.loja } : lojas.filter(function (l) { return l.filial == Number(P.filial); })[0];
    var aba = P.aba ? 'Aba ' + P.aba + ': ' : '';
    if (!loja) throw new Error(aba + 'escolha a loja do pedido');
    if (!(P.itens || []).length) throw new Error(aba + 'o pedido está sem itens');
    var r = marcaRepetidasF_(resolveItensF_(F, P.itens), ja, b.pedido), ruins = r.filter(function (x) { return !x.ok; });
    if (ruins.length) throw new Error(aba + ruins.length + ' linha(s) com problema, nada foi gravado: ' + ruins.slice(0, 10).map(function (x) { return x.rotulo + ' (' + x.erro + ')'; }).join('; ') + (ruins.length > 10 ? '; …' : ''));
    return { P: P, loja: loja, linhas: r };
  });
  var num = T.linhas.filter(function (l) { return l.fornecedor == F.id; }).reduce(function (m, l) { return Math.max(m, n_(l.pedido)); }, 0);
  prontos.forEach(function (x) {
    var numero = alvo ? String(alvo.pedido) : String(++num), pecas = 0;
    x.linhas.forEach(function (l) {
      pecas += l.qtd;
      T.add({ pedido: numero, fornecedor: F.id, filial: x.loja.filial, loja: x.loja.nome, nome: alvo ? alvo.nome : String(x.P.nome || '').trim().slice(0, 80),
        origem: ['arquivo', 'minimo', 'colecao'].indexOf(x.P.origem) >= 0 ? x.P.origem : 'digitado', criado_em: alvo ? alvo.criado_em : ag, sku: l.sku, ref: l.ref, descricao: l.descricao, cor: l.cor, tamanho: l.tamanho,
        qtd: l.qtd, separado: 0, pendente: l.qtd, situacao: 'aberto', atualizado_em: ag, obs: alvo ? 'linha incluída em ' + ag.slice(0, 10) : '' });
    });
    msgs.push((alvo ? 'Pedido ' + numero + ': ' + x.linhas.length + ' linha(s) acrescentada(s), ' : 'Pedido ' + numero + ' incluído para ' + x.loja.nome + ': ' + x.linhas.length + ' linha(s), ') + pecas + (pecas == 1 ? ' peça.' : ' peças.'));
  });
  T.grava();
  logF_(F.id, AUTOR_F, 'pedido_incluir', msgs.join(' '));
  return msgs.join(' ');
}
function linhaPedidoF_(T, F, num, sku) {
  var k = chaveCod_(sku), l = T.acha(function (x) { return x.fornecedor == F.id && String(x.pedido) == String(num) && chaveCod_(x.sku) == k; });
  if (!l) throw new Error('linha não encontrada no pedido ' + num);
  return l;
}
// Alterar a quantidade de uma linha: nunca abaixo do que já saiu em nota.
function pedAlterarF_(b) {
  var F = fornDe_(b.forn), T = tabF_('Pedidos'), l = linhaPedidoF_(T, F, b.pedido, b.sku), q = n_(b.qtd), ag = agora_();
  if (l.situacao == 'cancelado') throw new Error('linha cancelada: inclua de novo se precisar');
  if (!(q > 0) || Math.round(q) != q) throw new Error('quantidade inválida');
  if (q < n_(l.separado)) throw new Error('já saíram ' + l.separado + ' peça(s) desta linha em nota: a quantidade não pode ficar abaixo disso');
  var antes = l.qtd;
  l.qtd = q; l.pendente = q - n_(l.separado); l.situacao = sitLinhaF_(l); if (!n_(l.pendente)) { l.marca = ''; l.motivo = ''; }
  l.atualizado_em = ag; l.obs = (l.obs ? l.obs + ' | ' : '') + 'quantidade ' + antes + ' → ' + q + ' em ' + ag.slice(0, 10);
  T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'pedido_alterar', 'pedido ' + b.pedido + ' ' + rotuloLinhaF_(l) + ': ' + antes + ' → ' + q);
  return 'Pedido ' + b.pedido + ': ' + rotuloLinhaF_(l) + ' passou de ' + antes + ' para ' + q + '.';
}
// Cancelar o que falta de uma linha (b.sku) ou de todas as linhas pendentes do pedido. Sempre com motivo.
function pedCancelarF_(b) {
  var F = fornDe_(b.forn), T = tabF_('Pedidos'), motivo = String(b.motivo || '').trim().slice(0, 200), ag = agora_();
  if (!motivo) throw new Error('diga o motivo do cancelamento');
  var alvo = b.sku ? [linhaPedidoF_(T, F, b.pedido, b.sku)] : linhasPedidoF_(T, F, b.pedido);
  alvo = alvo.filter(function (l) { return l.situacao != 'cancelado' && n_(l.pendente) > 0; });
  if (!alvo.length) throw new Error('nada pendente para cancelar');
  var pecas = 0;
  alvo.forEach(function (l) {
    pecas += n_(l.pendente);
    l.obs = (l.obs ? l.obs + ' | ' : '') + 'cancelado(s) ' + l.pendente + ' em ' + ag.slice(0, 10) + (l.marca ? ' (o fornecedor tinha marcado "' + MARCAS_F[l.marca] + '"' + (l.motivo ? ': ' + l.motivo : '') + ')' : '');
    l.situacao = 'cancelado'; l.pendente = 0; l.cancelado_em = ag; l.cancelado_motivo = motivo; l.atualizado_em = ag;
  });
  T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'pedido_cancelar', 'pedido ' + b.pedido + ': ' + alvo.length + ' linha(s), ' + pecas + ' peça(s): ' + motivo);
  return 'Pedido ' + b.pedido + ': ' + pecas + (pecas == 1 ? ' peça cancelada' : ' peças canceladas') + ' (' + alvo.length + ' linha' + (alvo.length == 1 ? '' : 's') + ').';
}
function linhaViewF_(l) {
  return { sku: String(l.sku), ref: l.ref, descricao: l.descricao, cor: l.cor, tamanho: l.tamanho, qtd: n_(l.qtd), separado: n_(l.separado), pendente: n_(l.pendente), situacao: l.situacao,
    marca: l.marca || '', marca_rotulo: MARCAS_F[l.marca] || '', motivo: l.motivo || '', marca_em: l.marca_em || '', ultima_nf: l.ultima_nf || '', ultima_nf_em: l.ultima_nf_em || '',
    cancelado_motivo: l.cancelado_motivo || '', obs: l.obs || '' };
}
function ordLinhasF_(a, b) { var x = (n_(a.ref) || 0) - (n_(b.ref) || 0); if (x) return x; if (a.ref != b.ref) return a.ref < b.ref ? -1 : 1; if (a.cor != b.cor) return a.cor < b.cor ? -1 : 1; return ordTam_(a.tamanho) < ordTam_(b.tamanho) ? -1 : 1; }
function pedDetalheF_(b) {
  var F = fornDe_(b.forn), lp = linhasPedidoF_(tabF_('Pedidos'), F, b.pedido);
  if (!lp.length) throw new Error('pedido ' + b.pedido + ' não encontrado');
  return { pedido: pedidosF_(F, lp)[0], linhas: lp.map(linhaViewF_).sort(ordLinhasF_) };
}
function pedGradeF_(b) {
  var F = fornDe_(b.forn), ref = refNorm_(b.ref);
  if (!ref) throw new Error('digite a referência');
  var g = gradeRefF_(ref), codF = String(F.codigo || '').replace(/^0+/, '');
  if (!g.length) throw new Error('referência ' + ref + ' não encontrada no cadastro');
  var minha = g.filter(function (x) { return !codF || String(x.forn).replace(/^0+/, '') == codF; });
  if (!minha.length) throw new Error('a referência ' + ref + ' é de outro fornecedor no cadastro (' + (g[0].forn_nome || g[0].forn) + ')');
  return minha;
}

// ---------- Resumo dos pedidos (link do fornecedor e painel) ----------
function pedidosF_(F, linhas) {
  var m = {};
  linhas.forEach(function (l) {
    if (l.fornecedor != F.id) return;
    var p = m[l.pedido] = m[l.pedido] || { pedido: String(l.pedido), filial: Number(l.filial), loja: l.loja, nome: l.nome, criado_em: l.criado_em, origem: l.origem, linhas: 0, qtd: 0, separado: 0, pendente: 0, cancelado: 0,
      nao_tenho: 0, nao_entrega: 0, pend_linhas: 0, pend_nota: 0, ultima_nf: '', ultima_nf_em: '', atualizado_em: '' };
    p.linhas++; p.qtd += n_(l.qtd); p.separado += n_(l.separado);
    if (l.situacao == 'cancelado') p.cancelado += n_(l.qtd) - n_(l.separado);
    else if (n_(l.pendente) > 0) {
      p.pendente += n_(l.pendente);
      if (l.marca == 'nao_tenho') p.nao_tenho++; if (l.marca == 'nao_entrega') p.nao_entrega++;
      p.pend_linhas++;
    }
    if (String(l.ultima_nf_em) > p.ultima_nf_em) { p.ultima_nf_em = String(l.ultima_nf_em); p.ultima_nf = l.ultima_nf; }
    if (String(l.atualizado_em) > p.atualizado_em) p.atualizado_em = String(l.atualizado_em);
  });
  // pend_nota: linhas que ficaram pendentes depois de uma nota deste pedido (aparecem marcadas como pendentes para o fornecedor)
  return Object.keys(m).map(function (k) { var p = m[k]; p.pct = p.qtd ? Math.round(100 * p.separado / p.qtd) : 0; p.pend_nota = p.ultima_nf ? p.pend_linhas : 0; return p; })
    .sort(function (a, b) { return a.criado_em != b.criado_em ? (a.criado_em < b.criado_em ? -1 : 1) : n_(a.pedido) - n_(b.pedido); });
}
// O que o fornecedor vê de um pedido para separar: só as linhas com peça pendente (o atendido e o cancelado ficam fora).
function pedidoParaSepararF_(F, num) {
  var lp = linhasPedidoF_(tabF_('Pedidos'), F, num);
  if (!lp.length) throw new Error('pedido ' + num + ' não encontrado');
  var cab = pedidosF_(F, lp)[0], sep = tabF_('Movimentos').acha(function (m) { return m.fornecedor == F.id && m.tipo == 'saida' && m.situacao == 'aberto' && String(m.pedido) == String(num); }), q = {};
  if (sep) { var pt = {}; try { pt = JSON.parse(sep.parcial || '{}') || {}; } catch (e) { } if (pt.srv) q = pt.srv.q || {}; }
  return { pedido: cab, linhas: lp.filter(function (l) { return l.situacao != 'cancelado' && n_(l.pendente) > 0; }).map(linhaViewF_).sort(ordLinhasF_),
    sep: sep ? { id: sep.id, aberto_por: sep.aberto_por, aberto_em: sep.aberto_em, q: q, fechado_em: sep.fechado_em || '', fechado_por: sep.fechado_por || '' } : null };
}
// v2.13 (Raphael, 23/11): separação de pedido aberta trava a contagem só das referências do pedido. Trava a referência que tem,
// no pedido, linha não cancelada com peça pendente (pelo pedido, não só pelo bipado: a cópia do servidor é a última que chegou do
// celular, e a peça pode ser tirada da prateleira antes de bipar) ou peça já bipada na separação (mesmo de linha cancelada depois).
// Linha atendida ou cancelada, sem peça bipada, não trava. Devolve as separações que travam, da mais antiga para a mais nova.
function sepTravamRefF_(F, abertos, ref) {
  var seps = abertos.filter(function (m) { return m.fornecedor == F.id && m.tipo == 'saida' && m.situacao == 'aberto' && m.pedido; });
  if (!seps.length) return [];
  var linhas = tabF_('Pedidos').linhas;
  return seps.filter(function (m) {
    var lp = linhas.filter(function (l) { return l.fornecedor == F.id && String(l.pedido) == String(m.pedido); }), refK = {};
    lp.forEach(function (l) { refK[chaveCod_(l.sku)] = refNorm_(l.ref); });
    if (lp.some(function (l) { return l.situacao != 'cancelado' && n_(l.pendente) > 0 && refNorm_(l.ref) == ref; })) return true;
    var pt = {}; try { pt = JSON.parse(m.parcial || '{}') || {}; } catch (e) { }
    var q = (pt.srv && pt.srv.q) || {};
    return Object.keys(q).some(function (k) { return n_(q[k]) > 0 && refK[chaveCod_(k)] == ref; });
  }).sort(function (a, b) { return a.aberto_em < b.aberto_em ? -1 : 1; })
    .map(function (m) { return { pedido: String(m.pedido), loja: m.destino_nome, aberto_por: m.aberto_por, aberto_em: m.aberto_em }; });
}
function separacoesF_(F, movs) {
  var s = {}; movs.forEach(function (m) { if (m.fornecedor == F.id && m.tipo == 'saida' && m.situacao == 'aberto' && m.pedido) s[String(m.pedido)] = { id: m.id, aberto_por: m.aberto_por, aberto_em: m.aberto_em, fechado_em: m.fechado_em || '', fechado_por: m.fechado_por || '' }; }); return s;
}

// ---------- Marcas do que ficou pendente ----------
// bm: { <código>: { m: 'nao_tenho' | 'nao_entrega', motivo } }. Linha sem escolha mantém a marca que tinha (sem marca, fica "não tenho");
// "não vou entregar" exige motivo.
function planoMarcasF_(linhas, bm) {
  var porK = {}, erros = [];
  Object.keys(bm || {}).forEach(function (k) { porK[chaveCod_(k)] = bm[k] || {}; });
  var plano = linhas.map(function (l) {
    // sem escolha nova, a linha mantém a marca que já tinha (ou fica "não tenho")
    var x = porK[chaveCod_(l.sku)] || { m: l.marca || 'nao_tenho', motivo: l.motivo }, mk = x.m == 'nao_entrega' ? 'nao_entrega' : 'nao_tenho', mot = String(x.motivo || '').trim().slice(0, 160);
    if (mk == 'nao_entrega' && !mot) erros.push(rotuloLinhaF_(l));
    return { l: l, m: mk, motivo: mot };
  });
  if (erros.length) throw new Error('diga o motivo de "não vou entregar": ' + erros.join('; '));
  return plano;
}
function aplicaMarcasF_(plano, quem, ag) {
  plano.forEach(function (x) { var l = x.l; if (l.marca != x.m || l.motivo != x.motivo) { l.marca = x.m; l.motivo = x.motivo; l.marca_em = ag; l.marca_por = quem; } l.atualizado_em = ag; });
}
// Só as marcas, sem nota (o fornecedor não tem nada do pedido agora). Uma separação aberta e vazia desse pedido é cancelada.
function marcarF_(F, b) {
  var quem = String(b.quem || '').trim().slice(0, 60), ag = agora_(), T = tabF_('Pedidos'), num = String(b.pedido || '');
  if (!quem) throw new Error('diga quem está bipando');
  var pend = linhasPedidoF_(T, F, num).filter(function (l) { return l.situacao != 'cancelado' && n_(l.pendente) > 0; });
  if (!pend.length) throw new Error('o pedido ' + num + ' não tem peça pendente');
  var plano = planoMarcasF_(pend, b.marcas);
  var M = tabF_('Movimentos'), m = b.mov ? M.acha(function (x) { return x.id == b.mov && x.fornecedor == F.id && x.situacao == 'aberto' && x.tipo == 'saida' && String(x.pedido) == num; }) : null;
  if (m && m.fechado_em) throw new Error('esta separação está fechada, esperando a nota: volte para a separação antes de mudar as marcas'); // v2.22
  aplicaMarcasF_(plano, quem, ag); T.mudou = true; T.grava();
  if (b.mov) {
    if (m) { m.situacao = 'cancelado'; m.parcial = '{}'; m.atualizado_em = ag; m.obs = 'sem nota: só as marcas, por ' + quem; M.mudou = true; M.grava(); }
  }
  var nt = plano.filter(function (x) { return x.m == 'nao_tenho'; }).length, ne = plano.length - nt;
  logF_(F.id, quem, 'pedido_marcar', 'pedido ' + num + ': ' + nt + ' não tenho, ' + ne + ' não vou entregar');
  return 'Pedido ' + num + ': nada saiu. Ficou registrado: ' + [nt ? nt + ' linha(s) "não tenho"' : '', ne ? ne + ' linha(s) "não vou entregar"' : ''].filter(Boolean).join(' e ') + '. Tudo continua pendente no pedido.';
}

// ---------- Painel: o quadro dos pedidos ----------
function pedidosPainelF_(F, linhas, movs, P, hoje) {
  var prazo = n_(P.PRAZO_PEDIDO_FORN) || 7, sep = separacoesF_(F, movs), lim = somaDias_(hoje, -30);
  var ps = pedidosF_(F, linhas).map(function (p) {
    var ref = String(p.ultima_nf_em || p.criado_em).slice(0, 10);
    p.dias = ref ? diasEntre_(ref, hoje) : 0; p.parado = p.pendente > 0 && p.dias >= prazo; p.sep = sep[p.pedido] || null; return p;
  });
  var fila = function (mk) {
    return linhas.filter(function (l) { return l.fornecedor == F.id && l.situacao != 'cancelado' && n_(l.pendente) > 0 && l.marca == mk; })
      .map(function (l) { var v = linhaViewF_(l); v.pedido = String(l.pedido); v.loja = l.loja; return v; })
      .sort(function (a, b) { return a.marca_em < b.marca_em ? -1 : 1; });
  };
  return { prazo: prazo, abertos: ps.filter(function (p) { return p.pendente > 0; }), encerrados: ps.filter(function (p) { return !p.pendente && String(p.atualizado_em).slice(0, 10) >= lim; }).reverse(),
    naoTenho: fila('nao_tenho'), naoEntrega: fila('nao_entrega') };
}

// ===== 87_grade_mx.gs =====
// v2.25 — Mínimo de reposição por loja e reposição da MX pelo mínimo (pedidos do Raphael em 29/11/2026).
// - O mínimo de cada código em cada loja é DADO: vem de fora (rotina e skill próprias do Raphael, que calculam pelo prazo da MX,
//   pela venda e pelos estoques) e é importado no app. O app não calcula o mínimo (decisão do Raphael, 29/11).
// - Mora numa planilha Google da conta do app ("Mínimo de reposição - lojas próprias", propriedade SHEET_GRADE_ID), criada pelo
//   app na primeira importação: uma aba por loja (Terraço, Flamboyant, Goiânia Shopping) e a aba Historico. A importação, por loja,
//   substitui o mínimo inteiro daquela loja (código que não vem no arquivo sai) e mostra antes o que entra, sai e muda.
//   Nos nomes do código, "grade" = este mínimo.
// - Reposição (só os códigos do fornecedor, hoje a MX Têxtil): falta da loja = mínimo − estoque da última carga (negativo conta 0)
//   − transferência entre lojas a caminho (feita no sistema e sem entrada, até CAMINHO_MAX dias) − transferência do app ainda
//   não lançada no sistema − pendente nos pedidos do fornecedor no app − nota do fornecedor já emitida no app e ainda sem
//   entrada na loja (notas_entrada). Nada vai para o fornecedor sozinho: o painel mostra a sugestão e o Raphael gera o pedido,
//   loja a loja, com a chave REPOSICAO_GRADE ligada. O pedido nasce em "A separar" com a origem "minimo".
// - Falta no fornecedor (só no painel do Raphael; a tela da MX não muda): por código, o que as lojas vão puxar (falta das lojas
//   + pendente de todos os pedidos) contra o saldo que ele tem em casa. Só para código de referência já contada: sem contagem
//   o saldo é "não sei", não zero.
// - Notas do fornecedor (notasItens_): os itens de cada nota emitida no app, para ver no painel e baixar em planilha (cruzar com o XML fora do app).
// - Vale só para as três lojas próprias; franquias ficam fora até o Raphael decidir.

var COLS_G = ['ref', 'cor', 'tamanho', 'sku', 'descricao', 'fornecedor', 'minimo', 'atualizado_em', 'obs'];
var HIST_G = ['quando', 'loja', 'quem', 'acao', 'detalhe'];
var SQL_REP_EST = "SELECT filial, ltrim(sku, '0') AS k, arg_max(saldo, data) AS s, count(*) OVER () AS tot FROM estoque_diario\n" +
  " WHERE filial IN (43,45,1097) AND data <= '{{ATE}}' AND ltrim(sku, '0') IN ({{CODS}}) GROUP BY 1, 2";
var SQL_REP_CAM = "SELECT t.recebe AS filial, ltrim(k.sku, '0') AS k, sum(abs(k.qtd)) AS q, count(*) OVER () AS tot FROM transferencias t\n" +
  " JOIN kardex k ON k.filial = t.envia AND ltrim(k.documento, '0') = ltrim(t.romaneio, '0') AND k.operacao = 'TRANSFERENCIA_SAIDA' AND k.data > '{{DCAM}}'\n" +
  " WHERE t.envia IN (43,45,1097) AND t.recebe IN (43,45,1097) AND coalesce(t.entrada, '') = '' AND t.saida > '{{DCAM}}' AND t.saida <= '{{ATE}}'\n" +
  " AND ltrim(k.sku, '0') IN ({{CODS}}) GROUP BY 1, 2";
var SQL_REP_NOTAS = "SELECT filial, ltrim(nota, '0') AS nota, count(*) OVER () AS tot FROM notas_entrada\n" +
  " WHERE ltrim(fornecedor, '0') = '{{FORN}}' AND coalesce(excluida, 0) = 0 AND filial IN (43,45,1097) AND ltrim(nota, '0') IN ({{NOTAS}}) GROUP BY 1, 2";

// ---------- Planilha do mínimo ----------
function abaG_(f) { if (LOJAS_IDS.indexOf(Number(f)) < 0) throw new Error('o mínimo de reposição é só das lojas próprias'); return NOME_LOJA[f]; }
function temPlanG_() { return !!PropertiesService.getScriptProperties().getProperty('SHEET_GRADE_ID'); }
function planG_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('SHEET_GRADE_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('Mínimo de reposição - lojas próprias');
  if (!id) p.setProperty('SHEET_GRADE_ID', ss.getId());
  LOJAS_IDS.forEach(function (f) { criaAbaG_(ss, NOME_LOJA[f], COLS_G); });
  criaAbaG_(ss, 'Historico', HIST_G);
  return ss;
}
function criaAbaG_(ss, nome, cab) {
  var sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.getRange(1, 1, sh.getMaxRows(), cab.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, cab.length).setValues([cab]);
    sh.setFrozenRows(1);
  } else if (sh.getRange(1, 1, 1, cab.length).getValues()[0].join('|') != cab.join('|')) sh.getRange(1, 1, 1, cab.length).setValues([cab]);
}
function tabG_(f) { var n = abaG_(f); return tabelaEm_(planG_().getSheetByName(n), COLS_G, n); }
function logG_(f, acao, detalhe) {
  try { planG_().getSheetByName('Historico').appendRow([agora_(), f ? NOME_LOJA[f] : '', AUTOR_F, acao, String(detalhe || '').slice(0, 45000)]); } catch (e) { }
}
// Grade em uso de uma loja: { chave do código: linha }, só com grade > 0 (piso 0 = fora do sortimento).
function gradeDe_(f) {
  if (!temPlanG_()) return {};
  var o = {};
  tabG_(f).linhas.forEach(function (l) { var g = n_(l.minimo); if (g > 0 && l.sku) o[chaveCod_(l.sku)] = { sku: String(l.sku), ref: l.ref, descricao: l.descricao, cor: l.cor, tamanho: l.tamanho, fornecedor: String(l.fornecedor), grade: g }; });
  return o;
}
function gradeResumo_() {
  var url = temPlanG_() ? 'https://docs.google.com/spreadsheets/d/' + PropertiesService.getScriptProperties().getProperty('SHEET_GRADE_ID') : '';
  return { planilha: url, lojas: LOJAS_IDS.map(function (f) {
    if (!url) return { filial: f, nome: NOME_LOJA[f], codigos: 0, pecas: 0, atualizado_em: '' };
    var g = tabG_(f).linhas, em = g.reduce(function (m, l) { return String(l.atualizado_em) > m ? String(l.atualizado_em) : m; }, '');
    var c = g.filter(function (l) { return n_(l.minimo) > 0; });
    return { filial: f, nome: NOME_LOJA[f], codigos: c.length, pecas: c.reduce(function (s, l) { return s + n_(l.minimo); }, 0), atualizado_em: em };
  }) };
}

// ---------- Importação por loja ----------
// itens: [{ ref, cor, tamanho, grade } ou { sku, grade }]. Confere cada linha no cadastro (qualquer fornecedor) e compara com a grade atual.
function gradeConfere_(b) {
  var f = Number(b.filial); abaG_(f);
  var itens = b.itens || [];
  if (!itens.length) throw new Error('o arquivo está sem linhas de mínimo');
  var ruins = [], bons = [], visto = {};
  var r = resolveItensF_({ codigo: '' }, itens.map(function (i) { return { sku: i.sku, codigo: i.codigo, ref: i.ref, cor: i.cor, tamanho: i.tamanho, rotulo: i.rotulo, qtd: 1 }; }));
  r.forEach(function (x, k) {
    var g = Number(String(itens[k].grade == null ? '' : itens[k].grade).trim().replace(',', '.'));
    x.grade = itens[k].grade;
    if (!x.ok) { ruins.push(x); return; }
    if (!isFinite(g) || g < 0 || Math.round(g) != g || String(itens[k].grade == null ? '' : itens[k].grade).trim() === '') { x.ok = false; x.erro = 'mínimo inválido'; ruins.push(x); return; }
    var c = chaveCod_(x.sku);
    if (visto[c]) { x.ok = false; x.erro = 'linha repetida no arquivo'; ruins.push(x); return; }
    visto[c] = 1; x.grade = g; bons.push(x);
  });
  var info = bons.length ? produtosF_(bons.map(function (x) { return chaveCod_(x.sku); })) : {};
  bons.forEach(function (x) { var p = info[chaveCod_(x.sku)]; x.fornecedor = p && p.achou ? p.forn : ''; });
  var atual = temPlanG_() ? gradeDe_(f) : {}, novo = {}, entram = [], saem = [], mudam = [];
  bons.forEach(function (x) { if (x.grade > 0) novo[chaveCod_(x.sku)] = x; });
  Object.keys(novo).forEach(function (c) { var x = novo[c]; if (!atual[c]) entram.push({ rotulo: rotuloLinhaF_(x), grade: x.grade }); else if (atual[c].grade != x.grade) mudam.push({ rotulo: rotuloLinhaF_(x), antes: atual[c].grade, grade: x.grade }); });
  Object.keys(atual).forEach(function (c) { if (!novo[c]) saem.push({ rotulo: rotuloLinhaF_(atual[c]), antes: atual[c].grade }); });
  var soma = function (o) { return Object.keys(o).reduce(function (s, c) { return s + o[c].grade; }, 0); };
  return { filial: f, loja: NOME_LOJA[f], bons: bons, linhas: itens.length, ok: bons.length,
    problemas: ruins.map(function (x) { return { rotulo: x.rotulo, erro: x.erro }; }),
    entram: entram, saem: saem, mudam: mudam, codigos_antes: Object.keys(atual).length, codigos_depois: Object.keys(novo).length, pecas_antes: soma(atual), pecas_depois: soma(novo) };
}
function gradeValidar_(b) { var c = gradeConfere_(b); delete c.bons; return lista_(c); }
function lista_(c) { ['entram', 'saem', 'mudam'].forEach(function (k) { c['n_' + k] = c[k].length; c[k] = c[k].slice(0, 60); }); c.problemas = c.problemas.slice(0, 60); return c; }
function gradeImportar_(b) {
  var c = gradeConfere_(b), f = c.filial, ag = agora_();
  if (c.problemas.length && !b.semProblema) throw new Error(c.problemas.length + ' linha(s) com problema, nada foi gravado: ' + c.problemas.slice(0, 10).map(function (x) { return x.rotulo + ' (' + x.erro + ')'; }).join('; ') + (c.problemas.length > 10 ? '; …' : ''));
  if (!c.bons.length) throw new Error('nenhuma linha válida para gravar');
  var T = tabG_(f), arq = String(b.arquivo || '').slice(0, 120);
  T.linhas = [];
  c.bons.forEach(function (x) { T.add({ ref: x.ref, cor: x.cor, tamanho: x.tamanho, sku: x.sku, descricao: x.descricao, fornecedor: x.fornecedor, minimo: x.grade, atualizado_em: ag, obs: arq ? 'arquivo ' + arq : '' }); });
  T.grava();
  var msg = 'Mínimo do ' + c.loja + ': ' + c.codigos_depois + ' código(s) com mínimo, ' + c.pecas_depois + ' peça(s) (antes ' + c.codigos_antes + ' e ' + c.pecas_antes + '). Entraram ' + c.entram.length + ', saíram ' + c.saem.length + ', mudaram ' + c.mudam.length + '.'
    + (c.problemas.length ? ' ' + c.problemas.length + ' linha(s) com problema ficaram de fora.' : '');
  logG_(f, 'importar', msg + (arq ? ' Arquivo: ' + arq + '.' : '') + (c.mudam.length ? ' Mudaram: ' + c.mudam.slice(0, 200).map(function (x) { return x.rotulo + ' ' + x.antes + '→' + x.grade; }).join('; ') : '')
    + (c.saem.length ? ' Saíram: ' + c.saem.slice(0, 200).map(function (x) { return x.rotulo; }).join('; ') : ''));
  return msg;
}

// ---------- Notas do fornecedor: os itens de cada nota emitida no app (para ver e para baixar a planilha) ----------
function notasItens_(b) {
  var F = fornDe_(b.forn), ids = {}, cab = {};
  (b.movs || []).forEach(function (id) { ids[String(id)] = 1; });
  tabF_('Movimentos').linhas.forEach(function (m) { if (m.fornecedor == F.id && ids[m.id] && m.tipo == 'saida' && m.nf) cab[m.id] = m; });
  var out = [];
  tabF_('Itens').linhas.forEach(function (i) {
    var m = cab[i.mov]; if (!m || i.situacao == 'estornado') return;
    out.push({ mov: m.id, nf: String(m.nf), data: String(m.concluido_em).slice(0, 10), loja: m.destino_nome, filial: m.destino, pedido: String(m.pedido || ''), sku: i.sku, ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, qtd: Math.abs(n_(i.qtd)) });
  });
  return out.sort(function (a, b) { return a.data != b.data ? (a.data < b.data ? 1 : -1) : (a.nf != b.nf ? (a.nf < b.nf ? -1 : 1) : ordLinhasF_(a, b)); });
}

// ---------- Reposição do fornecedor pelo mínimo ----------
function porLote_(lista, n, fn) { var o = []; for (var i = 0; i < lista.length; i += n) o = o.concat(fn(lista.slice(i, i + n))); return o; }
function reposicaoCalc_(F, P, so) {
  P = P || params_();
  var hoje = hoje_(), ontem = somaDias_(hoje, -1), dcam = somaDias_(ontem, -P.CAMINHO_MAX), codF = String(F.codigo || '').replace(/^0+/, '');
  var lojas = so ? [Number(so)] : LOJAS_IDS, grade = {}, cods = {};
  lojas.forEach(function (f) {
    var g = gradeDe_(f); grade[f] = {};
    Object.keys(g).forEach(function (c) { if (!codF || String(g[c].fornecedor).replace(/^0+/, '') == codF) { grade[f][c] = g[c]; cods[c] = 1; } });
  });
  var lc = Object.keys(cods), est = {}, cam = {}, app = {}, pend = {}, pendTot = {}, nota = {};
  var k2 = function (f, c) { return f + '|' + c; };
  if (lc.length) {
    porLote_(lc, 400, function (p) { return consulta_(SQL_REP_EST, { ATE: ontem, CODS: p.map(sqlTxt_).join(', ') }); }).forEach(function (r) { est[k2(r.filial, String(r.k))] = n_(r.s); });
    porLote_(lc, 400, function (p) { return consulta_(SQL_REP_CAM, { ATE: ontem, DCAM: dcam, CODS: p.map(sqlTxt_).join(', ') }); }).forEach(function (r) { cam[k2(r.filial, String(r.k))] = n_(r.q); });
  }
  // transferência do app ainda não lançada no sistema (depois do romaneio ela já aparece em transferencias)
  var lotes = porId_(tabela_('Lotes').linhas);
  tabela_('Itens').linhas.forEach(function (i) {
    var ok = i.status == 'acumulando' || i.status == 'replanejar' || (i.status == 'lote' && lotes[i.lote] && ['separando', 'de_acordo'].indexOf(lotes[i.lote].status) >= 0);
    if (ok && n_(i.qtd) > 0) { var k = k2(i.para, chaveCod_(i.sku)); app[k] = (app[k] || 0) + n_(i.qtd); }
  });
  // "não tenho agora" continua pendente (vem depois); "não vou entregar" não vem: sai do pendente e o código fica fora do pedido
  // gerado até a linha ser cancelada ou ajustada (escolha de construção, 29/11), para não pedir de novo o que a MX disse que não entrega.
  var naoEnt = {}, naoLista = [];
  tabF_('Pedidos').linhas.forEach(function (l) {
    if (l.fornecedor != F.id || l.situacao == 'cancelado' || n_(l.pendente) <= 0) return;
    var c = chaveCod_(l.sku), k = k2(l.filial, c);
    if (l.marca == 'nao_entrega') { naoEnt[k] = l.motivo || 'sem motivo'; naoLista.push({ pedido: l.pedido, loja: l.loja, filial: Number(l.filial), rotulo: rotuloLinhaF_(l), pendente: n_(l.pendente), motivo: l.motivo || '', marca_em: l.marca_em || '' }); return; }
    pend[k] = (pend[k] || 0) + n_(l.pendente); pendTot[c] = (pendTot[c] || 0) + n_(l.pendente);
    if (l.marca == 'nao_tenho') { var kt = k2(l.filial, c) + '|t'; pend[kt] = (pend[kt] || 0) + n_(l.pendente); }
  });
  // nota do fornecedor emitida no app para uma loja própria e ainda sem entrada nela
  var movs = tabF_('Movimentos').linhas.filter(function (m) { return m.fornecedor == F.id && m.tipo == 'saida' && m.situacao == 'concluido' && m.nf && LOJAS_IDS.indexOf(Number(m.destino)) >= 0 && String(m.concluido_em).slice(0, 10) > dcam; });
  var semEntrada = [];
  if (movs.length && codF) {
    var achou = {}, nfs = uniq_(movs.map(function (m) { return String(m.nf).replace(/^0+/, ''); }));
    porLote_(nfs, 300, function (p) { return consulta_(SQL_REP_NOTAS, { FORN: codF, NOTAS: p.map(sqlTxt_).join(', ') }); }).forEach(function (r) { achou[r.filial + '|' + String(r.nota)] = 1; });
    var ids = {};
    movs.forEach(function (m) { if (!achou[Number(m.destino) + '|' + String(m.nf).replace(/^0+/, '')]) { ids[m.id] = m; semEntrada.push({ nf: m.nf, loja: NOME_LOJA[m.destino], pecas: n_(m.pecas), concluido_em: m.concluido_em }); } });
    if (semEntrada.length) tabF_('Itens').linhas.forEach(function (i) { var m = ids[i.mov]; if (m && i.situacao != 'estornado') { var k = k2(Number(m.destino), chaveCod_(i.sku)); nota[k] = (nota[k] || 0) + Math.abs(n_(i.qtd)); } });
  }
  var posF = {};
  tabF_('Posicao').linhas.forEach(function (p) { if (p.fornecedor == F.id) posF[chaveCod_(p.sku)] = p; });
  var faltaTot = {}, out = lojas.map(function (f) {
    var linhas = Object.keys(grade[f]).map(function (c) {
      var g = grade[f][c], k = k2(f, c), e = est[k] || 0, x = { sku: g.sku, ref: g.ref, descricao: g.descricao, cor: g.cor, tamanho: g.tamanho, grade: g.grade, estoque: e,
        caminho: (cam[k] || 0) + (app[k] || 0), pendente: pend[k] || 0, nota: nota[k] || 0 };
      x.falta = Math.max(0, g.grade - Math.max(e, 0) - x.caminho - x.pendente - x.nota);
      x.nao_tenho = pend[k + '|t'] || 0; if (naoEnt[k]) x.nao_entrega = naoEnt[k];
      var p = posF[c]; x.mx = p && p.contada_em ? n_(p.saldo) : null;
      if (x.falta && !x.nao_entrega) faltaTot[c] = (faltaTot[c] || 0) + x.falta;
      return x;
    }).filter(function (x) { return x.falta > 0; }).sort(ordLinhasF_);
    var pedir = linhas.filter(function (x) { return !x.nao_entrega; });
    return { filial: f, loja: NOME_LOJA[f], codigos: Object.keys(grade[f]).length, linhas: linhas, pecas: pedir.reduce(function (s, x) { return s + x.falta; }, 0), linhas_pedir: pedir.length,
      pendentes: Object.keys(pend).filter(function (k) { return k.indexOf(f + '|') == 0 && !/\|t$/.test(k); }).reduce(function (s, k) { return s + pend[k]; }, 0) };
  });
  // falta no fornecedor: só para código já contado (sem contagem = não sei)
  var falta = [], semContagem = 0;
  Object.keys(faltaTot).forEach(function (c) {
    var p = posF[c], need = faltaTot[c] + (pendTot[c] || 0);
    if (!p || !p.contada_em) { semContagem++; return; }
    var s = n_(p.saldo); if (need > s) falta.push({ sku: p.sku, ref: p.ref, descricao: p.descricao, cor: p.cor, tamanho: p.tamanho, saldo: s, puxa: need, falta: need - s });
  });
  falta.sort(function (a, b) { return b.falta - a.falta || ordLinhasF_(a, b); });
  return { forn: F.id, nome: F.nome, ate: ontem, ligado: String(P.REPOSICAO_GRADE) == 'sim', lojas: out, semEntrada: semEntrada, naoEntrega: naoLista.sort(function (a, b) { return n_(a.pedido) - n_(b.pedido); }), faltaForn: falta, semContagem: semContagem,
    semGrade: !temPlanG_() };
}
function reposicao_(b) { return reposicaoCalc_(fornDe_(b.forn)); }
function reposicaoGerar_(b) {
  var P = params_(), F = fornDe_(b.forn), f = Number(b.filial); abaG_(f);
  if (String(P.REPOSICAO_GRADE) != 'sim') throw new Error('a reposição pelo mínimo está desligada (parâmetro REPOSICAO_GRADE)');
  var r = reposicaoCalc_(F, P, f).lojas[0];
  var pedir = r.linhas.filter(function (x) { return !x.nao_entrega; });
  if (!pedir.length) throw new Error('nada a pedir para o ' + NOME_LOJA[f] + ': o mínimo está coberto pelo estoque, pelo que está a caminho e pelos pedidos pendentes');
  var msg = pedIncluirF_({ forn: F.id, pedidos: [{ filial: f, nome: 'Reposição pelo mínimo ' + hoje_().split('-').reverse().join('/'), origem: 'minimo', itens: pedir.map(function (x) { return { sku: x.sku, qtd: x.falta }; }) }] });
  logG_(f, 'pedido', msg);
  return msg;
}

// ===== 88_fluxo_mx.gs =====
// v2.26 — Fluxo da MX no painel do Raphael (pedido dele em 29/11/2026: "ver onde está cada coisa, como se fosse um fluxo",
// sobretudo o que já teve nota emitida). Só no painel do Raphael: a tela de quem bipa e a do gestor não mudam.
// Seis etapas, cada peça pendente ou nota numa só:
//   1 Pedido novo (nada saiu ainda) · 2 Resto a separar (já saiu parte em nota) · 3 Em separação · 4 Nota a emitir
//   5 Nota emitida, a caminho (a nota ainda não deu entrada na loja; só mostra há quantos dias, sem marcar atraso: decisão do Raphael, 29/11) · 6 Entrada na loja (últimos 90 dias).
// À parte, fora do fluxo: "não tenho agora" (continua pendente, conta nas etapas 1 e 2) e "não vou entregar"
// (sai do fluxo até o pedido ser ajustado).
// A entrada na loja é conferida pela nota inteira (notas_entrada do ERP: filial + número da nota, fornecedor do cadastro),
// não linha a linha: a conferência linha a linha da nota com a entrada foi adiada pelo Raphael em 22/11.
// Sem acesso ao banco, as notas ficam na etapa 5 com "entrada não conferida".

var SQL_FLUXO_NOTAS = "SELECT filial, ltrim(nota, '0') AS nota, min(entrada) AS entrada, sum(qtd) AS qtd, count(*) OVER () AS tot FROM notas_entrada\n" +
  " WHERE ltrim(fornecedor, '0') = '{{FORN}}' AND coalesce(excluida, 0) = 0 AND ltrim(nota, '0') IN ({{NOTAS}}) GROUP BY 1, 2";
// v2.27 (item 13a): a entrada é procurada em qualquer loja da rede, não só nas três próprias (o controle de royalties é da rede toda).
// Loja que não lançou nenhuma nota do fornecedor no sistema em 180 dias é marcada "não dá entrada de nota no sistema" (ex.: Laranjeiras):
// a nota dela fica em "a caminho" com essa marca, e o que chegou se confere pelo XML.
var SQL_FLUXO_LOJAS_ENT = "SELECT filial, count(*) OVER () AS tot FROM notas_entrada WHERE ltrim(fornecedor, '0') = '{{FORN}}' AND coalesce(excluida, 0) = 0 AND entrada >= '{{DESDE}}' GROUP BY filial";
var ETAPAS_FLUXO = [['novo', 'Pedido novo'], ['resto', 'Resto a separar'], ['separando', 'Em separação'], ['nota', 'Nota a emitir'], ['caminho', 'Nota emitida, a caminho'], ['entrou', 'Entrada na loja']];

function fluxoForn_(F, q, P, hoje) {
  hoje = hoje || hoje_();
  var pedL = tabF_('Pedidos').linhas.filter(function (l) { return l.fornecedor == F.id; }), movs = tabF_('Movimentos').linhas.filter(function (m) { return m.fornecedor == F.id && m.tipo == 'saida'; });
  var lim = somaDias_(hoje, -90), prazoP = n_(P.PRAZO_PEDIDO_FORN) || 7, prazoN = n_(P.PRAZO_NOTA_FORN) || 1;
  var codF = String(F.codigo || '').replace(/^0+/, ''), ped = {};
  // cabeçalho de cada pedido e o que está pendente (sem o "não vou entregar", que sai do fluxo)
  pedL.forEach(function (l) {
    var p = ped[l.pedido] = ped[l.pedido] || { pedido: String(l.pedido), loja: l.loja, filial: Number(l.filial), nome: l.nome || '', criado_em: String(l.criado_em || ''), origem: l.origem || '', qtd: 0, saiu: 0, pend: 0, naoTenho: 0, naoEntrega: 0, cancelado: 0, notas: [] };
    p.qtd += n_(l.qtd); p.saiu += n_(l.separado);
    if (l.situacao == 'cancelado') { p.cancelado += Math.max(0, n_(l.qtd) - n_(l.separado)); return; }
    if (n_(l.pendente) <= 0) return;
    if (l.marca == 'nao_entrega') p.naoEntrega += n_(l.pendente); else { p.pend += n_(l.pendente); if (l.marca == 'nao_tenho') p.naoTenho += n_(l.pendente); }
  });
  var sep = {}; movs.forEach(function (m) { if (m.situacao == 'aberto' && m.pedido) sep[String(m.pedido)] = m; });
  // notas emitidas no app (90 dias) e a entrada de cada uma na loja
  var notas = movs.filter(function (m) { return m.situacao == 'concluido' && m.nf && String(m.concluido_em).slice(0, 10) >= lim; }), ent = {}, conferiu = false, lojasEnt = {};
  if (notas.length && codF) {
    try {
      porLote_(uniq_(notas.map(function (m) { return String(m.nf).replace(/^0+/, ''); })), 300, function (l) { return consulta_(SQL_FLUXO_NOTAS, { FORN: codF, NOTAS: l.map(sqlTxt_).join(', ') }); })
        .forEach(function (r) { ent[Number(r.filial) + '|' + String(r.nota)] = { entrada: String(r.entrada || '').slice(0, 10), qtd: n_(r.qtd) }; });
      consulta_(SQL_FLUXO_LOJAS_ENT, { FORN: codF, DESDE: somaDias_(hoje, -180) }).forEach(function (r) { lojasEnt[Number(r.filial)] = true; });
      conferiu = true;
    } catch (e) { log_('fluxo forn notas', e && e.message); }
  }
  var itens = { novo: [], resto: [], separando: [], nota: [], caminho: [], entrou: [] }, foraNE = [], foraNT = [];
  Object.keys(ped).forEach(function (k) {
    var p = ped[k], m = sep[k], base = { pedido: p.pedido, loja: p.loja, filial: p.filial, nome: p.nome, criado_em: p.criado_em, qtd: p.qtd, saiu: p.saiu };
    if (p.naoEntrega) foraNE.push({ pedido: p.pedido, loja: p.loja, filial: p.filial, pecas: p.naoEntrega });
    if (p.naoTenho) foraNT.push({ pedido: p.pedido, loja: p.loja, filial: p.filial, pecas: p.naoTenho });
    if (m) {
      var bip = 0; try { bip = somaQ_(((JSON.parse(m.parcial || '{}') || {}).srv || {}).q || {}); } catch (e) { }
      if (m.fechado_em) { var d1 = diasEntre_(String(m.fechado_em).slice(0, 10), hoje); itens.nota.push(Object.assign({ pecas: bip, mov: m.id, desde: String(m.fechado_em), por: m.fechado_por || m.aberto_por || '', dias: d1, atraso: d1 > prazoN }, base)); }
      else { var d2 = diasEntre_(String(m.aberto_em).slice(0, 10), hoje); itens.separando.push(Object.assign({ pecas: p.pend, bipadas: bip, mov: m.id, desde: String(m.aberto_em), por: m.aberto_por || '', dias: d2, atraso: d2 >= 1 }, base)); }
      var resto = p.pend - (m.fechado_em ? bip : 0); // fechada com parte: o que não foi separado segue pendente para a próxima nota
      if (m.fechado_em && resto > 0) itens.resto.push(Object.assign({ pecas: resto, naoTenho: p.naoTenho, desde: p.criado_em, dias: diasEntre_(p.criado_em.slice(0, 10), hoje), atraso: false }, base));
      return;
    }
    if (p.pend <= 0) return;
    var ult = movs.filter(function (x) { return x.situacao == 'concluido' && x.nf && String(x.pedido) == p.pedido; }).reduce(function (mx, x) { return String(x.concluido_em) > mx ? String(x.concluido_em) : mx; }, '');
    var desde = ult || p.criado_em, d = diasEntre_(desde.slice(0, 10), hoje);
    itens[p.saiu > 0 ? 'resto' : 'novo'].push(Object.assign({ pecas: p.pend, naoTenho: p.naoTenho, desde: desde, dias: d, atraso: d >= prazoP }, base));
  });
  // v2.32.1: nota que cobre mais de um pedido da mesma loja: a entrada na loja é da nota inteira
  var porNota = {}; notas.forEach(function (m) { var k = Number(m.destino) + '|' + String(m.nf).replace(/^0+/, ''); (porNota[k] = porNota[k] || { pecas: 0, movs: 0, pedidos: [] }).pecas += n_(m.pecas); porNota[k].movs++; if (m.pedido && porNota[k].pedidos.indexOf(String(m.pedido)) < 0) porNota[k].pedidos.push(String(m.pedido)); });
  notas.forEach(function (m) {
    var kn = Number(m.destino) + '|' + String(m.nf).replace(/^0+/, ''), pn = porNota[kn];
    var e = ent[Number(m.destino) + '|' + String(m.nf).replace(/^0+/, '')], em = String(m.concluido_em), x = { mov: m.id, nf: String(m.nf), loja: m.destino_nome, filial: Number(m.destino), pedido: String(m.pedido || ''), pecas: n_(m.pecas), em: em, quem: m.quem || '' };
    if (pn.movs > 1) x.pecasNota = pn.pecas; // mais de uma saída na nota: a entrada na loja é comparada com a nota inteira
    if (pn.pedidos.length > 1) { x.pedidosNota = pn.pedidos.slice().sort(function (a, b) { return n_(a) - n_(b); }); }
    if (ped[x.pedido]) ped[x.pedido].notas.push(x);
    if (e) { x.entrada = e.entrada; x.entrou = e.qtd; x.dias = diasEntre_(em.slice(0, 10), e.entrada || hoje); itens.entrou.push(x); }
    else { x.dias = diasEntre_(em.slice(0, 10), hoje); x.atraso = false; x.semConferir = !conferiu; x.semSistema = conferiu && !lojasEnt[x.filial]; itens.caminho.push(x); }
  });
  var ord = function (a, b) { return a.desde != b.desde ? (a.desde < b.desde ? -1 : 1) : n_(a.pedido) - n_(b.pedido); };
  ['novo', 'resto', 'separando', 'nota'].forEach(function (k) { itens[k].sort(ord); });
  itens.caminho.sort(function (a, b) { return a.em < b.em ? -1 : 1; }); itens.entrou.sort(function (a, b) { return (a.entrada || '') < (b.entrada || '') ? 1 : -1; });
  // linha do tempo de cada pedido ainda em andamento ou com nota nos 90 dias
  var linha = {};
  Object.keys(ped).forEach(function (k) {
    var p = ped[k], m = sep[k], ev = [{ em: p.criado_em, o: 'Pedido incluído' + (p.origem == 'minimo' ? ' pela reposição do mínimo' : p.origem == 'arquivo' ? ' por arquivo' : '') + ': ' + p.qtd + ' peças' }];
    p.notas.forEach(function (x) { ev.push({ em: x.em, o: 'Nota ' + x.nf + ' emitida: ' + x.pecas + ' peças deste pedido' + (x.pedidosNota ? ' (a nota tem ' + x.pecasNota + ' peças, com os pedidos ' + x.pedidosNota.join(' e ') + ')' : '') + ' (baixa por ' + x.quem + ')' }); if (x.entrada) ev.push({ em: x.entrada, o: 'Nota ' + x.nf + ' com entrada na loja: ' + x.entrou + ' peças' + (x.pedidosNota ? ' (a nota inteira, ' + x.pecasNota + ' peças, com os pedidos ' + x.pedidosNota.join(' e ') + ')' : '') }); });
    if (m) { ev.push({ em: String(m.aberto_em), o: 'Separação aberta por ' + (m.aberto_por || '?') }); if (m.fechado_em) ev.push({ em: String(m.fechado_em), o: 'Separação fechada por ' + (m.fechado_por || '?') + ', esperando a nota' }); }
    ev.sort(function (a, b) { return a.em < b.em ? -1 : 1; });
    if (m || p.pend > 0 || p.naoEntrega > 0 || p.notas.length) linha[k] = { pedido: p.pedido, loja: p.loja, nome: p.nome, qtd: p.qtd, saiu: p.saiu, pend: p.pend, naoTenho: p.naoTenho, naoEntrega: p.naoEntrega, cancelado: p.cancelado, eventos: ev };
  });
  return { hoje: hoje, conferiu: conferiu, prazos: { pedido: prazoP, nota: prazoN }, etapas: ETAPAS_FLUXO.map(function (e) { return { k: e[0], rotulo: e[1] }; }), itens: itens, naoEntrega: foraNE, naoTenho: foraNT, pedidos: linha };
}
// Só o painel do Raphael chama (60_painel.gs): o quadro do gestor e a tela de quem bipa não ganham o fluxo.
function fluxoPainel_(quadros, P) {
  (quadros || []).forEach(function (q) { try { q.fluxoPed = fluxoForn_(fornDe_(q.id), q, P); marcaChegouFluxo_(fornDe_(q.id), q.fluxoPed, P); /* v2.28: o XML chegou? */ } catch (e) { q.fluxoPed = null; log_('fluxo forn', e && e.message); } });
  return quadros;
}

// v2.26 — Descartar código sem cadastro bipado por engano (pedido do Raphael, 29/11: "eu tenho que poder descartar erros").
// Painel do Raphael e link do gestor do fornecedor (decisão do Raphael, 29/11: "o gestor da MX também vai poder apagar"); quem bipa, não. Só linha marcada "sem cadastro" na Posicao.
// A linha fica com saldo 0, marca "descartado" e o motivo; sai do total do estoque e do alerta. Grava no Log (quem, quando, motivo)
// e uma linha em Itens (situação "descartado"), para o histórico do código. Se o mesmo código for bipado de novo, volta o alerta.
var SIT_DESCARTE_F = 'descartado';
function descartarSemCadF_(b) {
  var F = fornDe_(b.forn), motivo = String(b.motivo || '').trim().slice(0, 200), cod = chaveCod_(b.codigo);
  if (!motivo) throw new Error('diga o motivo do descarte');
  if (!cod) throw new Error('código não informado');
  var T = tabF_('Posicao'), p = T.acha(function (x) { return x.fornecedor == F.id && chaveCod_(x.sku) == cod; });
  if (!p) throw new Error('código ' + b.codigo + ' não está no estoque da ' + F.nome);
  if (p.obs != SIT_F.sem_cadastro) throw new Error('só código sem cadastro pode ser descartado (este está ' + (p.obs || 'normal') + ')');
  var ag = agora_(), antes = p.saldo === '' ? '' : Number(p.saldo);
  anexaItensF_([{ mov: 'descarte', fornecedor: F.id, tipo: 'descarte', concluido_em: ag, sku: p.sku, codigo: p.sku, ref: '', qtd: antes === '' ? 0 : -antes, saldo_antes: antes, saldo_depois: 0, situacao: SIT_DESCARTE_F }]);
  p.obs = SIT_DESCARTE_F + ' em ' + ag.slice(0, 10) + ' por ' + AUTOR_F + ': ' + motivo;
  p.saldo = 0; p.saldo_contagem = 0; p.entradas = 0; p.saidas = 0; p.devolucoes = 0; p.contada_em = ''; p.modo = ''; p.ultimo_mov = ag;
  T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'descartar', 'código sem cadastro ' + p.sku + ' (saldo ' + (antes === '' ? 'sem contagem' : antes) + '): ' + motivo);
  return 'Código ' + p.sku + ' descartado.';
}

// ===== 89_v227.gs =====
// v2.27 (30/11/2026) — itens da versão que mexem no servidor.
// 1 abrir contagem de uma referência inteira em loja própria pelo painel · 2 hora do Registro (fuso) · 3 saldo parado em cor que vende
// também nas lojas próprias · 5 alertas antigos que mostravam só o código · 6 linha do tempo de cada saco.
// O item 13a (entrada da nota da MX também nas franquias) está em 88_fluxo_mx.gs.

// ---------- 1. Abrir contagem pelo painel ----------
// Pedido a partir do caso da ref 15372 (29/11): foi preciso gravar direto na aba Contagens. Decisão do Raphael (30/11): conta a referência
// inteira (todas as cores e tamanhos). Segue o mesmo caminho da contagem que a rotina abre: cega e dupla na loja, conferida no dia seguinte,
// diferença vira "ajuste pendente". Enquanto aberta, a referência não cede nem recebe (mesma trava das outras contagens).
var ATIVAS_CONT = ['preparar', 'aberta', 'conferir', 'ajuste_pendente'];
function abrirContagemAdm_(b) {
  var f = Number(b.filial), ref = String(b.ref || '').replace(/\D/g, '').replace(/^0+/, '');
  if (LOJAS_IDS.indexOf(f) < 0 && !ehRede_(f)) throw new Error('escolha a loja'); // v2.29: também as franquias com link
  if (ehRede_(f) && String(params_().CONTAGEM_FRANQ) == 'nao') throw new Error('abrir contagem em franquia pelo painel está desligado (Ajustes > Liga e desliga)');
  if (!lojaLigada_(f)) throw new Error('o ' + NOME_LOJA[f] + ' está desligado no app (Ajustes > Liga e desliga)'); // v2.28
  if (ehRede_(f) && paradaRede_(redeDe_(f), hoje_())) throw new Error('a carga do ' + NOME_LOJA[f] + ' está parada: sem dados novos do sistema da loja, a contagem compararia com saldo velho');
  if (!ref) throw new Error('digite a referência');
  var P = params_(), ontem = dataSaldo_(f, P), T = { cont: tabela_('Contagens') };
  var ja = T.cont.acha(function (c) { return Number(c.filial) == f && String(c.ref).replace(/^0+/, '') == ref && ATIVAS_CONT.indexOf(c.status) >= 0; });
  if (ja) throw new Error('o ' + NOME_LOJA[f] + ' já tem contagem da ref ' + ref + (ja.cor ? ' ' + ja.cor : ' (referência inteira)') + ' em andamento (' + String(ja.status).replace(/_/g, ' ') + ')');
  var n = T.cont.linhas.length, c = abreContagem_(T, f, ref, '', 'referencia', 'painel', ontem);
  if (T.cont.linhas.length == n) throw new Error('já há contagem dessa referência na loja');
  if (c.status == 'aberta' && c.grade == '{}') throw new Error('a ref ' + ref + ' não está no cadastro');
  T.cont.grava();
  log_('contagem painel', NOME_LOJA[f] + ' · ref ' + ref + ' (referência inteira)' + (c.status == 'aberta' ? '' : ' · grade não lida agora; a rotina tenta de novo'));
  return c.status == 'aberta' ? 'Contagem aberta no ' + NOME_LOJA[f] + ': ref ' + ref + ', todas as cores. A loja já vê na aba Contar.' : 'Contagem registrada no ' + NOME_LOJA[f] + ', mas o cadastro não foi lido agora: a rotina abre amanhã cedo.';
}

// ---------- 2. Hora do Registro ----------
// O Registro (aba Log) é gravado com appendRow, sem o formato de texto das outras abas: a planilha lia "2026-11-29 10:00:00" como data
// no fuso dela (UTC) e o app formatava no horário de Brasília, 3 horas a menos. Agora: grava como texto e, na leitura, data que já virou
// data na planilha é formatada no fuso da própria planilha.
// O fuso é lido uma vez por execução (cache por planilha).
var FUSO_PLAN_ = {};
function fusoPlan_(sh) {
  var ss; try { ss = sh.getParent(); } catch (e) { return TZ; }
  var k = 'x'; try { k = ss.getId(); } catch (e) { }
  if (!(k in FUSO_PLAN_)) { try { FUSO_PLAN_[k] = ss.getSpreadsheetTimeZone() || TZ; } catch (e) { FUSO_PLAN_[k] = TZ; } }
  return FUSO_PLAN_[k];
}
// appendRow continua (reserva a linha de uma vez, sem duas execuções gravarem na mesma linha); o apóstrofo na frente da hora faz a
// planilha guardar como texto, sem converter para data no fuso dela. O apóstrofo não aparece na leitura.
function logTexto_(acao, detalhe) {
  plan_().getSheetByName('Log').appendRow(["'" + agora_(), acao, String(detalhe || '').slice(0, 45000)]);
}

// ---------- 3. Saldo parado em cor que vende, nas lojas próprias ----------
// Mesmo critério da fila das lojas da rede (classe 3, da skill deteccao-erros-estoque-bb): saldo positivo, cor que vendeu na janela e
// dias sem venda do código > 3 × o intervalo médio entre vendas (mínimo 45 dias). Saldo fantasma faz o app pedir peça que não existe.
// Até CONTA_PARADO_DIA abertas ao mesmo tempo por loja (parâmetro novo; 0 desliga), depois das de estoque negativo, que passam na frente.
var SQL_PARADO_PROPRIAS = SQL_FILA_REDE.replace("FROM b WHERE classe IS NOT NULL GROUP BY 1, 2, 3)", "FROM b WHERE classe IS NOT NULL GROUP BY 1, 2, 3 HAVING min(classe) = 3)");
function contagensParadas_(T, P, q, ontem, res) {
  if (!(P.CONTA_PARADO_DIA > 0)) return;
  var linhas;
  try { linhas = consulta_(SQL_PARADO_PROPRIAS, { FS: LOJAS_IDS.map(function (f) { return '(' + f + ')'; }).join(', '), ATE: ontem, DJAN: q.DJAN, D365: somaDias_(ontem, -365), DCAM: q.DCAM }); }
  catch (e) { log_('parados', 'consulta falhou: ' + (e && e.message)); return; }
  var vagas = {};
  LOJAS_IDS.forEach(function (f) { vagas[f] = P.CONTA_PARADO_DIA - T.cont.filtra(function (c) { return c.origem == 'fantasma' && Number(c.filial) == f && ['preparar', 'aberta'].indexOf(c.status) >= 0; }).length; });
  linhas.sort(function (a, b) { return Number(a.filial) - Number(b.filial) || Number(a.ordem) - Number(b.ordem); });
  res.parados = 0;
  linhas.forEach(function (r) {
    var f = Number(r.filial);
    if (!(vagas[f] > 0) || ocupadaCont_(T, f, String(r.ref), String(r.cor), ontem) || !lojaLigada_(f, P)) return; // v2.28: loja desligada
    abreContagem_(T, f, String(r.ref), String(r.cor), 'cor', 'fantasma', ontem, Number(r.caminho) ? AVISO_CAMINHO : ''); vagas[f]--; res.parados++;
  });
  res.parados_fila = linhas.length;
}

// ---------- 5. Alertas que mostravam só o código ----------
// O alerta de equivalência de tamanho era montado com o produto do estado do dia; quando o código não estava lá, ficava sem nome
// ("Flamboyant: zerou no tamanho 6G..."). Agora o texto sai com referência, nome e cor, e os antigos são completados na hora de mostrar.
var SQL_PROD_SKUS = "SELECT sku, ltrim(referencia, '0') AS ref, coalesce(descricao, '') AS descricao, coalesce(cor, '') AS cor, count(*) OVER () AS tot FROM (SELECT * FROM produtos WHERE sku IN ({{SKUS}}) QUALIFY row_number() OVER (PARTITION BY sku) = 1)";
function prodPorSku_(skus) {
  var o = {}; skus = uniq_(skus.filter(String));
  if (!skus.length) return o;
  try { porLote_(skus, 300, function (l) { return consulta_(SQL_PROD_SKUS, { SKUS: l.map(sqlTxt_).join(', ') }); }).forEach(function (r) { o[String(r.sku)] = r; }); } catch (e) { log_('alertas', e && e.message); }
  return o;
}
function nomeProd_(p) { return p ? ['ref ' + p.ref, p.descricao, p.cor].filter(function (x) { return x && x != 'ref '; }).join(' ') : ''; }
function completaAlertas_(alertas) {
  var falta = alertas.filter(function (a) { return a.tipo == 'equivalencia' && /^[^:]+: zerou no tamanho/.test(a.detalhe); });
  if (!falta.length) return alertas;
  var pr = prodPorSku_(falta.map(function (a) { return String(a.chave || '').split('|')[1] || ''; }));
  falta.forEach(function (a) { var p = pr[String(a.chave).split('|')[1]]; if (p) a.detalhe = a.detalhe.replace(/^([^:]+): zerou/, '$1: ' + nomeProd_(p) + ' zerou'); });
  return alertas;
}

// ---------- 6. Linha do tempo de cada saco ----------
// Junta o que estava espalhado: as datas do lote, quem levou, a passagem, a entrega, as divergências e o que foi feito no Registro.
function linhaSaco_(b) {
  var T = tabela_('Lotes'), txt = String(b.lote || b.romaneio || '').trim();
  if (!txt) throw new Error('digite o romaneio');
  var L = T.acha(function (x) { return x.id == txt; }) || T.linhas.filter(function (x) { return x.romaneio && normRomaneio_(x.romaneio) == normRomaneio_(txt); }).pop();
  if (!L) throw new Error('não achei saco com o romaneio ' + txt);
  var ev = [], ad = function (em, o) { if (em) ev.push({ em: String(em), o: o }); };
  var pecas = tabela_('Itens').filtra(function (i) { return i.lote == L.id; }).reduce(function (s, i) { return s + (Number(i.qtd_bipada) || Number(i.qtd) || 0); }, 0);
  var de = NOME_LOJA[L.de], para = NOME_LOJA[L.para], via = L.via ? NOME_LOJA[L.via] : '';
  ad(L.liberado_em, 'Lote liberado para o ' + de + ' separar');
  ad(L.de_acordo_em, 'Conferido no ' + de + ' (de acordo)');
  ad(L.romaneio_em, 'Lançado no sistema: romaneio ' + L.romaneio + (L.romaneio_reg && /^digitado/.test(L.romaneio_reg) ? ' (' + String(L.romaneio_reg).replace(/^digitado em \S+ \S+ por /, 'por ') + ')' : ''));
  ad(L.enviado_em, 'Saiu do ' + de + (quemLevou_(L) ? ' com ' + quemLevou_(L) : '') + (L.saiu_reg == 'painel' ? ' (baixa pelo painel)' : ''));
  ad(L.via_chegou_em, 'Chegou ao ' + via + ', de passagem');
  ad(L.via_saiu_em, 'Saiu do ' + via + (quemLevou2_(L) ? ' com ' + quemLevou2_(L) : ''));
  ad(L.deixado_em, 'Você registrou que deixou no ' + para + (L.deixado_com ? ', com ' + L.deixado_com : ''));
  ad(L.recebido_em, 'O ' + para + ' confirmou o recebimento' + (L.recebido_obs ? ': ' + L.recebido_obs : ''));
  ad(L.entrada_em, 'Entrada no sistema do ' + para);
  ad(L.validado_em, 'Conferido pela rotina: tudo certo');
  tabela_('Divergencias').filtra(function (d) { return d.lote == L.id; }).forEach(function (d) { ad(d.quando, 'Divergência: ' + d.detalhe + (d.status != 'aberta' ? ' (' + d.status + ')' : '')); });
  tabela_('Log').filtra(function (l) { return String(l.detalhe).indexOf(L.id) >= 0 && !/^api /.test(String(l.acao)) /* v2.29: tentativa recusada não é evento do saco */ && /desfaz|nao_saiu|não saiu|corrig|acerta|acerto|naoRecebeu|desfaz_recebido|trocado/i.test(l.acao + ' ' + l.detalhe); })
    .forEach(function (l) {
      var d = String(l.detalhe).replace(L.id, '').replace(/^[\s:·-]+/, '');
      if (l.acao == 'romaneio_corrigido') return ad(l.quando, 'Romaneio corrigido pelo painel: ' + d.replace(/ \([^)]*→[^)]*\)/, '')); // v2.29
      if (l.acao == 'romaneio_trocado') return ad(l.quando, 'A loja trocou o número do romaneio: ' + d); // v2.29
      ad(l.quando, 'Registro: ' + l.acao + ' · ' + d);
    });
  ev.sort(function (a, b) { return a.em < b.em ? -1 : a.em > b.em ? 1 : 0; });
  // v2.29: quem digitou o romaneio e se o painel ainda pode corrigir o número
  return { id: L.id, rota: de + ' → ' + para, romaneio: L.romaneio || '', pecas: pecas, status: L.status, via: via, eventos: ev, romaneio_reg: L.romaneio_reg || '',
    corrige: !!L.romaneio && !L.entrada_em && ['romaneio', 'enviado', 'recebido'].indexOf(L.status) >= 0 }; // v2.29: só quando o servidor aceita (saco com entrada no sistema não muda: decisão do Raphael, 06/12)
}

// ===== 90_v228.gs =====
// v2.28 (02/12/2026) — itens da versão que mexem no servidor. Decisões do Raphael de 01 e 02/12:
// 1 ligar e desligar cada loja (só contagem e movimentação dentro da loja; pedido ao fornecedor vale para qualquer loja;
//   franquia nasce desligada) · 2 não transferir por exceção (ele digita a referência ou a coleção) · 4 pedido de coleção com
//   conferência (estoque, disponível, já pedido) · 5 pedidos em aberto do fornecedor em planilha · 6 notas do fornecedor:
//   chegou ou não chegou (lista de notas recebidas no banco) · 7 descartar alertas "Confira o cadastro" e "peça de outro
//   fornecedor" (só o painel dele) · 10 estoque e estoque disponível do fornecedor · 12 a 16 separação protegida (caso do pedido 3).

// ---------- 1. Lojas ligadas e desligadas ----------
// A chave desliga só a contagem e a movimentação dentro da loja (transferência entre lojas próprias, contagens automáticas e pela loja).
// Pedido ao fornecedor pode ir para qualquer loja, ligada ou não, e as notas do fornecedor para ela continuam no fluxo (royalties).
// O histórico fica. O parâmetro guarda as ligadas: franquia que entra no app (secrets.json) nasce desligada.
function lojasLigadas_(P) {
  P = P || params_();
  var o = {}; String(P.LOJAS_LIGADAS == null ? '43,45,1097' : P.LOJAS_LIGADAS).split(/[\s,;]+/).forEach(function (x) { if (/^\d+$/.test(x)) o[Number(x)] = true; });
  return o;
}
function lojaLigada_(f, P) { return !!lojasLigadas_(P)[Number(f)]; }
function proprias_(P) { var l = lojasLigadas_(P); return LOJAS_IDS.filter(function (f) { return l[f]; }); }
function lojasChave_(P) {
  var l = lojasLigadas_(P);
  return LOJAS_IDS.map(function (f) { return { filial: f, nome: NOME_LOJA[f], propria: true, ligada: !!l[f] }; })
    .concat(REDE_IDS.map(function (f) { return { filial: f, nome: NOME_LOJA[f], propria: false, ligada: !!l[f] }; }));
}
function lojaLiga_(b) {
  var f = Number(b.filial), P = params_(), l = lojasLigadas_(P), on = b.ligar === true || b.ligar == 'sim';
  if (LOJAS_IDS.indexOf(f) < 0 && REDE_IDS.indexOf(f) < 0) throw new Error('loja desconhecida');
  if (on) l[f] = true; else delete l[f];
  var v = Object.keys(l).map(Number).sort(function (a, c) { return a - c; }).join(',');
  gravaParam_('LOJAS_LIGADAS', v);
  log_('loja ' + (on ? 'ligada' : 'desligada'), NOME_LOJA[f] + ' (' + f + ')');
  return NOME_LOJA[f] + (on ? ' ligada: contagem e movimentação dentro da loja voltam a funcionar.' : ' desligada: nada novo de contagem nem de transferência para ela. O histórico fica; pedido ao fornecedor continua valendo.');
}
var MSG_DESLIGADA = 'Esta loja está desligada no app: sem contagem nem transferência nova por enquanto. O que já estava em andamento continua aparecendo.';

// ---------- 2. Não transferir por exceção ----------
// Tudo pode ser transferido; o Raphael digita a referência ou a coleção que não pode (decisão de 02/12). Vale para pedido novo
// (zerado com doador) e para juntar grade. O que já estava pedido antes do bloqueio segue o caminho normal.
// Coleção: só funciona se o cadastro do banco (produtos) tiver uma coluna de coleção; o app procura uma coluna com "cole" no nome.
function bloqNormaliza_(txt) {
  return String(txt || '').split(/[;\n]+/).map(function (x) { return x.trim(); }).filter(String).map(function (x) {
    var m = x.match(/^col(?:e[cç][aã]o)?\s*:\s*(.+)$/i);
    return m ? 'col:' + m[1].trim().toUpperCase().replace(/\s+/g, ' ') : x.replace(/\D/g, '').replace(/^0+/, '');
  }).filter(function (x) { return x && x != 'col:'; }).filter(function (x, i, l) { return l.indexOf(x) == i; }).join('; ');
}
function bloqLista_(P) {
  P = P || params_();
  var refs = {}, cols = [];
  String(P.BLOQ_TRANSF || '').split(/;\s*/).filter(String).forEach(function (x) { if (/^col:/.test(x)) cols.push(x.slice(4)); else refs[x] = 1; });
  return { refs: refs, cols: cols };
}
var COL_COLECAO_ = undefined;
function colunaColecao_() {
  if (COL_COLECAO_ !== undefined) return COL_COLECAO_;
  COL_COLECAO_ = '';
  try {
    var r = consulta_("SELECT column_name AS c, count(*) OVER () AS tot FROM information_schema.columns WHERE table_name = 'produtos' AND lower(column_name) LIKE '%cole%'", {});
    if (r.length) COL_COLECAO_ = String(r[0].c);
  } catch (e) { log_('coleção', 'não li as colunas do cadastro: ' + (e && e.message)); COL_COLECAO_ = null; }
  return COL_COLECAO_;
}
// Referências bloqueadas (as digitadas + as das coleções digitadas). cols: por coleção, quantas referências achou.
function bloqueio_(P) {
  var b = bloqLista_(P), refs = {}, cols = {};
  Object.keys(b.refs).forEach(function (r) { refs[r] = 'ref'; });
  if (b.cols.length) {
    var c = colunaColecao_();
    b.cols.forEach(function (x) { cols[x] = c ? 0 : null; });
    if (c) {
      try {
        consulta_('SELECT DISTINCT ltrim(referencia, \'0\') AS ref, upper(trim(CAST("' + c.replace(/"/g, '') + '" AS VARCHAR))) AS col, count(*) OVER () AS tot FROM produtos WHERE upper(trim(CAST("' + c.replace(/"/g, '') + '" AS VARCHAR))) IN ({{COLS}})',
          { COLS: b.cols.map(sqlTxt_).join(', ') }).forEach(function (r) { refs[String(r.ref)] = refs[String(r.ref)] || 'col'; cols[String(r.col)] = (cols[String(r.col)] || 0) + 1; });
      } catch (e) { log_('coleção', 'consulta falhou: ' + (e && e.message)); b.cols.forEach(function (x) { cols[x] = null; }); }
    }
  }
  return { refs: refs, cols: cols, coluna: COL_COLECAO_ || '', temCol: !!COL_COLECAO_ };
}
function bloqResumo_(P) {
  var b = bloqLista_(P), out = { texto: String(P.BLOQ_TRANSF || ''), refs: Object.keys(b.refs), cols: b.cols.map(function (c) { return { col: c, refs: null }; }), coluna: '' };
  if (b.cols.length) { var x = bloqueio_(P); out.coluna = x.coluna; out.temCol = x.temCol; out.cols = b.cols.map(function (c) { return { col: c, refs: x.cols[c] }; }); }
  return out;
}

// ---------- 10. Estoque e estoque disponível do fornecedor ----------
// Disponível = estoque − a faturar. A faturar = tudo o que foi pedido e ainda não saiu em nota (pendente das linhas não canceladas,
// separado ou não, com qualquer marca). A peça volta ao disponível quando a nota sai ou a linha é cancelada, sem prazo (decisão de 02/12).
// O fornecedor só vende para a rede (decisão de 02/12): não há outro desconto.
function aFaturarF_(F, linhas) {
  var o = {};
  (linhas || tabF_('Pedidos').linhas).forEach(function (l) { if (l.fornecedor != F.id || l.situacao == 'cancelado' || n_(l.pendente) <= 0) return; var k = chaveCod_(l.sku); o[k] = (o[k] || 0) + n_(l.pendente); });
  return o;
}
// Todos os códigos com saldo ou com pedido a faturar (para a planilha "estoque e disponível").
function estoqueDispF_(b) {
  var F = fornDe_(b.forn), pos = {}, af = aFaturarF_(F), ped = {};
  tabF_('Posicao').linhas.forEach(function (p) { if (p.fornecedor == F.id && p.ref && !/^descartado/.test(String(p.obs))) pos[chaveCod_(p.sku)] = p; });
  tabF_('Pedidos').linhas.forEach(function (l) { if (l.fornecedor == F.id) ped[chaveCod_(l.sku)] = l; });
  var ks = uniq_(Object.keys(pos).concat(Object.keys(af)));
  return ks.map(function (k) {
    var p = pos[k], l = ped[k] || {}, x = p || l, est = p && p.contada_em ? n_(p.saldo) : null;
    return { sku: String(x.sku), ref: x.ref || '', descricao: x.descricao || '', cor: x.cor || '', tamanho: x.tamanho || '', estoque: est, a_faturar: af[k] || 0, disponivel: est == null ? null : est - (af[k] || 0), contada_em: p ? p.contada_em || '' : '' };
  }).sort(ordLinhasF_);
}

// ---------- 5. Pedidos em aberto do fornecedor (planilha) ----------
// Na v2.28 o app guarda os pedidos em aberto do fornecedor que passam por ele (hoje a MX); a planilha Pedidos em Aberto continua
// valendo para os outros fornecedores e para as skills (leitura da conversa, não confirmada por ele: "vamos aos poucos migrando").
function pedAbertosF_(b) {
  var F = fornDe_(b.forn);
  return tabF_('Pedidos').linhas.filter(function (l) { return l.fornecedor == F.id && l.situacao != 'cancelado' && n_(l.pendente) > 0; })
    .map(function (l) { return { pedido: String(l.pedido), data: String(l.criado_em).slice(0, 10), filial: Number(l.filial), loja: l.loja, origem: l.origem || 'digitado', nome: l.nome || '', sku: String(l.sku), ref: l.ref, descricao: l.descricao, cor: l.cor, tamanho: l.tamanho,
      qtd: n_(l.qtd), faturado: n_(l.separado), pendente: n_(l.pendente), marca: MARCAS_F[l.marca] || '', motivo: l.motivo || '', ultima_nf: l.ultima_nf || '' }; })
    .sort(function (a, c) { return a.data != c.data ? (a.data < c.data ? -1 : 1) : n_(a.pedido) - n_(c.pedido) || ordLinhasF_(a, c); });
}

// ---------- 4. Pedido de coleção com conferência ----------
// A sugestão vem de fora (o cálculo é dele, em outra ferramenta): arquivo Loja;Referência;Cor;Tamanho;Quantidade;Preço ou .xlsx.
// A tela mostra, por linha, a sugestão, o estoque do fornecedor, o disponível, o que a loja já tem pedido e quanto entra (editável).
// Não há rateio: o pedido entra inteiro e o fornecedor atende pela ordem em que bipa; o que não tiver fica pendente (decisão de 02/12).
// Só o painel do Raphael monta (decisão de 02/12). Para qualquer loja da rede. Gerar só com PEDIDO_COLECAO = sim.
function colecaoConferir_(b) {
  var F = fornDe_(b.forn), itens = b.itens || [];
  if (!itens.length) throw new Error('o arquivo está sem linhas');
  var lojas = {}; lojasF_().forEach(function (l) { lojas[l.filial] = l.nome; });
  var r = resolveItensF_(F, itens), pos = {}, af = aFaturarF_(F), jaPed = {};
  tabF_('Posicao').linhas.forEach(function (p) { if (p.fornecedor == F.id) pos[chaveCod_(p.sku)] = p; });
  tabF_('Pedidos').linhas.forEach(function (l) { if (l.fornecedor == F.id && l.situacao != 'cancelado' && n_(l.pendente) > 0) { var k = Number(l.filial) + '|' + chaveCod_(l.sku); jaPed[k] = (jaPed[k] || 0) + n_(l.pendente); } });
  var visto = {}, linhas = r.map(function (x, i) {
    var f = Number(itens[i].filial), o = { filial: f, loja: lojas[f] || '', ok: x.ok, erro: x.erro || '', rotulo: x.rotulo, sugestao: n_(itens[i].qtd) };
    if (!lojas[f]) { o.ok = false; o.erro = 'loja ' + (itens[i].filial || '?') + ' não encontrada'; }
    if (!o.ok) return o;
    var k = chaveCod_(x.sku), p = pos[k], kv = f + '|' + k;
    if (visto[kv]) { o.ok = false; o.erro = 'linha repetida para a mesma loja'; return o; }
    visto[kv] = 1;
    var est = p && p.contada_em ? n_(p.saldo) : null;
    return Object.assign(o, { sku: x.sku, ref: x.ref, descricao: x.descricao, cor: x.cor, tamanho: x.tamanho, estoque: est, a_faturar: af[k] || 0, disponivel: est == null ? null : est - (af[k] || 0), ja_pedido: jaPed[kv] || 0, entra: o.sugestao });
  });
  // por código: a soma do que entra contra o disponível (o que passar fica pendente, pela ordem da bipagem)
  var porCod = {};
  linhas.forEach(function (l) { if (!l.ok) return; var k = chaveCod_(l.sku); (porCod[k] = porCod[k] || { pede: 0, disp: l.disponivel }).pede += l.entra; });
  linhas.forEach(function (l) { if (!l.ok) return; var c = porCod[chaveCod_(l.sku)]; l.pede_total = c.pede; l.falta_total = c.disp == null ? null : Math.max(0, c.pede - Math.max(c.disp, 0)); });
  var ok = linhas.filter(function (l) { return l.ok; });
  return { linhas: linhas, ok: ok.length, problemas: linhas.length - ok.length, pecas: ok.reduce(function (s, l) { return s + l.entra; }, 0),
    lojas: uniq_(ok.map(function (l) { return String(l.filial); })).length, ligado: String(params_().PEDIDO_COLECAO) == 'sim' };
}
function colecaoGerar_(b) {
  var F = fornDe_(b.forn), P = params_();
  if (String(P.PEDIDO_COLECAO) != 'sim') throw new Error('o pedido de coleção está desligado (Ajustes > Liga e desliga)');
  var porLoja = {}, ordem = [];
  (b.linhas || []).forEach(function (l) { var q = n_(l.qtd); if (!(q > 0)) return; var f = String(Number(l.filial)); if (!porLoja[f]) { porLoja[f] = []; ordem.push(f); } porLoja[f].push({ sku: l.sku, qtd: q }); });
  if (!ordem.length) throw new Error('nenhuma linha com quantidade para entrar');
  var nome = String(b.nome || '').trim().slice(0, 80) || 'Coleção ' + hoje_().split('-').reverse().join('/');
  return pedIncluirF_({ forn: F.id, pedidos: ordem.map(function (f) { return { filial: f, nome: nome, origem: 'colecao', itens: porLoja[f] }; }) });
}

// ---------- 6. Notas do fornecedor: o XML chegou? ----------
// Fonte: tabela notas_recebidas no banco (carga diária do Raphael, a partir da lista da rotina de notas dele). Enquanto a tabela não
// existir, nada é marcado (nem "chegou" nem "não chegou"). "Não chegou" só para nota que se sabe ser da rede: aqui, só as notas
// emitidas no app, e só quando a rotina de notas rodou depois da emissão (antes disso, "ainda não conferida").
var CNPJ_FORN_PADRAO = { '299': '11496238000176' }; // MX Têxtil (código 000299 no cadastro)
var SQL_NOTAS_REC = "SELECT ltrim(CAST(numero AS VARCHAR), '0') AS nota, max(CAST(tem_xml AS VARCHAR)) AS xml, max(CAST(tem_pdf AS VARCHAR)) AS pdf, max(CAST(cancelada AS VARCHAR)) AS canc,\n" +
  " max(CAST(rotina_em AS VARCHAR)) AS rotina, count(*) OVER () AS tot FROM notas_recebidas WHERE regexp_replace(CAST(emitente_cnpj AS VARCHAR), '\\D', '', 'g') = '{{CNPJ}}' AND ltrim(CAST(numero AS VARCHAR), '0') IN ({{NOTAS}}) GROUP BY 1";
var SQL_NOTAS_REC_ULT = "SELECT max(CAST(rotina_em AS VARCHAR)) AS rotina, count(*) OVER () AS tot FROM notas_recebidas";
function simNao_(v) { var s = normTxtF_(v); return s == 'SIM' || s == 'S' || s == 'TRUE' || s == '1' || s == 'X'; }
function cnpjForn_(F) { return String(F.cnpj || CNPJ_FORN_PADRAO[String(F.codigo || '').replace(/^0+/, '')] || '').replace(/\D/g, ''); }
// notas: [{ nf, em }] → { ok, rotina, por: { nf: 'chegou' | 'sem_xml' | 'nao_chegou' | 'aguarda' | 'cancelada' } }
function notasChegouF_(F, notas) {
  var cnpj = cnpjForn_(F), out = { ok: false, rotina: '', por: {} };
  if (!cnpj || !notas.length) return out;
  var achou = {};
  try {
    out.rotina = String((consulta_(SQL_NOTAS_REC_ULT, {})[0] || {}).rotina || '');
    porLote_(uniq_(notas.map(function (n) { return String(n.nf).replace(/^0+/, ''); })), 300, function (l) { return consulta_(SQL_NOTAS_REC, { CNPJ: cnpj, NOTAS: l.map(sqlTxt_).join(', ') }); })
      .forEach(function (r) { achou[String(r.nota)] = r; });
    out.ok = true;
  } catch (e) { out.erro = String(e && e.message || e).slice(0, 200); return out; }
  notas.forEach(function (n) {
    var k = String(n.nf).replace(/^0+/, ''), r = achou[k];
    if (r) out.por[k] = simNao_(r.canc) ? 'cancelada' : (simNao_(r.xml) ? 'chegou' : 'sem_xml');
    else out.por[k] = out.rotina && String(out.rotina).slice(0, 10) > String(n.em).slice(0, 10) ? 'nao_chegou' : 'aguarda';
  });
  return out;
}
function marcaChegouFluxo_(F, fx, P) {
  if (!fx || String(P.NOTAS_CHEGOU) != 'sim') return;
  var notas = (fx.itens.caminho || []).concat(fx.itens.entrou || []).map(function (x) { return { nf: x.nf, em: x.em }; });
  var r = notasChegouF_(F, notas);
  fx.chegou = { ligado: true, ok: r.ok, rotina: r.rotina, erro: r.erro || '' };
  if (!r.ok) return;
  (fx.itens.caminho || []).concat(fx.itens.entrou || []).forEach(function (x) { x.xml = r.por[String(x.nf).replace(/^0+/, '')] || ''; });
}

// ---------- 7. Descartar alertas (só o painel do Raphael; decisão de 02/12) ----------
// "Confira o cadastro" = alerta de equivalência de tamanho das lojas. Sai da lista com o motivo no Registro; fica guardado como descartado e não volta para a mesma loja e o mesmo código.
function alertaDescartar_(b) {
  var motivo = String(b.motivo || '').trim().slice(0, 200);
  if (!motivo) throw new Error('diga o motivo');
  var t = tabela_('Alertas'), a = t.acha(function (x) { return x.tipo == b.tipo && String(x.chave) == String(b.chave); });
  if (!a) throw new Error('alerta não encontrado (atualize a página)');
  if (a.tipo != 'equivalencia') throw new Error('este alerta não se descarta: ele some quando o problema acaba');
  // fica guardado como descartado (não volta na rotina seguinte) e some do painel
  a.tipo = 'descartado'; a.chave = 'equivalencia|' + a.chave; a.detalhe = String(a.detalhe).slice(0, 300) + ' | descartado por ' + AUTOR_F + ': ' + motivo; a.quando = agora_(); t.mudou = true; t.grava();
  log_('alerta descartado', a.detalhe + ' | motivo: ' + motivo);
  return 'Alerta descartado.';
}
// Peça de outro fornecedor bipada no estoque do fornecedor: mesmo descarte do código sem cadastro, só pelo painel do Raphael.
function descartarOutroF_(b) {
  var F = fornDe_(b.forn), motivo = String(b.motivo || '').trim().slice(0, 200), cod = chaveCod_(b.sku || b.codigo); b.codigo = b.sku || b.codigo;
  if (!motivo) throw new Error('diga o motivo do descarte');
  var T = tabF_('Posicao'), p = T.acha(function (x) { return x.fornecedor == F.id && chaveCod_(x.sku) == cod; });
  if (!p) throw new Error('código ' + b.codigo + ' não está no estoque da ' + F.nome);
  if (p.obs != SIT_F.outro_fornecedor) throw new Error('este código não está marcado como de outro fornecedor');
  var ag = agora_(), antes = p.saldo === '' ? '' : Number(p.saldo);
  anexaItensF_([{ mov: 'descarte', fornecedor: F.id, tipo: 'descarte', concluido_em: ag, sku: p.sku, codigo: p.sku, ref: p.ref, descricao: p.descricao, cor: p.cor, tamanho: p.tamanho, qtd: antes === '' ? 0 : -antes, saldo_antes: antes, saldo_depois: 0, situacao: SIT_DESCARTE_F }]);
  p.obs = SIT_DESCARTE_F + ' em ' + ag.slice(0, 10) + ' por ' + AUTOR_F + ' (outro fornecedor): ' + motivo;
  p.saldo = 0; p.saldo_contagem = 0; p.entradas = 0; p.saidas = 0; p.devolucoes = 0; p.contada_em = ''; p.modo = ''; p.ultimo_mov = ag;
  T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'descartar', 'peça de outro fornecedor ' + p.sku + ' (ref ' + p.ref + ', saldo ' + (antes === '' ? 'sem contagem' : antes) + '): ' + motivo);
  return 'Código ' + p.sku + ' descartado.';
}

// ---------- 12 a 16. Separação protegida (caso do pedido 3 do Goiânia Shopping, ordens de 01/12) ----------
// 12 separação que já foi fechada para a nota só o gestor (ou o painel) cancela, com o aviso de quantas peças apaga;
// 13 cancelar guarda uma cópia do bipado (coluna "copia" de Movimentos) e o gestor pode desfazer;
// 15 o gestor dá baixa do pedido pela nota sem bipar, com motivo, e com a opção "estas peças já estavam fora do saldo";
// 16 separação cancelada com peças vira tarefa do gestor até ele desfazer ou marcar "ciente".
function pecasSepF_(m) { try { return somaQ_((((JSON.parse(m.parcial || '{}') || {}).srv) || {}).q || {}); } catch (e) { return 0; } }
function jaFechadaF_(m) { if (m.fechado_em) return true; try { return !!(((JSON.parse(m.parcial || '{}') || {}).srv || {}).reaberta); } catch (e) { return false; } }
function copiaF_(m) { try { return JSON.parse(m.copia || '{}') || {}; } catch (e) { return {}; } }
// Guarda a cópia antes de apagar o bipado. qCel = o que o celular de quem cancela tem (pode estar à frente do servidor).
function guardaCopiaF_(m, quem, qCel) {
  var srv = {}; try { srv = ((JSON.parse(m.parcial || '{}') || {}).srv) || {}; } catch (e) { }
  var q = limpaQ_(srv.q); if (qCel && somaQ_(limpaQ_(qCel)) > somaQ_(q)) q = limpaQ_(qCel);
  if (!somaQ_(q)) return 0;
  m.copia = JSON.stringify({ q: q, marcas: srv.marcas || {}, fechado_em: m.fechado_em || '', fechado_por: m.fechado_por || '', reaberta: srv.reaberta || null, por: quem, em: agora_(), situacao: 'pendente' });
  return somaQ_(q);
}
function sepCancelarAdm_(b) {
  var F = fornDe_(b.forn), T = tabF_('Movimentos'), m = movAbertoF_(T, F, b.mov), ag = agora_();
  if (m.tipo != 'saida' || !m.pedido) throw new Error('só separação de pedido');
  var n = guardaCopiaF_(m, AUTOR_F, null), estava = m.fechado_em ? 'fechada, esperando a nota' : 'aberta';
  m.situacao = 'cancelado'; m.parcial = '{}'; m.fechado_em = ''; m.fechado_por = ''; m.atualizado_em = ag; m.obs = 'cancelada por ' + AUTOR_F + ' (estava ' + estava + ')';
  T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'sep_cancelar', m.id + ' pedido ' + m.pedido + ': ' + n + ' peça(s) bipada(s) guardadas na cópia');
  return 'Separação do pedido ' + m.pedido + ' cancelada. ' + (n ? n + (n == 1 ? ' peça bipada ficou guardada' : ' peças bipadas ficaram guardadas') + ' na cópia: dá para desfazer.' : 'Não havia peça bipada.') + ' Nada saiu do estoque.';
}
function sepDesfazer_(b) {
  var F = fornDe_(b.forn), T = tabF_('Movimentos'), m = T.acha(function (x) { return x.id == b.mov && x.fornecedor == F.id; }), ag = agora_();
  if (!m) throw new Error('separação não encontrada');
  var c = copiaF_(m);
  if (m.situacao != 'cancelado') throw new Error(c.situacao == 'desfeito' ? 'este cancelamento já foi desfeito' : 'esta separação não está cancelada');
  if (c.situacao != 'pendente' && c.situacao != 'ciente') throw new Error(c.situacao == 'desfeito' ? 'este cancelamento já foi desfeito' : 'esta separação não tem cópia do bipado');
  var outra = T.acha(function (x) { return x.fornecedor == F.id && x.tipo == 'saida' && x.situacao == 'aberto' && String(x.pedido) == String(m.pedido); });
  if (outra) throw new Error('o pedido ' + m.pedido + ' já tem outra separação aberta (por ' + outra.aberto_por + '): conclua ou cancele essa antes');
  var pend = linhasPedidoF_(tabF_('Pedidos'), F, m.pedido).filter(function (l) { return l.situacao != 'cancelado' && n_(l.pendente) > 0; });
  if (!pend.length) throw new Error('o pedido ' + m.pedido + ' não tem mais peça pendente');
  var srv = { quem: m.aberto_por, quando: ag, q: c.q || {}, outros: {}, eti: {}, etiOutros: {}, marcas: c.marcas || {} };
  if (c.reaberta) srv.reaberta = c.reaberta;
  m.situacao = 'aberto'; m.parcial = JSON.stringify({ srv: srv }); m.fechado_em = c.fechado_em || ''; m.fechado_por = c.fechado_por || ''; m.atualizado_em = ag;
  c.situacao = 'desfeito'; c.desfeito_por = AUTOR_F; c.desfeito_em = ag; m.copia = JSON.stringify(c);
  m.obs = (m.obs ? m.obs + ' | ' : '') + 'cancelamento desfeito por ' + AUTOR_F + ' em ' + ag.slice(0, 10);
  T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'sep_desfazer', m.id + ' pedido ' + m.pedido + ': ' + somaQ_(c.q) + ' peça(s) de volta');
  return 'Separação do pedido ' + m.pedido + ' de volta' + (m.fechado_em ? ', fechada e esperando a nota' : ', aberta') + ', com ' + somaQ_(c.q) + ' peça(s) bipada(s).';
}
function sepCiente_(b) {
  var F = fornDe_(b.forn), T = tabF_('Movimentos'), m = T.acha(function (x) { return x.id == b.mov && x.fornecedor == F.id; });
  if (!m) throw new Error('separação não encontrada');
  var c = copiaF_(m); if (c.situacao != 'pendente') throw new Error('nada a marcar');
  c.situacao = 'ciente'; c.ciente_por = AUTOR_F; c.ciente_em = agora_(); m.copia = JSON.stringify(c); T.mudou = true; T.grava();
  logF_(F.id, AUTOR_F, 'sep_ciente', m.id + ' pedido ' + m.pedido);
  return 'Ok: o cancelamento do pedido ' + m.pedido + ' saiu das pendências. A cópia continua guardada.';
}
function sepCanceladasF_(F, movs, hoje) {
  var lim = somaDias_(hoje, -30);
  return movs.filter(function (m) { return m.fornecedor == F.id && m.tipo == 'saida' && m.situacao == 'cancelado' && m.copia && String(m.atualizado_em).slice(0, 10) >= lim; })
    .map(function (m) { var c = copiaF_(m); return { m: m, c: c }; }).filter(function (x) { return x.c.situacao == 'pendente'; })
    .map(function (x) { return { mov: x.m.id, pedido: String(x.m.pedido), loja: x.m.destino_nome, pecas: somaQ_(x.c.q), por: x.c.por || '', em: x.c.em || '', fechada: !!(x.c.fechado_em || x.c.reaberta), fechado_por: x.c.fechado_por || '' }; });
}
// 15. Baixa pela nota sem bipar (gestor ou painel). itens opcional ({ código: qtd }); sem itens = todo o pendente do pedido.
// fora = "estas peças já estavam fora do saldo": a nota fica registrada e o pedido baixa, mas o estoque do fornecedor não mexe
// (a contagem já não tinha essas peças; baixar de novo deixaria saldo negativo).
function notaSemBipar_(b) {
  var F = fornDe_(b.forn), T = tabF_('Movimentos'), num = String(b.pedido || '').trim(), motivo = String(b.motivo || '').trim().slice(0, 200), ag = agora_();
  if (!motivo) throw new Error('diga o motivo da baixa sem bipar');
  var nf = String(b.nf || '').replace(/\D/g, '').replace(/^0+/, '');
  if (!nf) throw new Error('digite o número da nota fiscal');
  var aberta = T.acha(function (x) { return x.fornecedor == F.id && x.tipo == 'saida' && x.situacao == 'aberto' && String(x.pedido) == num; });
  if (aberta) throw new Error('o pedido ' + num + ' tem separação ' + (aberta.fechado_em ? 'fechada esperando a nota: dê a baixa por ela (Nota a emitir)' : 'aberta por ' + aberta.aberto_por + ': conclua ou cancele essa separação antes'));
  var lp = linhasPedidoF_(tabF_('Pedidos'), F, num);
  if (!lp.length) throw new Error('pedido ' + num + ' não encontrado');
  var pend = lp.filter(function (l) { return l.situacao != 'cancelado' && n_(l.pendente) > 0; });
  if (!pend.length) throw new Error('o pedido ' + num + ' não tem peça pendente');
  var q = {};
  if (b.itens && Object.keys(b.itens).length) { Object.keys(b.itens).forEach(function (k) { var v = Math.round(n_(b.itens[k])); if (v > 0) q[chaveCod_(k)] = v; }); }
  else pend.forEach(function (l) { q[chaveCod_(l.sku)] = n_(l.pendente); });
  if (!somaQ_(q)) throw new Error('nenhuma peça para dar baixa');
  var fora = b.fora === true || b.fora == 'sim';
  var m = { id: novoId_('F'), fornecedor: F.id, tipo: 'saida', destino: lp[0].filial, destino_nome: lp[0].loja, pedido: num, aberto_em: ag, aberto_por: AUTOR_F, situacao: 'aberto',
    parcial: JSON.stringify({ srv: { quem: AUTOR_F, quando: ag, q: q, outros: {}, eti: {}, etiOutros: {}, marcas: {} } }), fechado_em: ag, fechado_por: AUTOR_F, atualizado_em: ag,
    modo: fora ? 'sem_bipar_fora' : 'sem_bipar', obs: 'baixa pela nota sem bipar' + (fora ? ' (peças já fora do saldo)' : '') + ': ' + motivo };
  T.add(m); T.grava();
  try { var msg = concluirF_(F, { mov: m.id, nf: nf, quem: AUTOR_F, confirmaNota: b.confirmaNota }); }
  catch (e) { var T2 = tabF_('Movimentos'), m2 = T2.acha(function (x) { return x.id == m.id; }); if (m2) { T2.linhas = T2.linhas.filter(function (x) { return x !== m2; }); T2.mudou = true; T2.grava(); } throw e; }
  logF_(F.id, AUTOR_F, 'baixa_sem_bipar', 'pedido ' + num + ' NF ' + nf + ' ' + somaQ_(q) + ' peça(s)' + (fora ? ', já fora do saldo' : '') + ': ' + motivo);
  return msg + (fora ? ' O estoque da ' + F.nome + ' não mudou: as peças já estavam fora do saldo.' : '');
}

// ===== 91_v229.gs =====
// v2.29 (06/12/2026) — prevenção de erros (pedido do Raphael em 06/12: "vamos tratar de alguns casos que previnem erros").
// 6 histórico de cada pedido entre lojas · 7 romaneio repetido na mesma loja · 8 corrigir o número do romaneio pelo painel
// 11 contagem com a carga certa da loja · 12 pedir contagem para franquia (painel do Raphael e painel da dona) · 5 fotos da MX em blocos.

// ---------- Quem fez ----------
// Cada chamada da página diz quem é pelo link; a rotina (gatilho) fica como "rotina". Serve ao histórico e ao registro do romaneio.
var QUEM_ = 'rotina';
function quemDe_(pp, b) {
  if (!pp) return 'rotina';
  if (pp.tipo == 'admin') return 'Raphael (painel)';
  if (pp.tipo == 'loja') return 'loja ' + (NOME_LOJA[pp.filial] || pp.filial);
  if (pp.tipo == 'cont') return 'bipador ' + (NOME_LOJA[pp.filial] || pp.filial);
  if (pp.tipo == 'franq') return 'dona da loja ' + (NOME_LOJA[pp.filial] || pp.filial);
  var F = null; for (var i = 0; i < FORN.length; i++) if (FORN[i].id == pp.forn) F = FORN[i];
  if (pp.tipo == 'forng') return 'gestor ' + (F ? F.nome : pp.forn);
  return (F ? F.nome : String(pp.forn)) + (b && b.quem ? ' (' + String(b.quem).slice(0, 40) + ')' : '');
}

// ---------- 6. Histórico de cada pedido (aba Historico, só recebe linhas) ----------
// Decisão do Raphael (06/12, "concordo"): a linha do pedido na aba Itens é reescrita e o valor anterior some. Agora toda gravação das
// abas Itens e Lotes compara com o que foi lido e acrescenta uma linha por mudança: o pedido nasceu, mudou a quantidade, entrou no
// saco, foi bipado, não foi achado, foi cancelado; no saco, o romaneio digitado ou corrigido e a etapa. Nada é apagado nem reescrito.
var HIST_CAMPOS = {
  Itens: ['de', 'para', 'qtd', 'status', 'lote', 'qtd_bipada', 'qtd_nao_encontrada'],
  Lotes: ['status', 'romaneio']
};
function histLigado_() { // lido direto da aba (params_ usa tabela_ e não pode chamar de volta)
  try {
    var sh = plan_().getSheetByName('Parametros'); if (!sh) return true;
    var v = sh.getRange(1, 1, sh.getLastRow(), 2).getValues();
    for (var i = 0; i < v.length; i++) if (v[i][0] == 'HISTORICO_PEDIDO') return String(v[i][1]) != 'nao';
  } catch (e) { }
  return true;
}
function fotoHist_(nome, linhas) {
  var o = {}, cs = HIST_CAMPOS[nome];
  linhas.forEach(function (l) { if (!l.id) return; var x = {}; cs.forEach(function (c) { x[c] = String(l[c] === undefined || l[c] === null ? '' : l[c]); }); o[l.id] = x; });
  return o;
}
function eventoHist_(nome, campo, antes, depois) {
  if (nome == 'Lotes') return campo == 'romaneio' ? (antes ? 'romaneio corrigido' : 'romaneio digitado') : 'etapa do saco';
  switch (campo) {
    case 'qtd': return 'mudou a quantidade';
    case 'lote': return !antes ? 'entrou no saco' : (!depois ? 'saiu do saco' : 'mudou de saco');
    case 'qtd_bipada': return 'bipado';
    case 'qtd_nao_encontrada': return 'não achado';
    case 'de': return 'mudou a loja que manda';
    case 'para': return 'mudou a loja que recebe';
    case 'status': return depois == 'cancelado' ? 'cancelado' : (depois == 'nao_encontrado' ? 'não achado' : 'mudou a etapa');
  }
  return 'mudou';
}
function linhaHist_(nome, l, evento, campo, antes, depois, ag) {
  var it = nome == 'Itens';
  return { quando: ag, pedido: it ? l.id : '', lote: it ? (l.lote || '') : l.id, ref: it ? l.ref : '', sku: it ? l.sku : '', produto: it ? nomeItem_(l) : '',
    de: NOME_LOJA[l.de] || l.de || '', para: NOME_LOJA[l.para] || l.para || '', evento: evento, campo: campo, antes: antes, depois: depois, quem: QUEM_,
    obs: String((it ? l.obs : (campo == 'romaneio' ? l.romaneio_reg : '')) || '').slice(0, 300) };
}
function gravaHist_(nome, antes, linhas) {
  var novas = [], ag = agora_(), cs = HIST_CAMPOS[nome], vistos = {};
  linhas.forEach(function (l) {
    if (!l.id) return;
    vistos[l.id] = 1;
    var a = antes[l.id];
    if (!a) {
      if (nome == 'Itens') novas.push(linhaHist_(nome, l, 'nasceu', 'qtd', '', String(l.qtd), ag));
      else novas.push(linhaHist_(nome, l, 'saco liberado', 'status', '', String(l.status), ag));
      return;
    }
    cs.forEach(function (c) {
      var d = String(l[c] === undefined || l[c] === null ? '' : l[c]);
      if (d != a[c]) novas.push(linhaHist_(nome, l, eventoHist_(nome, c, a[c], d), c, a[c], d, ag));
    });
  });
  Object.keys(antes).forEach(function (id) { if (!vistos[id]) novas.push({ quando: ag, pedido: nome == 'Itens' ? id : '', lote: nome == 'Lotes' ? id : '', evento: 'linha apagada', campo: '', antes: '', depois: '', quem: QUEM_ }); });
  if (novas.length) {
    try {
      var ss = plan_(), sh = ss.getSheetByName('Historico'), cab = ABAS.Historico;
      if (!sh) { sh = ss.insertSheet('Historico'); sh.getRange(1, 1, sh.getMaxRows(), cab.length).setNumberFormat('@'); sh.getRange(1, 1, 1, cab.length).setValues([cab]); sh.setFrozenRows(1); }
      var m = novas.map(function (o) { return cab.map(function (c) { var v = o[c]; return v === undefined || v === null ? '' : String(v); }); }), ini = sh.getLastRow() + 1;
      sh.getRange(ini, 1, m.length, cab.length).setNumberFormat('@');
      sh.getRange(ini, 1, m.length, cab.length).setValues(m);
    } catch (e) { try { logTexto_('historico_erro', nome + ': ' + (e && e.message)); } catch (x) { } }
  }
  return fotoHist_(nome, linhas);
}
// Painel: o histórico de uma referência, de um código ou de um saco: historico_ em 94_v231.gs (v2.31, busca mais leve).

// ---------- 7. Romaneio repetido na mesma loja ----------
// Caso de 04/12: o Terraço digitou 1111 em dois sacos para o Flamboyant (11h03 e 11h07). O app aceitava e não guardava quem digitou.
// Agora recusa o número que já está em outro saco da mesma loja de origem (qualquer etapa, menos cancelado) e guarda quem e quando.
function romaneioRepetido_(T, L, n) {
  var k = normRomaneio_(n);
  return T.lotes.acha(function (x) { return x.id != L.id && Number(x.de) == Number(L.de) && x.status != 'cancelado' && x.romaneio && normRomaneio_(x.romaneio) == k; });
}
function msgRepetido_(o, n) {
  var pecas = tabela_('Itens').filtra(function (i) { return i.lote == o.id; }).reduce(function (s, i) { return s + (Number(i.qtd_bipada) || Number(i.qtd) || 0); }, 0);
  return 'O romaneio ' + n + ' já está em outro saco do ' + NOME_LOJA[o.de] + ' (para o ' + NOME_LOJA[o.para] + ', ' + pecas + (pecas == 1 ? ' peça' : ' peças') + ', digitado em ' + dataBr_(o.romaneio_em) + ').'
    + ' Confira no moda UP o número deste saco. Se o outro saco está com o número errado, avise o Raphael.';
}

// ---------- 8. Corrigir o número do romaneio pelo painel ----------
// Só o painel, com motivo. Vale enquanto a rotina ainda não deu o saco por conferido (lançado, saiu, recebido sem entrada no sistema). O número velho fica no histórico e
// no Registro. Os avisos da rotina sobre o número velho (romaneio não encontrado, saída diferente, destino errado, entrada diferente,
// sem entrada) ficam como "romaneio_corrigido": a rotina confere de novo com o número novo e abre aviso novo se ainda houver diferença.
var DIV_ROMANEIO = ['romaneio_nao_encontrado', 'saida_diferente', 'destino_errado', 'entrada_diferente', 'sem_entrada'];
function romaneioCorrige_(b) {
  var T = { lotes: tabela_('Lotes'), div: tabela_('Divergencias') }, ag = agora_();
  var L = T.lotes.acha(function (x) { return x.id == b.lote; });
  if (!L) throw new Error('saco não encontrado');
  if (['romaneio', 'enviado', 'recebido'].indexOf(L.status) < 0) throw new Error(L.status == 'validado' ? 'este saco já foi conferido pela rotina com o romaneio ' + L.romaneio + '; o número não muda mais' : 'este saco ainda não tem romaneio (etapa: ' + L.status + ')');
  var n = String(b.numero || '').replace(/\D/g, ''), motivo = nomeLimpo_(b.motivo || '').slice(0, 120);
  if (!n || n.length > 9) throw new Error('digite o número certo do romaneio');
  if (motivo.length < 3) throw new Error('escreva o motivo da correção (fica no registro)');
  var velho = String(L.romaneio || '');
  if (L.entrada_em) throw new Error('o sistema já mostra a entrada do romaneio ' + velho + ' no ' + NOME_LOJA[L.para] + ' (' + String(L.entrada_em).slice(0, 10) + '): o saco já foi casado com esse romaneio. Se o número está errado, o acerto é no moda UP');
  if (normRomaneio_(n) == normRomaneio_(velho)) throw new Error('é o mesmo número que já está no saco');
  var o = romaneioRepetido_(T, L, n); // a correção nunca grava número repetido, mesmo com a recusa desligada para a loja
  if (o) throw new Error(msgRepetido_(o, n));
  L.romaneio = n; L.romaneio_reg = 'corrigido de ' + velho + ' para ' + n + ' em ' + ag + ' por ' + QUEM_ + (motivo ? ': ' + motivo : '');
  L.atualizado_em = ag; T.lotes.mudou = true; // saida_ok fica como está: zerar abriria um intervalo em que a contagem da origem desconta a peça duas vezes
  var fech = 0;
  T.div.linhas.forEach(function (d) { if (d.lote == L.id && DIV_ROMANEIO.indexOf(d.tipo) >= 0 && ['aberta', 'cobrada'].indexOf(d.status) >= 0) { d.status = 'romaneio_corrigido'; d.atualizado_em = ag; fech++; T.div.mudou = true; } });
  T.lotes.grava(); if (T.div.mudou) T.div.grava();
  log_('romaneio_corrigido', L.id + ': ' + velho + ' → ' + n + ' (' + NOME_LOJA[L.de] + ' → ' + NOME_LOJA[L.para] + ')' + (motivo ? ' · ' + motivo : '') + (fech ? ' · ' + fech + ' aviso(s) do número velho guardado(s)' : ''));
  return 'Romaneio corrigido: ' + velho + ' → ' + n + '. A rotina de amanhã confere o saco com o número novo.' + (fech ? ' Os avisos do número velho saíram da lista.' : '');
}

// ---------- 11. Contagem com a carga certa da loja ----------
// Loja própria: a data do saldo é a do último dia que a rotina das 5h fechou (ULTIMO_DIA), como já era; a v2.28.1 fez a rotina não
// parar mais por um código, que era o que deixava a data presa (o "dia 30" de 04/12). Franquia: a carga de cada loja da rede chega
// em hora própria; se a loja ainda não tem dados até ULTIMO_DIA, a data do saldo é a da carga dela (antes o app dizia uma data mais
// nova do que o saldo que usava, e a loja deixava de informar vendas desses dias).
function dataSaldo_(f, P, ontem) {
  var d = String(ontem || P.ULTIMO_DIA || somaDias_(hoje_(), -1)).slice(0, 10);
  if (ehRede_(f)) { var r = redeDe_(f), c = String(r.carga_ate || '').slice(0, 10); if (c && c < d) d = c; }
  return d;
}

// ---------- 12. Pedir contagem para uma franquia ----------
// Painel do Raphael: o mesmo "Abrir contagem de uma referência" das lojas próprias passa a aceitar as franquias ligadas (abrirContagemAdm_).
// Painel da dona da franquia: "Pedir contagem" de uma referência (todas as cores), até PEDIDO_FRANQ_MAX abertas por ela ao mesmo tempo.
// O bipador da loja vê na aba Contar, cega e dupla como as outras; o ajuste continua sendo lançado pela dona.
var PEDIDO_FRANQ_MAX = 10;
function contagemFranq_(f, b) {
  if (String(params_().PEDE_CONT_DONA) != 'sim') throw new Error('o pedido de contagem pela dona ainda não está ligado');
  if (!lojaLigada_(f)) throw new Error(MSG_DESLIGADA);
  if (paradaRede_(redeDe_(f), hoje_())) throw new Error('a carga desta loja está parada; a contagem volta quando a carga voltar');
  var ref = String(b.ref || '').replace(/\D/g, '').replace(/^0+/, '');
  if (!ref) throw new Error('digite a referência');
  var P = params_(), T = { cont: tabela_('Contagens') };
  if (T.cont.filtra(function (c) { return Number(c.filial) == f && c.origem == 'franq' && ['preparar', 'aberta'].indexOf(c.status) >= 0; }).length >= PEDIDO_FRANQ_MAX)
    throw new Error('já há ' + PEDIDO_FRANQ_MAX + ' contagens pedidas por você ainda abertas: a loja precisa contar algumas antes');
  var ja = T.cont.acha(function (c) { return Number(c.filial) == f && String(c.ref).replace(/^0+/, '') == ref && ATIVAS_CONT.indexOf(c.status) >= 0; });
  if (ja) throw new Error('a ref ' + ref + (ja.cor ? ' ' + ja.cor : '') + ' já tem contagem em andamento na loja (' + String(ja.status).replace(/_/g, ' ') + ')');
  var n = T.cont.linhas.length, c = abreContagem_(T, f, ref, '', 'referencia', 'franq', dataSaldo_(f, P));
  if (T.cont.linhas.length == n) throw new Error('já há contagem dessa referência na loja');
  if (c.status == 'aberta' && c.grade == '{}') throw new Error('a ref ' + ref + ' não está no cadastro');
  T.cont.grava();
  log_('contagem franqueada', NOME_LOJA[f] + ' · ref ' + ref + ' (referência inteira), pedida pela dona');
  return c.status == 'aberta' ? 'Contagem pedida: ref ' + ref + ', todas as cores. A loja já vê no bipador, na aba Contar.' : 'Contagem registrada, mas o cadastro não foi lido agora: aparece para a loja amanhã cedo.';
}

// ---------- 5. Fotos da MX no painel ----------
// Antes: só as 60 mais recentes de 30 dias, com miniatura nas 24 primeiras. Agora: todas as fotos atuais na lista (sem a miniatura,
// para o painel abrir rápido) e as miniaturas pedidas em blocos de FOTOS_BLOCO, conforme a tela rola ou o Raphael toca em "Ver mais".
var FOTOS_BLOCO = 24;
function fotosPainelTodasF_(F) {
  var sh = fotosShF_();
  return fotosIndiceF_(sh).filter(function (l) { return l.fornecedor == F.id && l.situacao == 'atual'; })
    .sort(function (a, b) { return a.quando < b.quando ? 1 : -1; })
    .map(function (l) { return { ref: l.ref, descricao: l.descricao, cor: l.cor, quando: l.quando, quem: l.quem, url: l.url, nome: l.nome, linha: l.linha, mini: '' }; });
}
function fotosMiniF_(b) {
  var F = null; for (var i = 0; i < FORN.length; i++) if (FORN[i].id == b.forn) F = FORN[i];
  if (!F) throw new Error('fornecedor não encontrado');
  var sh = fotosShF_(), pedidas = (b.linhas || []).map(Number).filter(function (n) { return n >= 2; }).slice(0, FOTOS_BLOCO * 2), o = {};
  if (!sh || !pedidas.length) return o;
  var ok = {}; fotosIndiceF_(sh).forEach(function (l) { if (l.fornecedor == F.id) ok[l.linha] = 1; });
  pedidas = pedidas.filter(function (n) { return ok[n]; });
  if (!pedidas.length) return o;
  var mn = Math.min.apply(null, pedidas), mx = Math.max.apply(null, pedidas), col = ABAS_F.Fotos.length;
  if (mx - mn + 1 <= pedidas.length * 3) { // as fotos entram em ordem de data: um bloco costuma ser uma faixa só da planilha
    var v = sh.getRange(mn, col, mx - mn + 1, 1).getValues();
    pedidas.forEach(function (n) { o[n] = txt_(v[n - mn][0]); });
  } else pedidas.forEach(function (n) { o[n] = miniF_(sh, n); });
  return o;
}

// ===== 92_v230.gs =====
// v2.30 (06/12/2026) — avisos que fecham sozinhos, contagem mais amigável, painel mais leve e as notas a chegar.
// Pedido do Raphael em 06/12 ("ok" à proposta do coordenador; "isso você já pode testar com notas que já estão salvas da MX";
// "quero digitar o número da nota e ela carregar. Lembrando que toda nota da MX tem um ajuste entre o que ela tem de nome e o nós
// temos de códigos").

// =====================================================================================================================
// NOTAS A CHEGAR (nasce desligado: NOTAS_A_CHEGAR = nao)
// =====================================================================================================================
// Fonte das notas: o formato definitivo e a pasta em que as notas vão ser gravadas estão sendo definidos fora deste projeto
// (decisão do Raphael, 06/12: "algo independente que você só se alimenta dela"). Por isso a leitura fica num ponto só,
// notasFonte_(): é a única função que sabe de onde a nota vem. Hoje ela não tem fonte em produção e devolve lista vazia;
// os testes e a página de demonstração entregam os XML reais da MX por NOTAS_TESTE_. Quando a fonte existir, só esta função muda.
var NOTAS_TESTE_ = null; // [{ xml: '<nfeProc…>', pasta: 'BB Goiânia' }] — só testes e demonstração
// Fonte provisória (ordem do Raphael, 06/12: "pode gravar"): a aba Notas da planilha do app, uma linha por item, gravada a partir
// dos XML da MX de novembro e dezembro de 2026 que estão no OneDrive. Quando a lista do outro chat existir, só esta função muda
// e a aba sai.
function notasFonte_() {
  if (NOTAS_TESTE_) return NOTAS_TESTE_.map(function (x) { var n = lerXmlNota_(x.xml); n.pasta = x.pasta || ''; return n; });
  var por = {}, ord = [];
  tabela_('Notas').linhas.forEach(function (l) {
    var k = String(l.chave || l.numero); if (!k) return;
    var n = por[k];
    if (!n) {
      n = por[k] = { chave: String(l.chave), numero: String(l.numero), serie: '', emissao: String(l.emissao).slice(0, 10), emit_cnpj: String(l.emit_cnpj), emit_nome: String(l.emit_nome),
        dest_cnpj: String(l.dest_cnpj), dest_nome: String(l.dest_nome), valor: Number(String(l.valor_nota).replace(',', '.')) || 0, obs: String(l.obs || ''),
        cancelada: /cancel/i.test(String(l.situacao || '')), itens: [] };
      ord.push(n);
    }
    n.itens.push({ n: Number(l.item), cprod: String(l.cprod), xprod: String(l.xprod), qtd: Number(String(l.qtd).replace(',', '.')) || 0, vun: Number(String(l.vun).replace(',', '.')) || 0, inf: String(l.texto_mx || '') });
  });
  ord.forEach(function (n) { n.itens.sort(function (a, b) { return a.n - b.n; }); n.pecas = n.itens.reduce(function (s, i) { return s + i.qtd; }, 0); });
  return ord;
}

// Grava a aba Notas a partir de NOTAS_SEMENTE_ (93_notas_mx.gs) se ela estiver vazia: roda uma vez, na primeira chamada da versão.
function semeiaNotas_() {
  if (typeof NOTAS_SEMENTE_ == 'undefined' || !NOTAS_SEMENTE_.length) return 0;
  var t = tabela_('Notas'); if (t.linhas.length) return 0;
  var lojas = cnpjLojas_(params_().CNPJ_LOJAS), n = 0;
  NOTAS_SEMENTE_.forEach(function (x) {
    x.i.forEach(function (i) {
      var f = itemFornecedor_({ cprod: i[1], inf: i[5] });
      t.add({ chave: x.c, numero: x.n, emissao: x.e, emit_cnpj: '11496238000176', emit_nome: 'MX TEXTIL LTDA', dest_cnpj: x.d, dest_nome: x.dn, filial: lojas[x.d] || '',
        situacao: String(x.s) == '100' ? 'autorizada' : 'situação ' + x.s, valor_nota: x.v, obs: x.o, item: i[0], cprod: i[1], xprod: i[2], ref: f.ref, cor: f.cor_nota, tam: f.tam, qtd: i[3], vun: i[4], texto_mx: i[5] });
      n++;
    });
  });
  t.grava(); log_('notas da MX gravadas na aba Notas', NOTAS_SEMENTE_.length + ' notas, ' + n + ' itens');
  return n;
}

// ---------- Leitura do XML da NF-e (só o que o app usa) ----------
function tagXml_(s, t) { var m = new RegExp('<' + t + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + t + '>').exec(s); return m ? desfazXml_(m[1]) : ''; }
function desfazXml_(s) { return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&'); }
function lerXmlNota_(xml) {
  xml = String(xml || '');
  var id = /<infNFe[^>]*\bId="NFe(\d{44})"/.exec(xml), ide = tagXml_(xml, 'ide'), emit = tagXml_(xml, 'emit'), dest = tagXml_(xml, 'dest');
  var n = {
    chave: id ? id[1] : tagXml_(xml, 'chNFe'), numero: tagXml_(ide, 'nNF'), serie: tagXml_(ide, 'serie'), emissao: tagXml_(ide, 'dhEmi').slice(0, 10),
    emit_cnpj: tagXml_(emit, 'CNPJ'), emit_nome: tagXml_(emit, 'xNome'), dest_cnpj: tagXml_(dest, 'CNPJ') || tagXml_(dest, 'CPF'), dest_nome: tagXml_(dest, 'xNome'),
    valor: Number(tagXml_(tagXml_(xml, 'ICMSTot'), 'vNF')) || 0, obs: tagXml_(tagXml_(xml, 'infAdic'), 'infCpl'),
    cancelada: /<cStat>(101|135|151|155)<\/cStat>/.test(xml), itens: []
  };
  var re = /<det\s+nItem="(\d+)"[^>]*>([\s\S]*?)<\/det>/g, m;
  while ((m = re.exec(xml))) {
    var p = tagXml_(m[2], 'prod');
    n.itens.push({ n: Number(m[1]), cprod: tagXml_(p, 'cProd'), xprod: tagXml_(p, 'xProd'), qtd: Number(tagXml_(p, 'qCom')) || 0,
      vun: Number(tagXml_(p, 'vUnCom')) || 0, inf: tagXml_(m[2], 'infAdProd') });
  }
  n.pecas = n.itens.reduce(function (s, i) { return s + i.qtd; }, 0);
  return n;
}

// ---------- O item da MX em referência, cor e tamanho ----------
// A MX escreve o código dela no cProd (é a nossa referência, às vezes com "PROMO" na frente) e a cor e o tamanho no texto do item:
// "COR:16-VERMELHO - 005 TAM: 2". O "16" é o código de cor da MX; o "005", quando vem, é o nosso código de cor do cadastro
// (conferido nas notas 9669 a 9686: AZUL TURQUESA 012, BRANCO 001, LARANJA 004 = LARANJA BASICO, MESCLA 080, CRU 023…).
// Sem o nosso código (OFF WHITE, VERDE, ROSA CHICLETE, cores combinadas) o casamento é pelo nome da cor.
function normCor_(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim();
}
function refCad_(r) { r = String(r).replace(/^0+/, ''); while (r.length < 5) r = '0' + r; return r; } // referência como no cadastro: 5 dígitos ('7' → '00007')
function normTam_(t) { t = String(t || '').toUpperCase().trim(); return /^\d$/.test(t) ? '0' + t : t; }
function itemFornecedor_(it) {
  var ref = String(it.cprod || '').toUpperCase().replace(/^PROMO/, '').trim(), o = { ref: '', cc: '', cor_nota: '', cor: '', tam: '' };
  if (/^\d+$/.test(ref)) o.ref = refCad_(ref);
  var m = /COR\s*:\s*(?:\d+\s*-\s*)?(.+?)(?:\s+-\s+(\d{1,4}))?\s+TAM\s*:\s*(\S+)/i.exec(String(it.inf || ''));
  if (m) { o.cor_nota = String(m[1]).replace(/\s+/g, ' ').trim(); o.cor = normCor_(m[1]); o.cc = m[2] ? ('0000' + m[2]).slice(-4) : ''; o.tam = normTam_(m[3]); }
  return o;
}

// ---------- De-para de cores (o ajuste entre a cor da nota e a do cadastro) ----------
// Parâmetro DEPARA_NOTA, uma regra por linha: "referência; cor na nota; cor no cadastro" (referência vazia = vale para todas).
// Nasce com as equivalências da MX que já estão nas regras da conferência de notas (aprovadas por ele): 02294 VERDE BANDEIRA = VERDE,
// 16196 ROSA = ROSA CHICLETE, 15748 CRU = OFF WHITE. O painel grava uma regra nova quando ele escolhe a cor de um item não casado.
var DEPARA_NOTA_PADRAO = '02294;VERDE BANDEIRA;VERDE | 16196;ROSA;ROSA CHICLETE | 15748;CRU;OFF WHITE';
function deparaNota_(txt) {
  var o = {};
  String(txt == null ? DEPARA_NOTA_PADRAO : txt).split(/\r?\n|\|/).forEach(function (l) {
    var p = l.split(';'); if (p.length < 3) return;
    var ref = String(p[0]).replace(/\D/g, ''), de = normCor_(p[1]), para = normCor_(p[2]);
    if (!de || !para) return;
    o[(ref ? refCad_(ref) : '') + '|' + de] = para;
  });
  return o;
}
function aplicaDepara_(dp, ref, cor) { return dp[ref + '|' + cor] || dp['|' + cor] || ''; }

// Casamento item a item no cadastro do banco (uma consulta por nota). Ordem, do mais seguro ao menos:
// 1 nosso código de cor (o "- 005" da nota; se o nome da cor não bate com o do cadastro, fica "confira"; BRANCO = BRANCA) · 2 nome da cor igual (depois do de-para) · 3 nome da cor contido em uma só cor do cadastro.
// Mais de um código no mesmo nível = "ambíguo"; nenhum = "não casado", com as cores que a referência tem no cadastro. Nunca adivinha.
var SQL_CASA_NOTA = "WITH it(n, ref, cc, cor, alt, tam) AS (VALUES {{ITENS}}),\n" +
  "p AS (SELECT sku, referencia, descricao, cor, coalesce(cod_cor, '') AS cod_cor, tamanho FROM produtos WHERE referencia IN (SELECT ref FROM it) QUALIFY row_number() OVER (PARTITION BY sku) = 1),\n" +
  "pn AS (SELECT *, upper(trim(tamanho)) AS t, regexp_replace(regexp_replace(upper(strip_accents(coalesce(cor, ''))), '\\s*/\\s*', '/', 'g'), '\\s+', ' ', 'g') AS cn FROM p),\n" +
  "itg AS (SELECT *, regexp_replace(cor, '([A-Z])[OA]\\b', '\\1', 'g') AS cg FROM it),\n" +
  "png AS (SELECT *, regexp_replace(cn, '([A-Z])[OA]\\b', '\\1', 'g') AS cg FROM pn),\n" +
  "c AS (SELECT it.n, pn.sku, pn.descricao, pn.cor AS pcor, pn.tamanho,\n" +
  "  (pn.cg = it.cg OR (it.alt <> '' AND pn.cn = it.alt) OR (it.cg <> '' AND (strpos(pn.cg, it.cg) > 0 OR strpos(it.cg, pn.cg) > 0)) OR (it.alt <> '' AND strpos(pn.cn, it.alt) > 0)) AS nome_ok,\n" +
  "  CASE WHEN it.cc <> '' AND ltrim(pn.cod_cor, '0') = ltrim(it.cc, '0') THEN 1 WHEN pn.cn = it.cor OR (it.alt <> '' AND pn.cn = it.alt) THEN 2\n" +
  "   WHEN it.cor <> '' AND strpos(pn.cn, coalesce(nullif(it.alt, ''), it.cor)) > 0 THEN 3 ELSE 9 END AS nivel\n" +
  "  FROM itg it JOIN png pn ON pn.referencia = it.ref AND pn.t = it.tam),\n" +
  "m AS (SELECT n, min(nivel) AS nv FROM c WHERE nivel < 9 GROUP BY n),\n" +
  "b AS (SELECT c.n, any_value(c.nivel) AS nivel, bool_and(c.nome_ok) AS nome_ok, count(*) AS k, min(c.sku) AS sku, min(c.descricao) AS descricao, min(c.pcor) AS pcor, min(c.tamanho) AS tamanho FROM c JOIN m ON m.n = c.n AND c.nivel = m.nv GROUP BY c.n),\n" +
  "cs AS (SELECT referencia, string_agg(DISTINCT cor, ' | ' ORDER BY cor) AS cores, any_value(descricao) AS descr FROM p GROUP BY 1),\n" +
  "tt AS (SELECT DISTINCT it.n FROM it JOIN pn ON pn.referencia = it.ref AND pn.t = it.tam),\n" +
  // v2.32.3 (caso 15815 ROSA/PINK/MARINHO da NF 9681, 08/12): sem o nosso código de cor e com uma só cor da referência
  // naquele tamanho no cadastro, a linha da nota é essa cor (a nota só usa outro nome para ela). Só quando a nota tem UMA cor
  // sem casar naquela referência e tamanho e o código do cadastro não foi casado por outra linha (revisão de 08/12).
  "nb AS (SELECT it.n, it.ref, it.tam, it.cor FROM it LEFT JOIN b ON b.n = it.n WHERE b.n IS NULL AND it.cc = ''),\n" +
  "nx AS (SELECT ref, tam, count(DISTINCT cor) AS nc FROM nb GROUP BY ref, tam),\n" +
  "u0 AS (SELECT nb.n, count(*) AS k, min(pn.sku) AS sku, min(pn.descricao) AS descricao, min(pn.cor) AS pcor, min(pn.tamanho) AS tamanho FROM nb JOIN nx ON nx.ref = nb.ref AND nx.tam = nb.tam AND nx.nc = 1 JOIN pn ON pn.referencia = nb.ref AND pn.t = nb.tam GROUP BY nb.n),\n" +
  "u AS (SELECT * FROM u0 WHERE k = 1 AND sku NOT IN (SELECT sku FROM b WHERE k = 1))\n" +
  "SELECT it.n, CASE WHEN b.k = 1 THEN b.sku WHEN b.k IS NULL AND u.k = 1 THEN u.sku ELSE '' END AS sku, coalesce(b.descricao, u.descricao, cs.descr, '') AS descricao,\n" +
  " CASE WHEN b.k = 1 THEN b.pcor WHEN b.k IS NULL AND u.k = 1 THEN u.pcor ELSE '' END AS cor,\n" +
  " CASE WHEN b.k = 1 THEN b.tamanho WHEN b.k IS NULL AND u.k = 1 THEN u.tamanho ELSE '' END AS tamanho,\n" +
  " CASE WHEN b.k = 1 AND b.nivel = 1 AND NOT b.nome_ok THEN 'codigo_confira' WHEN b.k = 1 THEN ['codigo', 'nome', 'parcial'][b.nivel] WHEN b.k > 1 THEN 'ambiguo' WHEN u.k = 1 THEN 'unica_cor' WHEN cs.referencia IS NULL THEN 'sem_ref' WHEN tt.n IS NULL THEN 'sem_tamanho' ELSE 'sem_cor' END AS como,\n" +
  " coalesce(cs.cores, '') AS cores, count(*) OVER () AS tot\n" +
  "FROM it LEFT JOIN b ON b.n = it.n LEFT JOIN cs ON cs.referencia = it.ref LEFT JOIN tt ON tt.n = it.n LEFT JOIN u ON u.n = it.n";
function sqlCasaNota_(nota, dp) {
  var v = nota.itens.map(function (i) {
    var f = itemFornecedor_(i); i.f = f;
    var alt = f.ref && f.cor ? aplicaDepara_(dp, f.ref, f.cor) : '';
    f.alt = alt;
    return '(' + [Number(i.n), sqlTxt_(f.ref), sqlTxt_(f.cc), sqlTxt_(f.cor), sqlTxt_(alt), sqlTxt_(f.tam)].join(', ') + ')';
  });
  return v.length ? preenche_(SQL_CASA_NOTA, { ITENS: v.join(', ') }) : '';
}
var COMO_CASOU = { codigo: 'pelo nosso código de cor', codigo_confira: 'pelo nosso código de cor, mas o nome da cor é outro: confira', nome: 'pelo nome da cor', parcial: 'pelo nome da cor (parte do nome): confira', unica_cor: 'a única cor do cadastro neste tamanho (a nota usa outro nome): confira',
  ambiguo: 'mais de um código possível', sem_ref: 'referência fora do cadastro', sem_tamanho: 'tamanho fora do cadastro da referência', sem_cor: 'cor não encontrada no cadastro' };
// Junta a nota com o resultado da consulta (linhas {n, sku, descricao, cor, tamanho, como, cores}).
function juntaCasamento_(nota, linhas) {
  var por = {}; (linhas || []).forEach(function (r) { por[Number(r.n)] = r; });
  nota.itens.forEach(function (i) {
    var r = por[i.n] || {}, f = i.f || itemFornecedor_(i);
    i.ref = f.ref; i.cor_nota = f.cor_nota; i.cc = f.cc; i.tam = f.tam; i.depara = f.alt || '';
    i.sku = String(r.sku || ''); i.descricao = String(r.descricao || ''); i.cor = String(r.cor || ''); i.tamanho = String(r.tamanho || '');
    i.como = String(r.como || (f.ref ? 'sem_ref' : 'sem_ref')); i.casou = !!i.sku; i.cores = String(r.cores || '');
    i.como_txt = COMO_CASOU[i.como] || i.como;
    delete i.f;
  });
  nota.casados = nota.itens.filter(function (i) { return i.casou; }).reduce(function (s, i) { return s + i.qtd; }, 0);
  nota.nao_casados = nota.pecas - nota.casados;
  return nota;
}
function casaNota_(nota) {
  var q = sqlCasaNota_(nota, deparaNota_(params_().DEPARA_NOTA));
  return juntaCasamento_(nota, q ? consulta_(q, {}) : []);
}

// ---------- Para qual loja é a nota ----------
// CNPJ do destinatário → filial. Parâmetro CNPJ_LOJAS ("cnpj=filial" por linha). Nasce com as 3 próprias, tirados dos XML da MX
// de 26/11 (9680 Bebê e Cor = Flamboyant, 9681 Curupira = Terraço, 9682 R S Ladeira = Goiânia Shopping). Franquia: CNPJ fora da
// lista mostra o nome do destinatário da nota (a loja não vê; só o painel).
var CNPJ_LOJAS_PADRAO = '13450197000102=43; 16621638000180=45; 26344922000100=1097';
function cnpjLojas_(txt) {
  var o = {}; if (typeof CNPJ_REDE_NOTAS != 'undefined') Object.keys(CNPJ_REDE_NOTAS).forEach(function (c) { o[c] = CNPJ_REDE_NOTAS[c]; }); // v2.32.5: franquias com notas (o parâmetro vale por cima)
  String(txt == null ? CNPJ_LOJAS_PADRAO : txt).split(/[\r\n;,]+/).forEach(function (l) { var p = l.split('='); if (p.length == 2 && p[0].replace(/\D/g, '') && /^\d+$/.test(p[1].trim())) o[p[0].replace(/\D/g, '')] = Number(p[1]); });
  return o;
}

// ---------- O que a MX bipou × o que está na nota (painel do Raphael) ----------
// Decisão dele (06/12): "uma primeira conferência entre o que a MX bipou e o que está no XML. A gente está numa fase inicial que a
// MX pode não estar bipando tudo". Bipado = saídas por nota no app do fornecedor (aba Itens, tipo saida, mesmo número de nota).
function comparaBipNota_(nota, bip) {
  var porSku = {}, out = [], tb = 0;
  (bip || []).forEach(function (b) { var k = String(b.sku).replace(/^0+/, ''); porSku[k] = porSku[k] || { sku: b.sku, ref: b.ref, descricao: b.descricao, cor: b.cor, tamanho: b.tamanho, bip: 0, nota: 0 }; porSku[k].bip += Math.abs(Number(b.qtd) || 0); tb += Math.abs(Number(b.qtd) || 0); });
  nota.itens.forEach(function (i) {
    if (!i.sku) return;
    var k = String(i.sku).replace(/^0+/, '');
    porSku[k] = porSku[k] || { sku: i.sku, ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, bip: 0, nota: 0 };
    porSku[k].nota += i.qtd;
  });
  Object.keys(porSku).forEach(function (k) { var x = porSku[k]; x.dif = x.nota - x.bip; out.push(x); });
  out.sort(function (a, b) { return (b.dif != 0) - (a.dif != 0) || String(a.ref).localeCompare(String(b.ref)) || String(a.sku).localeCompare(String(b.sku)); });
  var igual = out.filter(function (x) { return x.dif == 0; }).reduce(function (s, x) { return s + x.nota; }, 0);
  return { linhas: out, pecas_nota: nota.pecas, pecas_bipadas: tb, nao_casadas: nota.nao_casados || 0,
    so_nota: out.filter(function (x) { return x.dif > 0; }).reduce(function (s, x) { return s + x.dif; }, 0),
    so_bip: out.filter(function (x) { return x.dif < 0; }).reduce(function (s, x) { return s - x.dif; }, 0),
    pct_bipado: nota.pecas ? Math.round(100 * Math.min(tb, nota.pecas) / nota.pecas) : 0, iguais: igual };
}

// ---------- O que a MX bipou para a nota (saídas no app do fornecedor com o mesmo número de nota) ----------
function bipNota_(F, num) {
  var movs = {};
  tabF_('Movimentos').linhas.forEach(function (m) { if (m.fornecedor == F.id && m.tipo == 'saida' && String(m.nf).replace(/^0+/, '') == num) movs[m.id] = m; });
  if (!Object.keys(movs).length) return [];
  return tabF_('Itens').linhas.filter(function (i) { return movs[i.mov] && i.situacao != 'estornado'; })
    .map(function (i) { return { sku: String(i.sku), qtd: Math.abs(n_(i.qtd)), ref: i.ref, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho }; });
}

// ---------- Entrada da nota na loja (notas_entrada do banco) ----------
var SQL_NOTA_ENTRADA = "SELECT filial, ltrim(CAST(nota AS VARCHAR), '0') AS nota, min(CAST(entrada AS VARCHAR)) AS entrada, count(*) OVER () AS tot FROM notas_entrada\n" +
  "WHERE coalesce(excluida, 0) = 0 AND filial IN ({{FS}}) AND ltrim(CAST(nota AS VARCHAR), '0') IN ({{NOTAS}}) {{FORNF}} GROUP BY 1, 2";
function entradasNotas_(F, pares) { // pares: [{filial, numero}] → {'filial|numero': data da entrada}
  var o = {}; if (!pares.length) return o;
  var fs = uniq_(pares.map(function (x) { return Number(x.filial); })), ns = uniq_(pares.map(function (x) { return String(x.numero).replace(/^0+/, ''); }));
  var codF = F ? String(F.codigo || '').replace(/^0+/, '') : '';
  consulta_(SQL_NOTA_ENTRADA, { FS: fs.join(', '), NOTAS: ns.map(sqlTxt_).join(', '), FORNF: codF ? "AND ltrim(CAST(fornecedor AS VARCHAR), '0') = " + sqlTxt_(codF) : '' })
    .forEach(function (r) { o[Number(r.filial) + '|' + String(r.nota)] = String(r.entrada).slice(0, 10); });
  return o;
}

// ---------- Painel: abrir a nota pelo número ----------
function notasLigado_(P) { if (String((P || params_()).NOTAS_A_CHEGAR) != 'sim') throw new Error('Notas a chegar está desligado (Ajustes > Liga e desliga)'); }
function fornNota_(b) { var F = b && b.forn ? fornDe_(b.forn) : FORN[0]; if (!F) throw new Error('fornecedor não configurado'); return F; }
function notaPainel_(b) {
  var P = params_(); notasLigado_(P);
  var num = String(b.numero || '').replace(/\D/g, '').replace(/^0+/, '');
  if (!num) throw new Error('digite o número da nota');
  var F = fornNota_(b), cnpj = cnpjForn_(F);
  var ns = notasFonte_().filter(function (n) { return String(n.numero).replace(/^0+/, '') == num && (!cnpj || String(n.emit_cnpj).replace(/\D/g, '') == cnpj); });
  if (!ns.length) return { numero: num, achou: false, msg: 'A nota ' + num + ' não está na lista de notas recebidas.' };
  var n = casaNota_(ns[0]), lojas = cnpjLojas_(P.CNPJ_LOJAS), f = lojas[String(n.dest_cnpj).replace(/\D/g, '')] || 0;
  var ent = f ? entradasNotas_(F, [{ filial: f, numero: num }])[f + '|' + num] || '' : '';
  var cmp = comparaBipNota_(n, bipNota_(F, num));
  var cf = f ? confDe_(f, num) : null;
  return { numero: num, achou: true, conferencia: cf ? { quando: cf.quando, resumo: cf.resumo, contadas: Number(cf.contadas), bipadas: Number(cf.bipadas), quem: cf.quem, fotos: JSON.parse(cf.fotos || '{}') } : null, nota: n, filial: f, loja: f ? NOME_LOJA[f] || String(f) : '', entrada: ent, bip: cmp, depara: P.DEPARA_NOTA };
}

// ---------- Painel: escolher a nossa cor para um item que não casou (regra nova no de-para) ----------
function deparaGrava_(b) {
  var P = params_(); notasLigado_(P);
  var ref = refCad_(String(b.ref || '').replace(/\D/g, '')), de = normCor_(b.cor_nota), para = normCor_(b.cor);
  if (!String(b.ref || '').replace(/\D/g, '') || !de || !para) throw new Error('referência, cor da nota e cor do cadastro são obrigatórias');
  if (de == para) throw new Error('a cor da nota já é igual à do cadastro');
  var dp = deparaNota_(P.DEPARA_NOTA);
  if (dp[ref + '|' + de] == para) return 'Essa regra já existe.';
  var linhas = String(P.DEPARA_NOTA || '').split(/\r?\n|\|/).map(function (x) { return x.trim(); }).filter(function (x) { var q = x.split(';'); return q.length >= 3 && !(refCad_(String(q[0]).replace(/\D/g, '') || '0') == ref && normCor_(q[1]) == de); });
  linhas.push(ref + ';' + de + ';' + para);
  gravaParam_('DEPARA_NOTA', linhas.join(' | '));
  log_('de-para da nota', ref + ': ' + de + ' = ' + para + ' (' + QUEM_ + ')');
  return 'Regra gravada: na referência ' + ref + ', ' + de + ' da nota = ' + para + ' do cadastro. Vale para as próximas notas.';
}

// ---------- Loja: o que está a chegar (nota emitida para a loja e ainda sem entrada no sistema) ----------
var NOTA_CHEGAR_DIAS = 60; // nota emitida há mais tempo e sem entrada sai da lista da loja (continua no painel pelo número)
function notasAChegar_(f, P) {
  P = P || params_();
  if (!notasNaLoja_(f, P)) return null; // v2.32.5: loja sem notas (ou chave desligada)
  var lojas = cnpjLojas_(P.CNPJ_LOJAS), lim = somaDias_(hoje_(), -NOTA_CHEGAR_DIAS), F = FORN[0] || null, cnpj = F ? cnpjForn_(F) : '';
  var ns = notasFonte_().filter(function (n) { return !n.cancelada && lojas[String(n.dest_cnpj).replace(/\D/g, '')] == f && String(n.emissao) >= lim && (!cnpj || String(n.emit_cnpj).replace(/\D/g, '') == cnpj); });
  if (!ns.length) return [];
  var ent = entradasNotas_(F, ns.map(function (n) { return { filial: f, numero: n.numero }; }));
  return ns.filter(function (n) { return !ent[f + '|' + String(n.numero).replace(/^0+/, '')]; }).map(function (n) {
    casaNota_(n);
    var por = {};
    n.itens.forEach(function (i) {
      var k = i.sku || ('?' + i.ref + '|' + i.cor_nota + '|' + i.tam);
      if (!por[k]) por[k] = { sku: i.sku, ref: i.ref, descricao: i.descricao || i.xprod, cor: i.sku ? i.cor : i.cor_nota, tamanho: i.sku ? i.tamanho || i.tam : i.tam, qtd: 0, casou: !!i.sku, confira: i.como == 'parcial' || i.como == 'codigo_confira' || i.como == 'unica_cor' };
      por[k].qtd += i.qtd;
      // v2.32.3: a chave que esta linha tinha antes (sem o nosso código), para a conferência salva antes continuar valendo
      if (i.sku && i.como == 'unica_cor') { var ka = '?' + i.ref + '|' + i.cor_nota + '|' + i.tam; por[k].antes = por[k].antes || []; if (por[k].antes.indexOf(ka) < 0) por[k].antes.push(ka); }
    });
    var itens = Object.keys(por).map(function (k) { return por[k]; }).sort(function (a, b) { return (a.ref + a.cor + ordTam_(a.tamanho)) < (b.ref + b.cor + ordTam_(b.tamanho)) ? -1 : 1; });
    var cf = confDe_(f, n.numero), pc = parcialDe_(f, n.numero);
    return { numero: String(n.numero), conferida: cf ? { quando: cf.quando, resumo: cf.resumo, email: textoConfEmail_(cf, f, { fornecedor: n.emit_nome }) } : null, parcial: pc, // v2.31: o que foi salvo no meio
      fornecedor: n.emit_nome, emissao: n.emissao, dias: diasEntre_(n.emissao, hoje_()), pecas: n.pecas, itens: itens };
  }).sort(function (a, b) { return a.emissao < b.emissao ? -1 : 1; });
}

// notasSeguram_: v2.31, em 94_v231.gs (regra do giro em Ajustes)

// ---------- Loja: conferência da nota que chegou (decisão dele, 06/12: começa nas 3 próprias; a lista da loja sai da nota) ----------
// A loja marca quantas peças chegaram de cada item (contagem olhando), bipa as etiquetas (segunda contagem) e tira foto do defeito.
// Fica gravado na aba Conferencias, com o resumo; a entrada no moda UP continua manual. Pode conferir de novo (vale a última).
var CONF_FOTOS_MAX = 12, CONF_FOTO_MAX = 400000; // caracteres em base64 (o celular reduz a foto a ~30 mil)
function pastaConfFotos_() { // pasta "Conferências de notas" dentro da pasta das fotos dos fornecedores (a mesma autorização do Drive)
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('CONF_FOTOS_PASTA');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { } }
  var rid = p.getProperty('FOTOS_RAIZ'), raiz = null;
  if (rid) { try { raiz = DriveApp.getFolderById(rid); } catch (e) { } }
  if (!raiz) { raiz = DriveApp.createFolder('Fotos dos fornecedores'); p.setProperty('FOTOS_RAIZ', raiz.getId()); }
  var pasta = raiz.createFolder('Conferências de notas'); p.setProperty('CONF_FOTOS_PASTA', pasta.getId());
  return pasta;
}
// conferenciaGrava_: v2.31, em 94_v231.gs (conferência por referência)

function confDe_(f, num) { // a última conferência da nota na loja
  num = String(num).replace(/^0+/, ''); var u = null;
  tabela_('Conferencias').linhas.forEach(function (c) { if (Number(c.filial) == Number(f) && String(c.nota).replace(/^0+/, '') == num && (!u || c.quando >= u.quando)) u = c; });
  return u;
}

// ---------- Hora da carga completa no domingo (decisão dele: hora própria de domingo) ----------
function horaCarga_(P, dia) {
  var dom = String(P.CARGA_HORA_DOM || '').trim(), d = new Date(String(dia).slice(0, 10) + 'T12:00:00Z');
  return dom && d.getUTCDay() == 0 ? dom : (P.CARGA_HORA || '22:00');
}

// ===== 93_notas_mx.gs =====
// v2.30 — notas da MX de novembro e dezembro de 2026, lidas dos XML do OneDrive corporativo em 06/12/2026 (Notas Fiscais BB Básico).
// Ordem do Raphael (06/12, "pode gravar"): gravar essas notas numa aba Notas da planilha do app, uma linha por item, e o app lê dali
// até existir a lista do outro chat. Gerado por script (não editar à mão): 24 notas, 2.583 itens, 6.085 peças.
var NOTAS_SEMENTE_ = [{"c":"42261111496238000176550010000095871000014067","n":"9587","e":"2026-11-18","d":"16621638000180","dn":"CURUPIRA INDUSTRIA E COMERCIO DE VESTURIO INFANTIL LTDA","v":667.86,"o":"Pedido Interno: 2067 / Pedido Cliente: NF Consignacao;","s":"100","i":[[1,"12791","T-SHIRT BB ML AFONSO E ALFREDO",1,28.77,"COR:6-BRANCO - 001 TAM: M"],[2,"12791","T-SHIRT BB ML AFONSO E ALFREDO",1,28.77,"COR:6-BRANCO - 001 TAM: G"],[3,"12791","T-SHIRT BB ML AFONSO E ALFREDO",1,28.77,"COR:6-BRANCO - 001 TAM: GG"],[4,"12792","T-SHIRT INF ML AFONSO E ALFREDO",1,29.74,"COR:6-BRANCO - 001 TAM: 2"],[5,"12792","T-SHIRT INF ML AFONSO E ALFREDO",3,29.74,"COR:6-BRANCO - 001 TAM: 4"],[6,"12792","T-SHIRT INF ML AFONSO E ALFREDO",2,29.74,"COR:6-BRANCO - 001 TAM: 8"],[7,"13848","T-SHIRT BB ML AFONSO HEADPHONE",2,29.1,"COR:8-LARANJA - 004 TAM: M"],[8,"13848","T-SHIRT BB ML AFONSO HEADPHONE",1,29.1,"COR:8-LARANJA - 004 TAM: G"],[9,"13848","T-SHIRT BB ML AFONSO HEADPHONE",1,29.1,"COR:8-LARANJA - 004 TAM: GG"],[10,"13850","T-SHIRT INF ML AFONSO HEADPHONE",2,32.66,"COR:8-LARANJA - 004 TAM: 2"],[11,"13850","T-SHIRT INF ML AFONSO HEADPHONE",1,32.66,"COR:8-LARANJA - 004 TAM: 4"],[12,"13850","T-SHIRT INF ML AFONSO HEADPHONE",1,32.66,"COR:8-LARANJA - 004 TAM: 6"],[13,"13850","T-SHIRT INF ML AFONSO HEADPHONE",2,32.66,"COR:8-LARANJA - 004 TAM: 8"],[14,"13850","T-SHIRT INF ML AFONSO HEADPHONE",1,32.66,"COR:8-LARANJA - 004 TAM: 10"]]},{"c":"42261111496238000176550010000096531000014722","n":"9653","e":"2026-11-03","d":"03993311000197","dn":"MM BASICO COMERCIO DE ROUPAS EIRELI","v":11470.14,"o":"Pedido Interno: 2149 / Pedido Cliente: Colecao Ipes 2 lote, Pedido Interno: 2155 / Pedido Cliente: Babador Extra;","s":"100","i":[[1,"15533","BABADOR BB FLORZINHA",12,19.2,"COR:27-OFF WHITE TAM: U"],[2,"15807","BABADOR FLORZINHA",10,19.2,"COR:7-CRU - 023 TAM: U"],[3,"16122","LEGGING INFANTIL COTTON",4,21.05,"COR:3-AZUL MARINHO - 013 TAM: 4"],[4,"16122","LEGGING INFANTIL COTTON",4,21.05,"COR:3-AZUL MARINHO - 013 TAM: 6"],[5,"16122","LEGGING INFANTIL COTTON",6,21.05,"COR:3-AZUL MARINHO - 013 TAM: 8"],[6,"16122","LEGGING INFANTIL COTTON",6,21.05,"COR:3-AZUL MARINHO - 013 TAM: 10"],[7,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 2"],[8,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 4"],[9,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 6"],[10,"16293","SAIA INF. BBDO IPES",4,51.08,"COR:27-OFF WHITE TAM: 2"],[11,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 4"],[12,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 6"],[13,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 8"],[14,"16301","BODY VESTIDO MC - IPES",8,57.52,"COR:27-OFF WHITE TAM: P"],[15,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: P"],[16,"16301","BODY VESTIDO MC - IPES",8,57.52,"COR:27-OFF WHITE TAM: M"],[17,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: M"],[18,"16301","BODY VESTIDO MC - IPES",8,57.52,"COR:27-OFF WHITE TAM: G"],[19,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: G"],[20,"16301","BODY VESTIDO MC - IPES",8,57.52,"COR:27-OFF WHITE TAM: GG"],[21,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: GG"],[22,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 2"],[23,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 4"],[24,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 6"],[25,"16298","JARDINEIRA SAIA BB - IPES",2,35.86,"COR:27-OFF WHITE TAM: GG"],[26,"16291","BATA MANGA 3/4 - IPES",5,46.45,"COR:1-AMARELO - 003 TAM: 2"],[27,"16291","BATA MANGA 3/4 - IPES",5,46.45,"COR:1-AMARELO - 003 TAM: 4"],[28,"16291","BATA MANGA 3/4 - IPES",4,46.45,"COR:1-AMARELO - 003 TAM: 6"],[29,"16291","BATA MANGA 3/4 - IPES",4,46.45,"COR:27-OFF WHITE TAM: 2"],[30,"16291","BATA MANGA 3/4 - IPES",4,46.45,"COR:27-OFF WHITE TAM: 4"],[31,"16291","BATA MANGA 3/4 - IPES",4,46.45,"COR:27-OFF WHITE TAM: 6"],[32,"16291","BATA MANGA 3/4 - IPES",3,46.45,"COR:27-OFF WHITE TAM: 8"],[33,"16291","BATA MANGA 3/4 - IPES",3,46.45,"COR:27-OFF WHITE TAM: 10"],[34,"16437","PIMPAO MC - IPES",4,52.1,"COR:27-OFF WHITE TAM: P"],[35,"16437","PIMPAO MC - IPES",5,52.1,"COR:27-OFF WHITE TAM: M"],[36,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: G"],[37,"16437","PIMPAO MC - IPES",5,52.1,"COR:27-OFF WHITE TAM: GG"],[38,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: P"],[39,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: M"],[40,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: G"],[41,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: GG"],[42,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: P"],[43,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: M"],[44,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: G"],[45,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: GG"],[46,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: GG"],[47,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: 2"],[48,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: 4"],[49,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: 6"],[50,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 8"],[51,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 10"],[52,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: GG"],[53,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 2"],[54,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 4"],[55,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 6"],[56,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 8"],[57,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 10"],[58,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",4,60.8,"COR:1-AMARELO - 003 TAM: GG"],[59,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:1-AMARELO - 003 TAM: 2"],[60,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:1-AMARELO - 003 TAM: 4"],[61,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 6"]]},{"c":"42261111496238000176550010000096541000014738","n":"9654","e":"2026-11-03","d":"14418950000145","dn":"INFANS COMERCIO DE VESTUARIO E ACESSORIOS EIRELI","v":7595.7,"o":"Pedido Interno: 2147 / Pedido Cliente: Colecao Ipes 2 lote, Pedido Interno: 2156 / Pedido Cliente: Babador Extra;","s":"100","i":[[1,"15533","BABADOR BB FLORZINHA",15,19.2,"COR:27-OFF WHITE TAM: U"],[2,"15807","BABADOR FLORZINHA",9,19.2,"COR:7-CRU - 023 TAM: U"],[3,"16301","BODY VESTIDO MC - IPES",7,57.52,"COR:27-OFF WHITE TAM: P"],[4,"16301","BODY VESTIDO MC - IPES",7,57.52,"COR:27-OFF WHITE TAM: M"],[5,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: G"],[6,"16301","BODY VESTIDO MC - IPES",8,57.52,"COR:27-OFF WHITE TAM: GG"],[7,"16297","JARDINEIRA SAIA INF. - IPES",3,41.9,"COR:27-OFF WHITE TAM: 2"],[8,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 4"],[9,"16298","JARDINEIRA SAIA BB - IPES",2,35.86,"COR:27-OFF WHITE TAM: M"],[10,"16298","JARDINEIRA SAIA BB - IPES",3,35.86,"COR:27-OFF WHITE TAM: G"],[11,"16298","JARDINEIRA SAIA BB - IPES",3,35.86,"COR:27-OFF WHITE TAM: GG"],[12,"16290","BATA ALCINHA - IPES",3,40.67,"COR:1-AMARELO - 003 TAM: 2"],[13,"16290","BATA ALCINHA - IPES",3,40.67,"COR:1-AMARELO - 003 TAM: 4"],[14,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 6"],[15,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 8"],[16,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 10"],[17,"16290","BATA ALCINHA - IPES",3,40.67,"COR:27-OFF WHITE TAM: 2"],[18,"16290","BATA ALCINHA - IPES",3,40.67,"COR:27-OFF WHITE TAM: 4"],[19,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 6"],[20,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 8"],[21,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 10"],[22,"16292","SHORTS - IPES",3,50.72,"COR:27-OFF WHITE TAM: 2"],[23,"16292","SHORTS - IPES",3,50.72,"COR:27-OFF WHITE TAM: 4"],[24,"16292","SHORTS - IPES",2,50.72,"COR:27-OFF WHITE TAM: 6"],[25,"16292","SHORTS - IPES",2,50.72,"COR:27-OFF WHITE TAM: 8"],[26,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 10"],[27,"16437","PIMPAO MC - IPES",5,52.1,"COR:27-OFF WHITE TAM: P"],[28,"16437","PIMPAO MC - IPES",4,52.1,"COR:27-OFF WHITE TAM: M"],[29,"16437","PIMPAO MC - IPES",5,52.1,"COR:27-OFF WHITE TAM: G"],[30,"16437","PIMPAO MC - IPES",5,52.1,"COR:27-OFF WHITE TAM: GG"],[31,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: P"],[32,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: M"],[33,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: G"],[34,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: GG"],[35,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: P"],[36,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: M"],[37,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: G"],[38,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: GG"],[39,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: GG"],[40,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: 2"],[41,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: 4"],[42,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 6"],[43,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 8"],[44,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 10"],[45,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: GG"],[46,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 2"],[47,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 4"],[48,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 6"],[49,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 8"],[50,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 10"]]},{"c":"42261111496238000176550010000096551000014743","n":"9655","e":"2026-11-03","d":"13450197000102","dn":"BEBE E COR EIRELI","v":7199.09,"o":"Pedido Interno: 2151 / Pedido Cliente: Colecao Ipes 2 lote, Pedido Interno: 2157 / Pedido Cliente: Babador Extra;","s":"100","i":[[1,"15533","BABADOR BB FLORZINHA",27,19.2,"COR:27-OFF WHITE TAM: U"],[2,"15807","BABADOR FLORZINHA",22,19.2,"COR:7-CRU - 023 TAM: U"],[3,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 2"],[4,"16293","SAIA INF. BBDO IPES",4,51.08,"COR:1-AMARELO - 003 TAM: 4"],[5,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:1-AMARELO - 003 TAM: 6"],[6,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:1-AMARELO - 003 TAM: 8"],[7,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 10"],[8,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 2"],[9,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 4"],[10,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 6"],[11,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 8"],[12,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 10"],[13,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: P"],[14,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: P"],[15,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: M"],[16,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: M"],[17,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: G"],[18,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[19,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: GG"],[20,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: GG"],[21,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 2"],[22,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 4"],[23,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 6"],[24,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 2"],[25,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 4"],[26,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 6"],[27,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 2"],[28,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 4"],[29,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 6"],[30,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: P"],[31,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: M"],[32,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: G"],[33,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: GG"],[34,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: P"],[35,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: M"],[36,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: G"],[37,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: GG"],[38,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: P"],[39,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: M"],[40,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: G"],[41,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: GG"],[42,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: GG"],[43,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 2"],[44,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 4"],[45,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 6"],[46,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 8"],[47,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: GG"],[48,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 2"],[49,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 4"],[50,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 6"],[51,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 8"],[52,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: GG"],[53,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 2"],[54,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 4"],[55,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 6"],[56,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 8"],[57,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: GG"],[58,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 2"],[59,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 4"],[60,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 6"],[61,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 8"]]},{"c":"42261111496238000176550010000096561000014759","n":"9656","e":"2026-11-03","d":"16621638000180","dn":"CURUPIRA INDUSTRIA E COMERCIO DE VESTURIO INFANTIL LTDA","v":6754.76,"o":"Pedido Interno: 2150 / Pedido Cliente: Colecao Ipes 2 lote, Pedido Interno: 2158 / Pedido Cliente: Babador Extra;","s":"100","i":[[1,"15533","BABADOR BB FLORZINHA",17,19.2,"COR:27-OFF WHITE TAM: U"],[2,"15807","BABADOR FLORZINHA",15,19.2,"COR:7-CRU - 023 TAM: U"],[3,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 2"],[4,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 4"],[5,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 6"],[6,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:1-AMARELO - 003 TAM: 8"],[7,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 10"],[8,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 2"],[9,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 4"],[10,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 6"],[11,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 8"],[12,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 10"],[13,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: P"],[14,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: P"],[15,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: M"],[16,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: M"],[17,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: G"],[18,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[19,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: GG"],[20,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: GG"],[21,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 2"],[22,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 4"],[23,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 6"],[24,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 2"],[25,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 4"],[26,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 6"],[27,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 2"],[28,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 4"],[29,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 6"],[30,"16437","PIMPAO MC - IPES",4,52.1,"COR:27-OFF WHITE TAM: P"],[31,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: M"],[32,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: G"],[33,"16437","PIMPAO MC - IPES",4,52.1,"COR:27-OFF WHITE TAM: GG"],[34,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: P"],[35,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: M"],[36,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: G"],[37,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: GG"],[38,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: P"],[39,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: M"],[40,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: G"],[41,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: GG"],[42,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: GG"],[43,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 2"],[44,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 4"],[45,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 6"],[46,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 8"],[47,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: GG"],[48,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 2"],[49,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 4"],[50,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 6"],[51,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 8"],[52,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: GG"],[53,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 2"],[54,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 4"],[55,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 6"],[56,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 8"],[57,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: GG"],[58,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 2"],[59,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 4"],[60,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 6"],[61,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 8"]]},{"c":"42261111496238000176550010000096571000014764","n":"9657","e":"2026-11-03","d":"26344922000100","dn":"R S LADEIRA DA COSTA","v":7306.33,"o":"Pedido Interno: 2152 / Pedido Cliente: Colecao Ipes 2 lote, Pedido Interno: 2160 / Pedido Cliente: Babador Extra;","s":"100","i":[[1,"15533","BABADOR BB FLORZINHA",30,19.2,"COR:27-OFF WHITE TAM: U"],[2,"15807","BABADOR FLORZINHA",24,19.2,"COR:7-CRU - 023 TAM: U"],[3,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 2"],[4,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 4"],[5,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 6"],[6,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:1-AMARELO - 003 TAM: 8"],[7,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:1-AMARELO - 003 TAM: 10"],[8,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 2"],[9,"16293","SAIA INF. BBDO IPES",3,51.08,"COR:27-OFF WHITE TAM: 4"],[10,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 6"],[11,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 8"],[12,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 10"],[13,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: P"],[14,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: P"],[15,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: M"],[16,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: M"],[17,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: G"],[18,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[19,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: GG"],[20,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: GG"],[21,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 2"],[22,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 4"],[23,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 6"],[24,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 2"],[25,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 4"],[26,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 6"],[27,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 2"],[28,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 4"],[29,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 6"],[30,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: P"],[31,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: M"],[32,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: G"],[33,"16437","PIMPAO MC - IPES",3,52.1,"COR:27-OFF WHITE TAM: GG"],[34,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: P"],[35,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: M"],[36,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: G"],[37,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: GG"],[38,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: P"],[39,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: M"],[40,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: G"],[41,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: GG"],[42,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: GG"],[43,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 2"],[44,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 4"],[45,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 6"],[46,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 8"],[47,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: GG"],[48,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 2"],[49,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 4"],[50,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 6"],[51,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 8"],[52,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: GG"],[53,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 2"],[54,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 4"],[55,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 6"],[56,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 8"],[57,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: GG"],[58,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 2"],[59,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 4"],[60,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 6"],[61,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 8"]]},{"c":"42261111496238000176550010000096581000014770","n":"9658","e":"2026-11-03","d":"54860349000122","dn":"CANTINHO DO MANOELZINHO E RITINHA COMERCIO DE VESTUARIO LTDA","v":9781.55,"o":"Pedido Interno: 2144 / Pedido Cliente: Colecao Ipes 2 lote, Pedido Interno: 2153 / Pedido Cliente: Complemento 23-10, Pedido Interno: 2154 / Pedido Cliente: Colecao Ipes 2 extra;","s":"100","i":[[1,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 2"],[2,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 2"],[3,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 4"],[4,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 4"],[5,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 6"],[6,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 6"],[7,"4032","BODY MC RN",3,24.63,"COR:1-AMARELO - 003 TAM: RN"],[8,"4032","BODY MC RN",3,24.63,"COR:1-AMARELO - 003 TAM: RN"],[9,"4032","BODY MC RN",2,24.63,"COR:7-CRU - 023 TAM: RN"],[10,"4032","BODY MC RN",2,24.63,"COR:7-CRU - 023 TAM: RN"],[11,"4039","CALCA RN",3,16.45,"COR:7-CRU - 023 TAM: RN"],[12,"4039","CALCA RN",3,16.45,"COR:7-CRU - 023 TAM: RN"],[13,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: M"],[14,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: M"],[15,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: G"],[16,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: G"],[17,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: GG"],[18,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: GG"],[19,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 2"],[20,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 2"],[21,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 4"],[22,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 4"],[23,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 6"],[24,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 6"],[25,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 2"],[26,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 2"],[27,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 4"],[28,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 4"],[29,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 6"],[30,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 6"],[31,"6128","SHORT INF",2,16.6,"COR:3-AZUL MARINHO - 013 TAM: 2"],[32,"6128","SHORT INF",2,16.6,"COR:3-AZUL MARINHO - 013 TAM: 2"],[33,"6128","SHORT INF",2,16.6,"COR:3-AZUL MARINHO - 013 TAM: 4"],[34,"6128","SHORT INF",2,16.6,"COR:3-AZUL MARINHO - 013 TAM: 4"],[35,"6128","SHORT INF",2,16.6,"COR:3-AZUL MARINHO - 013 TAM: 6"],[36,"6128","SHORT INF",2,16.6,"COR:3-AZUL MARINHO - 013 TAM: 6"],[37,"6128","SHORT INF",2,16.6,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[38,"6128","SHORT INF",2,16.6,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[39,"6128","SHORT INF",1,16.6,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[40,"6128","SHORT INF",1,16.6,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[41,"6128","SHORT INF",1,16.6,"COR:10-MESCLA - 080 TAM: 4"],[42,"6128","SHORT INF",1,16.6,"COR:10-MESCLA - 080 TAM: 4"],[43,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 2"],[44,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 2"],[45,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 4"],[46,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 4"],[47,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 6"],[48,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 6"],[49,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[50,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[51,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[52,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[53,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[54,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[55,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 2"],[56,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 2"],[57,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 4"],[58,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 4"],[59,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 6"],[60,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 6"],[61,"15533","BABADOR BB FLORZINHA",5,19.2,"COR:27-OFF WHITE TAM: U"],[62,"15708","PIMPAO MC TULIPAS",3,52.1,"COR:27-OFF WHITE TAM: M"],[63,"15708","PIMPAO MC TULIPAS",5,52.1,"COR:27-OFF WHITE TAM: G"],[64,"15708","PIMPAO MC TULIPAS",5,52.1,"COR:27-OFF WHITE TAM: GG"],[65,"15715","VESTIDO BODY BB MC TULIPAS",5,46.15,"COR:27-OFF WHITE TAM: P"],[66,"15715","VESTIDO BODY BB MC TULIPAS",5,46.15,"COR:27-OFF WHITE TAM: M"],[67,"15715","VESTIDO BODY BB MC TULIPAS",5,46.15,"COR:27-OFF WHITE TAM: G"],[68,"15715","VESTIDO BODY BB MC TULIPAS",4,46.15,"COR:27-OFF WHITE TAM: GG"],[69,"15721","MACACAO RN ELEFANTES",1,49.7,"COR:27-OFF WHITE TAM: RN"],[70,"15721","MACACAO RN ELEFANTES",3,49.7,"COR:27-OFF WHITE TAM: PP"],[71,"15725","CUEIRO RN ELEFANTES",2,41.2,"COR:27-OFF WHITE TAM: U"],[72,"15807","BABADOR FLORZINHA",4,19.2,"COR:7-CRU - 023 TAM: U"],[73,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: P"],[74,"16301","BODY VESTIDO MC - IPES",1,57.52,"COR:27-OFF WHITE TAM: P"],[75,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: M"],[76,"16301","BODY VESTIDO MC - IPES",1,57.52,"COR:27-OFF WHITE TAM: M"],[77,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[78,"16301","BODY VESTIDO MC - IPES",1,57.52,"COR:27-OFF WHITE TAM: G"],[79,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: GG"],[80,"16301","BODY VESTIDO MC - IPES",1,57.52,"COR:27-OFF WHITE TAM: GG"],[81,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 2"],[82,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 4"],[83,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 6"],[84,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 8"],[85,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 10"],[86,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 2"],[87,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 4"],[88,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 6"],[89,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 8"],[90,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 10"],[91,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 2"],[92,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 4"],[93,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 6"],[94,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 8"],[95,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 10"],[96,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 2"],[97,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 4"],[98,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 6"],[99,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 8"],[100,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 10"],[101,"16437","PIMPAO MC - IPES",1,52.1,"COR:27-OFF WHITE TAM: P"],[102,"16437","PIMPAO MC - IPES",1,52.1,"COR:27-OFF WHITE TAM: M"],[103,"16437","PIMPAO MC - IPES",1,52.1,"COR:27-OFF WHITE TAM: G"],[104,"16437","PIMPAO MC - IPES",1,52.1,"COR:27-OFF WHITE TAM: GG"],[105,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: GG"],[106,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 2"],[107,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 4"],[108,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 6"],[109,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 8"],[110,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 10"],[111,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: GG"],[112,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 2"],[113,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 4"],[114,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 6"],[115,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 8"],[116,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 10"],[117,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:1-AMARELO - 003 TAM: GG"],[118,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 2"],[119,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 4"],[120,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 6"],[121,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:27-OFF WHITE TAM: GG"],[122,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 2"],[123,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 4"],[124,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 6"],[125,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 8"]]},{"c":"42261111496238000176550010000096591000014785","n":"9659","e":"2026-11-03","d":"57187342000180","dn":"SORTIS LTDS","v":1310.01,"o":"Pedido Interno: 2141 / Pedido Cliente: Colecao Ipes 2 lote;","s":"100","i":[[1,"16426","T-SHIRT MC INF. BOLSO - LOBO GUARA",1,35.26,"COR:27-OFF WHITE TAM: 2"],[2,"16426","T-SHIRT MC INF. BOLSO - LOBO GUARA",1,35.26,"COR:27-OFF WHITE TAM: 4"],[3,"16426","T-SHIRT MC INF. BOLSO - LOBO GUARA",1,35.26,"COR:27-OFF WHITE TAM: 6"],[4,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 2"],[5,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 4"],[6,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 6"],[7,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 8"],[8,"16298","JARDINEIRA SAIA BB - IPES",1,35.86,"COR:27-OFF WHITE TAM: M"],[9,"16298","JARDINEIRA SAIA BB - IPES",1,35.86,"COR:27-OFF WHITE TAM: G"],[10,"16298","JARDINEIRA SAIA BB - IPES",1,35.86,"COR:27-OFF WHITE TAM: GG"],[11,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 2"],[12,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 4"],[13,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 6"],[14,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 8"],[15,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 10"],[16,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 2"],[17,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 4"],[18,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 6"],[19,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 8"],[20,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 10"],[21,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: GG"],[22,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 2"],[23,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 4"],[24,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 6"],[25,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: GG"],[26,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 2"],[27,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 4"],[28,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 6"]]},{"c":"42261111496238000176550010000096601000014794","n":"9660","e":"2026-11-03","d":"49995774000199","dn":"TS COMERCIO DE ROUPAS E ACESSORIOS LTDA","v":1785.08,"o":"Pedido Interno: 2145 / Pedido Cliente: Colecao Ipes 2 lote;","s":"100","i":[[1,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: P"],[2,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: M"],[3,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[4,"16301","BODY VESTIDO MC - IPES",2,57.52,"COR:27-OFF WHITE TAM: GG"],[5,"16290","BATA ALCINHA - IPES",3,40.67,"COR:1-AMARELO - 003 TAM: 2"],[6,"16290","BATA ALCINHA - IPES",3,40.67,"COR:1-AMARELO - 003 TAM: 4"],[7,"16290","BATA ALCINHA - IPES",3,40.67,"COR:1-AMARELO - 003 TAM: 6"],[8,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 8"],[9,"16296","PIMPAO SM - IPES",4,54.23,"COR:1-AMARELO - 003 TAM: P"],[10,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: M"],[11,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: G"],[12,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: GG"]]},{"c":"42261111496238000176550010000096611000014805","n":"9661","e":"2026-11-03","d":"62333721000170","dn":"A F DE ALBUQUERQUE","v":3488.27,"o":"Pedido Interno: 2148 / Pedido Cliente: Colecao Ipes 2 lote;","s":"100","i":[[1,"16301","BODY VESTIDO MC - IPES",2,57.52,"COR:27-OFF WHITE TAM: P"],[2,"16301","BODY VESTIDO MC - IPES",2,57.52,"COR:27-OFF WHITE TAM: M"],[3,"16301","BODY VESTIDO MC - IPES",2,57.52,"COR:27-OFF WHITE TAM: G"],[4,"16301","BODY VESTIDO MC - IPES",2,57.52,"COR:27-OFF WHITE TAM: GG"],[5,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 2"],[6,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 4"],[7,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 6"],[8,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 8"],[9,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 10"],[10,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: P"],[11,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: M"],[12,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: G"],[13,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: GG"],[14,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: P"],[15,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: M"],[16,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: G"],[17,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: GG"],[18,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: GG"],[19,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 2"],[20,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 4"],[21,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 6"],[22,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:1-AMARELO - 003 TAM: 8"],[23,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 10"],[24,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: GG"],[25,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 2"],[26,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 4"],[27,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 6"],[28,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 8"],[29,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 10"],[30,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: GG"],[31,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 2"],[32,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 4"],[33,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 6"],[34,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 8"],[35,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 10"]]},{"c":"42261111496238000176550010000096621000014810","n":"9662","e":"2026-11-03","d":"22280199000191","dn":"ESPACO CERTO COMERCIO DE ROUPAS LTDA","v":6915.06,"o":"Pedido Interno: 2146 / Pedido Cliente: Colecao Ipes 2 lote;","s":"100","i":[[1,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 2"],[2,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 4"],[3,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 6"],[4,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 8"],[5,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 2"],[6,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 4"],[7,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 6"],[8,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 8"],[9,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: P"],[10,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: M"],[11,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: G"],[12,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: GG"],[13,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 2"],[14,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 4"],[15,"16298","JARDINEIRA SAIA BB - IPES",1,35.86,"COR:27-OFF WHITE TAM: M"],[16,"16298","JARDINEIRA SAIA BB - IPES",2,35.86,"COR:27-OFF WHITE TAM: G"],[17,"16298","JARDINEIRA SAIA BB - IPES",3,35.86,"COR:27-OFF WHITE TAM: GG"],[18,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 2"],[19,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 4"],[20,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 6"],[21,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 8"],[22,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 10"],[23,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 2"],[24,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 4"],[25,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 6"],[26,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 8"],[27,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 10"],[28,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 2"],[29,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 4"],[30,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 6"],[31,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 8"],[32,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 10"],[33,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 2"],[34,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 4"],[35,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 6"],[36,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 8"],[37,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 10"],[38,"16292","SHORTS - IPES",2,50.72,"COR:27-OFF WHITE TAM: 2"],[39,"16292","SHORTS - IPES",2,50.72,"COR:27-OFF WHITE TAM: 4"],[40,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 6"],[41,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 8"],[42,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 10"],[43,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: P"],[44,"16296","PIMPAO SM - IPES",3,54.23,"COR:1-AMARELO - 003 TAM: M"],[45,"16296","PIMPAO SM - IPES",4,54.23,"COR:1-AMARELO - 003 TAM: G"],[46,"16296","PIMPAO SM - IPES",5,54.23,"COR:1-AMARELO - 003 TAM: GG"],[47,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: P"],[48,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: M"],[49,"16296","PIMPAO SM - IPES",3,54.23,"COR:27-OFF WHITE TAM: G"],[50,"16296","PIMPAO SM - IPES",4,54.23,"COR:27-OFF WHITE TAM: GG"],[51,"16294","VESTIDO INF. MC - IPES",4,53.6,"COR:1-AMARELO - 003 TAM: 2"],[52,"16294","VESTIDO INF. MC - IPES",4,53.6,"COR:1-AMARELO - 003 TAM: 4"],[53,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: 6"],[54,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 8"],[55,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 10"],[56,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 2"],[57,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 4"],[58,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 6"],[59,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 8"],[60,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 10"],[61,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",4,60.8,"COR:1-AMARELO - 003 TAM: 2"],[62,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",4,60.8,"COR:1-AMARELO - 003 TAM: 4"],[63,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:1-AMARELO - 003 TAM: 6"],[64,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 8"],[65,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 10"],[66,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 2"],[67,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 4"],[68,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 6"],[69,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 8"],[70,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 10"]]},{"c":"42261111496238000176550010000096631000014826","n":"9663","e":"2026-11-03","d":"21139988000144","dn":"UNIVERSO DA CRIANCA COMERCIO DE ARTIGOS INFANTIS LTDA","v":7253.82,"o":"Pedido Interno: 2143 / Pedido Cliente: Colecao Ipes 2 lote;","s":"100","i":[[1,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:1-AMARELO - 003 TAM: 2"],[2,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:1-AMARELO - 003 TAM: 4"],[3,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:1-AMARELO - 003 TAM: 6"],[4,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 8"],[5,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:1-AMARELO - 003 TAM: 10"],[6,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 2"],[7,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 4"],[8,"16293","SAIA INF. BBDO IPES",2,51.08,"COR:27-OFF WHITE TAM: 6"],[9,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 8"],[10,"16293","SAIA INF. BBDO IPES",1,51.08,"COR:27-OFF WHITE TAM: 10"],[11,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: P"],[12,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: M"],[13,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[14,"16301","BODY VESTIDO MC - IPES",2,57.52,"COR:27-OFF WHITE TAM: GG"],[15,"16297","JARDINEIRA SAIA INF. - IPES",3,41.9,"COR:27-OFF WHITE TAM: 2"],[16,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 4"],[17,"16297","JARDINEIRA SAIA INF. - IPES",2,41.9,"COR:27-OFF WHITE TAM: 6"],[18,"16298","JARDINEIRA SAIA BB - IPES",1,35.86,"COR:27-OFF WHITE TAM: M"],[19,"16298","JARDINEIRA SAIA BB - IPES",2,35.86,"COR:27-OFF WHITE TAM: G"],[20,"16298","JARDINEIRA SAIA BB - IPES",3,35.86,"COR:27-OFF WHITE TAM: GG"],[21,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 2"],[22,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 4"],[23,"16290","BATA ALCINHA - IPES",2,40.67,"COR:1-AMARELO - 003 TAM: 6"],[24,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 8"],[25,"16290","BATA ALCINHA - IPES",1,40.67,"COR:1-AMARELO - 003 TAM: 10"],[26,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 2"],[27,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 4"],[28,"16290","BATA ALCINHA - IPES",2,40.67,"COR:27-OFF WHITE TAM: 6"],[29,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 8"],[30,"16290","BATA ALCINHA - IPES",1,40.67,"COR:27-OFF WHITE TAM: 10"],[31,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 2"],[32,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 4"],[33,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:1-AMARELO - 003 TAM: 6"],[34,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 8"],[35,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:1-AMARELO - 003 TAM: 10"],[36,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 2"],[37,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 4"],[38,"16291","BATA MANGA 3/4 - IPES",2,46.45,"COR:27-OFF WHITE TAM: 6"],[39,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 8"],[40,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 10"],[41,"16292","SHORTS - IPES",2,50.72,"COR:27-OFF WHITE TAM: 2"],[42,"16292","SHORTS - IPES",2,50.72,"COR:27-OFF WHITE TAM: 4"],[43,"16292","SHORTS - IPES",2,50.72,"COR:27-OFF WHITE TAM: 6"],[44,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 8"],[45,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 10"],[46,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: P"],[47,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: M"],[48,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: G"],[49,"16296","PIMPAO SM - IPES",2,54.23,"COR:1-AMARELO - 003 TAM: GG"],[50,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: P"],[51,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: M"],[52,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: G"],[53,"16296","PIMPAO SM - IPES",2,54.23,"COR:27-OFF WHITE TAM: GG"],[54,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: GG"],[55,"16294","VESTIDO INF. MC - IPES",4,53.6,"COR:27-OFF WHITE TAM: 2"],[56,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 4"],[57,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:27-OFF WHITE TAM: 6"],[58,"16294","VESTIDO INF. MC - IPES",2,53.6,"COR:27-OFF WHITE TAM: 8"],[59,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:27-OFF WHITE TAM: 10"],[60,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: GG"],[61,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",4,60.8,"COR:1-AMARELO - 003 TAM: 2"],[62,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:1-AMARELO - 003 TAM: 4"],[63,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:1-AMARELO - 003 TAM: 6"],[64,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:1-AMARELO - 003 TAM: 8"],[65,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:1-AMARELO - 003 TAM: 10"],[66,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: GG"],[67,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",4,60.8,"COR:27-OFF WHITE TAM: 2"],[68,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:27-OFF WHITE TAM: 4"],[69,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",3,60.8,"COR:27-OFF WHITE TAM: 6"],[70,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",2,60.8,"COR:27-OFF WHITE TAM: 8"],[71,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 10"]]},{"c":"42261111496238000176550010000096641000014831","n":"9664","e":"2026-11-05","d":"54860349000122","dn":"CANTINHO DO MANOELZINHO E RITINHA COMERCIO DE VESTUARIO LTDA","v":4087.13,"o":"Pedido Interno: 2163 / Pedido Cliente: Extra Natal;","s":"100","i":[[1,"15788","PIMPAO BB MC BOLSOS PRESENTES",2,57.96,"COR:16-VERMELHO - 005 TAM: P"],[2,"15788","PIMPAO BB MC BOLSOS PRESENTES",2,57.96,"COR:16-VERMELHO - 005 TAM: M"],[3,"15788","PIMPAO BB MC BOLSOS PRESENTES",1,57.96,"COR:16-VERMELHO - 005 TAM: G"],[4,"15791","VESTIDO INF ALCINHA PRESENTES",1,54.25,"COR:16-VERMELHO - 005 TAM: 2"],[5,"15791","VESTIDO INF ALCINHA PRESENTES",1,54.25,"COR:16-VERMELHO - 005 TAM: 4"],[6,"15791","VESTIDO INF ALCINHA PRESENTES",1,54.25,"COR:16-VERMELHO - 005 TAM: 6"],[7,"15793","BATA INF BBDO ARVORE DE NATAL",3,31.36,"COR:16-VERMELHO - 005 TAM: 2"],[8,"15793","BATA INF BBDO ARVORE DE NATAL",3,31.36,"COR:16-VERMELHO - 005 TAM: 4"],[9,"15793","BATA INF BBDO ARVORE DE NATAL",2,31.36,"COR:16-VERMELHO - 005 TAM: 6"],[10,"15793","BATA INF BBDO ARVORE DE NATAL",2,31.36,"COR:16-VERMELHO - 005 TAM: 8"],[11,"15922","BATA BB SM BBDO RECORTE CORACOES",2,34.86,"COR:16-VERMELHO - 005 TAM: G"],[12,"15922","BATA BB SM BBDO RECORTE CORACOES",2,34.86,"COR:16-VERMELHO - 005 TAM: GG"],[13,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:16-VERMELHO - 005 TAM: 2"],[14,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:16-VERMELHO - 005 TAM: 4"],[15,"15924","BATA INF SM BBDO RECORTE CORACOES",2,35.1,"COR:16-VERMELHO - 005 TAM: 6"],[16,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:27-OFF WHITE TAM: 2"],[17,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:27-OFF WHITE TAM: 4"],[18,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:27-OFF WHITE TAM: 6"],[19,"15931","BABADOR BB CORACOES BRINQUEDO",4,18.3,"COR:27-OFF WHITE TAM: U"],[20,"15792","VESTIDO INF MC GODE",4,40.37,"COR:16-VERMELHO - 005 TAM: 2"],[21,"15792","VESTIDO INF MC GODE",5,40.37,"COR:16-VERMELHO - 005 TAM: 4"],[22,"15792","VESTIDO INF MC GODE",5,40.37,"COR:16-VERMELHO - 005 TAM: 6"],[23,"15792","VESTIDO INF MC GODE",3,40.37,"COR:16-VERMELHO - 005 TAM: 8"],[24,"15792","VESTIDO INF MC GODE",3,40.37,"COR:16-VERMELHO - 005 TAM: 10"],[25,"12398","T-SHIRT INFANTIL - NATAL",5,32.26,"COR:16-VERMELHO - 005 TAM: 2"],[26,"12398","T-SHIRT INFANTIL - NATAL",5,32.26,"COR:16-VERMELHO - 005 TAM: 4"],[27,"12398","T-SHIRT INFANTIL - NATAL",5,32.26,"COR:16-VERMELHO - 005 TAM: 6"],[28,"12398","T-SHIRT INFANTIL - NATAL",3,32.26,"COR:16-VERMELHO - 005 TAM: 8"],[29,"12396","T-SHIRT BEBE - NATAL",4,30.25,"COR:16-VERMELHO - 005 TAM: M"],[30,"12396","T-SHIRT BEBE - NATAL",4,30.25,"COR:16-VERMELHO - 005 TAM: G"],[31,"12396","T-SHIRT BEBE - NATAL",4,30.25,"COR:16-VERMELHO - 005 TAM: GG"],[32,"11191","BODY BEBE - VERDE PRESENTES",6,31.69,"COR:42-VERDE TAM: P"],[33,"11191","BODY BEBE - VERDE PRESENTES",6,31.69,"COR:42-VERDE TAM: M"],[34,"11191","BODY BEBE - VERDE PRESENTES",6,31.69,"COR:42-VERDE TAM: G"],[35,"11191","BODY BEBE - VERDE PRESENTES",6,31.69,"COR:42-VERDE TAM: GG"]]},{"c":"42261111496238000176550010000096651000014847","n":"9665","e":"2026-11-05","d":"03993311000197","dn":"MM BASICO COMERCIO DE ROUPAS EIRELI","v":4480.18,"o":"Pedido Interno: 2161 / Pedido Cliente: Extra T-shirt - Gavea, Pedido Interno: 2162 / Pedido Cliente: Extra Natal;","s":"100","i":[[1,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 2"],[2,"1522","CAMISETA MC MM",3,18.73,"COR:1-AMARELO - 003 TAM: 4"],[3,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 8"],[4,"1522","CAMISETA MC MM",3,18.73,"COR:1-AMARELO - 003 TAM: 10"],[5,"1522","CAMISETA MC MM",2,18.73,"COR:3-AZUL MARINHO - 013 TAM: 2"],[6,"1522","CAMISETA MC MM",4,18.73,"COR:3-AZUL MARINHO - 013 TAM: 4"],[7,"1522","CAMISETA MC MM",4,18.73,"COR:3-AZUL MARINHO - 013 TAM: 6"],[8,"1522","CAMISETA MC MM",4,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[9,"1522","CAMISETA MC MM",3,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 10"],[10,"1522","CAMISETA MC MM",5,18.73,"COR:6-BRANCO - 001 TAM: 2"],[11,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 4"],[12,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 8"],[13,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 10"],[14,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 8"],[15,"1522","CAMISETA MC MM",1,18.73,"COR:11-PRETO - 009 TAM: 2"],[16,"1522","CAMISETA MC MM",4,18.73,"COR:11-PRETO - 009 TAM: 8"],[17,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[18,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 2"],[19,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 6"],[20,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:27-OFF WHITE TAM: 2"],[21,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:27-OFF WHITE TAM: 4"],[22,"15924","BATA INF SM BBDO RECORTE CORACOES",3,35.1,"COR:27-OFF WHITE TAM: 6"],[23,"15924","BATA INF SM BBDO RECORTE CORACOES",1,35.1,"COR:27-OFF WHITE TAM: 8"],[24,"15924","BATA INF SM BBDO RECORTE CORACOES",1,35.1,"COR:27-OFF WHITE TAM: 10"],[25,"15926","VESTIDO INF SM BBDO CORACOES",3,46.8,"COR:27-OFF WHITE TAM: 2"],[26,"15926","VESTIDO INF SM BBDO CORACOES",2,46.8,"COR:27-OFF WHITE TAM: 4"],[27,"15926","VESTIDO INF SM BBDO CORACOES",3,46.8,"COR:27-OFF WHITE TAM: 6"],[28,"15926","VESTIDO INF SM BBDO CORACOES",1,46.8,"COR:27-OFF WHITE TAM: 8"],[29,"15926","VESTIDO INF SM BBDO CORACOES",2,46.8,"COR:27-OFF WHITE TAM: 10"],[30,"15927","BATA INF MC BBDO BOLSO CORACOES",4,25.7,"COR:27-OFF WHITE TAM: 2"],[31,"15927","BATA INF MC BBDO BOLSO CORACOES",4,25.7,"COR:27-OFF WHITE TAM: 4"],[32,"15927","BATA INF MC BBDO BOLSO CORACOES",4,25.7,"COR:27-OFF WHITE TAM: 6"],[33,"15927","BATA INF MC BBDO BOLSO CORACOES",3,25.7,"COR:27-OFF WHITE TAM: 8"],[34,"15927","BATA INF MC BBDO BOLSO CORACOES",2,25.7,"COR:27-OFF WHITE TAM: 10"],[35,"12398","T-SHIRT INFANTIL - NATAL",5,32.26,"COR:16-VERMELHO - 005 TAM: 2"],[36,"12398","T-SHIRT INFANTIL - NATAL",5,32.26,"COR:16-VERMELHO - 005 TAM: 4"],[37,"12398","T-SHIRT INFANTIL - NATAL",4,32.26,"COR:16-VERMELHO - 005 TAM: 6"],[38,"12396","T-SHIRT BEBE - NATAL",2,30.25,"COR:16-VERMELHO - 005 TAM: M"],[39,"12396","T-SHIRT BEBE - NATAL",3,30.25,"COR:16-VERMELHO - 005 TAM: G"],[40,"12396","T-SHIRT BEBE - NATAL",4,30.25,"COR:16-VERMELHO - 005 TAM: GG"],[41,"12394","PIMPAO BEBE MC - PINHEIROS",4,58.0,"COR:16-VERMELHO - 005 TAM: P"],[42,"12394","PIMPAO BEBE MC - PINHEIROS",3,58.0,"COR:16-VERMELHO - 005 TAM: M"],[43,"12394","PIMPAO BEBE MC - PINHEIROS",3,58.0,"COR:16-VERMELHO - 005 TAM: G"],[44,"12394","PIMPAO BEBE MC - PINHEIROS",4,58.0,"COR:16-VERMELHO - 005 TAM: GG"],[45,"12393","VESTIDO BODY SM - PINHEIROS",4,51.15,"COR:16-VERMELHO - 005 TAM: P"],[46,"12393","VESTIDO BODY SM - PINHEIROS",3,51.15,"COR:16-VERMELHO - 005 TAM: M"],[47,"12393","VESTIDO BODY SM - PINHEIROS",1,51.15,"COR:16-VERMELHO - 005 TAM: G"],[48,"12393","VESTIDO BODY SM - PINHEIROS",4,51.15,"COR:16-VERMELHO - 005 TAM: GG"]]},{"c":"42261111496238000176550010000096671000014868","n":"9667","e":"2026-11-19","d":"21139988000144","dn":"UNIVERSO DA CRIANCA COMERCIO DE ARTIGOS INFANTIS LTDA","v":4055.06,"o":"Pedido Interno: 2165 / Pedido Cliente: EXTRA VITORIA REGIA, Pedido Interno: 2168 / Pedido Cliente: Extra Elefante, Pedido Interno: 2173 / Pedido Cliente: Extra Shorts;","s":"100","i":[[1,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 2"],[2,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 4"],[3,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 6"],[4,"6128","SHORT INF",3,16.6,"COR:3-AZUL MARINHO - 013 TAM: 2"],[5,"6128","SHORT INF",3,16.6,"COR:3-AZUL MARINHO - 013 TAM: 4"],[6,"6128","SHORT INF",2,16.6,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[7,"6128","SHORT INF",2,16.6,"COR:6-BRANCO - 001 TAM: 2"],[8,"6128","SHORT INF",2,16.6,"COR:6-BRANCO - 001 TAM: 4"],[9,"6128","SHORT INF",2,16.6,"COR:6-BRANCO - 001 TAM: 6"],[10,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 2"],[11,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 4"],[12,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 6"],[13,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[14,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[15,"6128","SHORT INF",1,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[16,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 2"],[17,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 4"],[18,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 6"],[19,"15721","MACACAO RN ELEFANTES",2,49.7,"COR:27-OFF WHITE TAM: RN"],[20,"15721","MACACAO RN ELEFANTES",12,49.7,"COR:27-OFF WHITE TAM: PP"],[21,"15721","MACACAO RN ELEFANTES",2,49.7,"COR:58-MARROM TAM: RN"],[22,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",5,61.25,"COR:27-OFF WHITE TAM: 2"],[23,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",5,61.25,"COR:27-OFF WHITE TAM: 4"],[24,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 6"],[25,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",2,61.25,"COR:27-OFF WHITE TAM: 8"],[26,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 2"],[27,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 6"],[28,"16082","JARDINEIRA SAIA BB VITORIA REGIA",1,54.6,"COR:27-OFF WHITE TAM: M"],[29,"16082","JARDINEIRA SAIA BB VITORIA REGIA",2,54.6,"COR:27-OFF WHITE TAM: G"],[30,"16082","JARDINEIRA SAIA BB VITORIA REGIA",3,54.6,"COR:27-OFF WHITE TAM: GG"],[31,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",3,57.7,"COR:27-OFF WHITE TAM: M"],[32,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: G"],[33,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",4,57.7,"COR:27-OFF WHITE TAM: GG"],[34,"16085","VESTIDO BODY MC VITORIA REGIA",2,55.72,"COR:27-OFF WHITE TAM: PP"],[35,"16085","VESTIDO BODY MC VITORIA REGIA",3,55.72,"COR:27-OFF WHITE TAM: P"],[36,"16085","VESTIDO BODY MC VITORIA REGIA",3,55.72,"COR:27-OFF WHITE TAM: M"],[37,"16085","VESTIDO BODY MC VITORIA REGIA",1,55.72,"COR:27-OFF WHITE TAM: G"],[38,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: GG"]]},{"c":"42261111496238000176550010000096681000014873","n":"9668","e":"2026-11-19","d":"57187342000180","dn":"SORTIS LTDS","v":3443.8,"o":"Pedido Interno: 2176 / Pedido Cliente: BASICO NOVEMBRO, Pedido Interno: 2177 / Pedido Cliente: Extra Ipes;","s":"100","i":[[1,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:7-CRU - 023 TAM: PP"],[2,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:7-CRU - 023 TAM: P"],[3,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:7-CRU - 023 TAM: M"],[4,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:7-CRU - 023 TAM: G"],[5,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:7-CRU - 023 TAM: GG"],[6,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:9-LAVANDA - 072 TAM: PP"],[7,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:9-LAVANDA - 072 TAM: P"],[8,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:9-LAVANDA - 072 TAM: M"],[9,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:15-VERDE MENTA - 014 TAM: M"],[10,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:15-VERDE MENTA - 014 TAM: G"],[11,"009","BODY MC RIBANA",1,22.53,"COR:6-BRANCO - 001 TAM: M"],[12,"009","BODY MC RIBANA",1,22.53,"COR:6-BRANCO - 001 TAM: G"],[13,"009","BODY MC RIBANA",1,22.53,"COR:6-BRANCO - 001 TAM: GG"],[14,"009","BODY MC RIBANA",1,22.53,"COR:13-ROSA PINK - 010 TAM: G"],[15,"009","BODY MC RIBANA",1,22.53,"COR:13-ROSA PINK - 010 TAM: GG"],[16,"009","BODY MC RIBANA",1,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: M"],[17,"009","BODY MC RIBANA",1,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[18,"009","BODY MC RIBANA",1,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[19,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:2-AZUL CLARO  - 007 TAM: M"],[20,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:2-AZUL CLARO  - 007 TAM: G"],[21,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:2-AZUL CLARO  - 007 TAM: GG"],[22,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:3-AZUL MARINHO - 013 TAM: GG"],[23,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:5-AZUL TURQUESA - 012 TAM: P"],[24,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:7-CRU - 023 TAM: P"],[25,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:7-CRU - 023 TAM: M"],[26,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:7-CRU - 023 TAM: G"],[27,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:8-LARANJA - 004 TAM: M"],[28,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:8-LARANJA - 004 TAM: G"],[29,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:8-LARANJA - 004 TAM: GG"],[30,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:9-LAVANDA - 072 TAM: P"],[31,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:9-LAVANDA - 072 TAM: G"],[32,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:9-LAVANDA - 072 TAM: GG"],[33,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:15-VERDE MENTA - 014 TAM: M"],[34,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:15-VERDE MENTA - 014 TAM: G"],[35,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:15-VERDE MENTA - 014 TAM: GG"],[36,"386","BODY MC ABERTO RIBANA",1,28.86,"COR:7-CRU - 023 TAM: P"],[37,"386","BODY MC ABERTO RIBANA",1,28.86,"COR:7-CRU - 023 TAM: M"],[38,"386","BODY MC ABERTO RIBANA",1,28.86,"COR:13-ROSA PINK - 010 TAM: P"],[39,"386","BODY MC ABERTO RIBANA",1,28.86,"COR:13-ROSA PINK - 010 TAM: M"],[40,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:1-AMARELO - 003 TAM: M"],[41,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:1-AMARELO - 003 TAM: G"],[42,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:6-BRANCO - 001 TAM: M"],[43,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:6-BRANCO - 001 TAM: GG"],[44,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:13-ROSA PINK - 010 TAM: G"],[45,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:13-ROSA PINK - 010 TAM: GG"],[46,"4028","BODY RN ML",1,20.94,"COR:2-AZUL CLARO  - 007 TAM: PP"],[47,"6125","T-SHIRT MC MM BB",1,17.81,"COR:6-BRANCO - 001 TAM: M"],[48,"6125","T-SHIRT MC MM BB",1,17.81,"COR:6-BRANCO - 001 TAM: G"],[49,"6125","T-SHIRT MC MM BB",1,17.81,"COR:6-BRANCO - 001 TAM: GG"],[50,"6125","T-SHIRT MC MM BB",1,17.81,"COR:16-VERMELHO - 005 TAM: M"],[51,"6125","T-SHIRT MC MM BB",1,17.81,"COR:16-VERMELHO - 005 TAM: G"],[52,"6125","T-SHIRT MC MM BB",1,17.81,"COR:16-VERMELHO - 005 TAM: GG"],[53,"7863","REGATA INF MM",1,10.8,"COR:7-CRU - 023 TAM: 4"],[54,"7863","REGATA INF MM",1,10.8,"COR:7-CRU - 023 TAM: 6"],[55,"7863","REGATA INF MM",1,10.8,"COR:7-CRU - 023 TAM: 8"],[56,"11995","CALCA INF NERVURINHA",1,44.3,"COR:3-AZUL MARINHO - 013 TAM: 2"],[57,"11995","CALCA INF NERVURINHA",1,44.3,"COR:3-AZUL MARINHO - 013 TAM: 4"],[58,"11995","CALCA INF NERVURINHA",1,44.3,"COR:3-AZUL MARINHO - 013 TAM: 8"],[59,"0134","TOALHA CAPUZ",1,50.5,"COR:1-AMARELO - 003 TAM: U"],[60,"0134","TOALHA CAPUZ",1,50.5,"COR:2-AZUL CLARO  - 007 TAM: U"],[61,"0134","TOALHA CAPUZ",1,50.5,"COR:10-MESCLA - 080 TAM: U"],[62,"0134","TOALHA CAPUZ",1,50.5,"COR:12-ROSA CLARO - 002 TAM: U"],[63,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:1-AMARELO - 003 TAM: G"],[64,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:1-AMARELO - 003 TAM: GG"],[65,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:13-ROSA PINK - 010 TAM: M"],[66,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:13-ROSA PINK - 010 TAM: G"],[67,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:13-ROSA PINK - 010 TAM: GG"],[68,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:16-VERMELHO - 005 TAM: M"],[69,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:16-VERMELHO - 005 TAM: GG"],[70,"11993","CALCA INF COM PUNHO",1,26.43,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[71,"11993","CALCA INF COM PUNHO",1,26.43,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[72,"11993","CALCA INF COM PUNHO",1,26.43,"COR:14-VERDE BANDEIRA - 015 TAM: 8"],[73,"15750","PIJAMA CANELADO MC INF",1,32.53,"COR:6-BRANCO - 001 TAM: 2"],[74,"15750","PIJAMA CANELADO MC INF",1,32.53,"COR:6-BRANCO - 001 TAM: 4"],[75,"15750","PIJAMA CANELADO MC INF",1,32.53,"COR:17-BRANCO/ MESCLA TAM: 4"],[76,"15751","PIJAMA CANELADO INF ML",1,38.45,"COR:10-MESCLA - 080 TAM: 6"],[77,"15751","PIJAMA CANELADO INF ML",1,38.45,"COR:10-MESCLA - 080 TAM: 8"],[78,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:52-AMARELO/LARANJA TAM: P"],[79,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:52-AMARELO/LARANJA TAM: G"],[80,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:52-AMARELO/LARANJA TAM: GG"],[81,"16426","T-SHIRT MC INF. BOLSO - LOBO GUARA",1,35.26,"COR:27-OFF WHITE TAM: 2"],[82,"16426","T-SHIRT MC INF. BOLSO - LOBO GUARA",1,35.26,"COR:27-OFF WHITE TAM: 4"],[83,"16426","T-SHIRT MC INF. BOLSO - LOBO GUARA",1,35.26,"COR:27-OFF WHITE TAM: 6"],[84,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 2"],[85,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 4"],[86,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 6"],[87,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 8"],[88,"16298","JARDINEIRA SAIA BB - IPES",1,35.86,"COR:27-OFF WHITE TAM: M"],[89,"16298","JARDINEIRA SAIA BB - IPES",1,35.86,"COR:27-OFF WHITE TAM: G"],[90,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 2"],[91,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 4"],[92,"16291","BATA MANGA 3/4 - IPES",1,46.45,"COR:27-OFF WHITE TAM: 6"],[93,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 2"],[94,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 4"],[95,"16292","SHORTS - IPES",1,50.72,"COR:27-OFF WHITE TAM: 8"],[96,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: GG"],[97,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 2"],[98,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 4"],[99,"16294","VESTIDO INF. MC - IPES",1,53.6,"COR:1-AMARELO - 003 TAM: 6"],[100,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: GG"],[101,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 2"],[102,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 4"],[103,"16295","VESTIDO ALCINHA BOLSO INF. - IPES",1,60.8,"COR:27-OFF WHITE TAM: 6"]]},{"c":"42261111496238000176550010000096691000014889","n":"9669","e":"2026-11-19","d":"03993311000197","dn":"MM BASICO COMERCIO DE ROUPAS EIRELI","v":28615.7,"o":"Pedido Interno: 2167 / Pedido Cliente: EXTRA VITORIA REGIA, Pedido Interno: 2175 / Pedido Cliente: BASICO NOVEMBRO, Pedido Interno: 2180 / Pedido Cliente: LISTRAS;","s":"100","i":[[1,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:1-AMARELO - 003 TAM: P"],[2,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:1-AMARELO - 003 TAM: M"],[3,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:1-AMARELO - 003 TAM: GG"],[4,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:5-AZUL TURQUESA - 012 TAM: PP"],[5,"007","BODY SEM MANGA RIBANA",4,18.86,"COR:6-BRANCO - 001 TAM: M"],[6,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:8-LARANJA - 004 TAM: PP"],[7,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:8-LARANJA - 004 TAM: M"],[8,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:8-LARANJA - 004 TAM: G"],[9,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:10-MESCLA - 080 TAM: M"],[10,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:10-MESCLA - 080 TAM: G"],[11,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:10-MESCLA - 080 TAM: GG"],[12,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:16-VERMELHO - 005 TAM: PP"],[13,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:16-VERMELHO - 005 TAM: P"],[14,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:16-VERMELHO - 005 TAM: M"],[15,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:16-VERMELHO - 005 TAM: G"],[16,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:16-VERMELHO - 005 TAM: GG"],[17,"009","BODY MC RIBANA",1,22.53,"COR:1-AMARELO - 003 TAM: PP"],[18,"009","BODY MC RIBANA",2,22.53,"COR:1-AMARELO - 003 TAM: M"],[19,"009","BODY MC RIBANA",2,22.53,"COR:1-AMARELO - 003 TAM: GG"],[20,"009","BODY MC RIBANA",2,22.53,"COR:5-AZUL TURQUESA - 012 TAM: PP"],[21,"009","BODY MC RIBANA",2,22.53,"COR:5-AZUL TURQUESA - 012 TAM: P"],[22,"009","BODY MC RIBANA",2,22.53,"COR:5-AZUL TURQUESA - 012 TAM: G"],[23,"009","BODY MC RIBANA",3,22.53,"COR:6-BRANCO - 001 TAM: M"],[24,"009","BODY MC RIBANA",2,22.53,"COR:6-BRANCO - 001 TAM: G"],[25,"009","BODY MC RIBANA",2,22.53,"COR:6-BRANCO - 001 TAM: GG"],[26,"009","BODY MC RIBANA",2,22.53,"COR:8-LARANJA - 004 TAM: P"],[27,"009","BODY MC RIBANA",2,22.53,"COR:8-LARANJA - 004 TAM: G"],[28,"009","BODY MC RIBANA",2,22.53,"COR:10-MESCLA - 080 TAM: G"],[29,"009","BODY MC RIBANA",2,22.53,"COR:10-MESCLA - 080 TAM: GG"],[30,"009","BODY MC RIBANA",2,22.53,"COR:12-ROSA CLARO - 002 TAM: P"],[31,"009","BODY MC RIBANA",2,22.53,"COR:12-ROSA CLARO - 002 TAM: G"],[32,"009","BODY MC RIBANA",2,22.53,"COR:12-ROSA CLARO - 002 TAM: GG"],[33,"009","BODY MC RIBANA",2,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[34,"009","BODY MC RIBANA",2,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[35,"009","BODY MC RIBANA",2,22.53,"COR:16-VERMELHO - 005 TAM: M"],[36,"1522","CAMISETA MC MM",4,18.73,"COR:3-AZUL MARINHO - 013 TAM: 4"],[37,"1522","CAMISETA MC MM",3,18.73,"COR:3-AZUL MARINHO - 013 TAM: 6"],[38,"1522","CAMISETA MC MM",3,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 10"],[39,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 2"],[40,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 4"],[41,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 6"],[42,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 8"],[43,"1522","CAMISETA MC MM",5,18.73,"COR:6-BRANCO - 001 TAM: 10"],[44,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 2"],[45,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 8"],[46,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 10"],[47,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 2"],[48,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 4"],[49,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 8"],[50,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 10"],[51,"1522","CAMISETA MC MM",4,18.73,"COR:16-VERMELHO - 005 TAM: 2"],[52,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 4"],[53,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 6"],[54,"1522","CAMISETA MC MM",4,18.73,"COR:16-VERMELHO - 005 TAM: 8"],[55,"1522","CAMISETA MC MM",3,18.73,"COR:16-VERMELHO - 005 TAM: 10"],[56,"4031","MACACAO RN",2,38.12,"COR:3-AZUL MARINHO - 013 TAM: PP"],[57,"4033","LUVA RN",4,8.05,"COR:3-AZUL MARINHO - 013 TAM: U"],[58,"4033","LUVA RN",4,8.05,"COR:7-CRU - 023 TAM: U"],[59,"4033","LUVA RN",4,8.05,"COR:16-VERMELHO - 005 TAM: U"],[60,"4034","GORRO RN",2,13.9,"COR:3-AZUL MARINHO - 013 TAM: U"],[61,"4034","GORRO RN",2,13.9,"COR:7-CRU - 023 TAM: U"],[62,"4034","GORRO RN",2,13.9,"COR:12-ROSA CLARO - 002 TAM: U"],[63,"4035","SAPATINHO RN",3,10.8,"COR:3-AZUL MARINHO - 013 TAM: U"],[64,"4035","SAPATINHO RN",3,10.8,"COR:7-CRU - 023 TAM: U"],[65,"4035","SAPATINHO RN",3,10.8,"COR:12-ROSA CLARO - 002 TAM: U"],[66,"4035","SAPATINHO RN",3,10.8,"COR:16-VERMELHO - 005 TAM: U"],[67,"4039","CALCA RN",2,16.45,"COR:6-BRANCO - 001 TAM: PP"],[68,"4039","CALCA RN",2,16.45,"COR:16-VERMELHO - 005 TAM: PP"],[69,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:1-AMARELO - 003 TAM: GG"],[70,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:3-AZUL MARINHO - 013 TAM: GG"],[71,"6126","CAMISETA REGATA MM BB",4,14.31,"COR:6-BRANCO - 001 TAM: GG"],[72,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:8-LARANJA - 004 TAM: GG"],[73,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:1-AMARELO - 003 TAM: G"],[74,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:3-AZUL MARINHO - 013 TAM: GG"],[75,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:5-AZUL TURQUESA - 012 TAM: G"],[76,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:5-AZUL TURQUESA - 012 TAM: GG"],[77,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:11-PRETO - 009 TAM: G"],[78,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:11-PRETO - 009 TAM: GG"],[79,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[80,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[81,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:16-VERMELHO - 005 TAM: G"],[82,"021","CALCA BB COM PUNHO",2,17.3,"COR:3-AZUL MARINHO - 013 TAM: PP"],[83,"021","CALCA BB COM PUNHO",2,17.3,"COR:3-AZUL MARINHO - 013 TAM: GG"],[84,"021","CALCA BB COM PUNHO",2,17.3,"COR:8-LARANJA - 004 TAM: P"],[85,"021","CALCA BB COM PUNHO",1,17.3,"COR:12-ROSA CLARO - 002 TAM: P"],[86,"021","CALCA BB COM PUNHO",1,17.3,"COR:12-ROSA CLARO - 002 TAM: G"],[87,"021","CALCA BB COM PUNHO",1,17.3,"COR:13-ROSA PINK - 010 TAM: P"],[88,"021","CALCA BB COM PUNHO",1,17.3,"COR:13-ROSA PINK - 010 TAM: G"],[89,"021","CALCA BB COM PUNHO",2,17.3,"COR:16-VERMELHO - 005 TAM: PP"],[90,"021","CALCA BB COM PUNHO",2,17.3,"COR:16-VERMELHO - 005 TAM: GG"],[91,"023","CASACO DE PRESSAO BB",2,24.75,"COR:3-AZUL MARINHO - 013 TAM: M"],[92,"023","CASACO DE PRESSAO BB",2,24.75,"COR:3-AZUL MARINHO - 013 TAM: G"],[93,"023","CASACO DE PRESSAO BB",2,24.75,"COR:12-ROSA CLARO - 002 TAM: P"],[94,"023","CASACO DE PRESSAO BB",2,24.75,"COR:12-ROSA CLARO - 002 TAM: M"],[95,"023","CASACO DE PRESSAO BB",2,24.75,"COR:12-ROSA CLARO - 002 TAM: GG"],[96,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: PP"],[97,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: P"],[98,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[99,"033","TAPA FRALDA BB",1,13.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[100,"033","TAPA FRALDA BB",4,13.2,"COR:6-BRANCO - 001 TAM: PP"],[101,"033","TAPA FRALDA BB",2,13.2,"COR:6-BRANCO - 001 TAM: M"],[102,"033","TAPA FRALDA BB",2,13.2,"COR:6-BRANCO - 001 TAM: G"],[103,"033","TAPA FRALDA BB",2,13.2,"COR:8-LARANJA - 004 TAM: PP"],[104,"033","TAPA FRALDA BB",2,13.2,"COR:11-PRETO - 009 TAM: PP"],[105,"033","TAPA FRALDA BB",2,13.2,"COR:12-ROSA CLARO - 002 TAM: PP"],[106,"033","TAPA FRALDA BB",1,13.2,"COR:12-ROSA CLARO - 002 TAM: GG"],[107,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: PP"],[108,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: P"],[109,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: M"],[110,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: G"],[111,"033","TAPA FRALDA BB",1,13.2,"COR:13-ROSA PINK - 010 TAM: GG"],[112,"033","TAPA FRALDA BB",2,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: PP"],[113,"033","TAPA FRALDA BB",1,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[114,"033","TAPA FRALDA BB",2,13.2,"COR:16-VERMELHO - 005 TAM: PP"],[115,"033","TAPA FRALDA BB",2,13.2,"COR:16-VERMELHO - 005 TAM: P"],[116,"033","TAPA FRALDA BB",1,13.2,"COR:16-VERMELHO - 005 TAM: GG"],[117,"035","SHORT BB",2,14.2,"COR:1-AMARELO - 003 TAM: GG"],[118,"035","SHORT BB",2,14.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[119,"035","SHORT BB",2,14.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[120,"035","SHORT BB",1,14.2,"COR:5-AZUL TURQUESA - 012 TAM: G"],[121,"035","SHORT BB",2,14.2,"COR:11-PRETO - 009 TAM: G"],[122,"035","SHORT BB",2,14.2,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[123,"035","SHORT BB",2,14.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[124,"035","SHORT BB",2,14.2,"COR:16-VERMELHO - 005 TAM: G"],[125,"035","SHORT BB",2,14.2,"COR:16-VERMELHO - 005 TAM: GG"],[126,"054","BABADOR TRADICIONAL",4,10.38,"COR:1-AMARELO - 003 TAM: U"],[127,"054","BABADOR TRADICIONAL",4,10.38,"COR:6-BRANCO - 001 TAM: U"],[128,"054","BABADOR TRADICIONAL",4,10.38,"COR:16-VERMELHO - 005 TAM: U"],[129,"0134","TOALHA CAPUZ",4,50.5,"COR:1-AMARELO - 003 TAM: U"],[130,"0134","TOALHA CAPUZ",4,50.5,"COR:2-AZUL CLARO  - 007 TAM: U"],[131,"0134","TOALHA CAPUZ",4,50.5,"COR:6-BRANCO - 001 TAM: U"],[132,"0134","TOALHA CAPUZ",4,50.5,"COR:8-LARANJA - 004 TAM: U"],[133,"0134","TOALHA CAPUZ",4,50.5,"COR:12-ROSA CLARO - 002 TAM: U"],[134,"0222","CUEIRO RN",2,25.56,"COR:1-AMARELO - 003 TAM: U"],[135,"0222","CUEIRO RN",2,25.56,"COR:6-BRANCO - 001 TAM: U"],[136,"0222","CUEIRO RN",2,25.56,"COR:13-ROSA PINK - 010 TAM: U"],[137,"0222","CUEIRO RN",2,25.56,"COR:16-VERMELHO - 005 TAM: U"],[138,"1518","REGATA INF ALCINHA",2,13.89,"COR:3-AZUL MARINHO - 013 TAM: 10"],[139,"1518","REGATA INF ALCINHA",5,13.89,"COR:6-BRANCO - 001 TAM: 4"],[140,"1518","REGATA INF ALCINHA",4,13.89,"COR:6-BRANCO - 001 TAM: 6"],[141,"1518","REGATA INF ALCINHA",5,13.89,"COR:6-BRANCO - 001 TAM: 8"],[142,"1518","REGATA INF ALCINHA",6,13.89,"COR:6-BRANCO - 001 TAM: 10"],[143,"1518","REGATA INF ALCINHA",4,13.89,"COR:12-ROSA CLARO - 002 TAM: 2"],[144,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 4"],[145,"1518","REGATA INF ALCINHA",4,13.89,"COR:12-ROSA CLARO - 002 TAM: 6"],[146,"1518","REGATA INF ALCINHA",3,13.89,"COR:13-ROSA PINK - 010 TAM: 4"],[147,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 6"],[148,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 10"],[149,"1518","REGATA INF ALCINHA",3,13.89,"COR:16-VERMELHO - 005 TAM: 2"],[150,"1518","REGATA INF ALCINHA",3,13.89,"COR:16-VERMELHO - 005 TAM: 4"],[151,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 10"],[152,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:1-AMARELO - 003 TAM: 4"],[153,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:1-AMARELO - 003 TAM: 8"],[154,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:3-AZUL MARINHO - 013 TAM: 4"],[155,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:3-AZUL MARINHO - 013 TAM: 8"],[156,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:6-BRANCO - 001 TAM: 6"],[157,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:6-BRANCO - 001 TAM: 10"],[158,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:12-ROSA CLARO - 002 TAM: 8"],[159,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:13-ROSA PINK - 010 TAM: 8"],[160,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:16-VERMELHO - 005 TAM: 6"],[161,"1942","T-SHIRT INF MC RIB",6,18.53,"COR:6-BRANCO - 001 TAM: 2"],[162,"1942","T-SHIRT INF MC RIB",4,18.53,"COR:6-BRANCO - 001 TAM: 4"],[163,"1942","T-SHIRT INF MC RIB",3,18.53,"COR:6-BRANCO - 001 TAM: 6"],[164,"1942","T-SHIRT INF MC RIB",3,18.53,"COR:6-BRANCO - 001 TAM: 8"],[165,"1942","T-SHIRT INF MC RIB",2,18.53,"COR:11-PRETO - 009 TAM: 2"],[166,"1943","REGATA INF",4,16.67,"COR:6-BRANCO - 001 TAM: 4"],[167,"1943","REGATA INF",4,16.67,"COR:6-BRANCO - 001 TAM: 6"],[168,"1943","REGATA INF",2,16.67,"COR:16-VERMELHO - 005 TAM: 2"],[169,"1943","REGATA INF",2,16.67,"COR:16-VERMELHO - 005 TAM: 4"],[170,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 4"],[171,"6128","SHORT INF",4,16.6,"COR:1-AMARELO - 003 TAM: 6"],[172,"6128","SHORT INF",4,16.6,"COR:3-AZUL MARINHO - 013 TAM: 6"],[173,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 4"],[174,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 6"],[175,"6128","SHORT INF",4,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[176,"6128","SHORT INF",2,16.6,"COR:16-VERMELHO - 005 TAM: 6"],[177,"11993","CALCA INF COM PUNHO",4,26.43,"COR:3-AZUL MARINHO - 013 TAM: 2"],[178,"11993","CALCA INF COM PUNHO",2,26.43,"COR:11-PRETO - 009 TAM: 4"],[179,"11993","CALCA INF COM PUNHO",1,26.43,"COR:13-ROSA PINK - 010 TAM: 2"],[180,"11993","CALCA INF COM PUNHO",2,26.43,"COR:16-VERMELHO - 005 TAM: 2"],[181,"15748","CUEIRO RN SUEDINE",2,25.56,"COR:27-OFF WHITE TAM: U"],[182,"15815","VESTIDO INF MC TRICOLOR",2,34.9,"COR:46-ROSA/PINK/MARINHO TAM: GG"],[183,"15815","VESTIDO INF MC TRICOLOR",3,34.9,"COR:46-ROSA/PINK/MARINHO TAM: 2"],[184,"15815","VESTIDO INF MC TRICOLOR",3,34.9,"COR:46-ROSA/PINK/MARINHO TAM: 4"],[185,"15815","VESTIDO INF MC TRICOLOR",1,34.9,"COR:46-ROSA/PINK/MARINHO TAM: 8"],[186,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:1-AMARELO - 003 TAM: P"],[187,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:1-AMARELO - 003 TAM: M"],[188,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:1-AMARELO - 003 TAM: G"],[189,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:1-AMARELO - 003 TAM: GG"],[190,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:16-VERMELHO - 005 TAM: P"],[191,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:16-VERMELHO - 005 TAM: M"],[192,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:16-VERMELHO - 005 TAM: G"],[193,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:20-ROSA CHICLETE TAM: P"],[194,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:20-ROSA CHICLETE TAM: M"],[195,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:20-ROSA CHICLETE TAM: G"],[196,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: P"],[197,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: M"],[198,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: G"],[199,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: GG"],[200,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:48-ROSA PINK/MARINHO TAM: G"],[201,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:48-ROSA PINK/MARINHO TAM: GG"],[202,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:49-VERMELHO/PRETO TAM: GG"],[203,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:52-AMARELO/LARANJA TAM: P"],[204,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:52-AMARELO/LARANJA TAM: M"],[205,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:52-AMARELO/LARANJA TAM: G"],[206,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:52-AMARELO/LARANJA TAM: GG"],[207,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: P"],[208,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: M"],[209,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: G"],[210,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: GG"],[211,"16036","BERMUDA BB LISTRAS",5,35.8,"COR:16-VERMELHO - 005 TAM: GG"],[212,"16036","BERMUDA BB LISTRAS",5,35.8,"COR:42-VERDE TAM: GG"],[213,"16037","JARDINEIRA BB LISTRAS",5,50.1,"COR:16-VERMELHO - 005 TAM: G"],[214,"16037","JARDINEIRA BB LISTRAS",5,50.1,"COR:16-VERMELHO - 005 TAM: GG"],[215,"16037","JARDINEIRA BB LISTRAS",5,50.1,"COR:16-VERMELHO - 005 TAM: 2"],[216,"16037","JARDINEIRA BB LISTRAS",5,50.1,"COR:42-VERDE TAM: G"],[217,"16037","JARDINEIRA BB LISTRAS",5,50.1,"COR:42-VERDE TAM: GG"],[218,"16037","JARDINEIRA BB LISTRAS",5,50.1,"COR:42-VERDE TAM: 2"],[219,"16038","BERMUDA INF LISTRAS",10,42.1,"COR:16-VERMELHO - 005 TAM: 2"],[220,"16038","BERMUDA INF LISTRAS",10,42.1,"COR:16-VERMELHO - 005 TAM: 4"],[221,"16038","BERMUDA INF LISTRAS",10,42.1,"COR:16-VERMELHO - 005 TAM: 6"],[222,"16038","BERMUDA INF LISTRAS",8,42.1,"COR:16-VERMELHO - 005 TAM: 8"],[223,"16038","BERMUDA INF LISTRAS",5,42.1,"COR:16-VERMELHO - 005 TAM: 10"],[224,"16038","BERMUDA INF LISTRAS",10,42.1,"COR:42-VERDE TAM: 2"],[225,"16038","BERMUDA INF LISTRAS",10,42.1,"COR:42-VERDE TAM: 4"],[226,"16038","BERMUDA INF LISTRAS",10,42.1,"COR:42-VERDE TAM: 6"],[227,"16038","BERMUDA INF LISTRAS",8,42.1,"COR:42-VERDE TAM: 8"],[228,"16038","BERMUDA INF LISTRAS",5,42.1,"COR:42-VERDE TAM: 10"],[229,"16039","T-SHIRT INF MC BOLSO LISTRAS",6,37.76,"COR:16-VERMELHO - 005 TAM: 2"],[230,"16039","T-SHIRT INF MC BOLSO LISTRAS",8,37.76,"COR:16-VERMELHO - 005 TAM: 4"],[231,"16039","T-SHIRT INF MC BOLSO LISTRAS",6,37.76,"COR:16-VERMELHO - 005 TAM: 6"],[232,"16039","T-SHIRT INF MC BOLSO LISTRAS",5,37.76,"COR:16-VERMELHO - 005 TAM: 8"],[233,"16039","T-SHIRT INF MC BOLSO LISTRAS",5,37.76,"COR:16-VERMELHO - 005 TAM: 10"],[234,"16039","T-SHIRT INF MC BOLSO LISTRAS",8,37.76,"COR:42-VERDE TAM: 2"],[235,"16039","T-SHIRT INF MC BOLSO LISTRAS",10,37.76,"COR:42-VERDE TAM: 4"],[236,"16039","T-SHIRT INF MC BOLSO LISTRAS",8,37.76,"COR:42-VERDE TAM: 6"],[237,"16039","T-SHIRT INF MC BOLSO LISTRAS",5,37.76,"COR:42-VERDE TAM: 8"],[238,"16039","T-SHIRT INF MC BOLSO LISTRAS",5,37.76,"COR:42-VERDE TAM: 10"],[239,"16040","T-SHIRT BB MC BOLSO LISTRAS",5,36.5,"COR:16-VERMELHO - 005 TAM: GG"],[240,"16040","T-SHIRT BB MC BOLSO LISTRAS",5,36.5,"COR:42-VERDE TAM: GG"],[241,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",3,61.25,"COR:27-OFF WHITE TAM: 2"],[242,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",3,61.25,"COR:27-OFF WHITE TAM: 4"],[243,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",2,61.25,"COR:27-OFF WHITE TAM: 6"],[244,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",1,61.25,"COR:27-OFF WHITE TAM: 10"],[245,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 4"],[246,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 6"],[247,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 8"],[248,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 2"],[249,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 4"],[250,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",1,60.74,"COR:27-OFF WHITE TAM: 6"],[251,"16079","SHORT INF VITORIA REGIA",2,48.32,"COR:27-OFF WHITE TAM: 2"],[252,"16079","SHORT INF VITORIA REGIA",2,48.32,"COR:27-OFF WHITE TAM: 4"],[253,"16082","JARDINEIRA SAIA BB VITORIA REGIA",3,54.6,"COR:27-OFF WHITE TAM: GG"],[254,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",3,57.7,"COR:27-OFF WHITE TAM: P"],[255,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",3,57.7,"COR:27-OFF WHITE TAM: M"],[256,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: G"],[257,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",4,57.7,"COR:27-OFF WHITE TAM: GG"],[258,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: PP"],[259,"16085","VESTIDO BODY MC VITORIA REGIA",5,55.72,"COR:27-OFF WHITE TAM: P"],[260,"16085","VESTIDO BODY MC VITORIA REGIA",3,55.72,"COR:27-OFF WHITE TAM: M"],[261,"16085","VESTIDO BODY MC VITORIA REGIA",3,55.72,"COR:27-OFF WHITE TAM: G"],[262,"16085","VESTIDO BODY MC VITORIA REGIA",5,55.72,"COR:27-OFF WHITE TAM: GG"],[263,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:1-AMARELO - 003 TAM: 4"],[264,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 8"],[265,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 10"],[266,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:3-AZUL MARINHO - 013 TAM: 2"],[267,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:3-AZUL MARINHO - 013 TAM: 4"],[268,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:3-AZUL MARINHO - 013 TAM: 6"],[269,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:3-AZUL MARINHO - 013 TAM: 8"],[270,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:3-AZUL MARINHO - 013 TAM: 10"],[271,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[272,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[273,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:14-VERDE BANDEIRA - 015 TAM: 8"],[274,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[275,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:16-VERMELHO - 005 TAM: 2"],[276,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:16-VERMELHO - 005 TAM: 4"],[277,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:16-VERMELHO - 005 TAM: 6"],[278,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:16-VERMELHO - 005 TAM: 8"],[279,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:16-VERMELHO - 005 TAM: 10"],[280,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:23-ROSA TAM: 8"],[281,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:23-ROSA TAM: 10"],[282,"16044","PIMPAO MC MENINO - LISTRAS",6,53.8,"COR:16-VERMELHO - 005 TAM: P"],[283,"16044","PIMPAO MC MENINO - LISTRAS",6,53.8,"COR:16-VERMELHO - 005 TAM: M"],[284,"16044","PIMPAO MC MENINO - LISTRAS",6,53.8,"COR:16-VERMELHO - 005 TAM: G"],[285,"16044","PIMPAO MC MENINO - LISTRAS",6,53.8,"COR:16-VERMELHO - 005 TAM: GG"],[286,"16044","PIMPAO MC MENINO - LISTRAS",10,53.8,"COR:42-VERDE TAM: P"],[287,"16044","PIMPAO MC MENINO - LISTRAS",10,53.8,"COR:42-VERDE TAM: M"],[288,"16044","PIMPAO MC MENINO - LISTRAS",10,53.8,"COR:42-VERDE TAM: G"],[289,"16044","PIMPAO MC MENINO - LISTRAS",10,53.8,"COR:42-VERDE TAM: GG"],[290,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:16-VERMELHO - 005 TAM: 2"],[291,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:16-VERMELHO - 005 TAM: 4"],[292,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:16-VERMELHO - 005 TAM: 6"],[293,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:16-VERMELHO - 005 TAM: 8"],[294,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:42-VERDE TAM: 2"],[295,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:42-VERDE TAM: 4"],[296,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:42-VERDE TAM: 6"],[297,"16228","VESTIDO ALCINHA - LISTRAS",5,54.46,"COR:42-VERDE TAM: 8"]]},{"c":"42261111496238000176550010000096701000014898","n":"9670","e":"2026-11-19","d":"22280199000191","dn":"ESPACO CERTO COMERCIO DE ROUPAS LTDA","v":18561.26,"o":"Pedido Interno: 2170 / Pedido Cliente: Extra Ipes, Pedido Interno: 2171 / Pedido Cliente: EXTRA VITORIA REGIA, Pedido Interno: 2181 / Pedido Cliente: BASICO NOVEMBRO;","s":"100","i":[[1,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:1-AMARELO - 003 TAM: PP"],[2,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:1-AMARELO - 003 TAM: P"],[3,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:8-LARANJA - 004 TAM: PP"],[4,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:8-LARANJA - 004 TAM: P"],[5,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:10-MESCLA - 080 TAM: PP"],[6,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:10-MESCLA - 080 TAM: P"],[7,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:10-MESCLA - 080 TAM: GG"],[8,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:12-ROSA CLARO - 002 TAM: PP"],[9,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:12-ROSA CLARO - 002 TAM: M"],[10,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:13-ROSA PINK - 010 TAM: PP"],[11,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:13-ROSA PINK - 010 TAM: P"],[12,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:13-ROSA PINK - 010 TAM: G"],[13,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:13-ROSA PINK - 010 TAM: GG"],[14,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:14-VERDE BANDEIRA - 015 TAM: PP"],[15,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[16,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:16-VERMELHO - 005 TAM: PP"],[17,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:16-VERMELHO - 005 TAM: P"],[18,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:16-VERMELHO - 005 TAM: M"],[19,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:16-VERMELHO - 005 TAM: G"],[20,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:16-VERMELHO - 005 TAM: GG"],[21,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 2"],[22,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 8"],[23,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 10"],[24,"1522","CAMISETA MC MM",1,18.73,"COR:3-AZUL MARINHO - 013 TAM: 4"],[25,"1522","CAMISETA MC MM",1,18.73,"COR:3-AZUL MARINHO - 013 TAM: 10"],[26,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[27,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 10"],[28,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 2"],[29,"1522","CAMISETA MC MM",3,18.73,"COR:6-BRANCO - 001 TAM: 4"],[30,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 6"],[31,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 8"],[32,"1522","CAMISETA MC MM",3,18.73,"COR:6-BRANCO - 001 TAM: 10"],[33,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 2"],[34,"1522","CAMISETA MC MM",1,18.73,"COR:8-LARANJA - 004 TAM: 10"],[35,"1522","CAMISETA MC MM",1,18.73,"COR:11-PRETO - 009 TAM: 10"],[36,"1522","CAMISETA MC MM",1,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[37,"1522","CAMISETA MC MM",1,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 8"],[38,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[39,"1522","CAMISETA MC MM",4,18.73,"COR:16-VERMELHO - 005 TAM: 2"],[40,"1522","CAMISETA MC MM",4,18.73,"COR:16-VERMELHO - 005 TAM: 4"],[41,"1522","CAMISETA MC MM",3,18.73,"COR:16-VERMELHO - 005 TAM: 6"],[42,"1522","CAMISETA MC MM",1,18.73,"COR:16-VERMELHO - 005 TAM: 8"],[43,"1522","CAMISETA MC MM",3,18.73,"COR:16-VERMELHO - 005 TAM: 10"],[44,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:8-LARANJA - 004 TAM: PP"],[45,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:8-LARANJA - 004 TAM: P"],[46,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:8-LARANJA - 004 TAM: M"],[47,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:8-LARANJA - 004 TAM: GG"],[48,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: PP"],[49,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: P"],[50,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: M"],[51,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: G"],[52,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:12-ROSA CLARO - 002 TAM: GG"],[53,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:13-ROSA PINK - 010 TAM: PP"],[54,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:13-ROSA PINK - 010 TAM: P"],[55,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:13-ROSA PINK - 010 TAM: M"],[56,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:13-ROSA PINK - 010 TAM: G"],[57,"2211","VESTIDO BODY MC RIBANA",3,31.06,"COR:13-ROSA PINK - 010 TAM: GG"],[58,"2211","VESTIDO BODY MC RIBANA",4,31.06,"COR:16-VERMELHO - 005 TAM: PP"],[59,"2211","VESTIDO BODY MC RIBANA",4,31.06,"COR:16-VERMELHO - 005 TAM: P"],[60,"2211","VESTIDO BODY MC RIBANA",4,31.06,"COR:16-VERMELHO - 005 TAM: M"],[61,"2211","VESTIDO BODY MC RIBANA",4,31.06,"COR:16-VERMELHO - 005 TAM: G"],[62,"2211","VESTIDO BODY MC RIBANA",5,31.06,"COR:16-VERMELHO - 005 TAM: GG"],[63,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:1-AMARELO - 003 TAM: P"],[64,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:1-AMARELO - 003 TAM: M"],[65,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:1-AMARELO - 003 TAM: G"],[66,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:1-AMARELO - 003 TAM: GG"],[67,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: P"],[68,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: M"],[69,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: G"],[70,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: GG"],[71,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:5-AZUL TURQUESA - 012 TAM: P"],[72,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:5-AZUL TURQUESA - 012 TAM: M"],[73,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:5-AZUL TURQUESA - 012 TAM: G"],[74,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:5-AZUL TURQUESA - 012 TAM: GG"],[75,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:8-LARANJA - 004 TAM: P"],[76,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:8-LARANJA - 004 TAM: M"],[77,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:8-LARANJA - 004 TAM: G"],[78,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:8-LARANJA - 004 TAM: GG"],[79,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:10-MESCLA - 080 TAM: P"],[80,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:10-MESCLA - 080 TAM: M"],[81,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:11-PRETO - 009 TAM: P"],[82,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:11-PRETO - 009 TAM: M"],[83,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:11-PRETO - 009 TAM: G"],[84,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:11-PRETO - 009 TAM: GG"],[85,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[86,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: M"],[87,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[88,"6129","PIMPAO REGATA BB MM",4,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[89,"6129","PIMPAO REGATA BB MM",6,24.09,"COR:16-VERMELHO - 005 TAM: P"],[90,"6129","PIMPAO REGATA BB MM",6,24.09,"COR:16-VERMELHO - 005 TAM: M"],[91,"6129","PIMPAO REGATA BB MM",6,24.09,"COR:16-VERMELHO - 005 TAM: G"],[92,"6129","PIMPAO REGATA BB MM",8,24.09,"COR:16-VERMELHO - 005 TAM: GG"],[93,"035","SHORT BB",4,14.2,"COR:1-AMARELO - 003 TAM: GG"],[94,"035","SHORT BB",4,14.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[95,"035","SHORT BB",4,14.2,"COR:11-PRETO - 009 TAM: GG"],[96,"035","SHORT BB",4,14.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[97,"035","SHORT BB",6,14.2,"COR:16-VERMELHO - 005 TAM: GG"],[98,"0134","TOALHA CAPUZ",2,50.5,"COR:1-AMARELO - 003 TAM: U"],[99,"0134","TOALHA CAPUZ",2,50.5,"COR:2-AZUL CLARO  - 007 TAM: U"],[100,"0134","TOALHA CAPUZ",2,50.5,"COR:8-LARANJA - 004 TAM: U"],[101,"0134","TOALHA CAPUZ",1,50.5,"COR:10-MESCLA - 080 TAM: U"],[102,"0134","TOALHA CAPUZ",3,50.5,"COR:12-ROSA CLARO - 002 TAM: U"],[103,"0222","CUEIRO RN",1,25.56,"COR:8-LARANJA - 004 TAM: U"],[104,"0222","CUEIRO RN",2,25.56,"COR:13-ROSA PINK - 010 TAM: U"],[105,"0222","CUEIRO RN",3,25.56,"COR:16-VERMELHO - 005 TAM: U"],[106,"1518","REGATA INF ALCINHA",1,13.89,"COR:1-AMARELO - 003 TAM: 2"],[107,"1518","REGATA INF ALCINHA",1,13.89,"COR:1-AMARELO - 003 TAM: 4"],[108,"1518","REGATA INF ALCINHA",1,13.89,"COR:1-AMARELO - 003 TAM: 6"],[109,"1518","REGATA INF ALCINHA",1,13.89,"COR:1-AMARELO - 003 TAM: 8"],[110,"1518","REGATA INF ALCINHA",1,13.89,"COR:1-AMARELO - 003 TAM: 10"],[111,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 2"],[112,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 4"],[113,"1518","REGATA INF ALCINHA",1,13.89,"COR:8-LARANJA - 004 TAM: 6"],[114,"1518","REGATA INF ALCINHA",1,13.89,"COR:8-LARANJA - 004 TAM: 8"],[115,"1518","REGATA INF ALCINHA",1,13.89,"COR:8-LARANJA - 004 TAM: 10"],[116,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 2"],[117,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 4"],[118,"1518","REGATA INF ALCINHA",1,13.89,"COR:12-ROSA CLARO - 002 TAM: 6"],[119,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 2"],[120,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 4"],[121,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 6"],[122,"1518","REGATA INF ALCINHA",1,13.89,"COR:13-ROSA PINK - 010 TAM: 8"],[123,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 10"],[124,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 2"],[125,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 4"],[126,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 6"],[127,"1518","REGATA INF ALCINHA",1,13.89,"COR:16-VERMELHO - 005 TAM: 8"],[128,"1518","REGATA INF ALCINHA",1,13.89,"COR:16-VERMELHO - 005 TAM: 10"],[129,"6128","SHORT INF",2,16.6,"COR:1-AMARELO - 003 TAM: 2"],[130,"6128","SHORT INF",1,16.6,"COR:1-AMARELO - 003 TAM: 6"],[131,"6128","SHORT INF",4,16.6,"COR:3-AZUL MARINHO - 013 TAM: 2"],[132,"6128","SHORT INF",4,16.6,"COR:3-AZUL MARINHO - 013 TAM: 4"],[133,"6128","SHORT INF",1,16.6,"COR:3-AZUL MARINHO - 013 TAM: 6"],[134,"6128","SHORT INF",2,16.6,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[135,"6128","SHORT INF",3,16.6,"COR:11-PRETO - 009 TAM: 2"],[136,"6128","SHORT INF",3,16.6,"COR:11-PRETO - 009 TAM: 4"],[137,"6128","SHORT INF",3,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[138,"6128","SHORT INF",3,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[139,"6128","SHORT INF",1,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[140,"6128","SHORT INF",4,16.6,"COR:16-VERMELHO - 005 TAM: 2"],[141,"6128","SHORT INF",4,16.6,"COR:16-VERMELHO - 005 TAM: 4"],[142,"6128","SHORT INF",4,16.6,"COR:16-VERMELHO - 005 TAM: 6"],[143,"15533","BABADOR BB FLORZINHA",15,19.2,"COR:27-OFF WHITE TAM: U"],[144,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[145,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: M"],[146,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[147,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[148,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:16-VERMELHO - 005 TAM: P"],[149,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:16-VERMELHO - 005 TAM: M"],[150,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:16-VERMELHO - 005 TAM: G"],[151,"15749","PIMPAO BB MC RIBANA",4,33.2,"COR:16-VERMELHO - 005 TAM: GG"],[152,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:1-AMARELO - 003 TAM: P"],[153,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:1-AMARELO - 003 TAM: M"],[154,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:1-AMARELO - 003 TAM: G"],[155,"15816","PIMPAO BB MC FRANZIDO LACO",6,28.55,"COR:1-AMARELO - 003 TAM: GG"],[156,"15816","PIMPAO BB MC FRANZIDO LACO",5,28.55,"COR:16-VERMELHO - 005 TAM: P"],[157,"15816","PIMPAO BB MC FRANZIDO LACO",5,28.55,"COR:16-VERMELHO - 005 TAM: M"],[158,"15816","PIMPAO BB MC FRANZIDO LACO",5,28.55,"COR:16-VERMELHO - 005 TAM: G"],[159,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:20-ROSA CHICLETE TAM: P"],[160,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:20-ROSA CHICLETE TAM: M"],[161,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:20-ROSA CHICLETE TAM: G"],[162,"15816","PIMPAO BB MC FRANZIDO LACO",4,28.55,"COR:20-ROSA CHICLETE TAM: GG"],[163,"15807","BABADOR FLORZINHA",13,19.2,"COR:7-CRU - 023 TAM: U"],[164,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",5,61.25,"COR:27-OFF WHITE TAM: 2"],[165,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",5,61.25,"COR:27-OFF WHITE TAM: 4"],[166,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 6"],[167,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",2,61.25,"COR:27-OFF WHITE TAM: 8"],[168,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",1,61.25,"COR:27-OFF WHITE TAM: 10"],[169,"16075","VESTIDO INF SM BBDO VITORIA REGIA",3,47.2,"COR:27-OFF WHITE TAM: 2"],[170,"16075","VESTIDO INF SM BBDO VITORIA REGIA",3,47.2,"COR:27-OFF WHITE TAM: 4"],[171,"16075","VESTIDO INF SM BBDO VITORIA REGIA",3,47.2,"COR:27-OFF WHITE TAM: 6"],[172,"16075","VESTIDO INF SM BBDO VITORIA REGIA",2,47.2,"COR:27-OFF WHITE TAM: 8"],[173,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",4,60.74,"COR:27-OFF WHITE TAM: 2"],[174,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",3,60.74,"COR:27-OFF WHITE TAM: 4"],[175,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 6"],[176,"16082","JARDINEIRA SAIA BB VITORIA REGIA",3,54.6,"COR:27-OFF WHITE TAM: M"],[177,"16082","JARDINEIRA SAIA BB VITORIA REGIA",3,54.6,"COR:27-OFF WHITE TAM: G"],[178,"16082","JARDINEIRA SAIA BB VITORIA REGIA",6,54.6,"COR:27-OFF WHITE TAM: GG"],[179,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",4,57.7,"COR:27-OFF WHITE TAM: P"],[180,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",4,57.7,"COR:27-OFF WHITE TAM: M"],[181,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",3,57.7,"COR:27-OFF WHITE TAM: G"],[182,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",6,57.7,"COR:27-OFF WHITE TAM: GG"],[183,"16085","VESTIDO BODY MC VITORIA REGIA",5,55.72,"COR:27-OFF WHITE TAM: PP"],[184,"16085","VESTIDO BODY MC VITORIA REGIA",6,55.72,"COR:27-OFF WHITE TAM: P"],[185,"16085","VESTIDO BODY MC VITORIA REGIA",5,55.72,"COR:27-OFF WHITE TAM: M"],[186,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: G"],[187,"16085","VESTIDO BODY MC VITORIA REGIA",7,55.72,"COR:27-OFF WHITE TAM: GG"],[188,"16196","SAIA INF RECORTES LISA",5,31.3,"COR:16-VERMELHO - 005 TAM: 2"],[189,"16196","SAIA INF RECORTES LISA",5,31.3,"COR:16-VERMELHO - 005 TAM: 4"],[190,"16196","SAIA INF RECORTES LISA",4,31.3,"COR:16-VERMELHO - 005 TAM: 6"],[191,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:16-VERMELHO - 005 TAM: 8"],[192,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:20-ROSA CHICLETE TAM: 2"],[193,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:20-ROSA CHICLETE TAM: 4"],[194,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:20-ROSA CHICLETE TAM: 6"],[195,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:20-ROSA CHICLETE TAM: 8"],[196,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",5,15.0,"COR:1-AMARELO - 003 TAM: U"],[197,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",5,15.0,"COR:5-AZUL TURQUESA - 012 TAM: U"],[198,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",5,15.0,"COR:8-LARANJA - 004 TAM: U"],[199,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",5,15.0,"COR:14-VERDE BANDEIRA - 015 TAM: U"],[200,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",8,15.0,"COR:16-VERMELHO - 005 TAM: U"],[201,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",5,15.0,"COR:23-ROSA TAM: U"],[202,"PROMO4036","BABADOR PROMOCIAONAL LISO",8,10.9,"COR:8-LARANJA - 004 TAM: U"],[203,"PROMO4036","BABADOR PROMOCIAONAL LISO",4,10.9,"COR:10-MESCLA - 080 TAM: U"],[204,"PROMO4036","BABADOR PROMOCIAONAL LISO",10,10.9,"COR:14-VERDE BANDEIRA - 015 TAM: U"],[205,"PROMO4036","BABADOR PROMOCIAONAL LISO",15,10.9,"COR:16-VERMELHO - 005 TAM: U"],[206,"PROMO4093","BABADOR PROMOCIONAL POA",4,15.0,"COR:8-LARANJA - 004 TAM: U"],[207,"PROMO4093","BABADOR PROMOCIONAL POA",4,15.0,"COR:13-ROSA PINK - 010 TAM: U"],[208,"PROMO4093","BABADOR PROMOCIONAL POA",4,15.0,"COR:14-VERDE BANDEIRA - 015 TAM: U"],[209,"PROMO4093","BABADOR PROMOCIONAL POA",4,15.0,"COR:16-VERMELHO - 005 TAM: U"],[210,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: P"],[211,"16301","BODY VESTIDO MC - IPES",5,57.52,"COR:27-OFF WHITE TAM: M"],[212,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[213,"16301","BODY VESTIDO MC - IPES",6,57.52,"COR:27-OFF WHITE TAM: GG"],[214,"16437","PIMPAO MC - IPES",5,52.1,"COR:27-OFF WHITE TAM: P"],[215,"16437","PIMPAO MC - IPES",5,52.1,"COR:27-OFF WHITE TAM: M"],[216,"16437","PIMPAO MC - IPES",4,52.1,"COR:27-OFF WHITE TAM: G"],[217,"16437","PIMPAO MC - IPES",6,52.1,"COR:27-OFF WHITE TAM: GG"]]},{"c":"42261111496238000176550010000096791000014982","n":"9679","e":"2026-11-25","d":"54860349000122","dn":"CANTINHO DO MANOELZINHO E RITINHA COMERCIO DE VESTUARIO LTDA","v":11811.66,"o":"Pedido Interno: 2166 / Pedido Cliente: EXTRA VITORIA REGIA, Pedido Interno: 2169 / Pedido Cliente: Extra T-shirt, Pedido Interno: 2185 / Pedido Cliente: BASICO NOVEMBRO;","s":"100","i":[[1,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:1-AMARELO - 003 TAM: GG"],[2,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:2-AZUL CLARO  - 007 TAM: GG"],[3,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:3-AZUL MARINHO - 013 TAM: GG"],[4,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:5-AZUL TURQUESA - 012 TAM: GG"],[5,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:6-BRANCO - 001 TAM: GG"],[6,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:8-LARANJA - 004 TAM: GG"],[7,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:10-MESCLA - 080 TAM: GG"],[8,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:12-ROSA CLARO - 002 TAM: GG"],[9,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[10,"013","MACACAO ABERTO RIBANA",2,36.44,"COR:16-VERMELHO - 005 TAM: GG"],[11,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 2"],[12,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 4"],[13,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 6"],[14,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 8"],[15,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 10"],[16,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[17,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[18,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 6"],[19,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 8"],[20,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 10"],[21,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 2"],[22,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 4"],[23,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 4"],[24,"1522","CAMISETA MC MM",5,18.73,"COR:6-BRANCO - 001 TAM: 6"],[25,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 6"],[26,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 8"],[27,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 8"],[28,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 10"],[29,"1522","CAMISETA MC MM",2,18.73,"COR:7-CRU - 023 TAM: 2"],[30,"1522","CAMISETA MC MM",2,18.73,"COR:7-CRU - 023 TAM: 4"],[31,"1522","CAMISETA MC MM",2,18.73,"COR:7-CRU - 023 TAM: 6"],[32,"1522","CAMISETA MC MM",2,18.73,"COR:7-CRU - 023 TAM: 8"],[33,"1522","CAMISETA MC MM",2,18.73,"COR:7-CRU - 023 TAM: 10"],[34,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 2"],[35,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 8"],[36,"1522","CAMISETA MC MM",2,18.73,"COR:8-LARANJA - 004 TAM: 10"],[37,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 2"],[38,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 4"],[39,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 6"],[40,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 8"],[41,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 10"],[42,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[43,"1522","CAMISETA MC MM",3,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[44,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[45,"1522","CAMISETA MC MM",3,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[46,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[47,"1522","CAMISETA MC MM",3,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 8"],[48,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 8"],[49,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[50,"1522","CAMISETA MC MM",5,18.73,"COR:16-VERMELHO - 005 TAM: 4"],[51,"1522","CAMISETA MC MM",5,18.73,"COR:16-VERMELHO - 005 TAM: 6"],[52,"1522","CAMISETA MC MM",5,18.73,"COR:16-VERMELHO - 005 TAM: 8"],[53,"1523","CAMISETA REGATA MM",2,15.5,"COR:1-AMARELO - 003 TAM: 2"],[54,"1523","CAMISETA REGATA MM",2,15.5,"COR:1-AMARELO - 003 TAM: 4"],[55,"1523","CAMISETA REGATA MM",2,15.5,"COR:1-AMARELO - 003 TAM: 6"],[56,"1523","CAMISETA REGATA MM",2,15.5,"COR:1-AMARELO - 003 TAM: 8"],[57,"1523","CAMISETA REGATA MM",2,15.5,"COR:1-AMARELO - 003 TAM: 10"],[58,"1523","CAMISETA REGATA MM",2,15.5,"COR:3-AZUL MARINHO - 013 TAM: 10"],[59,"1523","CAMISETA REGATA MM",2,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[60,"1523","CAMISETA REGATA MM",2,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[61,"1523","CAMISETA REGATA MM",2,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 6"],[62,"1523","CAMISETA REGATA MM",2,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 8"],[63,"1523","CAMISETA REGATA MM",2,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 10"],[64,"1523","CAMISETA REGATA MM",2,15.5,"COR:6-BRANCO - 001 TAM: 2"],[65,"1523","CAMISETA REGATA MM",2,15.5,"COR:6-BRANCO - 001 TAM: 4"],[66,"1523","CAMISETA REGATA MM",2,15.5,"COR:6-BRANCO - 001 TAM: 6"],[67,"1523","CAMISETA REGATA MM",2,15.5,"COR:6-BRANCO - 001 TAM: 8"],[68,"1523","CAMISETA REGATA MM",2,15.5,"COR:6-BRANCO - 001 TAM: 10"],[69,"1523","CAMISETA REGATA MM",2,15.5,"COR:8-LARANJA - 004 TAM: 2"],[70,"1523","CAMISETA REGATA MM",2,15.5,"COR:8-LARANJA - 004 TAM: 4"],[71,"1523","CAMISETA REGATA MM",2,15.5,"COR:8-LARANJA - 004 TAM: 6"],[72,"1523","CAMISETA REGATA MM",2,15.5,"COR:8-LARANJA - 004 TAM: 8"],[73,"1523","CAMISETA REGATA MM",2,15.5,"COR:8-LARANJA - 004 TAM: 10"],[74,"1523","CAMISETA REGATA MM",2,15.5,"COR:10-MESCLA - 080 TAM: 2"],[75,"1523","CAMISETA REGATA MM",2,15.5,"COR:10-MESCLA - 080 TAM: 4"],[76,"1523","CAMISETA REGATA MM",2,15.5,"COR:10-MESCLA - 080 TAM: 6"],[77,"1523","CAMISETA REGATA MM",2,15.5,"COR:10-MESCLA - 080 TAM: 8"],[78,"1523","CAMISETA REGATA MM",2,15.5,"COR:10-MESCLA - 080 TAM: 10"],[79,"1523","CAMISETA REGATA MM",2,15.5,"COR:11-PRETO - 009 TAM: 2"],[80,"1523","CAMISETA REGATA MM",2,15.5,"COR:11-PRETO - 009 TAM: 4"],[81,"1523","CAMISETA REGATA MM",2,15.5,"COR:11-PRETO - 009 TAM: 6"],[82,"1523","CAMISETA REGATA MM",2,15.5,"COR:11-PRETO - 009 TAM: 8"],[83,"1523","CAMISETA REGATA MM",2,15.5,"COR:11-PRETO - 009 TAM: 10"],[84,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[85,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[86,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[87,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 8"],[88,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[89,"1523","CAMISETA REGATA MM",2,15.5,"COR:16-VERMELHO - 005 TAM: 2"],[90,"1523","CAMISETA REGATA MM",2,15.5,"COR:16-VERMELHO - 005 TAM: 4"],[91,"1523","CAMISETA REGATA MM",2,15.5,"COR:16-VERMELHO - 005 TAM: 6"],[92,"1523","CAMISETA REGATA MM",2,15.5,"COR:16-VERMELHO - 005 TAM: 8"],[93,"1523","CAMISETA REGATA MM",2,15.5,"COR:16-VERMELHO - 005 TAM: 10"],[94,"2505","SHORT BB FRANZIDO",2,15.23,"COR:1-AMARELO - 003 TAM: M"],[95,"2505","SHORT BB FRANZIDO",2,15.23,"COR:1-AMARELO - 003 TAM: G"],[96,"2505","SHORT BB FRANZIDO",2,15.23,"COR:1-AMARELO - 003 TAM: GG"],[97,"2505","SHORT BB FRANZIDO",2,15.23,"COR:3-AZUL MARINHO - 013 TAM: M"],[98,"2505","SHORT BB FRANZIDO",2,15.23,"COR:3-AZUL MARINHO - 013 TAM: G"],[99,"2505","SHORT BB FRANZIDO",2,15.23,"COR:3-AZUL MARINHO - 013 TAM: GG"],[100,"2505","SHORT BB FRANZIDO",2,15.23,"COR:8-LARANJA - 004 TAM: M"],[101,"2505","SHORT BB FRANZIDO",2,15.23,"COR:8-LARANJA - 004 TAM: G"],[102,"2505","SHORT BB FRANZIDO",2,15.23,"COR:8-LARANJA - 004 TAM: GG"],[103,"2505","SHORT BB FRANZIDO",2,15.23,"COR:10-MESCLA - 080 TAM: M"],[104,"2505","SHORT BB FRANZIDO",2,15.23,"COR:16-VERMELHO - 005 TAM: M"],[105,"2505","SHORT BB FRANZIDO",2,15.23,"COR:16-VERMELHO - 005 TAM: G"],[106,"2505","SHORT BB FRANZIDO",2,15.23,"COR:16-VERMELHO - 005 TAM: GG"],[107,"2505","SHORT BB FRANZIDO",3,15.23,"COR:20-ROSA CHICLETE TAM: M"],[108,"2505","SHORT BB FRANZIDO",3,15.23,"COR:20-ROSA CHICLETE TAM: G"],[109,"2505","SHORT BB FRANZIDO",3,15.23,"COR:20-ROSA CHICLETE TAM: GG"],[110,"4032","BODY MC RN",3,24.63,"COR:2-AZUL CLARO  - 007 TAM: RN"],[111,"4032","BODY MC RN",3,24.63,"COR:3-AZUL MARINHO - 013 TAM: RN"],[112,"4032","BODY MC RN",3,24.63,"COR:6-BRANCO - 001 TAM: RN"],[113,"4032","BODY MC RN",3,24.63,"COR:7-CRU - 023 TAM: RN"],[114,"4032","BODY MC RN",3,24.63,"COR:12-ROSA CLARO - 002 TAM: RN"],[115,"4032","BODY MC RN",3,24.63,"COR:16-VERMELHO - 005 TAM: RN"],[116,"7863","REGATA INF MM",2,10.8,"COR:6-BRANCO - 001 TAM: 4"],[117,"7863","REGATA INF MM",2,10.8,"COR:10-MESCLA - 080 TAM: 2"],[118,"7863","REGATA INF MM",2,10.8,"COR:10-MESCLA - 080 TAM: 6"],[119,"033","TAPA FRALDA BB",2,13.2,"COR:1-AMARELO - 003 TAM: M"],[120,"033","TAPA FRALDA BB",2,13.2,"COR:1-AMARELO - 003 TAM: G"],[121,"033","TAPA FRALDA BB",1,13.2,"COR:1-AMARELO - 003 TAM: GG"],[122,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: M"],[123,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[124,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[125,"033","TAPA FRALDA BB",2,13.2,"COR:5-AZUL TURQUESA - 012 TAM: M"],[126,"033","TAPA FRALDA BB",2,13.2,"COR:6-BRANCO - 001 TAM: PP"],[127,"033","TAPA FRALDA BB",2,13.2,"COR:6-BRANCO - 001 TAM: M"],[128,"033","TAPA FRALDA BB",2,13.2,"COR:6-BRANCO - 001 TAM: G"],[129,"033","TAPA FRALDA BB",2,13.2,"COR:6-BRANCO - 001 TAM: GG"],[130,"033","TAPA FRALDA BB",2,13.2,"COR:8-LARANJA - 004 TAM: PP"],[131,"033","TAPA FRALDA BB",2,13.2,"COR:8-LARANJA - 004 TAM: M"],[132,"033","TAPA FRALDA BB",2,13.2,"COR:8-LARANJA - 004 TAM: G"],[133,"033","TAPA FRALDA BB",2,13.2,"COR:8-LARANJA - 004 TAM: GG"],[134,"033","TAPA FRALDA BB",2,13.2,"COR:11-PRETO - 009 TAM: M"],[135,"033","TAPA FRALDA BB",2,13.2,"COR:11-PRETO - 009 TAM: G"],[136,"033","TAPA FRALDA BB",2,13.2,"COR:11-PRETO - 009 TAM: GG"],[137,"033","TAPA FRALDA BB",2,13.2,"COR:12-ROSA CLARO - 002 TAM: M"],[138,"033","TAPA FRALDA BB",2,13.2,"COR:12-ROSA CLARO - 002 TAM: G"],[139,"033","TAPA FRALDA BB",2,13.2,"COR:12-ROSA CLARO - 002 TAM: GG"],[140,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: M"],[141,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: G"],[142,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: GG"],[143,"033","TAPA FRALDA BB",2,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[144,"033","TAPA FRALDA BB",2,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: M"],[145,"033","TAPA FRALDA BB",2,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[146,"033","TAPA FRALDA BB",2,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[147,"033","TAPA FRALDA BB",2,13.2,"COR:16-VERMELHO - 005 TAM: M"],[148,"033","TAPA FRALDA BB",2,13.2,"COR:16-VERMELHO - 005 TAM: G"],[149,"033","TAPA FRALDA BB",2,13.2,"COR:16-VERMELHO - 005 TAM: GG"],[150,"035","SHORT BB",2,14.2,"COR:1-AMARELO - 003 TAM: G"],[151,"035","SHORT BB",2,14.2,"COR:1-AMARELO - 003 TAM: GG"],[152,"035","SHORT BB",2,14.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[153,"035","SHORT BB",2,14.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[154,"035","SHORT BB",2,14.2,"COR:11-PRETO - 009 TAM: G"],[155,"035","SHORT BB",2,14.2,"COR:11-PRETO - 009 TAM: GG"],[156,"035","SHORT BB",2,14.2,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[157,"035","SHORT BB",2,14.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[158,"035","SHORT BB",2,14.2,"COR:16-VERMELHO - 005 TAM: G"],[159,"035","SHORT BB",2,14.2,"COR:16-VERMELHO - 005 TAM: GG"],[160,"037","SAIA COM CALCINHA BB",2,17.48,"COR:3-AZUL MARINHO - 013 TAM: M"],[161,"037","SAIA COM CALCINHA BB",2,17.48,"COR:3-AZUL MARINHO - 013 TAM: G"],[162,"037","SAIA COM CALCINHA BB",2,17.48,"COR:3-AZUL MARINHO - 013 TAM: GG"],[163,"037","SAIA COM CALCINHA BB",2,17.48,"COR:12-ROSA CLARO - 002 TAM: G"],[164,"037","SAIA COM CALCINHA BB",2,17.48,"COR:12-ROSA CLARO - 002 TAM: GG"],[165,"1518","REGATA INF ALCINHA",2,13.89,"COR:1-AMARELO - 003 TAM: 10"],[166,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 2"],[167,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 4"],[168,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 6"],[169,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 8"],[170,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 10"],[171,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 2"],[172,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 4"],[173,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 6"],[174,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 8"],[175,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 10"],[176,"1518","REGATA INF ALCINHA",2,13.89,"COR:11-PRETO - 009 TAM: 2"],[177,"1518","REGATA INF ALCINHA",2,13.89,"COR:11-PRETO - 009 TAM: 4"],[178,"1518","REGATA INF ALCINHA",2,13.89,"COR:11-PRETO - 009 TAM: 6"],[179,"1518","REGATA INF ALCINHA",2,13.89,"COR:11-PRETO - 009 TAM: 8"],[180,"1518","REGATA INF ALCINHA",2,13.89,"COR:11-PRETO - 009 TAM: 10"],[181,"1518","REGATA INF ALCINHA",3,13.89,"COR:12-ROSA CLARO - 002 TAM: 2"],[182,"1518","REGATA INF ALCINHA",3,13.89,"COR:12-ROSA CLARO - 002 TAM: 4"],[183,"1518","REGATA INF ALCINHA",3,13.89,"COR:12-ROSA CLARO - 002 TAM: 6"],[184,"1518","REGATA INF ALCINHA",3,13.89,"COR:12-ROSA CLARO - 002 TAM: 8"],[185,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 10"],[186,"1518","REGATA INF ALCINHA",3,13.89,"COR:13-ROSA PINK - 010 TAM: 2"],[187,"1518","REGATA INF ALCINHA",3,13.89,"COR:13-ROSA PINK - 010 TAM: 4"],[188,"1518","REGATA INF ALCINHA",3,13.89,"COR:13-ROSA PINK - 010 TAM: 6"],[189,"1518","REGATA INF ALCINHA",3,13.89,"COR:13-ROSA PINK - 010 TAM: 8"],[190,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 10"],[191,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 2"],[192,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 4"],[193,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 6"],[194,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 8"],[195,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 10"],[196,"9661","REGATA BB ALCINHA",2,11.13,"COR:1-AMARELO - 003 TAM: M"],[197,"9661","REGATA BB ALCINHA",2,11.13,"COR:1-AMARELO - 003 TAM: G"],[198,"9661","REGATA BB ALCINHA",2,11.13,"COR:1-AMARELO - 003 TAM: GG"],[199,"9661","REGATA BB ALCINHA",2,11.13,"COR:6-BRANCO - 001 TAM: M"],[200,"9661","REGATA BB ALCINHA",2,11.13,"COR:6-BRANCO - 001 TAM: G"],[201,"9661","REGATA BB ALCINHA",2,11.13,"COR:6-BRANCO - 001 TAM: GG"],[202,"9661","REGATA BB ALCINHA",2,11.13,"COR:8-LARANJA - 004 TAM: M"],[203,"9661","REGATA BB ALCINHA",2,11.13,"COR:8-LARANJA - 004 TAM: G"],[204,"9661","REGATA BB ALCINHA",2,11.13,"COR:8-LARANJA - 004 TAM: GG"],[205,"9661","REGATA BB ALCINHA",2,11.13,"COR:13-ROSA PINK - 010 TAM: M"],[206,"9661","REGATA BB ALCINHA",2,11.13,"COR:13-ROSA PINK - 010 TAM: G"],[207,"9661","REGATA BB ALCINHA",2,11.13,"COR:13-ROSA PINK - 010 TAM: GG"],[208,"9661","REGATA BB ALCINHA",2,11.13,"COR:16-VERMELHO - 005 TAM: M"],[209,"9661","REGATA BB ALCINHA",2,11.13,"COR:16-VERMELHO - 005 TAM: G"],[210,"9661","REGATA BB ALCINHA",2,11.13,"COR:16-VERMELHO - 005 TAM: GG"],[211,"6128","SHORT INF",2,16.6,"COR:6-BRANCO - 001 TAM: 2"],[212,"6128","SHORT INF",2,16.6,"COR:6-BRANCO - 001 TAM: 4"],[213,"6128","SHORT INF",2,16.6,"COR:6-BRANCO - 001 TAM: 6"],[214,"15750","PIJAMA CANELADO MC INF",2,32.53,"COR:10-MESCLA - 080 TAM: 2"],[215,"15750","PIJAMA CANELADO MC INF",2,32.53,"COR:10-MESCLA - 080 TAM: 4"],[216,"15750","PIJAMA CANELADO MC INF",2,32.53,"COR:10-MESCLA - 080 TAM: 6"],[217,"15788","PIMPAO BB MC BOLSOS PRESENTES",3,57.96,"COR:16-VERMELHO - 005 TAM: G"],[218,"15788","PIMPAO BB MC BOLSOS PRESENTES",4,57.96,"COR:16-VERMELHO - 005 TAM: GG"],[219,"16075","VESTIDO INF SM BBDO VITORIA REGIA",3,47.2,"COR:27-OFF WHITE TAM: 2"],[220,"16075","VESTIDO INF SM BBDO VITORIA REGIA",3,47.2,"COR:27-OFF WHITE TAM: 4"],[221,"16075","VESTIDO INF SM BBDO VITORIA REGIA",3,47.2,"COR:27-OFF WHITE TAM: 6"],[222,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 2"],[223,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 4"],[224,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 6"],[225,"16079","SHORT INF VITORIA REGIA",2,48.32,"COR:27-OFF WHITE TAM: 2"],[226,"16079","SHORT INF VITORIA REGIA",2,48.32,"COR:27-OFF WHITE TAM: 4"],[227,"16079","SHORT INF VITORIA REGIA",2,48.32,"COR:27-OFF WHITE TAM: 6"],[228,"16083","BABADOR BB VITORIA REGIA",2,22.57,"COR:27-OFF WHITE TAM: U"],[229,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: P"],[230,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: M"],[231,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: G"],[232,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: GG"],[233,"16085","VESTIDO BODY MC VITORIA REGIA",2,55.72,"COR:27-OFF WHITE TAM: P"],[234,"16085","VESTIDO BODY MC VITORIA REGIA",3,55.72,"COR:27-OFF WHITE TAM: M"],[235,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: G"],[236,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: GG"],[237,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:3-AZUL MARINHO - 013 TAM: 2"],[238,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:3-AZUL MARINHO - 013 TAM: 4"],[239,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:3-AZUL MARINHO - 013 TAM: 6"],[240,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:3-AZUL MARINHO - 013 TAM: 8"],[241,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:11-PRETO - 009 TAM: 2"],[242,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:11-PRETO - 009 TAM: 4"],[243,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:11-PRETO - 009 TAM: 6"],[244,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:11-PRETO - 009 TAM: 8"],[245,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:13-ROSA PINK - 010 TAM: 2"],[246,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:13-ROSA PINK - 010 TAM: 4"],[247,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:13-ROSA PINK - 010 TAM: 6"],[248,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:13-ROSA PINK - 010 TAM: 8"],[249,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",2,15.0,"COR:1-AMARELO - 003 TAM: U"],[250,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",2,15.0,"COR:5-AZUL TURQUESA - 012 TAM: U"],[251,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",2,15.0,"COR:8-LARANJA - 004 TAM: U"],[252,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",2,15.0,"COR:11-PRETO - 009 TAM: U"],[253,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",2,15.0,"COR:14-VERDE BANDEIRA - 015 TAM: U"],[254,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",2,15.0,"COR:16-VERMELHO - 005 TAM: U"],[255,"PROMO4094","BABADOR PROMOCIONAL LISTRAS",2,15.0,"COR:23-ROSA TAM: U"],[256,"PROMO4036","BABADOR PROMOCIAONAL LISO",4,10.9,"COR:8-LARANJA - 004 TAM: U"],[257,"PROMO4036","BABADOR PROMOCIAONAL LISO",4,10.9,"COR:10-MESCLA - 080 TAM: U"],[258,"PROMO4036","BABADOR PROMOCIAONAL LISO",4,10.9,"COR:14-VERDE BANDEIRA - 015 TAM: U"],[259,"PROMO4036","BABADOR PROMOCIAONAL LISO",4,10.9,"COR:16-VERMELHO - 005 TAM: U"],[260,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",3,44.55,"COR:8-LARANJA - 004 TAM: P"],[261,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",3,44.55,"COR:8-LARANJA - 004 TAM: M"],[262,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",3,44.55,"COR:8-LARANJA - 004 TAM: G"],[263,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",3,44.55,"COR:8-LARANJA - 004 TAM: GG"]]},{"c":"42261111496238000176550010000096801000014991","n":"9680","e":"2026-11-26","d":"13450197000102","dn":"BEBE E COR EIRELI","v":10447.01,"o":"Pedido Interno: 2186 / Pedido Cliente: Extra Colecao, Pedido Interno: 2187 / Pedido Cliente: BASICO NOVEMBRO;","s":"100","i":[[1,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:5-AZUL TURQUESA - 012 TAM: P"],[2,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:10-MESCLA - 080 TAM: P"],[3,"009","BODY MC RIBANA",2,22.53,"COR:3-AZUL MARINHO - 013 TAM: PP"],[4,"009","BODY MC RIBANA",3,22.53,"COR:3-AZUL MARINHO - 013 TAM: P"],[5,"009","BODY MC RIBANA",2,22.53,"COR:6-BRANCO - 001 TAM: PP"],[6,"009","BODY MC RIBANA",4,22.53,"COR:6-BRANCO - 001 TAM: P"],[7,"009","BODY MC RIBANA",2,22.53,"COR:6-BRANCO - 001 TAM: M"],[8,"009","BODY MC RIBANA",3,22.53,"COR:11-PRETO - 009 TAM: M"],[9,"009","BODY MC RIBANA",1,22.53,"COR:11-PRETO - 009 TAM: G"],[10,"009","BODY MC RIBANA",2,22.53,"COR:13-ROSA PINK - 010 TAM: P"],[11,"009","BODY MC RIBANA",1,22.53,"COR:13-ROSA PINK - 010 TAM: G"],[12,"009","BODY MC RIBANA",2,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[13,"009","BODY MC RIBANA",2,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[14,"009","BODY MC RIBANA",2,22.53,"COR:16-VERMELHO - 005 TAM: M"],[15,"009","BODY MC RIBANA",3,22.53,"COR:16-VERMELHO - 005 TAM: G"],[16,"009","BODY MC RIBANA",1,22.53,"COR:16-VERMELHO - 005 TAM: GG"],[17,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:3-AZUL MARINHO - 013 TAM: M"],[18,"1522","CAMISETA MC MM",2,18.73,"COR:3-AZUL MARINHO - 013 TAM: 6"],[19,"1522","CAMISETA MC MM",2,18.73,"COR:3-AZUL MARINHO - 013 TAM: 8"],[20,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[21,"1522","CAMISETA MC MM",4,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[22,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 6"],[23,"1522","CAMISETA MC MM",4,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 8"],[24,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 4"],[25,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 6"],[26,"1522","CAMISETA MC MM",3,18.73,"COR:7-CRU - 023 TAM: 4"],[27,"1522","CAMISETA MC MM",1,18.73,"COR:8-LARANJA - 004 TAM: 2"],[28,"1522","CAMISETA MC MM",5,18.73,"COR:11-PRETO - 009 TAM: 2"],[29,"1522","CAMISETA MC MM",1,18.73,"COR:11-PRETO - 009 TAM: 4"],[30,"1522","CAMISETA MC MM",6,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[31,"1522","CAMISETA MC MM",4,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[32,"1522","CAMISETA MC MM",3,18.73,"COR:16-VERMELHO - 005 TAM: 2"],[33,"1523","CAMISETA REGATA MM",1,15.5,"COR:1-AMARELO - 003 TAM: 8"],[34,"1523","CAMISETA REGATA MM",1,15.5,"COR:3-AZUL MARINHO - 013 TAM: 2"],[35,"1523","CAMISETA REGATA MM",1,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[36,"1523","CAMISETA REGATA MM",1,15.5,"COR:10-MESCLA - 080 TAM: 4"],[37,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[38,"1523","CAMISETA REGATA MM",1,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[39,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:1-AMARELO - 003 TAM: M"],[40,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: P"],[41,"2211","VESTIDO BODY MC RIBANA",6,31.06,"COR:12-ROSA CLARO - 002 TAM: M"],[42,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:16-VERMELHO - 005 TAM: PP"],[43,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:16-VERMELHO - 005 TAM: M"],[44,"2294","MACACAO ZIPER C/ PEZINHO",2,38.84,"COR:1-AMARELO - 003 TAM: P"],[45,"2294","MACACAO ZIPER C/ PEZINHO",3,38.84,"COR:3-AZUL MARINHO - 013 TAM: PP"],[46,"2294","MACACAO ZIPER C/ PEZINHO",3,38.84,"COR:6-BRANCO - 001 TAM: P"],[47,"2294","MACACAO ZIPER C/ PEZINHO",2,38.84,"COR:10-MESCLA - 080 TAM: GG"],[48,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:13-ROSA PINK - 010 TAM: P"],[49,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:14-VERDE BANDEIRA - 015 TAM: PP"],[50,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[51,"2294","MACACAO ZIPER C/ PEZINHO",2,38.84,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[52,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",3,43.2,"COR:6-BRANCO - 001 TAM: RN2"],[53,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",2,43.2,"COR:6-BRANCO - 001 TAM: RN3"],[54,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:10-MESCLA - 080 TAM: RN1"],[55,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:10-MESCLA - 080 TAM: RN2"],[56,"2505","SHORT BB FRANZIDO",1,15.23,"COR:3-AZUL MARINHO - 013 TAM: GG"],[57,"2505","SHORT BB FRANZIDO",1,15.23,"COR:16-VERMELHO - 005 TAM: G"],[58,"2505","SHORT BB FRANZIDO",3,15.23,"COR:20-ROSA CHICLETE TAM: M"],[59,"4028","BODY RN ML",2,20.94,"COR:6-BRANCO - 001 TAM: RN"],[60,"4028","BODY RN ML",1,20.94,"COR:6-BRANCO - 001 TAM: PP"],[61,"4033","LUVA RN",2,8.05,"COR:7-CRU - 023 TAM: U"],[62,"4034","GORRO RN",2,13.9,"COR:3-AZUL MARINHO - 013 TAM: U"],[63,"4034","GORRO RN",2,13.9,"COR:6-BRANCO - 001 TAM: U"],[64,"4035","SAPATINHO RN",4,10.8,"COR:6-BRANCO - 001 TAM: U"],[65,"4035","SAPATINHO RN",1,10.8,"COR:7-CRU - 023 TAM: U"],[66,"4039","CALCA RN",3,16.45,"COR:6-BRANCO - 001 TAM: PP"],[67,"6125","T-SHIRT MC MM BB",1,17.81,"COR:1-AMARELO - 003 TAM: G"],[68,"6125","T-SHIRT MC MM BB",1,17.81,"COR:3-AZUL MARINHO - 013 TAM: GG"],[69,"6125","T-SHIRT MC MM BB",2,17.81,"COR:6-BRANCO - 001 TAM: M"],[70,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: G"],[71,"6125","T-SHIRT MC MM BB",2,17.81,"COR:6-BRANCO - 001 TAM: GG"],[72,"6125","T-SHIRT MC MM BB",2,17.81,"COR:8-LARANJA - 004 TAM: GG"],[73,"6125","T-SHIRT MC MM BB",1,17.81,"COR:16-VERMELHO - 005 TAM: G"],[74,"6125","T-SHIRT MC MM BB",1,17.81,"COR:16-VERMELHO - 005 TAM: GG"],[75,"6126","CAMISETA REGATA MM BB",4,14.31,"COR:1-AMARELO - 003 TAM: M"],[76,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:6-BRANCO - 001 TAM: M"],[77,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:1-AMARELO - 003 TAM: P"],[78,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:3-AZUL MARINHO - 013 TAM: G"],[79,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: GG"],[80,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:5-AZUL TURQUESA - 012 TAM: M"],[81,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:5-AZUL TURQUESA - 012 TAM: G"],[82,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:10-MESCLA - 080 TAM: G"],[83,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:16-VERMELHO - 005 TAM: G"],[84,"6644","CAMISETA ML MM BB",2,18.85,"COR:10-MESCLA - 080 TAM: GG"],[85,"10094","SHORT INF FRANZIDO",2,17.1,"COR:20-ROSA CHICLETE TAM: 4"],[86,"021","CALCA BB COM PUNHO",2,17.3,"COR:3-AZUL MARINHO - 013 TAM: PP"],[87,"021","CALCA BB COM PUNHO",3,17.3,"COR:3-AZUL MARINHO - 013 TAM: P"],[88,"021","CALCA BB COM PUNHO",1,17.3,"COR:6-BRANCO - 001 TAM: PP"],[89,"021","CALCA BB COM PUNHO",1,17.3,"COR:6-BRANCO - 001 TAM: P"],[90,"021","CALCA BB COM PUNHO",2,17.3,"COR:11-PRETO - 009 TAM: G"],[91,"021","CALCA BB COM PUNHO",4,17.3,"COR:11-PRETO - 009 TAM: GG"],[92,"021","CALCA BB COM PUNHO",1,17.3,"COR:16-VERMELHO - 005 TAM: G"],[93,"023","CASACO DE PRESSAO BB",1,24.75,"COR:1-AMARELO - 003 TAM: PP"],[94,"023","CASACO DE PRESSAO BB",1,24.75,"COR:6-BRANCO - 001 TAM: P"],[95,"033","TAPA FRALDA BB",5,13.2,"COR:1-AMARELO - 003 TAM: P"],[96,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: P"],[97,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[98,"033","TAPA FRALDA BB",3,13.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[99,"033","TAPA FRALDA BB",2,13.2,"COR:5-AZUL TURQUESA - 012 TAM: PP"],[100,"033","TAPA FRALDA BB",2,13.2,"COR:5-AZUL TURQUESA - 012 TAM: P"],[101,"033","TAPA FRALDA BB",2,13.2,"COR:6-BRANCO - 001 TAM: PP"],[102,"033","TAPA FRALDA BB",1,13.2,"COR:6-BRANCO - 001 TAM: P"],[103,"033","TAPA FRALDA BB",3,13.2,"COR:6-BRANCO - 001 TAM: M"],[104,"033","TAPA FRALDA BB",2,13.2,"COR:11-PRETO - 009 TAM: M"],[105,"033","TAPA FRALDA BB",1,13.2,"COR:12-ROSA CLARO - 002 TAM: P"],[106,"033","TAPA FRALDA BB",1,13.2,"COR:12-ROSA CLARO - 002 TAM: G"],[107,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: P"],[108,"033","TAPA FRALDA BB",2,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[109,"033","TAPA FRALDA BB",1,13.2,"COR:16-VERMELHO - 005 TAM: P"],[110,"037","SAIA COM CALCINHA BB",1,17.48,"COR:12-ROSA CLARO - 002 TAM: G"],[111,"037","SAIA COM CALCINHA BB",1,17.48,"COR:12-ROSA CLARO - 002 TAM: GG"],[112,"054","BABADOR TRADICIONAL",5,10.38,"COR:10-MESCLA - 080 TAM: U"],[113,"054","BABADOR TRADICIONAL",1,10.38,"COR:16-VERMELHO - 005 TAM: U"],[114,"0134","TOALHA CAPUZ",3,50.5,"COR:2-AZUL CLARO  - 007 TAM: U"],[115,"0134","TOALHA CAPUZ",5,50.5,"COR:6-BRANCO - 001 TAM: U"],[116,"0222","CUEIRO RN",3,25.56,"COR:12-ROSA CLARO - 002 TAM: U"],[117,"0222","CUEIRO RN",1,25.56,"COR:13-ROSA PINK - 010 TAM: U"],[118,"1518","REGATA INF ALCINHA",2,13.89,"COR:3-AZUL MARINHO - 013 TAM: 6"],[119,"1518","REGATA INF ALCINHA",9,13.89,"COR:6-BRANCO - 001 TAM: 2"],[120,"1518","REGATA INF ALCINHA",1,13.89,"COR:6-BRANCO - 001 TAM: 4"],[121,"1518","REGATA INF ALCINHA",1,13.89,"COR:6-BRANCO - 001 TAM: 6"],[122,"1518","REGATA INF ALCINHA",3,13.89,"COR:6-BRANCO - 001 TAM: 8"],[123,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 10"],[124,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 2"],[125,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 4"],[126,"1518","REGATA INF ALCINHA",1,13.89,"COR:12-ROSA CLARO - 002 TAM: 6"],[127,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 8"],[128,"1518","REGATA INF ALCINHA",1,13.89,"COR:13-ROSA PINK - 010 TAM: 2"],[129,"1518","REGATA INF ALCINHA",1,13.89,"COR:16-VERMELHO - 005 TAM: 6"],[130,"9661","REGATA BB ALCINHA",1,11.13,"COR:1-AMARELO - 003 TAM: G"],[131,"9661","REGATA BB ALCINHA",4,11.13,"COR:13-ROSA PINK - 010 TAM: GG"],[132,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:6-BRANCO - 001 TAM: 4"],[133,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:12-ROSA CLARO - 002 TAM: 8"],[134,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:12-ROSA CLARO - 002 TAM: 10"],[135,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:13-ROSA PINK - 010 TAM: 8"],[136,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:16-VERMELHO - 005 TAM: 6"],[137,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:16-VERMELHO - 005 TAM: 8"],[138,"1941","T-SHIRT INF ML",1,22.1,"COR:6-BRANCO - 001 TAM: 6"],[139,"1941","T-SHIRT INF ML",1,22.1,"COR:11-PRETO - 009 TAM: 2"],[140,"1941","T-SHIRT INF ML",1,22.1,"COR:11-PRETO - 009 TAM: 8"],[141,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:1-AMARELO - 003 TAM: 4"],[142,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:3-AZUL MARINHO - 013 TAM: 2"],[143,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:3-AZUL MARINHO - 013 TAM: 4"],[144,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:6-BRANCO - 001 TAM: 6"],[145,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:8-LARANJA - 004 TAM: 2"],[146,"1942","T-SHIRT INF MC RIB",3,18.53,"COR:12-ROSA CLARO - 002 TAM: 4"],[147,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:16-VERMELHO - 005 TAM: 6"],[148,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:16-VERMELHO - 005 TAM: 8"],[149,"1943","REGATA INF",1,16.67,"COR:16-VERMELHO - 005 TAM: 4"],[150,"6128","SHORT INF",1,16.6,"COR:1-AMARELO - 003 TAM: 6"],[151,"6128","SHORT INF",7,16.6,"COR:3-AZUL MARINHO - 013 TAM: 2"],[152,"6128","SHORT INF",7,16.6,"COR:3-AZUL MARINHO - 013 TAM: 4"],[153,"6128","SHORT INF",3,16.6,"COR:11-PRETO - 009 TAM: 2"],[154,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 4"],[155,"6128","SHORT INF",1,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[156,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:1-AMARELO - 003 TAM: M"],[157,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:1-AMARELO - 003 TAM: G"],[158,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:13-ROSA PINK - 010 TAM: P"],[159,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:16-VERMELHO - 005 TAM: G"],[160,"11993","CALCA INF COM PUNHO",2,26.43,"COR:3-AZUL MARINHO - 013 TAM: 2"],[161,"11993","CALCA INF COM PUNHO",1,26.43,"COR:3-AZUL MARINHO - 013 TAM: 6"],[162,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[163,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[164,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[165,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[166,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:16-VERMELHO - 005 TAM: P"],[167,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:16-VERMELHO - 005 TAM: GG"],[168,"15816","PIMPAO BB MC FRANZIDO LACO",4,28.55,"COR:13-ROSA PINK - 010 TAM: M"],[169,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:13-ROSA PINK - 010 TAM: GG"],[170,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:16-VERMELHO - 005 TAM: P"],[171,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: M"],[172,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: G"],[173,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: GG"],[174,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:48-ROSA PINK/MARINHO TAM: P"],[175,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:49-VERMELHO/PRETO TAM: GG"],[176,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: P"],[177,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: M"],[178,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: G"],[179,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: GG"],[180,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",2,9.3,"COR:21-CARAMELO TAM: U"],[181,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",2,9.3,"COR:57-LARANJA ESCURO TAM: U"],[182,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",7,9.3,"COR:58-MARROM TAM: U"],[183,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",2,9.3,"COR:59-VERDE MILITAR TAM: U"],[184,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 2"],[185,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 4"],[186,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",3,61.25,"COR:27-OFF WHITE TAM: 6"],[187,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",1,61.25,"COR:27-OFF WHITE TAM: 10"],[188,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 6"],[189,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 8"],[190,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 2"],[191,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 4"],[192,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",1,60.74,"COR:27-OFF WHITE TAM: 6"],[193,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 2"],[194,"16079","SHORT INF VITORIA REGIA",2,48.32,"COR:27-OFF WHITE TAM: 4"],[195,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 8"],[196,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 10"],[197,"16082","JARDINEIRA SAIA BB VITORIA REGIA",1,54.6,"COR:27-OFF WHITE TAM: M"],[198,"16082","JARDINEIRA SAIA BB VITORIA REGIA",1,54.6,"COR:27-OFF WHITE TAM: G"],[199,"16082","JARDINEIRA SAIA BB VITORIA REGIA",3,54.6,"COR:27-OFF WHITE TAM: GG"],[200,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",3,57.7,"COR:27-OFF WHITE TAM: P"],[201,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",3,57.7,"COR:27-OFF WHITE TAM: M"],[202,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",4,57.7,"COR:27-OFF WHITE TAM: GG"],[203,"16085","VESTIDO BODY MC VITORIA REGIA",2,55.72,"COR:27-OFF WHITE TAM: PP"],[204,"16085","VESTIDO BODY MC VITORIA REGIA",3,55.72,"COR:27-OFF WHITE TAM: P"],[205,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: GG"],[206,"16122","LEGGING INFANTIL COTTON",1,21.05,"COR:3-AZUL MARINHO - 013 TAM: 10"],[207,"16122","LEGGING INFANTIL COTTON",1,21.05,"COR:11-PRETO - 009 TAM: 10"],[208,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:3-AZUL MARINHO - 013 TAM: 4"],[209,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:3-AZUL MARINHO - 013 TAM: 6"],[210,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:11-PRETO - 009 TAM: 2"],[211,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 2"],[212,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 4"],[213,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 6"],[214,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 8"],[215,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 6"],[216,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 8"],[217,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 10"],[218,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:16-VERMELHO - 005 TAM: GG"],[219,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:16-VERMELHO - 005 TAM: 10"],[220,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:20-ROSA CHICLETE TAM: GG"],[221,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:20-ROSA CHICLETE TAM: 4"],[222,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:20-ROSA CHICLETE TAM: 10"]]},{"c":"42261111496238000176550010000096811000015006","n":"9681","e":"2026-11-26","d":"16621638000180","dn":"CURUPIRA INDUSTRIA E COMERCIO DE VESTURIO INFANTIL LTDA","v":12162.3,"o":"Pedido Interno: 2188 / Pedido Cliente: Extra Colecao, Pedido Interno: 2189 / Pedido Cliente: BASICO NOVEMBRO;","s":"100","i":[[1,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:5-AZUL TURQUESA - 012 TAM: P"],[2,"007","BODY SEM MANGA RIBANA",1,18.86,"COR:5-AZUL TURQUESA - 012 TAM: M"],[3,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:6-BRANCO - 001 TAM: G"],[4,"009","BODY MC RIBANA",4,22.53,"COR:6-BRANCO - 001 TAM: P"],[5,"009","BODY MC RIBANA",1,22.53,"COR:6-BRANCO - 001 TAM: M"],[6,"009","BODY MC RIBANA",1,22.53,"COR:6-BRANCO - 001 TAM: G"],[7,"009","BODY MC RIBANA",4,22.53,"COR:6-BRANCO - 001 TAM: GG"],[8,"009","BODY MC RIBANA",1,22.53,"COR:8-LARANJA - 004 TAM: G"],[9,"009","BODY MC RIBANA",1,22.53,"COR:11-PRETO - 009 TAM: M"],[10,"009","BODY MC RIBANA",1,22.53,"COR:11-PRETO - 009 TAM: G"],[11,"009","BODY MC RIBANA",4,22.53,"COR:12-ROSA CLARO - 002 TAM: M"],[12,"009","BODY MC RIBANA",3,22.53,"COR:12-ROSA CLARO - 002 TAM: GG"],[13,"009","BODY MC RIBANA",4,22.53,"COR:13-ROSA PINK - 010 TAM: M"],[14,"009","BODY MC RIBANA",2,22.53,"COR:13-ROSA PINK - 010 TAM: GG"],[15,"009","BODY MC RIBANA",5,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[16,"009","BODY MC RIBANA",2,22.53,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[17,"009","BODY MC RIBANA",1,22.53,"COR:16-VERMELHO - 005 TAM: M"],[18,"009","BODY MC RIBANA",2,22.53,"COR:16-VERMELHO - 005 TAM: G"],[19,"009","BODY MC RIBANA",4,22.53,"COR:16-VERMELHO - 005 TAM: GG"],[20,"1521","T-SHIRT ML MM",1,22.7,"COR:11-PRETO - 009 TAM: 8"],[21,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 2"],[22,"1522","CAMISETA MC MM",3,18.73,"COR:1-AMARELO - 003 TAM: 10"],[23,"1522","CAMISETA MC MM",2,18.73,"COR:3-AZUL MARINHO - 013 TAM: 8"],[24,"1522","CAMISETA MC MM",3,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 8"],[25,"1522","CAMISETA MC MM",3,18.73,"COR:6-BRANCO - 001 TAM: 2"],[26,"1522","CAMISETA MC MM",4,18.73,"COR:6-BRANCO - 001 TAM: 8"],[27,"1522","CAMISETA MC MM",1,18.73,"COR:7-CRU - 023 TAM: 2"],[28,"1522","CAMISETA MC MM",3,18.73,"COR:11-PRETO - 009 TAM: 2"],[29,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 4"],[30,"1522","CAMISETA MC MM",3,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[31,"1522","CAMISETA MC MM",3,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[32,"1522","CAMISETA MC MM",1,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[33,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[34,"1522","CAMISETA MC MM",4,18.73,"COR:16-VERMELHO - 005 TAM: 2"],[35,"1522","CAMISETA MC MM",6,18.73,"COR:16-VERMELHO - 005 TAM: 4"],[36,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 6"],[37,"1522","CAMISETA MC MM",8,18.73,"COR:16-VERMELHO - 005 TAM: 10"],[38,"1523","CAMISETA REGATA MM",1,15.5,"COR:3-AZUL MARINHO - 013 TAM: 2"],[39,"1523","CAMISETA REGATA MM",2,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[40,"1523","CAMISETA REGATA MM",3,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 8"],[41,"1523","CAMISETA REGATA MM",2,15.5,"COR:10-MESCLA - 080 TAM: 2"],[42,"1523","CAMISETA REGATA MM",1,15.5,"COR:10-MESCLA - 080 TAM: 4"],[43,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[44,"1523","CAMISETA REGATA MM",1,15.5,"COR:16-VERMELHO - 005 TAM: 6"],[45,"386","BODY MC ABERTO RIBANA",1,28.86,"COR:16-VERMELHO - 005 TAM: PP"],[46,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: P"],[47,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:13-ROSA PINK - 010 TAM: M"],[48,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:16-VERMELHO - 005 TAM: PP"],[49,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:16-VERMELHO - 005 TAM: P"],[50,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:3-AZUL MARINHO - 013 TAM: PP"],[51,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:6-BRANCO - 001 TAM: RN2"],[52,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",2,43.2,"COR:6-BRANCO - 001 TAM: RN3"],[53,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:10-MESCLA - 080 TAM: RN2"],[54,"2505","SHORT BB FRANZIDO",4,15.23,"COR:16-VERMELHO - 005 TAM: GG"],[55,"2505","SHORT BB FRANZIDO",1,15.23,"COR:20-ROSA CHICLETE TAM: G"],[56,"4028","BODY RN ML",1,20.94,"COR:6-BRANCO - 001 TAM: RN"],[57,"4034","GORRO RN",2,13.9,"COR:3-AZUL MARINHO - 013 TAM: U"],[58,"4034","GORRO RN",4,13.9,"COR:6-BRANCO - 001 TAM: U"],[59,"4034","GORRO RN",2,13.9,"COR:7-CRU - 023 TAM: U"],[60,"4035","SAPATINHO RN",2,10.8,"COR:7-CRU - 023 TAM: U"],[61,"6125","T-SHIRT MC MM BB",1,17.81,"COR:3-AZUL MARINHO - 013 TAM: GG"],[62,"6125","T-SHIRT MC MM BB",3,17.81,"COR:6-BRANCO - 001 TAM: M"],[63,"6125","T-SHIRT MC MM BB",7,17.81,"COR:6-BRANCO - 001 TAM: GG"],[64,"6125","T-SHIRT MC MM BB",5,17.81,"COR:8-LARANJA - 004 TAM: GG"],[65,"6125","T-SHIRT MC MM BB",2,17.81,"COR:10-MESCLA - 080 TAM: M"],[66,"6125","T-SHIRT MC MM BB",2,17.81,"COR:16-VERMELHO - 005 TAM: G"],[67,"6125","T-SHIRT MC MM BB",3,17.81,"COR:16-VERMELHO - 005 TAM: GG"],[68,"6126","CAMISETA REGATA MM BB",1,14.31,"COR:16-VERMELHO - 005 TAM: GG"],[69,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:3-AZUL MARINHO - 013 TAM: G"],[70,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:3-AZUL MARINHO - 013 TAM: GG"],[71,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:5-AZUL TURQUESA - 012 TAM: G"],[72,"6129","PIMPAO REGATA BB MM",4,24.09,"COR:5-AZUL TURQUESA - 012 TAM: GG"],[73,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:10-MESCLA - 080 TAM: G"],[74,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:11-PRETO - 009 TAM: GG"],[75,"6129","PIMPAO REGATA BB MM",6,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[76,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:16-VERMELHO - 005 TAM: G"],[77,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:16-VERMELHO - 005 TAM: GG"],[78,"6644","CAMISETA ML MM BB",1,18.85,"COR:10-MESCLA - 080 TAM: GG"],[79,"10094","SHORT INF FRANZIDO",1,17.1,"COR:3-AZUL MARINHO - 013 TAM: 4"],[80,"10094","SHORT INF FRANZIDO",1,17.1,"COR:20-ROSA CHICLETE TAM: 4"],[81,"021","CALCA BB COM PUNHO",1,17.3,"COR:3-AZUL MARINHO - 013 TAM: GG"],[82,"021","CALCA BB COM PUNHO",5,17.3,"COR:11-PRETO - 009 TAM: GG"],[83,"021","CALCA BB COM PUNHO",2,17.3,"COR:12-ROSA CLARO - 002 TAM: P"],[84,"021","CALCA BB COM PUNHO",1,17.3,"COR:12-ROSA CLARO - 002 TAM: G"],[85,"021","CALCA BB COM PUNHO",1,17.3,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[86,"023","CASACO DE PRESSAO BB",1,24.75,"COR:3-AZUL MARINHO - 013 TAM: P"],[87,"023","CASACO DE PRESSAO BB",1,24.75,"COR:6-BRANCO - 001 TAM: PP"],[88,"033","TAPA FRALDA BB",2,13.2,"COR:1-AMARELO - 003 TAM: P"],[89,"033","TAPA FRALDA BB",1,13.2,"COR:1-AMARELO - 003 TAM: GG"],[90,"033","TAPA FRALDA BB",1,13.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[91,"033","TAPA FRALDA BB",1,13.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[92,"033","TAPA FRALDA BB",1,13.2,"COR:6-BRANCO - 001 TAM: P"],[93,"033","TAPA FRALDA BB",3,13.2,"COR:6-BRANCO - 001 TAM: G"],[94,"033","TAPA FRALDA BB",2,13.2,"COR:11-PRETO - 009 TAM: G"],[95,"033","TAPA FRALDA BB",2,13.2,"COR:12-ROSA CLARO - 002 TAM: PP"],[96,"033","TAPA FRALDA BB",6,13.2,"COR:12-ROSA CLARO - 002 TAM: M"],[97,"035","SHORT BB",4,14.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[98,"035","SHORT BB",2,14.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[99,"037","SAIA COM CALCINHA BB",1,17.48,"COR:11-PRETO - 009 TAM: M"],[100,"037","SAIA COM CALCINHA BB",2,17.48,"COR:11-PRETO - 009 TAM: G"],[101,"037","SAIA COM CALCINHA BB",2,17.48,"COR:12-ROSA CLARO - 002 TAM: G"],[102,"037","SAIA COM CALCINHA BB",4,17.48,"COR:13-ROSA PINK - 010 TAM: G"],[103,"054","BABADOR TRADICIONAL",1,10.38,"COR:10-MESCLA - 080 TAM: U"],[104,"054","BABADOR TRADICIONAL",3,10.38,"COR:16-VERMELHO - 005 TAM: U"],[105,"0134","TOALHA CAPUZ",1,50.5,"COR:2-AZUL CLARO  - 007 TAM: U"],[106,"0134","TOALHA CAPUZ",1,50.5,"COR:6-BRANCO - 001 TAM: U"],[107,"0222","CUEIRO RN",1,25.56,"COR:12-ROSA CLARO - 002 TAM: U"],[108,"1518","REGATA INF ALCINHA",2,13.89,"COR:3-AZUL MARINHO - 013 TAM: 4"],[109,"1518","REGATA INF ALCINHA",5,13.89,"COR:6-BRANCO - 001 TAM: 2"],[110,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 4"],[111,"1518","REGATA INF ALCINHA",1,13.89,"COR:6-BRANCO - 001 TAM: 6"],[112,"1518","REGATA INF ALCINHA",1,13.89,"COR:6-BRANCO - 001 TAM: 8"],[113,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 10"],[114,"1518","REGATA INF ALCINHA",4,13.89,"COR:12-ROSA CLARO - 002 TAM: 2"],[115,"1518","REGATA INF ALCINHA",1,13.89,"COR:12-ROSA CLARO - 002 TAM: 4"],[116,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 6"],[117,"1518","REGATA INF ALCINHA",6,13.89,"COR:13-ROSA PINK - 010 TAM: 2"],[118,"1518","REGATA INF ALCINHA",4,13.89,"COR:13-ROSA PINK - 010 TAM: 8"],[119,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 2"],[120,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 4"],[121,"1518","REGATA INF ALCINHA",1,13.89,"COR:16-VERMELHO - 005 TAM: 6"],[122,"1518","REGATA INF ALCINHA",1,13.89,"COR:16-VERMELHO - 005 TAM: 8"],[123,"9661","REGATA BB ALCINHA",1,11.13,"COR:8-LARANJA - 004 TAM: G"],[124,"9661","REGATA BB ALCINHA",3,11.13,"COR:13-ROSA PINK - 010 TAM: GG"],[125,"1884","CASACO DE PRESSAO INF",3,34.83,"COR:13-ROSA PINK - 010 TAM: 8"],[126,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:16-VERMELHO - 005 TAM: 2"],[127,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:16-VERMELHO - 005 TAM: 8"],[128,"1941","T-SHIRT INF ML",1,22.1,"COR:6-BRANCO - 001 TAM: 6"],[129,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:1-AMARELO - 003 TAM: 4"],[130,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:6-BRANCO - 001 TAM: 8"],[131,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:11-PRETO - 009 TAM: 6"],[132,"1942","T-SHIRT INF MC RIB",2,18.53,"COR:12-ROSA CLARO - 002 TAM: 4"],[133,"1942","T-SHIRT INF MC RIB",2,18.53,"COR:12-ROSA CLARO - 002 TAM: 8"],[134,"1942","T-SHIRT INF MC RIB",2,18.53,"COR:16-VERMELHO - 005 TAM: 4"],[135,"1942","T-SHIRT INF MC RIB",3,18.53,"COR:16-VERMELHO - 005 TAM: 6"],[136,"1943","REGATA INF",3,16.67,"COR:6-BRANCO - 001 TAM: 4"],[137,"1943","REGATA INF",1,16.67,"COR:11-PRETO - 009 TAM: 4"],[138,"1943","REGATA INF",1,16.67,"COR:16-VERMELHO - 005 TAM: 4"],[139,"6128","SHORT INF",1,16.6,"COR:3-AZUL MARINHO - 013 TAM: 2"],[140,"6128","SHORT INF",5,16.6,"COR:3-AZUL MARINHO - 013 TAM: 4"],[141,"6128","SHORT INF",1,16.6,"COR:6-BRANCO - 001 TAM: 6"],[142,"6128","SHORT INF",2,16.6,"COR:11-PRETO - 009 TAM: 4"],[143,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[144,"6128","SHORT INF",5,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[145,"6128","SHORT INF",1,16.6,"COR:16-VERMELHO - 005 TAM: 2"],[146,"10128","VESTIDO BODY BB ALCA",2,29.07,"COR:12-ROSA CLARO - 002 TAM: M"],[147,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:13-ROSA PINK - 010 TAM: P"],[148,"10128","VESTIDO BODY BB ALCA",1,29.07,"COR:13-ROSA PINK - 010 TAM: GG"],[149,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[150,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[151,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[152,"15749","PIMPAO BB MC RIBANA",3,33.2,"COR:16-VERMELHO - 005 TAM: GG"],[153,"15814","VESTIDO INF S/MANGA TRICOLOR",2,26.56,"COR:45-AMARELO/LARANJA/VERMELHO TAM: GG"],[154,"15814","VESTIDO INF S/MANGA TRICOLOR",1,26.56,"COR:45-AMARELO/LARANJA/VERMELHO TAM: 2"],[155,"15815","VESTIDO INF MC TRICOLOR",3,34.9,"COR:46-ROSA/PINK/MARINHO TAM: 8"],[156,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:16-VERMELHO - 005 TAM: P"],[157,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:16-VERMELHO - 005 TAM: G"],[158,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:20-ROSA CHICLETE TAM: P"],[159,"15816","PIMPAO BB MC FRANZIDO LACO",4,28.55,"COR:20-ROSA CHICLETE TAM: M"],[160,"15816","PIMPAO BB MC FRANZIDO LACO",3,28.55,"COR:20-ROSA CHICLETE TAM: GG"],[161,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: P"],[162,"15760","MACAQUINHO COM FILETE",5,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: M"],[163,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: G"],[164,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: GG"],[165,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:49-VERMELHO/PRETO TAM: M"],[166,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:49-VERMELHO/PRETO TAM: G"],[167,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:49-VERMELHO/PRETO TAM: GG"],[168,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: P"],[169,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: M"],[170,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: G"],[171,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: GG"],[172,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",4,9.3,"COR:21-CARAMELO TAM: U"],[173,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",1,9.3,"COR:56-BORDO TAM: U"],[174,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",6,9.3,"COR:58-MARROM TAM: U"],[175,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",5,61.25,"COR:27-OFF WHITE TAM: 2"],[176,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",5,61.25,"COR:27-OFF WHITE TAM: 4"],[177,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 6"],[178,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",1,61.25,"COR:27-OFF WHITE TAM: 8"],[179,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",1,61.25,"COR:27-OFF WHITE TAM: 10"],[180,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 4"],[181,"16075","VESTIDO INF SM BBDO VITORIA REGIA",2,47.2,"COR:27-OFF WHITE TAM: 6"],[182,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 8"],[183,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",3,60.74,"COR:27-OFF WHITE TAM: 2"],[184,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 4"],[185,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 2"],[186,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 4"],[187,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 8"],[188,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 10"],[189,"16082","JARDINEIRA SAIA BB VITORIA REGIA",2,54.6,"COR:27-OFF WHITE TAM: M"],[190,"16082","JARDINEIRA SAIA BB VITORIA REGIA",2,54.6,"COR:27-OFF WHITE TAM: G"],[191,"16082","JARDINEIRA SAIA BB VITORIA REGIA",3,54.6,"COR:27-OFF WHITE TAM: GG"],[192,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: P"],[193,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: M"],[194,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",2,57.7,"COR:27-OFF WHITE TAM: G"],[195,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",4,57.7,"COR:27-OFF WHITE TAM: GG"],[196,"16085","VESTIDO BODY MC VITORIA REGIA",3,55.72,"COR:27-OFF WHITE TAM: PP"],[197,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: P"],[198,"16085","VESTIDO BODY MC VITORIA REGIA",1,55.72,"COR:27-OFF WHITE TAM: M"],[199,"16085","VESTIDO BODY MC VITORIA REGIA",5,55.72,"COR:27-OFF WHITE TAM: GG"],[200,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:11-PRETO - 009 TAM: 4"],[201,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 2"],[202,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 4"],[203,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 6"],[204,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 8"],[205,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 6"],[206,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:1-AMARELO - 003 TAM: 8"],[207,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 10"],[208,"16196","SAIA INF RECORTES LISA",4,31.3,"COR:16-VERMELHO - 005 TAM: GG"],[209,"16196","SAIA INF RECORTES LISA",4,31.3,"COR:16-VERMELHO - 005 TAM: 8"],[210,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:16-VERMELHO - 005 TAM: 10"],[211,"16196","SAIA INF RECORTES LISA",5,31.3,"COR:20-ROSA CHICLETE TAM: GG"],[212,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:20-ROSA CHICLETE TAM: 4"],[213,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:20-ROSA CHICLETE TAM: 10"],[214,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",3,44.55,"COR:8-LARANJA - 004 TAM: P"],[215,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",2,44.55,"COR:8-LARANJA - 004 TAM: M"],[216,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",2,44.55,"COR:8-LARANJA - 004 TAM: G"],[217,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",2,44.55,"COR:8-LARANJA - 004 TAM: GG"],[218,"16427","T-SHIRT MC - LOBO GUARA",4,33.92,"COR:8-LARANJA - 004 TAM: 2"],[219,"16427","T-SHIRT MC - LOBO GUARA",5,33.92,"COR:8-LARANJA - 004 TAM: 4"],[220,"16427","T-SHIRT MC - LOBO GUARA",4,33.92,"COR:8-LARANJA - 004 TAM: 6"],[221,"16427","T-SHIRT MC - LOBO GUARA",3,33.92,"COR:8-LARANJA - 004 TAM: 8"],[222,"16427","T-SHIRT MC - LOBO GUARA",2,33.92,"COR:8-LARANJA - 004 TAM: 10"]]},{"c":"42261111496238000176550010000096821000015011","n":"9682","e":"2026-11-26","d":"26344922000100","dn":"R S LADEIRA DA COSTA","v":9511.07,"o":"Pedido Interno: 2190 / Pedido Cliente: Extra Colecao, Pedido Interno: 2191 / Pedido Cliente: BASICO NOVEMBRO;","s":"100","i":[[1,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:5-AZUL TURQUESA - 012 TAM: P"],[2,"007","BODY SEM MANGA RIBANA",2,18.86,"COR:6-BRANCO - 001 TAM: G"],[3,"009","BODY MC RIBANA",1,22.53,"COR:1-AMARELO - 003 TAM: PP"],[4,"009","BODY MC RIBANA",1,22.53,"COR:1-AMARELO - 003 TAM: GG"],[5,"009","BODY MC RIBANA",2,22.53,"COR:3-AZUL MARINHO - 013 TAM: P"],[6,"009","BODY MC RIBANA",4,22.53,"COR:6-BRANCO - 001 TAM: PP"],[7,"009","BODY MC RIBANA",3,22.53,"COR:6-BRANCO - 001 TAM: P"],[8,"009","BODY MC RIBANA",2,22.53,"COR:6-BRANCO - 001 TAM: G"],[9,"009","BODY MC RIBANA",3,22.53,"COR:6-BRANCO - 001 TAM: GG"],[10,"009","BODY MC RIBANA",1,22.53,"COR:10-MESCLA - 080 TAM: M"],[11,"009","BODY MC RIBANA",2,22.53,"COR:11-PRETO - 009 TAM: M"],[12,"009","BODY MC RIBANA",3,22.53,"COR:12-ROSA CLARO - 002 TAM: M"],[13,"009","BODY MC RIBANA",2,22.53,"COR:13-ROSA PINK - 010 TAM: P"],[14,"009","BODY MC RIBANA",2,22.53,"COR:16-VERMELHO - 005 TAM: P"],[15,"009","BODY MC RIBANA",1,22.53,"COR:16-VERMELHO - 005 TAM: M"],[16,"009","BODY MC RIBANA",1,22.53,"COR:16-VERMELHO - 005 TAM: GG"],[17,"011","BODY ML RIBANA",1,23.86,"COR:6-BRANCO - 001 TAM: P"],[18,"011","BODY ML RIBANA",1,23.86,"COR:11-PRETO - 009 TAM: P"],[19,"1522","CAMISETA MC MM",2,18.73,"COR:1-AMARELO - 003 TAM: 2"],[20,"1522","CAMISETA MC MM",1,18.73,"COR:1-AMARELO - 003 TAM: 4"],[21,"1522","CAMISETA MC MM",3,18.73,"COR:1-AMARELO - 003 TAM: 6"],[22,"1522","CAMISETA MC MM",2,18.73,"COR:3-AZUL MARINHO - 013 TAM: 6"],[23,"1522","CAMISETA MC MM",1,18.73,"COR:3-AZUL MARINHO - 013 TAM: 8"],[24,"1522","CAMISETA MC MM",3,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[25,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 8"],[26,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 4"],[27,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 6"],[28,"1522","CAMISETA MC MM",1,18.73,"COR:7-CRU - 023 TAM: 4"],[29,"1522","CAMISETA MC MM",4,18.73,"COR:8-LARANJA - 004 TAM: 2"],[30,"1522","CAMISETA MC MM",1,18.73,"COR:8-LARANJA - 004 TAM: 8"],[31,"1522","CAMISETA MC MM",1,18.73,"COR:11-PRETO - 009 TAM: 4"],[32,"1522","CAMISETA MC MM",1,18.73,"COR:11-PRETO - 009 TAM: 8"],[33,"1522","CAMISETA MC MM",1,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[34,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 2"],[35,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 4"],[36,"1522","CAMISETA MC MM",1,18.73,"COR:16-VERMELHO - 005 TAM: 6"],[37,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 10"],[38,"1523","CAMISETA REGATA MM",3,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[39,"1523","CAMISETA REGATA MM",1,15.5,"COR:10-MESCLA - 080 TAM: 4"],[40,"1523","CAMISETA REGATA MM",1,15.5,"COR:16-VERMELHO - 005 TAM: 6"],[41,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: M"],[42,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:13-ROSA PINK - 010 TAM: M"],[43,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:16-VERMELHO - 005 TAM: PP"],[44,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:16-VERMELHO - 005 TAM: P"],[45,"2294","MACACAO ZIPER C/ PEZINHO",2,38.84,"COR:1-AMARELO - 003 TAM: P"],[46,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:10-MESCLA - 080 TAM: GG"],[47,"2294","MACACAO ZIPER C/ PEZINHO",2,38.84,"COR:14-VERDE BANDEIRA - 015 TAM: PP"],[48,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[49,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:6-BRANCO - 001 TAM: RN2"],[50,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",5,43.2,"COR:6-BRANCO - 001 TAM: RN3"],[51,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",2,43.2,"COR:10-MESCLA - 080 TAM: RN1"],[52,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:10-MESCLA - 080 TAM: RN2"],[53,"2505","SHORT BB FRANZIDO",1,15.23,"COR:16-VERMELHO - 005 TAM: G"],[54,"2505","SHORT BB FRANZIDO",3,15.23,"COR:20-ROSA CHICLETE TAM: M"],[55,"4032","BODY MC RN",1,24.63,"COR:6-BRANCO - 001 TAM: RN"],[56,"4034","GORRO RN",3,13.9,"COR:6-BRANCO - 001 TAM: U"],[57,"4035","SAPATINHO RN",7,10.8,"COR:7-CRU - 023 TAM: U"],[58,"6125","T-SHIRT MC MM BB",1,17.81,"COR:1-AMARELO - 003 TAM: GG"],[59,"6125","T-SHIRT MC MM BB",2,17.81,"COR:3-AZUL MARINHO - 013 TAM: GG"],[60,"6125","T-SHIRT MC MM BB",2,17.81,"COR:5-AZUL TURQUESA - 012 TAM: G"],[61,"6125","T-SHIRT MC MM BB",2,17.81,"COR:6-BRANCO - 001 TAM: M"],[62,"6125","T-SHIRT MC MM BB",2,17.81,"COR:6-BRANCO - 001 TAM: G"],[63,"6125","T-SHIRT MC MM BB",5,17.81,"COR:6-BRANCO - 001 TAM: GG"],[64,"6125","T-SHIRT MC MM BB",1,17.81,"COR:8-LARANJA - 004 TAM: GG"],[65,"6125","T-SHIRT MC MM BB",1,17.81,"COR:10-MESCLA - 080 TAM: M"],[66,"6125","T-SHIRT MC MM BB",2,17.81,"COR:11-PRETO - 009 TAM: GG"],[67,"6125","T-SHIRT MC MM BB",1,17.81,"COR:16-VERMELHO - 005 TAM: M"],[68,"6125","T-SHIRT MC MM BB",3,17.81,"COR:16-VERMELHO - 005 TAM: G"],[69,"6125","T-SHIRT MC MM BB",3,17.81,"COR:16-VERMELHO - 005 TAM: GG"],[70,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:1-AMARELO - 003 TAM: G"],[71,"6126","CAMISETA REGATA MM BB",1,14.31,"COR:6-BRANCO - 001 TAM: M"],[72,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: P"],[73,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: G"],[74,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:3-AZUL MARINHO - 013 TAM: GG"],[75,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:5-AZUL TURQUESA - 012 TAM: M"],[76,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:5-AZUL TURQUESA - 012 TAM: G"],[77,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:5-AZUL TURQUESA - 012 TAM: GG"],[78,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:10-MESCLA - 080 TAM: G"],[79,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: G"],[80,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[81,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:16-VERMELHO - 005 TAM: GG"],[82,"6644","CAMISETA ML MM BB",1,18.85,"COR:10-MESCLA - 080 TAM: GG"],[83,"10094","SHORT INF FRANZIDO",1,17.1,"COR:3-AZUL MARINHO - 013 TAM: 4"],[84,"10094","SHORT INF FRANZIDO",4,17.1,"COR:8-LARANJA - 004 TAM: 2"],[85,"10094","SHORT INF FRANZIDO",1,17.1,"COR:8-LARANJA - 004 TAM: 4"],[86,"021","CALCA BB COM PUNHO",1,17.3,"COR:6-BRANCO - 001 TAM: PP"],[87,"021","CALCA BB COM PUNHO",3,17.3,"COR:6-BRANCO - 001 TAM: P"],[88,"021","CALCA BB COM PUNHO",1,17.3,"COR:11-PRETO - 009 TAM: GG"],[89,"033","TAPA FRALDA BB",3,13.2,"COR:1-AMARELO - 003 TAM: P"],[90,"033","TAPA FRALDA BB",1,13.2,"COR:1-AMARELO - 003 TAM: GG"],[91,"033","TAPA FRALDA BB",1,13.2,"COR:3-AZUL MARINHO - 013 TAM: P"],[92,"033","TAPA FRALDA BB",2,13.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[93,"033","TAPA FRALDA BB",1,13.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[94,"033","TAPA FRALDA BB",1,13.2,"COR:5-AZUL TURQUESA - 012 TAM: M"],[95,"033","TAPA FRALDA BB",1,13.2,"COR:6-BRANCO - 001 TAM: M"],[96,"033","TAPA FRALDA BB",1,13.2,"COR:6-BRANCO - 001 TAM: GG"],[97,"033","TAPA FRALDA BB",1,13.2,"COR:11-PRETO - 009 TAM: P"],[98,"033","TAPA FRALDA BB",1,13.2,"COR:11-PRETO - 009 TAM: M"],[99,"033","TAPA FRALDA BB",1,13.2,"COR:12-ROSA CLARO - 002 TAM: PP"],[100,"033","TAPA FRALDA BB",2,13.2,"COR:12-ROSA CLARO - 002 TAM: M"],[101,"033","TAPA FRALDA BB",1,13.2,"COR:16-VERMELHO - 005 TAM: P"],[102,"035","SHORT BB",1,14.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[103,"035","SHORT BB",2,14.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[104,"037","SAIA COM CALCINHA BB",1,17.48,"COR:11-PRETO - 009 TAM: M"],[105,"037","SAIA COM CALCINHA BB",1,17.48,"COR:11-PRETO - 009 TAM: G"],[106,"054","BABADOR TRADICIONAL",2,10.38,"COR:10-MESCLA - 080 TAM: U"],[107,"054","BABADOR TRADICIONAL",2,10.38,"COR:11-PRETO - 009 TAM: U"],[108,"054","BABADOR TRADICIONAL",1,10.38,"COR:16-VERMELHO - 005 TAM: U"],[109,"0134","TOALHA CAPUZ",2,50.5,"COR:2-AZUL CLARO  - 007 TAM: U"],[110,"0134","TOALHA CAPUZ",1,50.5,"COR:10-MESCLA - 080 TAM: U"],[111,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 2"],[112,"1518","REGATA INF ALCINHA",5,13.89,"COR:6-BRANCO - 001 TAM: 4"],[113,"1518","REGATA INF ALCINHA",1,13.89,"COR:6-BRANCO - 001 TAM: 6"],[114,"1518","REGATA INF ALCINHA",1,13.89,"COR:6-BRANCO - 001 TAM: 8"],[115,"1518","REGATA INF ALCINHA",1,13.89,"COR:12-ROSA CLARO - 002 TAM: 2"],[116,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 4"],[117,"1518","REGATA INF ALCINHA",1,13.89,"COR:12-ROSA CLARO - 002 TAM: 6"],[118,"1518","REGATA INF ALCINHA",1,13.89,"COR:12-ROSA CLARO - 002 TAM: 8"],[119,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 8"],[120,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 4"],[121,"1518","REGATA INF ALCINHA",4,13.89,"COR:16-VERMELHO - 005 TAM: 6"],[122,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 8"],[123,"9661","REGATA BB ALCINHA",1,11.13,"COR:8-LARANJA - 004 TAM: G"],[124,"9661","REGATA BB ALCINHA",2,11.13,"COR:13-ROSA PINK - 010 TAM: GG"],[125,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:12-ROSA CLARO - 002 TAM: 8"],[126,"1884","CASACO DE PRESSAO INF",2,34.83,"COR:13-ROSA PINK - 010 TAM: 8"],[127,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:16-VERMELHO - 005 TAM: 2"],[128,"1884","CASACO DE PRESSAO INF",1,34.83,"COR:16-VERMELHO - 005 TAM: 8"],[129,"1941","T-SHIRT INF ML",1,22.1,"COR:11-PRETO - 009 TAM: 2"],[130,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:1-AMARELO - 003 TAM: 2"],[131,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:1-AMARELO - 003 TAM: 8"],[132,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:3-AZUL MARINHO - 013 TAM: 4"],[133,"1942","T-SHIRT INF MC RIB",2,18.53,"COR:6-BRANCO - 001 TAM: 6"],[134,"1942","T-SHIRT INF MC RIB",3,18.53,"COR:8-LARANJA - 004 TAM: 2"],[135,"1942","T-SHIRT INF MC RIB",3,18.53,"COR:8-LARANJA - 004 TAM: 6"],[136,"1942","T-SHIRT INF MC RIB",2,18.53,"COR:12-ROSA CLARO - 002 TAM: 4"],[137,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:12-ROSA CLARO - 002 TAM: 8"],[138,"1942","T-SHIRT INF MC RIB",2,18.53,"COR:16-VERMELHO - 005 TAM: 4"],[139,"1943","REGATA INF",1,16.67,"COR:11-PRETO - 009 TAM: 4"],[140,"6128","SHORT INF",3,16.6,"COR:3-AZUL MARINHO - 013 TAM: 2"],[141,"6128","SHORT INF",5,16.6,"COR:3-AZUL MARINHO - 013 TAM: 4"],[142,"6128","SHORT INF",1,16.6,"COR:6-BRANCO - 001 TAM: 4"],[143,"6128","SHORT INF",1,16.6,"COR:11-PRETO - 009 TAM: 2"],[144,"6128","SHORT INF",7,16.6,"COR:11-PRETO - 009 TAM: 4"],[145,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[146,"6128","SHORT INF",3,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[147,"10128","VESTIDO BODY BB ALCA",3,29.07,"COR:12-ROSA CLARO - 002 TAM: G"],[148,"10128","VESTIDO BODY BB ALCA",2,29.07,"COR:13-ROSA PINK - 010 TAM: GG"],[149,"11993","CALCA INF COM PUNHO",1,26.43,"COR:6-BRANCO - 001 TAM: 2"],[150,"11993","CALCA INF COM PUNHO",1,26.43,"COR:6-BRANCO - 001 TAM: 6"],[151,"11993","CALCA INF COM PUNHO",1,26.43,"COR:11-PRETO - 009 TAM: 4"],[152,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:3-AZUL MARINHO - 013 TAM: GG"],[153,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[154,"15749","PIMPAO BB MC RIBANA",2,33.2,"COR:16-VERMELHO - 005 TAM: P"],[155,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:16-VERMELHO - 005 TAM: G"],[156,"15749","PIMPAO BB MC RIBANA",3,33.2,"COR:16-VERMELHO - 005 TAM: GG"],[157,"15751","PIJAMA CANELADO INF ML",1,38.45,"COR:6-BRANCO - 001 TAM: 2"],[158,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:16-VERMELHO - 005 TAM: P"],[159,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:20-ROSA CHICLETE TAM: P"],[160,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:20-ROSA CHICLETE TAM: M"],[161,"15816","PIMPAO BB MC FRANZIDO LACO",2,28.55,"COR:20-ROSA CHICLETE TAM: GG"],[162,"15760","MACAQUINHO COM FILETE",6,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: P"],[163,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: M"],[164,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:48-ROSA PINK/MARINHO TAM: P"],[165,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:49-VERMELHO/PRETO TAM: G"],[166,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: P"],[167,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: M"],[168,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: G"],[169,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:71-ROSA CLARO/ROSA PINK TAM: GG"],[170,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",1,9.3,"COR:21-CARAMELO TAM: U"],[171,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",1,9.3,"COR:56-BORDO TAM: U"],[172,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",1,9.3,"COR:57-LARANJA ESCURO TAM: U"],[173,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",2,9.3,"COR:58-MARROM TAM: U"],[174,"15975","BABADOR PROMOCIONAL (SALDO DE MEIA MALHA)",2,9.3,"COR:59-VERDE MILITAR TAM: U"],[175,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 2"],[176,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 4"],[177,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",4,61.25,"COR:27-OFF WHITE TAM: 6"],[178,"16072","VESTIDO INF MC AMARRACAO VITORIA REGIA",1,61.25,"COR:27-OFF WHITE TAM: 8"],[179,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 4"],[180,"16075","VESTIDO INF SM BBDO VITORIA REGIA",2,47.2,"COR:27-OFF WHITE TAM: 6"],[181,"16075","VESTIDO INF SM BBDO VITORIA REGIA",1,47.2,"COR:27-OFF WHITE TAM: 8"],[182,"16077","JADINEIRA SAIA INF LISA VITORIA REGIA",2,60.74,"COR:27-OFF WHITE TAM: 2"],[183,"16079","SHORT INF VITORIA REGIA",2,48.32,"COR:27-OFF WHITE TAM: 2"],[184,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 4"],[185,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 6"],[186,"16079","SHORT INF VITORIA REGIA",1,48.32,"COR:27-OFF WHITE TAM: 10"],[187,"16082","JARDINEIRA SAIA BB VITORIA REGIA",1,54.6,"COR:27-OFF WHITE TAM: M"],[188,"16082","JARDINEIRA SAIA BB VITORIA REGIA",3,54.6,"COR:27-OFF WHITE TAM: GG"],[189,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",3,57.7,"COR:27-OFF WHITE TAM: P"],[190,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",1,57.7,"COR:27-OFF WHITE TAM: M"],[191,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",1,57.7,"COR:27-OFF WHITE TAM: G"],[192,"16084","PIMPAO BB MC FRANZ VITORIA REGIA",4,57.7,"COR:27-OFF WHITE TAM: GG"],[193,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: PP"],[194,"16085","VESTIDO BODY MC VITORIA REGIA",4,55.72,"COR:27-OFF WHITE TAM: P"],[195,"16085","VESTIDO BODY MC VITORIA REGIA",1,55.72,"COR:27-OFF WHITE TAM: M"],[196,"16085","VESTIDO BODY MC VITORIA REGIA",5,55.72,"COR:27-OFF WHITE TAM: GG"],[197,"16122","LEGGING INFANTIL COTTON",2,21.05,"COR:3-AZUL MARINHO - 013 TAM: 10"],[198,"16122","LEGGING INFANTIL COTTON",2,21.05,"COR:11-PRETO - 009 TAM: 10"],[199,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:3-AZUL MARINHO - 013 TAM: 2"],[200,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:3-AZUL MARINHO - 013 TAM: 6"],[201,"16123","BERMUDA CICLISTA INFANTIL",2,14.23,"COR:11-PRETO - 009 TAM: 2"],[202,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 2"],[203,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 4"],[204,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 6"],[205,"16123","BERMUDA CICLISTA INFANTIL",1,14.23,"COR:13-ROSA PINK - 010 TAM: 8"],[206,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: GG"],[207,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:1-AMARELO - 003 TAM: 6"],[208,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:1-AMARELO - 003 TAM: 8"],[209,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:1-AMARELO - 003 TAM: 10"],[210,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:16-VERMELHO - 005 TAM: GG"],[211,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:16-VERMELHO - 005 TAM: 8"],[212,"16196","SAIA INF RECORTES LISA",1,31.3,"COR:16-VERMELHO - 005 TAM: 10"],[213,"16196","SAIA INF RECORTES LISA",2,31.3,"COR:20-ROSA CHICLETE TAM: GG"]]},{"c":"42261211496238000176550010000096851000015041","n":"9685","e":"2026-12-03","d":"54860349000122","dn":"CANTINHO DO MANOELZINHO E RITINHA COMERCIO DE VESTUARIO LTDA","v":757.76,"o":"Pedido Interno: 2178 / Pedido Cliente: Extra Boto;","s":"100","i":[[1,"16051","BATA INF MC RECORTES BOTO COR DE ROSA",2,43.68,"COR:16-VERMELHO - 005 TAM: 2"],[2,"16051","BATA INF MC RECORTES BOTO COR DE ROSA",4,43.68,"COR:16-VERMELHO - 005 TAM: 4"],[3,"16051","BATA INF MC RECORTES BOTO COR DE ROSA",4,43.68,"COR:16-VERMELHO - 005 TAM: 6"],[4,"16051","BATA INF MC RECORTES BOTO COR DE ROSA",2,43.68,"COR:16-VERMELHO - 005 TAM: 8"],[5,"16059","VESTIDO BODY MC BOTO COR DE ROSA",1,58.4,"COR:16-VERMELHO - 005 TAM: M"],[6,"16059","VESTIDO BODY MC BOTO COR DE ROSA",1,58.4,"COR:16-VERMELHO - 005 TAM: G"],[7,"16059","VESTIDO BODY MC BOTO COR DE ROSA",2,58.4,"COR:16-VERMELHO - 005 TAM: GG"]]},{"c":"42261211496238000176550010000096861000015057","n":"9686","e":"2026-12-04","d":"21139988000144","dn":"UNIVERSO DA CRIANCA COMERCIO DE ARTIGOS INFANTIS LTDA","v":14791.76,"o":"Pedido Interno: 2193 / Pedido Cliente: extra, Pedido Interno: 2194 / Pedido Cliente: Extra Lobo, Pedido Interno: 2195 / Pedido Cliente: BASICO DEZEMBRO, Pedido Interno: 2196 / Pedido Cliente: Extra Natal;","s":"100","i":[[1,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:2-AZUL CLARO  - 007 TAM: M"],[2,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:2-AZUL CLARO  - 007 TAM: GG"],[3,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:3-AZUL MARINHO - 013 TAM: PP"],[4,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:7-CRU - 023 TAM: GG"],[5,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:10-MESCLA - 080 TAM: PP"],[6,"013","MACACAO ABERTO RIBANA",1,36.44,"COR:10-MESCLA - 080 TAM: GG"],[7,"1522","CAMISETA MC MM",3,18.73,"COR:1-AMARELO - 003 TAM: 4"],[8,"1522","CAMISETA MC MM",3,18.73,"COR:1-AMARELO - 003 TAM: 6"],[9,"1522","CAMISETA MC MM",4,18.73,"COR:1-AMARELO - 003 TAM: 10"],[10,"1522","CAMISETA MC MM",3,18.73,"COR:3-AZUL MARINHO - 013 TAM: 2"],[11,"1522","CAMISETA MC MM",2,18.73,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[12,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 2"],[13,"1522","CAMISETA MC MM",2,18.73,"COR:6-BRANCO - 001 TAM: 4"],[14,"1522","CAMISETA MC MM",9,18.73,"COR:6-BRANCO - 001 TAM: 6"],[15,"1522","CAMISETA MC MM",11,18.73,"COR:6-BRANCO - 001 TAM: 8"],[16,"1522","CAMISETA MC MM",1,18.73,"COR:6-BRANCO - 001 TAM: 10"],[17,"1522","CAMISETA MC MM",4,18.73,"COR:8-LARANJA - 004 TAM: 8"],[18,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 4"],[19,"1522","CAMISETA MC MM",4,18.73,"COR:11-PRETO - 009 TAM: 6"],[20,"1522","CAMISETA MC MM",2,18.73,"COR:11-PRETO - 009 TAM: 8"],[21,"1522","CAMISETA MC MM",4,18.73,"COR:11-PRETO - 009 TAM: 10"],[22,"1522","CAMISETA MC MM",1,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[23,"1522","CAMISETA MC MM",2,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 8"],[24,"1522","CAMISETA MC MM",1,18.73,"COR:14-VERDE BANDEIRA - 015 TAM: 10"],[25,"1522","CAMISETA MC MM",2,18.73,"COR:16-VERMELHO - 005 TAM: 4"],[26,"1522","CAMISETA MC MM",5,18.73,"COR:16-VERMELHO - 005 TAM: 6"],[27,"1522","CAMISETA MC MM",4,18.73,"COR:16-VERMELHO - 005 TAM: 8"],[28,"1522","CAMISETA MC MM",3,18.73,"COR:16-VERMELHO - 005 TAM: 10"],[29,"1523","CAMISETA REGATA MM",2,15.5,"COR:1-AMARELO - 003 TAM: 2"],[30,"1523","CAMISETA REGATA MM",4,15.5,"COR:3-AZUL MARINHO - 013 TAM: 2"],[31,"1523","CAMISETA REGATA MM",1,15.5,"COR:3-AZUL MARINHO - 013 TAM: 4"],[32,"1523","CAMISETA REGATA MM",1,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 2"],[33,"1523","CAMISETA REGATA MM",1,15.5,"COR:5-AZUL TURQUESA - 012 TAM: 4"],[34,"1523","CAMISETA REGATA MM",2,15.5,"COR:6-BRANCO - 001 TAM: 2"],[35,"1523","CAMISETA REGATA MM",2,15.5,"COR:6-BRANCO - 001 TAM: 4"],[36,"1523","CAMISETA REGATA MM",1,15.5,"COR:8-LARANJA - 004 TAM: 2"],[37,"1523","CAMISETA REGATA MM",1,15.5,"COR:8-LARANJA - 004 TAM: 4"],[38,"1523","CAMISETA REGATA MM",1,15.5,"COR:8-LARANJA - 004 TAM: 10"],[39,"1523","CAMISETA REGATA MM",1,15.5,"COR:11-PRETO - 009 TAM: 2"],[40,"1523","CAMISETA REGATA MM",1,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 2"],[41,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 4"],[42,"1523","CAMISETA REGATA MM",2,15.5,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[43,"1523","CAMISETA REGATA MM",4,15.5,"COR:16-VERMELHO - 005 TAM: 2"],[44,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:1-AMARELO - 003 TAM: G"],[45,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:6-BRANCO - 001 TAM: P"],[46,"2211","VESTIDO BODY MC RIBANA",3,31.06,"COR:6-BRANCO - 001 TAM: M"],[47,"2211","VESTIDO BODY MC RIBANA",3,31.06,"COR:12-ROSA CLARO - 002 TAM: P"],[48,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:12-ROSA CLARO - 002 TAM: GG"],[49,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:13-ROSA PINK - 010 TAM: M"],[50,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:13-ROSA PINK - 010 TAM: GG"],[51,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[52,"2211","VESTIDO BODY MC RIBANA",1,31.06,"COR:16-VERMELHO - 005 TAM: PP"],[53,"2211","VESTIDO BODY MC RIBANA",2,31.06,"COR:16-VERMELHO - 005 TAM: P"],[54,"2294","MACACAO ZIPER C/ PEZINHO",3,38.84,"COR:1-AMARELO - 003 TAM: G"],[55,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:1-AMARELO - 003 TAM: GG"],[56,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:10-MESCLA - 080 TAM: P"],[57,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:10-MESCLA - 080 TAM: G"],[58,"2294","MACACAO ZIPER C/ PEZINHO",1,38.84,"COR:14-VERDE BANDEIRA - 015 TAM: PP"],[59,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:6-BRANCO - 001 TAM: RN3"],[60,"2325","KIT BODY KIMONO ML+ CALCA PE REVERSIVEL",1,43.2,"COR:10-MESCLA - 080 TAM: RN2"],[61,"4031","MACACAO RN",1,38.12,"COR:1-AMARELO - 003 TAM: RN"],[62,"4031","MACACAO RN",2,38.12,"COR:2-AZUL CLARO  - 007 TAM: PP"],[63,"4031","MACACAO RN",1,38.12,"COR:6-BRANCO - 001 TAM: PP"],[64,"4031","MACACAO RN",3,38.12,"COR:7-CRU - 023 TAM: RN"],[65,"4031","MACACAO RN",1,38.12,"COR:16-VERMELHO - 005 TAM: RN"],[66,"4033","LUVA RN",2,8.05,"COR:7-CRU - 023 TAM: U"],[67,"4034","GORRO RN",3,13.9,"COR:7-CRU - 023 TAM: U"],[68,"6125","T-SHIRT MC MM BB",2,17.81,"COR:3-AZUL MARINHO - 013 TAM: GG"],[69,"6125","T-SHIRT MC MM BB",2,17.81,"COR:6-BRANCO - 001 TAM: M"],[70,"6125","T-SHIRT MC MM BB",4,17.81,"COR:6-BRANCO - 001 TAM: G"],[71,"6125","T-SHIRT MC MM BB",2,17.81,"COR:6-BRANCO - 001 TAM: GG"],[72,"6125","T-SHIRT MC MM BB",2,17.81,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[73,"6125","T-SHIRT MC MM BB",1,17.81,"COR:16-VERMELHO - 005 TAM: M"],[74,"6125","T-SHIRT MC MM BB",2,17.81,"COR:16-VERMELHO - 005 TAM: GG"],[75,"6126","CAMISETA REGATA MM BB",1,14.31,"COR:1-AMARELO - 003 TAM: M"],[76,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:1-AMARELO - 003 TAM: G"],[77,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:3-AZUL MARINHO - 013 TAM: G"],[78,"6126","CAMISETA REGATA MM BB",3,14.31,"COR:3-AZUL MARINHO - 013 TAM: GG"],[79,"6126","CAMISETA REGATA MM BB",5,14.31,"COR:6-BRANCO - 001 TAM: M"],[80,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:6-BRANCO - 001 TAM: G"],[81,"6126","CAMISETA REGATA MM BB",1,14.31,"COR:6-BRANCO - 001 TAM: GG"],[82,"6126","CAMISETA REGATA MM BB",2,14.31,"COR:8-LARANJA - 004 TAM: GG"],[83,"6126","CAMISETA REGATA MM BB",4,14.31,"COR:16-VERMELHO - 005 TAM: G"],[84,"6126","CAMISETA REGATA MM BB",5,14.31,"COR:16-VERMELHO - 005 TAM: GG"],[85,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:1-AMARELO - 003 TAM: P"],[86,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:1-AMARELO - 003 TAM: G"],[87,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:3-AZUL MARINHO - 013 TAM: M"],[88,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:5-AZUL TURQUESA - 012 TAM: P"],[89,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:5-AZUL TURQUESA - 012 TAM: M"],[90,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:5-AZUL TURQUESA - 012 TAM: GG"],[91,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:6-BRANCO - 001 TAM: P"],[92,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:6-BRANCO - 001 TAM: M"],[93,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:6-BRANCO - 001 TAM: G"],[94,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:6-BRANCO - 001 TAM: GG"],[95,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:8-LARANJA - 004 TAM: P"],[96,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:8-LARANJA - 004 TAM: G"],[97,"6129","PIMPAO REGATA BB MM",1,24.09,"COR:8-LARANJA - 004 TAM: GG"],[98,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[99,"6129","PIMPAO REGATA BB MM",4,24.09,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[100,"6129","PIMPAO REGATA BB MM",3,24.09,"COR:16-VERMELHO - 005 TAM: P"],[101,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:16-VERMELHO - 005 TAM: M"],[102,"6129","PIMPAO REGATA BB MM",2,24.09,"COR:16-VERMELHO - 005 TAM: G"],[103,"7863","REGATA INF MM",1,10.8,"COR:3-AZUL MARINHO - 013 TAM: 2"],[104,"7863","REGATA INF MM",1,10.8,"COR:3-AZUL MARINHO - 013 TAM: 6"],[105,"7863","REGATA INF MM",1,10.8,"COR:11-PRETO - 009 TAM: 4"],[106,"13481","BODY BB MC PRESENTES",2,43.64,"COR:16-VERMELHO - 005 TAM: P"],[107,"13510","VESTIDO INF SM PESCOCO GIRAFA",5,49.0,"COR:1-AMARELO - 003 TAM: 2"],[108,"13510","VESTIDO INF SM PESCOCO GIRAFA",2,49.0,"COR:1-AMARELO - 003 TAM: 4"],[109,"13510","VESTIDO INF SM PESCOCO GIRAFA",4,49.0,"COR:1-AMARELO - 003 TAM: 6"],[110,"021","CALCA BB COM PUNHO",1,17.3,"COR:12-ROSA CLARO - 002 TAM: PP"],[111,"033","TAPA FRALDA BB",1,13.2,"COR:1-AMARELO - 003 TAM: P"],[112,"033","TAPA FRALDA BB",1,13.2,"COR:3-AZUL MARINHO - 013 TAM: M"],[113,"033","TAPA FRALDA BB",3,13.2,"COR:6-BRANCO - 001 TAM: P"],[114,"033","TAPA FRALDA BB",1,13.2,"COR:6-BRANCO - 001 TAM: G"],[115,"033","TAPA FRALDA BB",1,13.2,"COR:8-LARANJA - 004 TAM: P"],[116,"033","TAPA FRALDA BB",3,13.2,"COR:8-LARANJA - 004 TAM: M"],[117,"033","TAPA FRALDA BB",1,13.2,"COR:11-PRETO - 009 TAM: P"],[118,"033","TAPA FRALDA BB",1,13.2,"COR:12-ROSA CLARO - 002 TAM: GG"],[119,"033","TAPA FRALDA BB",2,13.2,"COR:13-ROSA PINK - 010 TAM: PP"],[120,"033","TAPA FRALDA BB",4,13.2,"COR:13-ROSA PINK - 010 TAM: P"],[121,"033","TAPA FRALDA BB",1,13.2,"COR:13-ROSA PINK - 010 TAM: M"],[122,"033","TAPA FRALDA BB",1,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: PP"],[123,"033","TAPA FRALDA BB",1,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[124,"033","TAPA FRALDA BB",3,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: M"],[125,"033","TAPA FRALDA BB",1,13.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[126,"033","TAPA FRALDA BB",3,13.2,"COR:16-VERMELHO - 005 TAM: G"],[127,"033","TAPA FRALDA BB",1,13.2,"COR:16-VERMELHO - 005 TAM: GG"],[128,"0134","TOALHA CAPUZ",2,50.5,"COR:10-MESCLA - 080 TAM: U"],[129,"1518","REGATA INF ALCINHA",3,13.89,"COR:1-AMARELO - 003 TAM: 4"],[130,"1518","REGATA INF ALCINHA",1,13.89,"COR:1-AMARELO - 003 TAM: 6"],[131,"1518","REGATA INF ALCINHA",1,13.89,"COR:1-AMARELO - 003 TAM: 10"],[132,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 2"],[133,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 4"],[134,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 6"],[135,"1518","REGATA INF ALCINHA",2,13.89,"COR:6-BRANCO - 001 TAM: 8"],[136,"1518","REGATA INF ALCINHA",1,13.89,"COR:6-BRANCO - 001 TAM: 10"],[137,"1518","REGATA INF ALCINHA",3,13.89,"COR:8-LARANJA - 004 TAM: 2"],[138,"1518","REGATA INF ALCINHA",3,13.89,"COR:8-LARANJA - 004 TAM: 6"],[139,"1518","REGATA INF ALCINHA",2,13.89,"COR:8-LARANJA - 004 TAM: 10"],[140,"1518","REGATA INF ALCINHA",1,13.89,"COR:11-PRETO - 009 TAM: 2"],[141,"1518","REGATA INF ALCINHA",2,13.89,"COR:11-PRETO - 009 TAM: 10"],[142,"1518","REGATA INF ALCINHA",4,13.89,"COR:12-ROSA CLARO - 002 TAM: 2"],[143,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 4"],[144,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 6"],[145,"1518","REGATA INF ALCINHA",2,13.89,"COR:12-ROSA CLARO - 002 TAM: 8"],[146,"1518","REGATA INF ALCINHA",3,13.89,"COR:12-ROSA CLARO - 002 TAM: 10"],[147,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 2"],[148,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 4"],[149,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 6"],[150,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 8"],[151,"1518","REGATA INF ALCINHA",2,13.89,"COR:13-ROSA PINK - 010 TAM: 10"],[152,"1518","REGATA INF ALCINHA",2,13.89,"COR:16-VERMELHO - 005 TAM: 2"],[153,"1518","REGATA INF ALCINHA",3,13.89,"COR:16-VERMELHO - 005 TAM: 6"],[154,"1518","REGATA INF ALCINHA",4,13.89,"COR:16-VERMELHO - 005 TAM: 10"],[155,"9661","REGATA BB ALCINHA",1,11.13,"COR:6-BRANCO - 001 TAM: M"],[156,"9661","REGATA BB ALCINHA",4,11.13,"COR:6-BRANCO - 001 TAM: GG"],[157,"9661","REGATA BB ALCINHA",1,11.13,"COR:8-LARANJA - 004 TAM: M"],[158,"9661","REGATA BB ALCINHA",2,11.13,"COR:8-LARANJA - 004 TAM: G"],[159,"9661","REGATA BB ALCINHA",2,11.13,"COR:16-VERMELHO - 005 TAM: M"],[160,"9661","REGATA BB ALCINHA",2,11.13,"COR:16-VERMELHO - 005 TAM: G"],[161,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:6-BRANCO - 001 TAM: 6"],[162,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:8-LARANJA - 004 TAM: 6"],[163,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:8-LARANJA - 004 TAM: 8"],[164,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:11-PRETO - 009 TAM: 6"],[165,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:13-ROSA PINK - 010 TAM: 6"],[166,"1942","T-SHIRT INF MC RIB",1,18.53,"COR:16-VERMELHO - 005 TAM: 2"],[167,"1943","REGATA INF",1,16.67,"COR:6-BRANCO - 001 TAM: 2"],[168,"1943","REGATA INF",1,16.67,"COR:6-BRANCO - 001 TAM: 4"],[169,"6128","SHORT INF",2,16.6,"COR:14-VERDE BANDEIRA - 015 TAM: 6"],[170,"6128","SHORT INF",1,16.6,"COR:16-VERMELHO - 005 TAM: 6"],[171,"11993","CALCA INF COM PUNHO",1,26.43,"COR:1-AMARELO - 003 TAM: 8"],[172,"11993","CALCA INF COM PUNHO",1,26.43,"COR:3-AZUL MARINHO - 013 TAM: 2"],[173,"11993","CALCA INF COM PUNHO",2,26.43,"COR:3-AZUL MARINHO - 013 TAM: 4"],[174,"11993","CALCA INF COM PUNHO",1,26.43,"COR:3-AZUL MARINHO - 013 TAM: 6"],[175,"11993","CALCA INF COM PUNHO",1,26.43,"COR:6-BRANCO - 001 TAM: 2"],[176,"11993","CALCA INF COM PUNHO",1,26.43,"COR:6-BRANCO - 001 TAM: 8"],[177,"11993","CALCA INF COM PUNHO",1,26.43,"COR:11-PRETO - 009 TAM: 2"],[178,"11993","CALCA INF COM PUNHO",1,26.43,"COR:16-VERMELHO - 005 TAM: 4"],[179,"11993","CALCA INF COM PUNHO",1,26.43,"COR:16-VERMELHO - 005 TAM: 8"],[180,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:1-AMARELO - 003 TAM: P"],[181,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:1-AMARELO - 003 TAM: M"],[182,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:1-AMARELO - 003 TAM: G"],[183,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:1-AMARELO - 003 TAM: GG"],[184,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:3-AZUL MARINHO - 013 TAM: M"],[185,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:3-AZUL MARINHO - 013 TAM: G"],[186,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:11-PRETO - 009 TAM: M"],[187,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: P"],[188,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: M"],[189,"15749","PIMPAO BB MC RIBANA",1,33.2,"COR:14-VERDE BANDEIRA - 015 TAM: GG"],[190,"15718","VESTIDO INF MC GODE TULIPAS",4,45.65,"COR:27-OFF WHITE TAM: 2"],[191,"15718","VESTIDO INF MC GODE TULIPAS",6,45.65,"COR:27-OFF WHITE TAM: 4"],[192,"15721","MACACAO RN ELEFANTES",9,49.7,"COR:27-OFF WHITE TAM: PP"],[193,"15725","CUEIRO RN ELEFANTES",7,41.2,"COR:27-OFF WHITE TAM: U"],[194,"15814","VESTIDO INF S/MANGA TRICOLOR",1,26.56,"COR:45-AMARELO/LARANJA/VERMELHO TAM: 8"],[195,"15815","VESTIDO INF MC TRICOLOR",1,34.9,"COR:46-ROSA/PINK/MARINHO TAM: 2"],[196,"15815","VESTIDO INF MC TRICOLOR",1,34.9,"COR:46-ROSA/PINK/MARINHO TAM: 4"],[197,"15815","VESTIDO INF MC TRICOLOR",1,34.9,"COR:46-ROSA/PINK/MARINHO TAM: 8"],[198,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:1-AMARELO - 003 TAM: M"],[199,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:1-AMARELO - 003 TAM: G"],[200,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:1-AMARELO - 003 TAM: GG"],[201,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:16-VERMELHO - 005 TAM: P"],[202,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:16-VERMELHO - 005 TAM: G"],[203,"15816","PIMPAO BB MC FRANZIDO LACO",1,28.55,"COR:16-VERMELHO - 005 TAM: GG"],[204,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: P"],[205,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: M"],[206,"15760","MACAQUINHO COM FILETE",3,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: G"],[207,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:47-AZUL MARINHO/VERMELHO TAM: GG"],[208,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:48-ROSA PINK/MARINHO TAM: P"],[209,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:48-ROSA PINK/MARINHO TAM: M"],[210,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:48-ROSA PINK/MARINHO TAM: G"],[211,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:48-ROSA PINK/MARINHO TAM: GG"],[212,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:49-VERMELHO/PRETO TAM: P"],[213,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:49-VERMELHO/PRETO TAM: M"],[214,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:49-VERMELHO/PRETO TAM: G"],[215,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:49-VERMELHO/PRETO TAM: GG"],[216,"15760","MACAQUINHO COM FILETE",1,24.94,"COR:52-AMARELO/LARANJA TAM: P"],[217,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:52-AMARELO/LARANJA TAM: M"],[218,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:52-AMARELO/LARANJA TAM: G"],[219,"15760","MACAQUINHO COM FILETE",2,24.94,"COR:52-AMARELO/LARANJA TAM: GG"],[220,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:1-AMARELO - 003 TAM: 6"],[221,"16196","SAIA INF RECORTES LISA",3,31.3,"COR:1-AMARELO - 003 TAM: 8"],[222,"4094","BABADOR - LISTRAS",2,15.0,"COR:1-AMARELO - 003 TAM: U"],[223,"4094","BABADOR - LISTRAS",2,15.0,"COR:5-AZUL TURQUESA - 012 TAM: U"],[224,"4094","BABADOR - LISTRAS",2,15.0,"COR:8-LARANJA - 004 TAM: U"],[225,"4094","BABADOR - LISTRAS",1,15.0,"COR:11-PRETO - 009 TAM: U"],[226,"4094","BABADOR - LISTRAS",2,15.0,"COR:14-VERDE BANDEIRA - 015 TAM: U"],[227,"4094","BABADOR - LISTRAS",2,15.0,"COR:16-VERMELHO - 005 TAM: U"],[228,"4094","BABADOR - LISTRAS",2,15.0,"COR:23-ROSA TAM: U"],[229,"4093","BABADOR - POA",2,15.0,"COR:1-AMARELO - 003 TAM: U"],[230,"4093","BABADOR - POA",2,15.0,"COR:3-AZUL MARINHO - 013 TAM: U"],[231,"4093","BABADOR - POA",2,15.0,"COR:8-LARANJA - 004 TAM: U"],[232,"4093","BABADOR - POA",2,15.0,"COR:13-ROSA PINK - 010 TAM: U"],[233,"4093","BABADOR - POA",2,15.0,"COR:14-VERDE BANDEIRA - 015 TAM: U"],[234,"4093","BABADOR - POA",2,15.0,"COR:16-VERMELHO - 005 TAM: U"],[235,"16364","PIMPAO MC BOLSO - LOBO GUARA",2,61.9,"COR:27-OFF WHITE TAM: P"],[236,"16364","PIMPAO MC BOLSO - LOBO GUARA",2,61.9,"COR:27-OFF WHITE TAM: M"],[237,"16364","PIMPAO MC BOLSO - LOBO GUARA",2,61.9,"COR:27-OFF WHITE TAM: G"],[238,"16364","PIMPAO MC BOLSO - LOBO GUARA",2,61.9,"COR:27-OFF WHITE TAM: GG"],[239,"16364","PIMPAO MC BOLSO - LOBO GUARA",3,61.9,"COR:42-VERDE TAM: P"],[240,"16364","PIMPAO MC BOLSO - LOBO GUARA",3,61.9,"COR:42-VERDE TAM: M"],[241,"16364","PIMPAO MC BOLSO - LOBO GUARA",2,61.9,"COR:42-VERDE TAM: G"],[242,"16419","VESTIDO S/MANGA - IPES",2,38.3,"COR:27-OFF WHITE TAM: GG"],[243,"16419","VESTIDO S/MANGA - IPES",3,38.3,"COR:27-OFF WHITE TAM: 2"],[244,"16419","VESTIDO S/MANGA - IPES",2,38.3,"COR:27-OFF WHITE TAM: 4"],[245,"16419","VESTIDO S/MANGA - IPES",2,38.3,"COR:27-OFF WHITE TAM: 6"],[246,"16419","VESTIDO S/MANGA - IPES",1,38.3,"COR:27-OFF WHITE TAM: 8"],[247,"16301","BODY VESTIDO MC - IPES",2,57.52,"COR:27-OFF WHITE TAM: P"],[248,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: M"],[249,"16301","BODY VESTIDO MC - IPES",3,57.52,"COR:27-OFF WHITE TAM: G"],[250,"16301","BODY VESTIDO MC - IPES",4,57.52,"COR:27-OFF WHITE TAM: GG"],[251,"16294","VESTIDO INF. MC - IPES",3,53.6,"COR:1-AMARELO - 003 TAM: 4"],[252,"12398","T-SHIRT INFANTIL - NATAL",2,32.26,"COR:16-VERMELHO - 005 TAM: 2"],[253,"12398","T-SHIRT INFANTIL - NATAL",3,32.26,"COR:16-VERMELHO - 005 TAM: 4"],[254,"12398","T-SHIRT INFANTIL - NATAL",3,32.26,"COR:16-VERMELHO - 005 TAM: 6"],[255,"12394","PIMPAO BEBE MC - PINHEIROS",2,58.0,"COR:16-VERMELHO - 005 TAM: P"],[256,"12394","PIMPAO BEBE MC - PINHEIROS",2,58.0,"COR:16-VERMELHO - 005 TAM: G"],[257,"12394","PIMPAO BEBE MC - PINHEIROS",3,58.0,"COR:16-VERMELHO - 005 TAM: GG"],[258,"16044","PIMPAO MC MENINO - LISTRAS",2,53.8,"COR:16-VERMELHO - 005 TAM: P"],[259,"16044","PIMPAO MC MENINO - LISTRAS",2,53.8,"COR:16-VERMELHO - 005 TAM: M"],[260,"16044","PIMPAO MC MENINO - LISTRAS",3,53.8,"COR:16-VERMELHO - 005 TAM: G"],[261,"16044","PIMPAO MC MENINO - LISTRAS",4,53.8,"COR:16-VERMELHO - 005 TAM: GG"],[262,"16044","PIMPAO MC MENINO - LISTRAS",2,53.8,"COR:42-VERDE TAM: P"],[263,"16044","PIMPAO MC MENINO - LISTRAS",2,53.8,"COR:42-VERDE TAM: M"],[264,"16044","PIMPAO MC MENINO - LISTRAS",3,53.8,"COR:42-VERDE TAM: G"],[265,"16044","PIMPAO MC MENINO - LISTRAS",4,53.8,"COR:42-VERDE TAM: GG"],[266,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",2,44.55,"COR:8-LARANJA - 004 TAM: P"],[267,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",2,44.55,"COR:8-LARANJA - 004 TAM: M"],[268,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",2,44.55,"COR:8-LARANJA - 004 TAM: G"],[269,"16422","PIMPAO MC - TAMANDUA FORMIGA - LOBO GUARA",2,44.55,"COR:8-LARANJA - 004 TAM: GG"]]}];

// ===== 94_v231.gs =====
// v2.31 (07/12/2026) — conferência da nota por referência, salvar e continuar depois, nota a caminho segura a transferência
// pela regra do giro, e o histórico mais leve. Pedido do Raphael em 07/12 ("pode ir fazendo então") à lista de 9 itens.
var FOTOS_RESP_ = true; // v2.31: false nas respostas do painel que não são a carga (a página guarda a lista de fotos que já tem)

// =====================================================================================================================
// CONFERÊNCIA DA NOTA POR REFERÊNCIA (palavras dele, 07/12: "na hora que ela abre uma nota fiscal, tem que aparecer todas as
// referências que fazem parte daquela nota fiscal. E aí ela consegue escolher a que ela vai contar naquele momento")
// =====================================================================================================================
// v2.31.1 (07/12/2026) — a conferência da nota passa a ser feita igual à contagem de estoque. Palavras dele, 07/12: "eu falei
// que era obrigatório fazer a bipagem porra" e "isso tem que ser exatamente o que é feito na contagem de estoque".
// Cada referência da nota é contada como na aba Contar: passo 1 pela peça (sem bipar), passo 2 bipagem de cada etiqueta, e o
// que não bate volta para uma recontagem só daqueles tamanhos (uma rodada); persistindo, registra assim e separa a peça para
// trocar a etiqueta. A contagem é cega, como na loja: a página não mostra a quantidade da nota. A lista do que contar é o
// cadastro da referência (todas as cores e tamanhos, como a contagem da referência inteira), então a peça da referência que
// não está na nota é contada e bipada junto. Peça de referência que não está na nota: bipada na lista, abre a contagem dela.
// Só envia com todas as referências da nota registradas (as duas contagens feitas). Etiqueta de outro produto bipada fica
// registrada, como na contagem. Não há o passo das vendas: mercadoria sem entrada no sistema não foi vendida.
function chaveConf_(i) { return i.sku || ('?' + i.ref + '|' + i.cor + '|' + i.tamanho); }
var SQL_GRADE_REFS = "SELECT sku, ltrim(referencia, '0') AS ref, coalesce(descricao, '') AS descricao, coalesce(cor, '') AS cor, coalesce(tamanho, '') AS tamanho, count(*) OVER () AS tot\n" +
  "FROM produtos WHERE ltrim(referencia, '0') IN ({{REFS}}) QUALIFY row_number() OVER (PARTITION BY sku) = 1";
// A lista do que contar em cada referência: o cadastro inteiro da referência, mais o item da nota que não está nele.
function gradeConfRefs_(refs, n) {
  var g = {}, rs = refs.map(function (r) { return String(r).replace(/^0+/, ''); }).filter(String);
  rs.forEach(function (r) { g[r] = []; });
  if (rs.length) consulta_(SQL_GRADE_REFS, { REFS: rs.map(sqlTxt_).join(', ') }).forEach(function (x) {
    var r = String(x.ref); if (g[r]) g[r].push({ k: String(x.sku), sku: String(x.sku), ref: r, descricao: String(x.descricao), cor: String(x.cor), tamanho: String(x.tamanho) });
  });
  rs.forEach(function (r) {
    // item da nota que não está no cadastro da referência (ou sem o nosso código) também entra na lista, com a cor da nota
    if (n) n.itens.forEach(function (i) { var k = chaveConf_(i); if (String(i.ref).replace(/^0+/, '') == r && !g[r].some(function (l) { return l.k == k; })) g[r].push({ k: k, sku: i.sku || '', ref: r, descricao: i.descricao, cor: i.cor, tamanho: i.tamanho, semCodigo: !i.sku }); });
    g[r].sort(function (a, b) { var x = a.cor + '|' + ordTam_(a.tamanho), y = b.cor + '|' + ordTam_(b.tamanho); return x < y ? -1 : x > y ? 1 : 0; });
  });
  return g;
}
function refsNota_(n) { var o = []; n.itens.forEach(function (i) { var r = String(i.ref).replace(/^0+/, ''); if (o.indexOf(r) < 0) o.push(r); }); return o; }
// Página: a lista do que contar das referências da nota, ou da referência de um código bipado que não está na nota.
function confGrade_(f, b) {
  var P = params_(); notasLigado_(P);
  if (!lojaComNotas_(f, P)) throw new Error('conferência de nota não está liberada para esta loja'); // v2.32.5: e Salvador
  var num = String(b.nota || '').replace(/\D/g, '').replace(/^0+/, '');
  var n = (notasAChegar_(f, P) || []).filter(function (x) { return String(x.numero).replace(/^0+/, '') == num; })[0];
  if (!n) throw new Error('a nota ' + num + ' não está a chegar para esta loja (pode já ter entrada no sistema)');
  if (b.codigo) {
    var p = produto_(b.codigo);
    if (!p.achou) return { achou: false };
    var r = String(p.ref).replace(/^0+/, '');
    return { achou: true, ref: r, naNota: refsNota_(n).indexOf(r) >= 0, grade: gradeConfRefs_([r], n) };
  }
  return { grade: gradeConfRefs_(refsNota_(n), n) };
}
// Situação de uma referência: lista do que contar, contado pela peça (fis), etiquetas (eti), etiquetas de outro produto.
function divConf_(linhas, fis, eti, outros) {
  var d = linhas.filter(function (l) { return (fis[l.k] || 0) != (eti[l.k] || 0); });
  return { linhas: d, outros: (outros || []).length };
}
function inteiros_(o, max) {
  var r = {}; Object.keys(o || {}).slice(0, max || 2000).forEach(function (k) { var q = Math.max(0, Math.round(Number(o[k]) || 0)); if (q) r[String(k).slice(0, 80)] = q; }); return r;
}
function confEntrada_(f, b) { // a nota e o que a loja mandou, conferidos
  var P = params_(); notasLigado_(P);
  if (!lojaComNotas_(f, P)) throw new Error('conferência de nota não está liberada para esta loja'); // v2.32.5: e Salvador
  if (!b.regs) throw new Error('a página está numa versão antiga: feche e abra o link de novo (a conferência agora é igual à contagem)');
  var num = String(b.nota || '').replace(/\D/g, '').replace(/^0+/, '');
  var lista = notasAChegar_(f, P) || [], n = lista.filter(function (x) { return String(x.numero).replace(/^0+/, '') == num; })[0];
  if (!n) throw new Error('a nota ' + num + ' não está a chegar para esta loja (pode já ter entrada no sistema)');
  var rn = refsNota_(n), extras = [];
  (b.extras || []).slice(0, 50).forEach(function (r) { r = String(r).replace(/\D/g, '').replace(/^0+/, ''); if (r && rn.indexOf(r) < 0 && extras.indexOf(r) < 0) extras.push(r); });
  var refs = rn.concat(extras), grade = gradeConfRefs_(refs, n), regs = {}, outros = {}, nomeIt = {};
  refs.forEach(function (r) {
    var x = (b.regs || {})[r] || {}, p = x.passo == 'fim' ? 'fim' : [1, 2, 3].indexOf(Number(x.passo)) >= 0 ? Number(x.passo) : 0;
    if (p) regs[r] = { passo: p, recontou: !!x.recontou };
    var o = ((b.outros || {})[r] || []).slice(0, 200).map(function (c) { return String(c).replace(/\D/g, '').slice(0, 20); }).filter(String)
      .filter(function (c) { try { return produto_(c).achou; } catch (x) { log_('conferencia', 'código ' + c + ' não conferido no cadastro; ficou de fora'); return false; } }); // v2.32.2: sem cadastro não entra
    if (o.length) outros[r] = o;
    grade[r].forEach(function (l) { nomeIt[l.k] = l.ref + ' ' + l.cor + ' ' + l.tamanho; });
  });
  n.itens.forEach(function (i) { nomeIt[chaveConf_(i)] = i.ref + ' ' + i.cor + ' ' + i.tamanho; });
  var fis = {}, eti = {}, fi = inteiros_(b.fis), et = inteiros_(b.eti);
  Object.keys(nomeIt).forEach(function (k) { if (fi[k]) fis[k] = fi[k]; if (et[k]) eti[k] = et[k]; });
  var semCad = {}; // v2.32.2 (Raphael, 08/12): código sem cadastro não entra na conferência; o que a página antiga mandar é ignorado
  return { num: num, n: n, refs: refs, rn: rn, extras: extras, grade: grade, regs: regs, fis: fis, eti: eti, outros: outros, semCad: semCad, nomeIt: nomeIt };
}
// O resumo para o painel (a loja não vê: a contagem é cega). Compara o contado pela peça com a nota, e a peça com a etiqueta.
function resumoConf_(e, df) {
  df = df || { por: {}, total: 0, descs: [] };
  var falta = [], mais = [], foraNota = [], trocar = [], semReg = [], tc = 0, tb = 0, itens = [], naNota = {};
  e.n.itens.forEach(function (i) { var k = chaveConf_(i); naNota[k] = (naNota[k] || 0) + Number(i.qtd); });
  e.refs.forEach(function (r) {
    var reg = e.regs[r], ks = e.grade[r].map(function (l) { return l.k; });
    e.n.itens.forEach(function (i) { var k = chaveConf_(i); if (String(i.ref).replace(/^0+/, '') == r && ks.indexOf(k) < 0) ks.push(k); }); // item da nota sem o nosso código
    if (!reg || reg.passo != 'fim') { semReg.push(r); }
    ks.forEach(function (k) {
      var q = naNota[k] || 0, c = e.fis[k] || 0, b = e.eti[k] || 0, nm = e.nomeIt[k] + (k[0] == '?' ? ' (item da nota sem o nosso código: confira a cor no painel)' : '');
      tc += c; tb += b;
      if (!q && !c && !b) return;
      itens.push({ k: k, sku: k[0] == '?' ? '' : k, ref: r, nota: q, contei: c, bipei: b, defeito: df.por[k] || 0 });
      if (!reg || reg.passo != 'fim') return;
      if (q && c < q) falta.push(nm + ': faltou ' + (q - c)); else if (q && c > q) mais.push(nm + ': veio ' + (c - q) + ' a mais');
      else if (!q && c) foraNota.push(nm + ': chegou ' + c);
      if (c != b) trocar.push(nm + ': pela peça ' + c + ', etiquetas ' + b);
    });
    (e.outros[r] || []).forEach(function () { tb++; });
  });
  var outrosTxt = []; Object.keys(e.outros).forEach(function (r) { outrosTxt.push('na ref ' + r + ': ' + e.outros[r].join(', ')); });
  Object.keys(e.semCad).forEach(function (c) { tb += e.semCad[c]; });
  var res = [];
  if (falta.length) res.push('Faltou: ' + falta.join('; '));
  if (mais.length) res.push('Veio a mais: ' + mais.join('; '));
  if (foraNota.length) res.push('Chegou e não está na nota: ' + foraNota.join('; '));
  if (trocar.length) res.push('Peça × etiqueta não bateram (etiqueta a trocar): ' + trocar.join('; '));
  if (outrosTxt.length) res.push('Etiqueta de outro produto: ' + outrosTxt.join('; '));
  if (Object.keys(e.semCad).length) res.push('Código sem cadastro bipado: ' + Object.keys(e.semCad).map(function (c) { return c + ' (' + e.semCad[c] + ')'; }).join('; '));
  if (df.total) res.push('Chegaram ' + tc + ', com defeito ' + df.total + ', vão para o estoque ' + (tc - df.total) + '. Com defeito: ' + df.descs.join('; '));
  if (semReg.length) res.push('Referências sem a contagem registrada: ' + semReg.join(', '));
  return { texto: res.length ? res.join(' | ') : 'Chegou tudo certo', tc: tc, defeito: df.total, tb: tb, itens: itens, semReg: semReg, registradas: e.refs.length - semReg.length };
}

// v2.32 — PEÇAS COM DEFEITO (palavras dele, 07/12: "Cada peça com defeito, a pessoa tem que primeiro tirar uma foto da etiqueta da
// peça, depois tirar uma foto da peça inteira e uma foto do detalhe do defeito... E aí ela salva esse defeito. Aí depois ela tem a
// opção de clicar para salvar mais um defeito"; "cada foto tem que vir acompanhada de uma descrição do defeito"; "as peças com
// defeito não podem entrar dentro das peças que vão para o estoque... chegaram 10 peças, ela vai confirmar que chegaram as 10
// peças, mas ela vai ter que lançar que 2, por exemplo, estão com defeito"). Um defeito = uma peça, achada bipando a etiqueta
// (decidido por ele em 08/12, cartão). Só salva com as 3 fotos (etiqueta, peça inteira, detalhe) e a descrição. O código precisa
// ter sido contado nesta nota, e não pode ter mais defeitos que peças contadas. Cada foto vira um arquivo no Drive; a planilha
// guarda os links. Substitui a "foto do defeito" solta da v2.30/v2.31 (que não é mais aceita). Categorias: depois.
var CONF_DEF_MAX = 40, CONF_DESC_MAX = 300, FOTOS_DEF = ['etiqueta', 'peça inteira', 'detalhe do defeito'];
function defeitosConf_(f, num, e, defIn) {
  var lista = (defIn || []).slice(0, CONF_DEF_MAX + 1), por = {}, out = [], novas = 0;
  if (lista.length > CONF_DEF_MAX) throw new Error('no máximo ' + CONF_DEF_MAX + ' peças com defeito por nota');
  var norm = lista.map(function (d, i) {
    d = d || {}; var k = String(d.k || '').slice(0, 80), nm = e.nomeIt[k], n_ = i + 1;
    if (!nm) throw new Error('o defeito ' + n_ + ' é de um código que não está nesta conferência: bipe a etiqueta de novo');
    por[k] = (por[k] || 0) + 1;
    if (por[k] > (e.fis[k] || 0)) throw new Error('há mais peças com defeito de ' + nm + ' (' + por[k] + ') do que peças contadas (' + (e.fis[k] || 0) + ')');
    var desc = String(d.desc || '').replace(/\s+/g, ' ').trim().slice(0, CONF_DESC_MAX);
    if (!desc) throw new Error('descreva o defeito de ' + nm + ': sem a descrição o defeito não é salvo');
    var fs = (d.fotos || []).slice(0, 3);
    if (fs.length < 3 || fs.some(function (x) { return !x; })) throw new Error('o defeito de ' + nm + ' precisa das 3 fotos: etiqueta, peça inteira e detalhe do defeito');
    fs.forEach(function (x, j) {
      if (x && typeof x == 'object' && x.url) return;
      x = String(x); novas++;
      if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x)) throw new Error('a foto da ' + FOTOS_DEF[j] + ' de ' + nm + ' não pôde ser lida; tire de novo');
      if (x.length > CONF_FOTO_MAX) throw new Error('a foto da ' + FOTOS_DEF[j] + ' de ' + nm + ' ficou grande demais; tire de novo');
    });
    return { k: k, nm: nm, desc: desc, fotos: fs };
  });
  var pasta = novas ? pastaConfFotos_() : null, ag = agora_(), carimbo = ag.slice(0, 10) + ' ' + ag.slice(11, 13) + ag.slice(14, 16);
  norm.forEach(function (d, i) {
    out.push({ k: d.k, nm: d.nm, desc: d.desc, fotos: d.fotos.map(function (x, j) {
      if (x && typeof x == 'object' && x.url) return { nome: String(x.nome || 'foto').slice(0, 200), url: String(x.url).slice(0, 500) };
      var nome = ('NF ' + num + ' ' + (NOME_LOJA[f] || f) + ' - defeito ' + (i + 1) + ' - ' + d.nm + ' - ' + (j + 1) + ' ' + FOTOS_DEF[j] + ' - ' + carimbo + '.jpg').replace(/[\\/:*?"<>|]/g, '-');
      var arq = pasta.createFile(Utilities.newBlob(Utilities.base64Decode(String(x).replace(/^data:image\/jpeg;base64,/, '')), 'image/jpeg', nome));
      try { arq.setDescription(d.desc); } catch (er) { }
      return { nome: nome, url: arq.getUrl() };
    }) });
  });
  return { defeitos: out, por: por, total: out.length, descs: norm.map(function (d) { return d.nm + ': ' + d.desc; }) };
}
// Fotos soltas tiradas antes da v2.32 (sem descrição, já no Drive): não se perdem. Voltam com o salvo e vão para a conferência
// enviada como "antigas"; só links já gravados (foto nova solta não é mais aceita).
function antigasConf_(a, e) { var o = {}, n = 0; Object.keys(a || {}).slice(0, 200).forEach(function (k) { if (!e.nomeIt[k]) return; var l = (a[k] || []).filter(function (x) { return x && typeof x == 'object' && x.url; }).slice(0, 12).map(function (x) { return { nome: String(x.nome || 'foto').slice(0, 200), url: String(x.url).slice(0, 500) }; }); if (l.length) { o[k] = l; n += l.length; } }); return { fotos: o, n: n }; }
function addConf_(a, e) { var o = {}; Object.keys(a || {}).slice(0, 200).forEach(function (r) { var ks = (a[r] || []).slice(0, 200).map(String).filter(function (k) { return e.nomeIt[k]; }); if (ks.length) o[String(r).slice(0, 20)] = ks; }); return o; }
function confTocou_(e) { return Object.keys(e.regs).length || Object.keys(e.fis).length || Object.keys(e.eti).length || Object.keys(e.semCad).length || Object.keys(e.outros).length; }
function conferenciaGrava_(f, b) {
  var e = confEntrada_(f, b), n = e.n, num = e.num;
  var r0 = resumoConf_(e, null);
  if (r0.semReg.length) throw new Error('falta registrar a contagem de ' + r0.semReg.length + ' referência(s): ' + r0.semReg.join(', ') + '. Conte pela peça e bipe cada uma antes de enviar (se não chegou nenhuma peça, conclua o passo 1 com zero e registre)');
  e.refs.forEach(function (r) { // os dois passos são obrigatórios (palavras dele, 07/12: "a contagem de estoque é obrigatório fazer os dois passos")
    var f_ = e.grade[r].reduce(function (t, l) { return t + (e.fis[l.k] || 0); }, 0), b_ = e.grade[r].reduce(function (t, l) { return t + (e.eti[l.k] || 0); }, 0) + (e.outros[r] || []).length;
    if (f_ > 0 && !b_) throw new Error('a ref ' + r + ' tem ' + f_ + ' peça(s) contada(s) e nenhuma etiqueta bipada: abra a referência e bipe as etiquetas');
  });
  e.refs.forEach(function (r) { // como na contagem: diferença entre a peça e a etiqueta só registra depois da recontagem
    var d = divConf_(e.grade[r], e.fis, e.eti, e.outros[r]);
    if ((d.linhas.length || d.outros) && !e.regs[r].recontou) throw new Error('a ref ' + r + ' tem diferença entre a peça e a etiqueta e não passou pela recontagem: abra a referência e reconte');
  });
  var df = defeitosConf_(f, num, e, b.defeitos), an = antigasConf_(b.fotosVelhas, e), r = resumoConf_(e, df);
  if (an.n) r.texto += ' | ' + an.n + ' foto(s) de defeito tiradas antes (sem descrição)';
  var t = tabela_('Conferencias');
  t.add({ id: novoId_('C'), quando: agora_(), filial: f, nota: num, fornecedor: n.fornecedor, pecas_nota: n.pecas, contadas: r.tc, bipadas: r.tb,
    resumo: r.texto.slice(0, 40000), itens: JSON.stringify(r.itens), fora: JSON.stringify({ outros: e.outros, semCad: e.semCad, extras: e.extras }), fotos: JSON.stringify({ defeitos: df.defeitos, antigas: an.fotos }), quem: QUEM_ });
  t.grava();
  var tp = tabela_('ConfParcial'), m = tp.linhas.length; // enviada: o salvo no meio sai
  tp.linhas = tp.linhas.filter(function (x) { return !(Number(x.filial) == Number(f) && String(x.nota).replace(/^0+/, '') == num); });
  if (tp.linhas.length != m) tp.grava();
  return 'Conferência da nota ' + num + ' enviada: ' + r.registradas + ' referência(s), ' + r.tc + ' peça(s) contadas e ' + r.tb + ' etiqueta(s) bipadas' + (r.defeito ? '; ' + r.defeito + ' com defeito, ' + (r.tc - r.defeito) + ' vão para o estoque.' : '.');
}

// ---------- Salvar e continuar depois (palavras dele, 07/12: "ela tem que poder salvar o trabalho até o momento, não?") ----------
// Grava na aba ConfParcial onde cada referência está (passo 1, 2, recontagem ou registrada), o contado, o bipado e as fotos (já
// no Drive). Reabrindo a nota em qualquer aparelho, a conferência continua do salvo. Não conta como conferência enviada.
function conferenciaSalva_(f, b) {
  var e = confEntrada_(f, b);
  if (!confTocou_(e)) throw new Error('nada contado nem bipado para salvar');
  var df = defeitosConf_(f, e.num, e, b.defeitos), an = antigasConf_(b.fotosVelhas, e);
  var dados = JSON.stringify({ v: 2, add: addConf_(b.add, e), fis: e.fis, eti: e.eti, outros: e.outros, regs: e.regs, extras: e.extras, semCad: e.semCad });
  if (dados.length > 45000) throw new Error('conferência grande demais para salvar numa linha; envie a conferência');
  var t = tabela_('ConfParcial'), l = t.acha(function (x) { return Number(x.filial) == Number(f) && String(x.nota).replace(/^0+/, '') == e.num; });
  if (!l) l = t.add({ filial: f, nota: e.num });
  l.quando = agora_(); l.quem = QUEM_; l.dados = dados; l.fotos = JSON.stringify({ defeitos: df.defeitos, antigas: an.fotos }); t.mudou = true; t.grava();
  var reg = Object.keys(e.regs).filter(function (r) { return e.regs[r].passo == 'fim'; }).length;
  return 'Salvo. ' + reg + ' de ' + e.refs.length + ' referência(s) com a contagem registrada. Dá para continuar depois, neste ou em outro aparelho.';
}
// O salvo pela v2.31 (marcação olhando a quantidade da nota) não serve para a contagem cega: volta vazio, só com as fotos.
function parcialDe_(f, num) {
  num = String(num).replace(/^0+/, '');
  var l = tabela_('ConfParcial').acha(function (x) { return Number(x.filial) == Number(f) && String(x.nota).replace(/^0+/, '') == num; });
  if (!l) return null;
  var d = {}, fo = {}; try { d = JSON.parse(l.dados || '{}'); } catch (e) { } try { fo = JSON.parse(l.fotos || '{}'); } catch (e) { }
  var velho = d.v != 2;
  return { quando: String(l.quando), quem: String(l.quem), velho: velho, fis: velho ? {} : d.fis || {}, eti: velho ? {} : d.eti || {}, outros: velho ? {} : d.outros || {},
    regs: velho ? {} : d.regs || {}, extras: velho ? [] : d.extras || [], semCad: velho ? {} : d.semCad || {}, defeitos: fo.defeitos || [], fotosVelhas: fo.defeitos ? fo.antigas || {} : fo, add: d.add || {} };
}

// =====================================================================================================================
// NOTA A CAMINHO SEGURA A TRANSFERÊNCIA (palavras dele, 07/12: "coloque como um parâmetro onde eu consiga configurar. Peças de
// baixo giro com uma regra, de alto giro com outra regra"; "é por SKU né? e o corte é numero de peças por ano")
// =====================================================================================================================
// Por código exato (decisão de 06/12, "óbvio que sim"): a loja zerou o código e há nota do fornecedor emitida para ela, sem
// entrada no sistema, com esse código. Venda do ano = peças vendidas (vendas menos trocas, itens.qtd_liq) do código na loja nos
// 365 dias até a carga. Venda >= NOTA_GIRO_CORTE = alto giro, segura NOTA_DIAS_ALTO dias da emissão; abaixo, NOTA_DIAS_BAIXO.
// Passou o prazo, a transferência sai normal. Nasce desligado (NOTA_SEGURA = nao) e sem números: nada fica segurado.
// Mais de uma nota com o código: vale a emissão mais nova. O pedido que deixou de sair fica no histórico com o motivo e a nota
// (decisão de 06/12, "sim") e na aba Seguradas.
function regraSegura_(P) {
  var c = String(P.NOTA_GIRO_CORTE || '').trim(), a = String(P.NOTA_DIAS_ALTO || '').trim(), x = String(P.NOTA_DIAS_BAIXO || '').trim();
  if (String(P.NOTA_SEGURA) != 'sim' || String(P.NOTAS_A_CHEGAR) != 'sim' || !/^\d+$/.test(c) || !/^\d+$/.test(a) || !/^\d+$/.test(x)) return null;
  return { corte: Number(c), alto: Number(a), baixo: Number(x) };
}
function notasSeguram_(P, hoje) { // 'filial|sku' → { nota, emissao } das notas sem entrada na loja, dentro do maior prazo
  var rg = regraSegura_(P); if (!rg) return {};
  var mx = Math.max(rg.alto, rg.baixo); if (!mx) return {};
  var o = {}, lojas = cnpjLojas_(P.CNPJ_LOJAS), lim = somaDias_(hoje || hoje_(), -mx), F = FORN[0] || null, cnpj = F ? cnpjForn_(F) : '';
  var ns = notasFonte_().filter(function (n) { var f = lojas[String(n.dest_cnpj).replace(/\D/g, '')]; return f && LOJAS_IDS.indexOf(f) >= 0 && !n.cancelada && String(n.emissao) >= lim && (!cnpj || String(n.emit_cnpj).replace(/\D/g, '') == cnpj); });
  if (!ns.length) return o;
  var ent = entradasNotas_(F, ns.map(function (n) { return { filial: lojas[String(n.dest_cnpj).replace(/\D/g, '')], numero: n.numero }; }));
  ns.forEach(function (n) {
    var f = lojas[String(n.dest_cnpj).replace(/\D/g, '')];
    if (ent[f + '|' + String(n.numero).replace(/^0+/, '')]) return; // já deu entrada: a peça já está no estoque
    casaNota_(n).itens.forEach(function (i) {
      if (!i.sku) return;
      var k = f + '|' + String(i.sku), v = o[k];
      if (!v || String(n.emissao) > v.emissao) o[k] = { nota: String(n.numero), emissao: String(n.emissao) };
    });
  });
  return o;
}
var SQL_VENDA_ANO = "SELECT filial, sku, sum(qtd_liq) AS v, count(*) OVER () AS tot FROM itens WHERE filial IN ({{FS}}) AND sku IN ({{SKUS}}) AND data > '{{DESDE}}' AND data <= '{{ATE}}' GROUP BY 1, 2";
function vendaAno_(pares, ate) { // pares [{f, sku}] → { 'f|sku': peças vendidas nos 365 dias até a carga }
  var o = {}; if (!pares.length) return o;
  consulta_(SQL_VENDA_ANO, { FS: uniq_(pares.map(function (x) { return Number(x.f); })).join(', '), SKUS: uniq_(pares.map(function (x) { return String(x.sku); })).map(sqlTxt_).join(', '), DESDE: somaDias_(ate, -365), ATE: ate })
    .forEach(function (r) { o[Number(r.filial) + '|' + String(r.sku)] = Number(r.v) || 0; });
  return o;
}
// Tira das demandas do dia as que a nota a caminho segura. Devolve as demandas que seguem.
// v2.31 (Raphael, 07/12, "deve segurar"): vale também para o juntar grade. As duas chamadas do dia (zerados/replanejamento e
// juntar grade) dividem o mesmo contexto; as linhas da aba Seguradas que nenhuma das duas viu são encerradas só no fim (seguraFim_).
function seguraIni_(P, hoje) {
  var rg = regraSegura_(P), tS = tabela_('Seguradas'), abertas = {};
  tS.linhas.forEach(function (l) { if (l.status == 'segurando') abertas[l.filial + '|' + l.sku + '|' + l.nota] = l; });
  return { rg: rg, tS: tS, ag: agora_(), abertas: abertas, seg: rg ? notasSeguram_(P, hoje) : {}, vistas: {}, hist: [], n: 0 };
}
function seguraPorNota_(T, dem, estado, P, hoje, res, ctx) {
  var so = !ctx; ctx = ctx || seguraIni_(P, hoje);
  var rg = ctx.rg, tS = ctx.tS, ag = ctx.ag, abertas = ctx.abertas, seg = ctx.seg, vistas = ctx.vistas, hist = ctx.hist;
  var alvo = dem.filter(function (d) { return seg[d.para + '|' + d.sku]; });
  var va = alvo.length ? vendaAno_(alvo.map(function (d) { return { f: d.para, sku: d.sku }; }), estado.data) : {};
  var fica = dem.filter(function (d) {
    var s = seg[d.para + '|' + d.sku]; if (!s) return true;
    var v = va[d.para + '|' + d.sku] || 0, alto = v >= rg.corte, dias = alto ? rg.alto : rg.baixo, ate = somaDias_(s.emissao, dias);
    var k = d.para + '|' + d.sku + '|' + s.nota, l = abertas[k], pr = estado.prod[d.sku] || {}, nome = [pr.ref, pr.descricao, pr.cor, pr.tamanho].filter(String).join(' ');
    var oq = d.de !== undefined ? 'juntar grade ' : '';
    if (hoje >= ate) { // prazo vencido: a transferência sai
      if (l && l.status == 'segurando') { l.status = 'liberada'; l.atualizado_em = ag; tS.mudou = true; hist.push(linhaSeg_(d, s, nome, 'nota a caminho: prazo vencido, ' + oq + 'transferência liberada', 'liberada', ag)); }
      if (l) vistas[k] = 1;
      return true;
    }
    if (!vistas[k]) ctx.n++;
    vistas[k] = 1;
    if (!l) {
      abertas[k] = tS.add({ filial: d.para, sku: d.sku, ref: pr.ref || '', produto: nome, nota: s.nota, emissao: s.emissao, venda_ano: v, giro: alto ? 'alto' : 'baixo', dias: dias, ate: ate, desde: hoje, status: 'segurando', atualizado_em: ag });
      hist.push(linhaSeg_(d, s, nome, 'não pedido' + (oq ? ' (juntar grade)' : '') + ': a nota ' + s.nota + ' (emitida em ' + dataBr_(s.emissao) + ') traz este código para a loja; ' + (alto ? 'alto' : 'baixo') + ' giro (' + v + ' peças no ano), segura até ' + dataBr_(ate), 'segurando', ag));
    }
    return false;
  });
  res.seguradas = ctx.n;
  if (so) seguraFim_(ctx);
  return fica;
}
function seguraFim_(ctx) {
  if (!ctx || ctx.fim) return; ctx.fim = true;
  var tS = ctx.tS;
  Object.keys(ctx.abertas).forEach(function (k) { // a nota deu entrada, a loja voltou a ter estoque ou a regra foi desligada
    var l = ctx.abertas[k]; if (ctx.vistas[k] || l.status != 'segurando') return; l.status = 'encerrada'; l.atualizado_em = ctx.ag; tS.mudou = true;
  });
  if (tS.mudou && !SIMULANDO) tS.grava();
  if (ctx.hist.length && !SIMULANDO && histLigado_()) gravaLinhasHist_(ctx.hist);
}
function linhaSeg_(d, s, nome, obs, depois, ag) {
  return { quando: ag, pedido: '', lote: '', ref: (nome.split(' ')[0] || ''), sku: d.sku, produto: nome, de: '', para: NOME_LOJA[d.para] || d.para, evento: 'nota a caminho', campo: 'nota', antes: '', depois: s.nota + ' (' + depois + ')', quem: QUEM_, obs: obs };
}
function gravaLinhasHist_(novas) {
  try {
    var ss = plan_(), sh = ss.getSheetByName('Historico'), cab = ABAS.Historico;
    if (!sh) { sh = ss.insertSheet('Historico'); sh.getRange(1, 1, sh.getMaxRows(), cab.length).setNumberFormat('@'); sh.getRange(1, 1, 1, cab.length).setValues([cab]); sh.setFrozenRows(1); }
    var m = novas.map(function (o) { return cab.map(function (c) { var v = o[c]; return v === undefined || v === null ? '' : String(v); }); }), ini = sh.getLastRow() + 1;
    sh.getRange(ini, 1, m.length, cab.length).setNumberFormat('@');
    sh.getRange(ini, 1, m.length, cab.length).setValues(m);
  } catch (e) { try { logTexto_('historico_erro', 'nota a caminho: ' + (e && e.message)); } catch (x) { } }
}

// =====================================================================================================================
// HISTÓRICO MAIS LEVE: a busca lê só as 4 colunas de procura (pedido, saco, referência, código) e depois só a faixa de linhas
// que achou, em vez das 14 colunas da aba inteira.
// =====================================================================================================================
function historico_(b) {
  var txt = String(b.texto || '').trim(), dig = txt.replace(/\D/g, '').replace(/^0+/, '');
  if (!dig) throw new Error('digite a referência, o código da etiqueta ou o romaneio');
  var lotes = {};
  tabela_('Lotes').linhas.forEach(function (L) { if (L.romaneio && normRomaneio_(L.romaneio) == dig) lotes[L.id] = 1; });
  var sh = plan_().getSheetByName('Historico');
  if (!sh || sh.getLastRow() < 2) return { texto: txt, linhas: [], total: 0 };
  var cab = ABAS.Historico, n = sh.getLastRow() - 1, c0 = cab.indexOf('pedido'); // pedido, lote, ref, sku: colunas vizinhas
  var chaves = sh.getRange(2, c0 + 1, n, 4).getValues(), achou = [];
  chaves.forEach(function (r, i) {
    var pedido = String(txt_(r[0])), lote = String(txt_(r[1])), ref = String(txt_(r[2])), sku = String(txt_(r[3]));
    if (ref.replace(/^0+/, '') == dig || sku.replace(/^0+/, '') == dig || lotes[lote] || pedido == txt || lote == txt) achou.push(i);
  });
  var total = achou.length; if (!total) return { texto: txt, linhas: [], total: 0 };
  achou = achou.slice(-300);
  var ini = achou[0], vals = sh.getRange(2 + ini, 1, achou[achou.length - 1] - ini + 1, cab.length).getValues();
  var l = achou.map(function (i) { var r = vals[i - ini], o = {}; cab.forEach(function (c, j) { o[c] = String(txt_(r[j])); }); return o; });
  l.reverse();
  return { texto: txt, total: total, linhas: l };
}

// =====================================================================================================================
// CONTAGEM: SACO SEM ROMANEIO CONFERIDO QUE JÁ SAIU NO MODA UP (revisão de 07/12: "não pode ser descontado de novo em caso nenhum")
// =====================================================================================================================
// O saco que o app ainda não deu por conferido (saida_ok != 'sim') entra na conta da contagem como saída. Se a saída dele já foi
// lançada no moda UP até a data do saldo, o saldo do sistema já está sem essas peças: descontar de novo tira a peça duas vezes.
// Lê no kardex as saídas por transferência da loja, do código, desde o "de acordo" do saco até a data do saldo, para a mesma loja de
// destino (pelo romaneio na tabela transferencias), fora os romaneios de sacos que o app já deu por conferidos (já fora da conta).
// Devolve { sku: peças desses sacos que já saíram no sistema }.
var SQL_SAIDA_JA = "SELECT k.sku, CAST(k.data AS VARCHAR) AS data, ltrim(k.documento, '0') AS doc, t.recebe, -sum(k.qtd) AS q, count(*) OVER () AS tot FROM kardex k\n" +
  "JOIN transferencias t ON t.envia = k.filial AND ltrim(t.romaneio, '0') = ltrim(k.documento, '0')\n" +
  "WHERE k.filial = {{F}} AND k.operacao = 'TRANSFERENCIA_SAIDA' AND k.sku IN ({{SKUS}}) AND k.data >= '{{DESDE}}' AND k.data <= '{{ATE}}' GROUP BY 1, 2, 3, 4";
// Revisão de 07/12 (2ª rodada): cada saco só casa com saída feita a partir do "de acordo" dele; romaneio sem cabeçalho na tabela
// transferencias não vale (não se sabe o destino). O romaneio com aviso fora_do_app CONTA (3ª rodada): o saco sem número no app é
// justamente o romaneio que a rotina marca como "fora do app" na manhã seguinte. Transferência de fato fora do app, do mesmo código e
// destino, depois do "de acordo" do saco: fica para decisão do Raphael (pode fazer o saco não ser descontado).
function jaNoSistema_(f, transf, L, ate) {
  var o = {}, ate10 = String(ate || '').slice(0, 10);
  var sai = (transf || []).filter(function (x) { return x.t == 's' && L[x.lote] && String(L[x.lote].de_acordo_em || L[x.lote].liberado_em || ''); });
  if (!sai.length || !ate10) return o;
  var dia = function (x) { return String(L[x.lote].de_acordo_em || L[x.lote].liberado_em).slice(0, 10); };
  var desde = sai.reduce(function (m, x) { var d = dia(x); return !m || d < m ? d : m; }, '');
  var fora = {}; // romaneios de sacos que o app já deu por conferidos (já fora da conta)
  Object.keys(L).forEach(function (id) { var l = L[id]; if (Number(l.de) == Number(f) && l.saida_ok == 'sim' && l.romaneio) fora[normRomaneio_(l.romaneio)] = 1; });
  var linhas = consulta_(SQL_SAIDA_JA, { F: Number(f), SKUS: uniq_(sai.map(function (x) { return String(x.sku); })).map(sqlTxt_).join(', '), DESDE: desde, ATE: ate10 })
    .filter(function (r) { return !fora[normRomaneio_(r.doc)] && Number(r.q) > 0; })
    .map(function (r) { return { sku: String(r.sku), data: String(r.data).slice(0, 10), para: Number(r.recebe), q: Number(r.q) }; });
  // do saco mais novo para o mais antigo: cada um pega só as saídas feitas a partir do "de acordo" dele
  sai.slice().sort(function (a, b) { return dia(a) < dia(b) ? 1 : -1; }).forEach(function (x) {
    var falta = Number(x.q), d = dia(x), para = Number(L[x.lote].para);
    linhas.forEach(function (r) {
      if (!falta || !r.q || r.sku != String(x.sku) || r.para != para || r.data < d) return;
      var u = Math.min(falta, r.q); r.q -= u; falta -= u; o[r.sku] = (o[r.sku] || 0) + u;
    });
  });
  return o;
}

// ===== 95_v2324.gs =====
// ---------- v2.32.4: resumo da conferência para copiar e colar no e-mail ----------
// Palavras dele (08/12): "Uma coisa para colocar quando a nota finaliza. Seria interessante meio que ter um resumo de tudo que veio
// de diferente, divergente, defeito, tudo que teve nessa nota, e que ela conseguisse copiar isso para jogar, por exemplo, no e-mail."
// Montado a partir da linha gravada na aba Conferencias (a última conferência da nota na loja): cabeçalho, totais, cada bloco do
// resumo em lista e os defeitos com a descrição (e os links das 3 fotos, se RESUMO_FOTOS_LINKS).
var RESUMO_FOTOS_LINKS = false; // decidido por Raphael (08/12, cartão): "Não, só a descrição"
function textoConfEmail_(cf, f, nota) {
  if (!cf) return '';
  var q = String(cf.quando || ''), loja = NOME_LOJA[Number(f)] || String(f);
  var L = ['Conferência da NF ' + String(cf.nota).replace(/^0+/, '') + ' · ' + (cf.fornecedor || (nota && nota.fornecedor) || '') + ' · loja ' + loja,
    'Enviada em ' + q.slice(8, 10) + '/' + q.slice(5, 7) + '/' + q.slice(0, 4) + ' às ' + q.slice(11, 13) + 'h' + q.slice(14, 16),
    'Peças na nota: ' + Number(cf.pecas_nota || 0) + ' · contadas pela peça: ' + Number(cf.contadas || 0) + ' · etiquetas bipadas: ' + Number(cf.bipadas || 0)];
  var fotos = {}; try { fotos = JSON.parse(cf.fotos || '{}') || {}; } catch (e) { }
  var defs = fotos.defeitos || [];
  var blocos = String(cf.resumo || '').split(' | ').filter(function (b) { return b && b != 'Chegou tudo certo' && !/^Chegaram \d+, com defeito /.test(b) && !/^\d+ foto\(s\) de defeito tiradas antes/.test(b); });
  if (!blocos.length && !defs.length) { L.push('', 'Chegou tudo certo: sem diferença com a nota e sem peça com defeito.'); return L.join('\n'); }
  blocos.forEach(function (b) {
    var i = b.indexOf(': '), tit = i > 0 ? b.slice(0, i) : b, resto = i > 0 ? b.slice(i + 2) : '';
    L.push('', tit + ':');
    resto.split('; ').forEach(function (x) { if (x) L.push('- ' + x); });
  });
  if (defs.length) {
    var tc = Number(cf.contadas || 0);
    L.push('', 'Peças com defeito (' + defs.length + '), fora do estoque: chegaram ' + tc + ', vão para o estoque ' + (tc - defs.length) + '.');
    defs.forEach(function (d, i) {
      L.push((i + 1) + '. ' + (d.nm || d.k) + ': ' + d.desc);
      if (RESUMO_FOTOS_LINKS) (d.fotos || []).forEach(function (x, j) { if (x && x.url) L.push('   Foto ' + (FOTOS_DEF[j] || (j + 1)) + ': ' + x.url); });
    });
  }
  return L.join('\n');
}

// ===== 96_v2325.gs =====
// ---------- v2.32.5: notas a chegar e conferência da nota também no link de Salvador Barra (franquia) ----------
// Palavras dele (09/12/2026), depois de receber os links de Salvador Barra: "no dele já tem a nota a receber?", "tem como colocar
// no dele?", "pode fazer?". A loja da rede ganha a aba "A chegar" e a conferência igual à das lojas próprias (pela peça e bipando).
// Só as lojas da rede cujo CNPJ está em CNPJ_REDE_NOTAS. O CNPJ foi conferido no XML da NF 9686 da MX (04/12/2026), pasta
// "Notas Fiscais BB Básico/SALVADOR BARRA": UNIVERSO DA CRIANCA COMERCIO DE ARTIGOS INFANTIS LTDA, 21.139.988/0001-44, Shopping Barra.
var CNPJ_REDE_NOTAS = { '21139988000144': 1012 }; // Salvador Barra
var NOTAS_REDE_SO_LIGADA = false; // loja desligada também vê a aba "A chegar" (decisão pendente dele, cartão de 09/12)
// A loja recebe notas a chegar? Próprias: sempre. Rede: só as que têm CNPJ na lista acima (ou no parâmetro CNPJ_LOJAS).
function lojaComNotas_(f, P) {
  f = Number(f);
  if (LOJAS_IDS.indexOf(f) >= 0) return true;
  if (!ehRede_(f)) return false;
  if (NOTAS_REDE_SO_LIGADA && !lojaLigada_(f, P)) return false;
  var m = cnpjLojas_((P || params_()).CNPJ_LOJAS);
  return Object.keys(m).some(function (c) { return m[c] == f; });
}
function notasNaLoja_(f, P) { P = P || params_(); return String(P.NOTAS_A_CHEGAR) == 'sim' && lojaComNotas_(f, P); }

// Painel da dona da franquia: as notas a chegar, só para ver (decidido por Raphael, 09/12/2026, cartão: "Sim, só para ela ver").
// Mesma lista do bipador (nota emitida para a loja e ainda sem entrada no sistema); a conferência é feita só no link da loja.
function notasFranq_(f) {
  var l = notasAChegar_(f); if (!l) return null;
  return l.map(function (n) {
    var refs = []; n.itens.forEach(function (i) { var r = String(i.ref).replace(/^0+/, ''); if (refs.indexOf(r) < 0) refs.push(r); });
    return { numero: n.numero, fornecedor: n.fornecedor, emissao: n.emissao, dias: n.dias, pecas: n.pecas, refs: refs.length,
      conferida: n.conferida ? { quando: n.conferida.quando, email: n.conferida.email } : null, parcial: n.parcial ? { quando: n.parcial.quando, quem: n.parcial.quem } : null };
  });
}
