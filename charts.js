/**
 * Modulo de Graficos e Insights em Tempo Real: ChartsManager
 * Gerencia instancias do Chart.js e calculo dinâmico de metricas e KPIs.
 * Todas as visualizacoes em barras exibem os valores na parte externa.
 */

// Plugin Customizado Chart.js: Exibe os valores fora das barras
const barValueLabelsPlugin = {
  id: 'barValueLabels',
  afterDatasetsDraw(chart) {
    if (chart.config.type !== 'bar') return;
    const { ctx } = chart;
    const isHorizontal = chart.config.options?.indexAxis === 'y';

    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      if (meta.hidden) return;

      meta.data.forEach((element, index) => {
        const val = dataset.data[index];
        if (val === null || val === undefined) return;
        // Oculta zeros quando ha multiplos datasets agrupados para evitar poluicao visual
        if (val === 0 && chart.data.datasets.length > 1) return;

        ctx.save();
        ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = '#1e293b';

        if (isHorizontal) {
          // Barra horizontal: valor à direita da barra
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(val), element.x + 6, element.y);
        } else {
          // Barra vertical: valor acima da barra
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(String(val), element.x, element.y - 4);
        }
        ctx.restore();
      });
    });
  }
};

if (typeof Chart !== 'undefined' && Chart.register) {
  Chart.register(barValueLabelsPlugin);
}

class ChartsManager {
  constructor() {
    this.charts = {};
  }

  // Inicializacao dos graficos
  init() {
    this.initTimelineChart();
    this.initTipoProdChart();
    this.initTipoChart();
    this.initSubcategoriaChart();
    this.initCategoriaChart();
    this.initResponsavelChart();
    this.initSlaChart();
    this.initSlaMensalChart();
    this.initSlaTipoChart();
  }

  // Grafico 1: Motivo da Requisicao - Subcategoria (Barras Horizontais com valores à direita)
  initSubcategoriaChart() {
    const ctx = document.getElementById('chartSubcategoria');
    if (!ctx) return;
    this.charts.subcategoria = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [{
          label: 'Demandas por Subcategoria',
          data: [],
          backgroundColor: '#008542',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            beginAtZero: true,
            grace: '18%',
            grid: { color: '#f1f5f9' },
            ticks: { precision: 0 }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' }, color: '#334155' }
          }
        }
      }
    });
  }

  // Grafico 2: Tipos de Demanda (Barras Horizontais com valores à direita)
  initTipoChart() {
    const ctx = document.getElementById('chartTipo');
    if (!ctx) return;
    this.charts.tipo = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [{
          label: 'Total de Demandas',
          data: [],
          backgroundColor: '#008542',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            beginAtZero: true,
            grace: '18%',
            grid: { color: '#f1f5f9' },
            ticks: { precision: 0 }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' }, color: '#334155' }
          }
        }
      }
    });
  }

  // Grafico 3: Cumprimento de Prazo SLA (Convertido de Pizza para BARRAS)
  initSlaChart() {
    const ctx = document.getElementById('chartSla');
    if (!ctx) return;
    this.charts.sla = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['No Prazo', 'Fora do Prazo', 'Em Aberto (No Prazo)', 'Em Aberto (Atrasado)'],
        datasets: [{
          label: 'Total de Demandas',
          data: [0, 0, 0, 0],
          backgroundColor: ['#16a34a', '#dc2626', '#0284c7', '#ea580c'],
          borderRadius: 6,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const val = ctx.raw || 0;
                const pct = total ? ((val / total) * 100).toFixed(1) : 0;
                return ` ${ctx.label}: ${val} (${pct}%)`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '700' }, color: '#334155' }
          },
          y: {
            beginAtZero: true,
            grace: '15%',
            ticks: { precision: 0, font: { size: 11 } },
            grid: { color: '#f1f5f9' }
          }
        }
      }
    });
  }

  // Grafico 4: Demandas por Responsavel (Barras Agrupadas com valores em cada barra)
  initResponsavelChart() {
    const ctx = document.getElementById('chartResponsavel');
    if (!ctx) return;
    this.charts.responsavel = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Concluído',
            data: [],
            backgroundColor: '#16a34a',
            borderRadius: 4
          },
          {
            label: 'Em Análise',
            data: [],
            backgroundColor: '#ca8a04',
            borderRadius: 4
          },
          {
            label: 'Redirecionado',
            data: [],
            backgroundColor: '#0284c7',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 14, font: { size: 12, weight: '600' } }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 12, weight: '700' }, color: '#1e293b' }
          },
          y: {
            beginAtZero: true,
            grace: '15%',
            ticks: { precision: 0, font: { size: 11 } },
            grid: { color: '#f1f5f9' }
          }
        }
      }
    });

    // Os nomes ficam fora da area do grafico, onde o onClick do Chart.js nao dispara:
    // por isso o clique e o cursor sao tratados direto no canvas.
    ctx.addEventListener('click', e => this.onResponsavelClick(e));
    ctx.addEventListener('mousemove', e => {
      ctx.style.cursor = this.getResponsavelNoEixo(e) !== null ? 'pointer' : 'default';
    });
  }

  // Grafico 5: Top Categorias (Barras com valores acima)
  initCategoriaChart() {
    const ctx = document.getElementById('chartCategoria');
    if (!ctx) return;
    this.charts.categoria = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [{
          label: 'Demandas por Categoria',
          data: [],
          backgroundColor: '#008542',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        // Clique numa barra filtra o grafico de Subcategoria por aquela categoria
        onClick: (evt, elements) => this.onCategoriaClick(elements),
        onHover: (evt, elements) => {
          evt.native.target.style.cursor = elements.length ? 'pointer' : 'default';
        },
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' }, color: '#334155' }
          },
          y: {
            beginAtZero: true,
            grace: '15%',
            ticks: { precision: 0, font: { size: 11 } },
            grid: { color: '#f1f5f9' }
          }
        }
      }
    });
  }

  // Grafico 6: Evolucao Temporal Mensal (Convertido para BARRAS com valores externos)
  // Desenhado em dois lugares: Painel (chartTimeline) e aba Produtividade (chartTimelineProd)
  initTimelineChart() {
    this.charts.timeline = this.createTimelineChart('chartTimeline');
    this.charts.timelineProd = this.createTimelineChart('chartTimelineProd');
    document.getElementById('timelineProdFocoLimpar')
      ?.addEventListener('click', () => this.setResponsavelFoco(null));

    // Produtividade: clique numa barra (mes) filtra o grafico Tipos de Demanda por Colaborador
    const prod = this.charts.timelineProd;
    if (prod) {
      prod.config.options.onClick = (evt, elements) => {
        if (!elements || !elements.length) return;
        const ym = (this.timelineMonths || [])[elements[0].index];
        if (ym) this.setMesFoco(this.mesFoco === ym ? null : ym);
      };
      prod.config.options.onHover = (evt, elements) => {
        evt.native.target.style.cursor = elements.length ? 'pointer' : 'default';
      };
    }
  }

  // Define (ou remove, com null) o mes em foco ('AAAA-MM') na aba Produtividade
  setMesFoco(ym) {
    this.mesFoco = ym || null;
    const chip = document.getElementById('tipoProdMesFoco');
    const nomeEl = document.getElementById('tipoProdMesFocoNome');
    if (chip) chip.hidden = !this.mesFoco;
    if (nomeEl) nomeEl.textContent = this.mesFoco ? this.formatYearMonth(this.mesFoco) : '';
    if (this.lastRecords) {
      this.updateTimelineChart(this.lastRecords);
      this.updateTipoProdChart(this.lastRecords);
    }
  }

  createTimelineChart(canvasId) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [{
          label: 'Novas Demandas Recebidas',
          data: [],
          backgroundColor: '#008542',
          borderRadius: 4,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' }, color: '#334155' }
          },
          y: {
            beginAtZero: true,
            grace: '15%',
            ticks: { precision: 0, font: { size: 11 } },
            grid: { color: '#f1f5f9' }
          }
        }
      }
    });
  }

  // Metodo principal de atualizacao chamado em tempo real
  updateAll(records) {
    if (!records || !Array.isArray(records)) return;

    this.updateInsightsAndCards(records);
    this.updateTimelineChart(records);
    this.updateTipoProdChart(records);
    this.updateTipoChart(records);
    this.updateSubcategoriaChart(records);
    this.updateCategoriaChart(records);
    this.updateResponsavelChart(records);
    this.updateSlaChart(records);
    this.updateSlaMensalChart(records);
    this.updateSlaTipoChart(records);
  }

  // Calculo de metricas e atualizacao de cards (Dashboard, Produtividade e Prazos)
  updateInsightsAndCards(records) {
    const total = records.length;
    let concluidas = 0;
    let emAnalise = 0;
    let redirecionadas = 0;

    let noPrazoConcluidas = 0;
    let foraPrazoConcluidas = 0;
    let emAbertoOk = 0;
    let emAbertoAtrasadas = 0;
    let somaTempoAtendimentoDias = 0;
    let qtdCalculoTempo = 0;

    const responsaveisMap = {};
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    records.forEach(r => {
      const status = (r.status || '').trim();
      if (status === 'Concluido' || status === 'Concluído') concluidas++;
      else if (status === 'Em Analise' || status === 'Em Análise') emAnalise++;
      else if (status === 'Redirecionado') redirecionadas++;

      // Contagem e agregacao por responsavel
      let resp = (r.responsavel || 'Não Informado').trim();
      if (!resp || resp === '-' || resp === '_') resp = 'Não Informado';
      if (!responsaveisMap[resp]) {
        responsaveisMap[resp] = { total: 0, concluidas: 0, analise: 0, redirecionado: 0 };
      }
      responsaveisMap[resp].total++;
      if (status === 'Concluido' || status === 'Concluído') responsaveisMap[resp].concluidas++;
      else if (status === 'Em Analise' || status === 'Em Análise') responsaveisMap[resp].analise++;
      else if (status === 'Redirecionado') responsaveisMap[resp].redirecionado++;

      // Calculo de SLA e tempo medio
      const prazoDate = r.prazo ? new Date(r.prazo + 'T00:00:00') : null;
      const respDate = r.data_resposta_mp ? new Date(r.data_resposta_mp + 'T00:00:00') : null;
      const recDate = r.data_recebida ? new Date(r.data_recebida + 'T00:00:00') : null;

      if (status === 'Concluido' || status === 'Concluído' || status === 'Redirecionado') {
        if (respDate && prazoDate && !isNaN(prazoDate) && !isNaN(respDate)) {
          if (respDate <= prazoDate) {
            noPrazoConcluidas++;
          } else {
            foraPrazoConcluidas++;
          }
        } else {
          noPrazoConcluidas++;
        }
      } else {
        if (prazoDate && !isNaN(prazoDate) && prazoDate < hoje) {
          emAbertoAtrasadas++;
        } else {
          emAbertoOk++;
        }
      }

      if (recDate && respDate && !isNaN(recDate) && !isNaN(respDate)) {
        const diffMs = respDate - recDate;
        const diffDias = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
        somaTempoAtendimentoDias += diffDias;
        qtdCalculoTempo++;
      }
    });

    const totalAvaliadasSla = noPrazoConcluidas + foraPrazoConcluidas;
    const taxaSla = totalAvaliadasSla > 0 ? ((noPrazoConcluidas / totalAvaliadasSla) * 100).toFixed(1) : '100.0';
    const mediaDias = qtdCalculoTempo > 0 ? (somaTempoAtendimentoDias / qtdCalculoTempo).toFixed(1) : '0';

    // Responsavel com maior volume
    let topResp = 'N/A';
    let topRespCount = 0;
    Object.entries(responsaveisMap).forEach(([k, v]) => {
      if (v.total > topRespCount) {
        topRespCount = v.total;
        topResp = k;
      }
    });

    // 1. Atualiza Cards do Dashboard Geral
    this.setTextSafe('metricTotal', total);
    this.setTextSafe('metricEmAnalise', emAnalise);
    this.setTextSafe('metricConcluidas', concluidas);
    this.setTextSafe('metricTaxaSla', `${taxaSla}%`);
    this.setTextSafe('metricMediaDias', `${mediaDias} d`);
    this.setTextSafe('metricAtrasadas', emAbertoAtrasadas);
    this.setTextSafe('metricTopResp', `${topResp} (${topRespCount})`);
    this.setTextSafe('metricRedirecionadas', redirecionadas);

    // 2. Atualiza Cards da Aba Produtividade
    this.setTextSafe('metricProdTopResp', `${topResp} (${topRespCount})`);
    this.setTextSafe('metricProdMediaDias', `${mediaDias} d`);
    this.setTextSafe('metricProdConcluidas', concluidas);
    this.setTextSafe('metricProdEmAnalise', emAnalise);

    // 3. Atualiza Cards da Aba Prazos
    this.setTextSafe('metricPrazosTaxaSla', `${taxaSla}%`);
    this.setTextSafe('metricPrazosAtrasadas', emAbertoAtrasadas);
    this.setTextSafe('metricPrazosNoPrazo', noPrazoConcluidas);
    this.setTextSafe('metricPrazosForaPrazo', foraPrazoConcluidas);

    // Renderiza tabelas de detalhamento
    this.renderTabelaProdutividade(responsaveisMap, total);
    this.renderTabelaPrazos(noPrazoConcluidas, foraPrazoConcluidas, emAbertoOk, emAbertoAtrasadas, total);
  }

  // Tabela da aba Produtividade
  renderTabelaProdutividade(respMap, totalGeral) {
    const tbody = document.getElementById('tabelaProdutividadeBody');
    if (!tbody) return;

    const list = Object.entries(respMap).sort((a, b) => b[1].total - a[1].total);
    tbody.innerHTML = '';

    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 16px;">Nenhum registro para exibir.</td></tr>';
      return;
    }

    list.forEach(([nome, dados]) => {
      const taxaConclusao = dados.total > 0 ? ((dados.concluidas / dados.total) * 100).toFixed(1) : '0.0';
      const pctCarga = totalGeral > 0 ? ((dados.total / totalGeral) * 100).toFixed(1) : '0.0';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${this.escapeHtml(nome)}</strong></td>
        <td style="text-align: center;"><span class="badge" style="background: #E2E8F0; color: #1E293B;">${dados.total}</span></td>
        <td style="text-align: center; color: #16A34A; font-weight: 700;">${dados.concluidas}</td>
        <td style="text-align: center; color: #CA8A04; font-weight: 700;">${dados.analise}</td>
        <td style="text-align: center; color: #0284C7; font-weight: 700;">${dados.redirecionado}</td>
        <td style="text-align: center;"><strong>${taxaConclusao}%</strong></td>
        <td style="text-align: right; font-weight: 700; color: var(--cemig-green-dark);">${pctCarga}%</td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Tabela da aba Prazos
  renderTabelaPrazos(noPrazo, foraPrazo, emAbertoOk, emAbertoAtrasadas, totalGeral) {
    const tbody = document.getElementById('tabelaPrazosBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const totalAvaliadas = noPrazo + foraPrazo + emAbertoOk + emAbertoAtrasadas || 1;

    const linhas = [
      {
        situacao: 'Concluídas no Prazo Legal',
        qtd: noPrazo,
        pct: ((noPrazo / totalAvaliadas) * 100).toFixed(1),
        impacto: '<span class="badge badge-concluido">Conforme</span>',
        acao: 'Prazos atendidos perante o demandante'
      },
      {
        situacao: 'Concluídas Fora do Prazo',
        qtd: foraPrazo,
        pct: ((foraPrazo / totalAvaliadas) * 100).toFixed(1),
        impacto: '<span class="badge badge-inativo">Atraso</span>',
        acao: 'Avaliar causas de extrapolação de prazo'
      },
      {
        situacao: 'Em Aberto (Dentro do Prazo)',
        qtd: emAbertoOk,
        pct: ((emAbertoOk / totalAvaliadas) * 100).toFixed(1),
        impacto: '<span class="badge badge-analise">Em Vigência</span>',
        acao: 'Monitorar tramitação das respostas'
      },
      {
        situacao: 'Em Aberto (Vencidas / Atrasadas)',
        qtd: emAbertoAtrasadas,
        pct: ((emAbertoAtrasadas / totalAvaliadas) * 100).toFixed(1),
        impacto: '<span class="badge badge-danger" style="background:#FEE2E2; color:#DC2626;">Crítico</span>',
        acao: 'Prioridade máxima de resposta imediata'
      }
    ];

    linhas.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${item.situacao}</strong></td>
        <td style="text-align: center; font-weight: 800;">${item.qtd}</td>
        <td style="text-align: center;">${item.pct}%</td>
        <td style="text-align: center;">${item.impacto}</td>
        <td style="text-align: right; color: var(--text-muted); font-size: 12px;">${item.acao}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  setTextSafe(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }
  updateSubcategoriaChart(records) {
    this.updateFilteredChart('subcategoria', records);
  }

  // Normaliza o nome do tipo de demanda
  normalizeTipo(r) {
    let t = (r.tipo || '').trim() || 'Outros';
    if (t.toLowerCase() === 'consumidor.gov') t = 'Consumidor.Gov';
    return t;
  }

  // Normaliza a categoria (retorna null para registros sem categoria valida)
  normalizeCategoria(r) {
    const c = (r.categoria || 'Sem Categoria').trim();
    return (c && c !== '-' && c !== '_') ? c : null;
  }

  // Normaliza a subcategoria (retorna null quando nao informada)
  normalizeSubcategoria(r) {
    const c = (r.subcategoria || '').trim();
    return (c && c !== '-' && c !== '_') ? c : null;
  }

  // Configuracao dos graficos com filtro de periodo + selecao por checkbox
  getFilterConfigs() {
    return {
      tipo: {
        prefix: 'tipoFiltro', todos: 'Todos', nenhum: 'Nenhum', label: 'Total de Demandas',
        horizontal: true, getKey: r => this.normalizeTipo(r)
      },
      categoria: {
        prefix: 'catFiltro', todos: 'Todas', nenhum: 'Nenhuma', label: 'Demandas por Categoria',
        horizontal: false, getKey: r => this.normalizeCategoria(r)
      },
      subcategoria: {
        prefix: 'subFiltro', todos: 'Todas', nenhum: 'Nenhuma', label: 'Demandas por Subcategoria',
        horizontal: true, getKey: r => this.normalizeSubcategoria(r),
        // Quando ha uma categoria em foco (clique no grafico de Categorias), considera so ela
        recordFilter: r => !this.categoriaFoco || this.normalizeCategoria(r) === this.categoriaFoco,
        onLimpar: () => this.setCategoriaFoco(null)
      }
    };
  }

  // Clique numa barra do grafico Top Categorias
  onCategoriaClick(elements) {
    if (!elements || !elements.length) return;
    const chart = this.charts.categoria;
    const fCat = this.chartFilters && this.chartFilters.categoria;
    if (!chart || !fCat) return;

    const { index, datasetIndex } = elements[0];
    const categoria = fCat.view === 'mensal'
      ? chart.data.datasets[datasetIndex]?.label
      : chart.data.labels[index];
    if (!categoria) return;

    // Clicar de novo na mesma categoria remove o foco
    if (this.categoriaFoco === categoria) {
      this.setCategoriaFoco(null);
      return;
    }

    // O grafico de Subcategoria passa a usar os mesmos meses do grafico de Categorias
    const fSub = this.initChartFilter('subcategoria');
    fSub.months.selected = new Set(fCat.months.selected);
    this.setCategoriaFoco(categoria);
  }

  // Define (ou remove, com null) a categoria em foco e atualiza os dois graficos
  setCategoriaFoco(categoria) {
    this.categoriaFoco = categoria || null;

    const chip = document.getElementById('subFiltroFoco');
    const nome = document.getElementById('subFiltroFocoNome');
    if (chip) chip.hidden = !this.categoriaFoco;
    if (nome) nome.textContent = this.categoriaFoco || '';

    const fCat = this.chartFilters && this.chartFilters.categoria;
    const fSub = this.chartFilters && this.chartFilters.subcategoria;
    if (fCat) this.updateFilteredChart('categoria', fCat.records);
    if (fSub) this.updateFilteredChart('subcategoria', fSub.records);
  }

  // Mes atual no formato AAAA-MM (data local)
  currentYearMonth() {
    const hoje = new Date();
    return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;
  }

  // Rotulo curto do mes: 'AAAA-MM' -> 'Dez/26'
  formatYearMonth(ym) {
    const nomes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const [a, m] = ym.split('-');
    return `${nomes[parseInt(m, 10) - 1] || m}/${a.substring(2)}`;
  }

  // Liga um dropdown de checkboxes (abrir/fechar, marcar/desmarcar todos)
  bindCheckboxDropdown(el, base, group, rerender) {
    const toggle = el(base + 'Toggle');
    const panel = el(base + 'Panel');
    const dropdown = el(base + 'Dropdown');
    const opcoes = el(base + 'Opcoes');
    if (!toggle || !panel || !opcoes) return;

    const fechar = () => {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', e => {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    });
    document.addEventListener('click', e => {
      if (!panel.hidden && dropdown && !dropdown.contains(e.target)) fechar();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) fechar();
    });

    opcoes.addEventListener('change', e => {
      const cb = e.target;
      if (!cb || cb.type !== 'checkbox') return;
      if (cb.checked) group.selected.add(cb.value);
      else group.selected.delete(cb.value);
      rerender();
    });
    el(base + 'MarcarTodos')?.addEventListener('click', () => {
      group.known.forEach(t => group.selected.add(t));
      rerender();
    });
    el(base + 'DesmarcarTodos')?.addEventListener('click', () => {
      group.selected.clear();
      rerender();
    });
  }

  // Liga os controles de filtro (meses e itens) de um grafico
  initChartFilter(chartKey) {
    this.chartFilters = this.chartFilters || {};
    if (this.chartFilters[chartKey]) return this.chartFilters[chartKey];

    const cfg = this.getFilterConfigs()[chartKey];
    const f = {
      cfg,
      records: [],
      view: 'total',
      items: { selected: new Set(), known: new Set() },
      // Exibicao inicial: somente o mes atual marcado
      months: { selected: new Set([this.currentYearMonth()]), known: new Set() }
    };
    this.chartFilters[chartKey] = f;

    const el = id => document.getElementById(cfg.prefix + id);
    const rerender = () => this.updateFilteredChart(chartKey, f.records);

    this.bindCheckboxDropdown(el, '', f.items, rerender);
    this.bindCheckboxDropdown(el, 'Mes', f.months, rerender);

    el('Limpar')?.addEventListener('click', () => {
      f.months.selected = new Set([this.currentYearMonth()]);
      f.items.known.forEach(t => f.items.selected.add(t));
      if (cfg.onLimpar) cfg.onLimpar();
      rerender();
    });

    // Botao "x" do aviso de categoria em foco (grafico de Subcategoria)
    el('FocoLimpar')?.addEventListener('click', () => this.setCategoriaFoco(null));

    // Alternancia de visao: Total x Mensal (quando o grafico oferecer)
    const btnTotal = el('ViewTotal');
    const btnMensal = el('ViewMensal');
    const setView = view => {
      f.view = view;
      btnTotal?.classList.toggle('active', view === 'total');
      btnMensal?.classList.toggle('active', view === 'mensal');
      btnTotal?.setAttribute('aria-pressed', String(view === 'total'));
      btnMensal?.setAttribute('aria-pressed', String(view === 'mensal'));
      rerender();
    };
    btnTotal?.addEventListener('click', () => setView('total'));
    btnMensal?.addEventListener('click', () => setView('mensal'));

    return f;
  }

  // Renderiza a lista de checkboxes de um dropdown e o resumo do botao
  renderCheckboxOptions(opcoesId, resumoId, values, group, counts, labelFn, textos) {
    const opcoes = document.getElementById(opcoesId);
    const resumo = document.getElementById(resumoId);

    if (opcoes) {
      if (values.length === 0) {
        opcoes.innerHTML = '<div class="chart-filter-empty">Nenhum item cadastrado.</div>';
      } else {
        opcoes.innerHTML = values.map(v => `
          <label class="chart-filter-option">
            <input type="checkbox" value="${this.escapeHtml(v)}" ${group.selected.has(v) ? 'checked' : ''}>
            <span>${this.escapeHtml(labelFn(v))}</span>
            <span class="chart-filter-count">${counts[v] || 0}</span>
          </label>`).join('');
      }
    }

    if (resumo) {
      const sel = values.filter(v => group.selected.has(v));
      resumo.textContent = values.length > 0 && sel.length === values.length ? textos.todos
        : sel.length === 0 ? textos.nenhum
        : sel.length === 1 ? labelFn(sel[0])
        : `${sel.length} de ${values.length}`;
    }
  }

  // Atualiza um grafico aplicando os meses marcados (data de recebimento) e os itens marcados
  updateFilteredChart(chartKey, records) {
    const chart = this.charts[chartKey];
    if (!chart) return;
    const f = this.initChartFilter(chartKey);
    f.records = records;
    if (f.cfg.recordFilter) records = records.filter(f.cfg.recordFilter);
    const getKey = f.cfg.getKey;
    const prefix = f.cfg.prefix;

    // Itens novos entram marcados por padrao
    const allItems = [...new Set(records.map(getKey).filter(k => k !== null))]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'));
    allItems.forEach(t => {
      if (!f.items.known.has(t)) {
        f.items.known.add(t);
        f.items.selected.add(t);
      }
    });

    // Meses disponiveis: os que tem demandas + o mes atual (mais recente primeiro)
    const monthSet = new Set([this.currentYearMonth()]);
    records.forEach(r => {
      const d = r.data_recebida || '';
      if (/^\d{4}-\d{2}/.test(d)) monthSet.add(d.substring(0, 7));
    });
    const allMonths = [...monthSet].sort().reverse();
    allMonths.forEach(m => f.months.known.add(m));

    const countByItem = {};   // itens nos meses marcados
    const countByMonth = {};  // meses, considerando os itens marcados
    const monthly = {};       // { 'AAAA-MM': { item: qtd } }
    records.forEach(r => {
      const k = getKey(r);
      if (k === null) return;
      const d = r.data_recebida || '';
      if (!/^\d{4}-\d{2}/.test(d)) return;
      const ym = d.substring(0, 7);
      if (f.items.selected.has(k)) countByMonth[ym] = (countByMonth[ym] || 0) + 1;
      if (!f.months.selected.has(ym)) return;
      countByItem[k] = (countByItem[k] || 0) + 1;
      monthly[ym] = monthly[ym] || {};
      monthly[ym][k] = (monthly[ym][k] || 0) + 1;
    });

    this.renderCheckboxOptions(prefix + 'Opcoes', prefix + 'Resumo', allItems, f.items,
      countByItem, v => v, { todos: f.cfg.todos, nenhum: f.cfg.nenhum });
    this.renderCheckboxOptions(prefix + 'MesOpcoes', prefix + 'MesResumo', allMonths, f.months,
      countByMonth, v => this.formatYearMonth(v), { todos: 'Todos', nenhum: 'Nenhum' });

    const sorted = Object.entries(countByItem)
      .filter(([t]) => f.items.selected.has(t))
      .sort((a, b) => b[1] - a[1]);

    if (f.view === 'mensal') {
      const meses = allMonths.filter(m => f.months.selected.has(m)).sort();
      this.renderMonthlyView(chart, sorted.map(i => i[0]), monthly, meses);
      this.setChartOrientation(chart, false);
      // Destaque da categoria em foco: demais categorias ficam esmaecidas
      if (chartKey === 'categoria' && this.categoriaFoco) {
        chart.data.datasets.forEach(ds => {
          if (ds.label !== this.categoriaFoco) ds.backgroundColor += '40';
        });
      }
    } else {
      this.setChartOrientation(chart, f.cfg.horizontal);
      const foco = chartKey === 'categoria' ? this.categoriaFoco : null;
      chart.data.labels = sorted.map(i => i[0]);
      chart.data.datasets = [{
        label: f.cfg.label,
        data: sorted.map(i => i[1]),
        backgroundColor: foco ? sorted.map(i => (i[0] === foco ? '#008542' : '#B7D9C6')) : '#008542',
        borderRadius: 4
      }];
      chart.options.plugins.legend.display = false;
    }
    // Barras horizontais: aumenta a altura conforme a quantidade de itens
    const wrapper = chart.canvas.parentElement;
    if (wrapper) {
      const qtdBarras = f.view !== 'mensal' && f.cfg.horizontal ? chart.data.labels.length : 0;
      wrapper.style.height = qtdBarras > 10 ? `${qtdBarras * 24 + 40}px` : '';
    }
    chart.update();
  }

  // Define barras horizontais (itens no eixo Y) ou verticais (itens/meses no eixo X)
  setChartOrientation(chart, horizontal) {
    const opts = chart.config.options;
    const desejado = horizontal ? 'y' : 'x';
    if ((opts.indexAxis || 'x') === desejado) return;

    const categoria = { type: 'category', grid: { display: false }, ticks: { font: { size: 11, weight: '600' }, color: '#334155' } };
    const valores = { type: 'linear', beginAtZero: true, grace: horizontal ? '18%' : '15%', ticks: { precision: 0, font: { size: 11 } }, grid: { color: '#f1f5f9' } };
    opts.indexAxis = desejado;
    opts.scales = horizontal ? { x: valores, y: categoria } : { x: categoria, y: valores };
  }

  // Visao mensal: meses marcados no eixo X e uma barra (cor) por item selecionado
  renderMonthlyView(chart, items, monthly, meses) {
    const palette = ['#008542', '#FF6A00', '#0284C7', '#A87C52', '#7C3AED', '#DC2626',
      '#CA8A04', '#0F766E', '#DB2777', '#475569', '#65A30D', '#9333EA'];

    chart.data.labels = meses.map(ym => this.formatYearMonth(ym));
    chart.data.datasets = items.map((item, i) => ({
      label: item,
      data: meses.map(ym => (monthly[ym] && monthly[ym][item]) || 0),
      backgroundColor: palette[i % palette.length],
      borderRadius: 3
    }));
    chart.options.plugins.legend.display = true;
    chart.options.plugins.legend.position = 'top';
    chart.options.plugins.legend.labels = { boxWidth: 12, font: { size: 11, weight: '600' } };
  }

  updateTipoChart(records) {
    this.updateFilteredChart('tipo', records);
  }

  updateSlaChart(records) {
    if (!this.charts.sla) return;
    let noPrazo = 0, foraPrazo = 0, emAbertoOk = 0, emAbertoVenc = 0;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    records.forEach(r => {
      const prazoDate = r.prazo ? new Date(r.prazo + 'T00:00:00') : null;
      const respDate = r.data_resposta_mp ? new Date(r.data_resposta_mp + 'T00:00:00') : null;
      const s = (r.status || '').trim();

      if (s === 'Concluido' || s === 'Concluído' || s === 'Redirecionado') {
        if (respDate && prazoDate && !isNaN(prazoDate) && !isNaN(respDate)) {
          if (respDate <= prazoDate) noPrazo++;
          else foraPrazo++;
        } else {
          noPrazo++;
        }
      } else {
        if (prazoDate && !isNaN(prazoDate) && prazoDate < hoje) {
          emAbertoVenc++;
        } else {
          emAbertoOk++;
        }
      }
    });

    this.charts.sla.data.datasets[0].data = [noPrazo, foraPrazo, emAbertoOk, emAbertoVenc];
    this.charts.sla.update();
  }

  // Aba Prazos: volume mensal dentro e fora do prazo (mes de recebimento)
  initSlaMensalChart() {
    const ctx = document.getElementById('chartSlaMensal');
    if (!ctx) return;
    this.charts.slaMensal = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [
          { label: 'Dentro do Prazo', data: [], backgroundColor: '#16a34a', borderRadius: 4 },
          { label: 'Fora do Prazo', data: [], backgroundColor: '#dc2626', borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 14, font: { size: 12, weight: '600' } }
          },
          tooltip: {
            callbacks: {
              label: ctx => {
                const total = ctx.chart.data.datasets.reduce((soma, ds) => soma + (ds.data[ctx.dataIndex] || 0), 0);
                const val = ctx.raw || 0;
                const pct = total ? ((val / total) * 100).toFixed(1) : 0;
                return ` ${ctx.dataset.label}: ${val} (${pct}%)`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' }, color: '#334155' }
          },
          y: {
            beginAtZero: true,
            grace: '15%',
            ticks: { precision: 0, font: { size: 11 } },
            grid: { color: '#f1f5f9' }
          }
        }
      }
    });
  }

  // Mesma regra do grafico Cumprimento de SLA:
  // dentro = concluida/redirecionada no prazo (ou sem datas para comparar) + em aberto com prazo vigente
  // fora   = concluida/redirecionada apos o prazo + em aberto com prazo vencido
  isDentroDoPrazo(r, hoje) {
    const prazoDate = r.prazo ? new Date(r.prazo + 'T00:00:00') : null;
    const respDate = r.data_resposta_mp ? new Date(r.data_resposta_mp + 'T00:00:00') : null;
    const st = (r.status || '').trim();
    if (st === 'Concluido' || st === 'Concluído' || st === 'Redirecionado') {
      return !(respDate && prazoDate && !isNaN(prazoDate) && !isNaN(respDate) && respDate > prazoDate);
    }
    return !(prazoDate && !isNaN(prazoDate) && prazoDate < hoje);
  }

  // Preenche um <select> de colaborador (mantendo a escolha atual) e retorna o nome escolhido ('' = Todos)
  syncColaboradorSelect(selectId, records, onChange) {
    const select = document.getElementById(selectId);
    if (!select) return '';
    if (!select.dataset.ligado) {
      select.dataset.ligado = '1';
      select.addEventListener('change', onChange);
    }
    const atual = select.value;
    const nomes = [...new Set(records.map(r => this.normalizeResponsavel(r)))]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'));
    select.innerHTML = '<option value="">Todos</option>' + nomes
      .map(n => `<option value="${this.escapeHtml(n)}">${this.escapeHtml(n)}</option>`).join('');
    select.value = nomes.includes(atual) ? atual : '';
    return select.value;
  }

  updateSlaMensalChart(records) {
    const chart = this.charts.slaMensal;
    if (!chart) return;
    this.slaMensalRecords = records;
    // O filtro de colaborador deste grafico tambem comanda o grafico Tipo de Demanda (aba Prazos)
    const colaborador = this.syncColaboradorSelect('slaMensalColaborador', records, () => {
      this.updateSlaMensalChart(this.slaMensalRecords || []);
      this.updateSlaTipoChart(this.slaTipoRecords || []);
    });
    // Periodo De/Ate (padrao: ano vigente)
    // O periodo deste grafico tambem comanda o grafico Tipo de Demanda (aba Prazos)
    this.bindTimelinePeriodo('slaMensalFiltro', () => {
      this.updateSlaMensalChart(this.slaMensalRecords || []);
      this.updateSlaTipoChart(this.slaTipoRecords || []);
    });
    const ini = document.getElementById('slaMensalFiltroDataIni')?.value || '';
    const fim = document.getElementById('slaMensalFiltroDataFim')?.value || '';
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const dentro = {};
    const fora = {};

    records.forEach(r => {
      const d = (r.data_recebida || '').substring(0, 10);
      if (!/^\d{4}-\d{2}/.test(d)) return;
      if (ini && d < ini) return;
      if (fim && d > fim) return;
      const ym = d.substring(0, 7);
      if (colaborador && this.normalizeResponsavel(r) !== colaborador) return;
      const alvo = this.isDentroDoPrazo(r, hoje) ? dentro : fora;
      alvo[ym] = (alvo[ym] || 0) + 1;
    });

    // Eixo: todos os meses do periodo (inclusive os sem demandas)
    const presentes = [...new Set([...Object.keys(dentro), ...Object.keys(fora)])].sort();
    const meses = this.mesesEntre(
      ini ? ini.substring(0, 7) : presentes[0],
      fim ? fim.substring(0, 7) : presentes[presentes.length - 1]
    );
    chart.data.labels = meses.map(ym => this.formatYearMonth(ym));
    chart.data.datasets[0].data = meses.map(ym => dentro[ym] || 0);
    chart.data.datasets[1].data = meses.map(ym => fora[ym] || 0);
    chart.update();
  }

  // Aba Prazos: volume dentro e fora do prazo por Tipo de Demanda
  initSlaTipoChart() {
    const ctx = document.getElementById('chartSlaTipo');
    if (!ctx) return;
    this.charts.slaTipo = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [
          { label: 'Dentro do Prazo', data: [], backgroundColor: '#16a34a', borderRadius: 4 },
          { label: 'Fora do Prazo', data: [], backgroundColor: '#dc2626', borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 14, font: { size: 12, weight: '600' } }
          },
          tooltip: {
            callbacks: {
              label: ctx => {
                const total = ctx.chart.data.datasets.reduce((soma, ds) => soma + (ds.data[ctx.dataIndex] || 0), 0);
                const val = ctx.raw || 0;
                const pct = total ? ((val / total) * 100).toFixed(1) : 0;
                return ` ${ctx.dataset.label}: ${val} (${pct}%)`;
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            grace: '18%',
            grid: { color: '#f1f5f9' },
            ticks: { precision: 0 }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' }, color: '#334155' }
          }
        }
      }
    });
  }

  updateSlaTipoChart(records) {
    const chart = this.charts.slaTipo;
    if (!chart) return;
    this.slaTipoRecords = records;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const mapa = {}; // { tipo: { dentro, fora } }

    // Usa o colaborador e o periodo (De/Ate) escolhidos no grafico Volume Mensal Dentro e Fora do Prazo
    const colaborador = document.getElementById('slaMensalColaborador')?.value || '';
    const ini = document.getElementById('slaMensalFiltroDataIni')?.value || '';
    const fim = document.getElementById('slaMensalFiltroDataFim')?.value || '';

    records.forEach(r => {
      if (colaborador && this.normalizeResponsavel(r) !== colaborador) return;
      if (ini || fim) {
        const d = (r.data_recebida || '').substring(0, 10);
        if (!d) return;
        if (ini && d < ini) return;
        if (fim && d > fim) return;
      }
      const t = this.normalizeTipo(r);
      mapa[t] = mapa[t] || { dentro: 0, fora: 0 };
      if (this.isDentroDoPrazo(r, hoje)) mapa[t].dentro++;
      else mapa[t].fora++;
    });

    const sorted = Object.entries(mapa).sort((a, b) => (b[1].dentro + b[1].fora) - (a[1].dentro + a[1].fora));
    chart.data.labels = sorted.map(i => i[0]);
    chart.data.datasets[0].data = sorted.map(i => i[1].dentro);
    chart.data.datasets[1].data = sorted.map(i => i[1].fora);
    // Duas barras por tipo: aumenta a altura conforme a quantidade de tipos
    const wrapper = chart.canvas.parentElement;
    if (wrapper) wrapper.style.height = `${Math.max(320, sorted.length * 40 + 70)}px`;
    chart.update();
  }

  // Nome do responsavel normalizado (mesma regra em todos os graficos)
  normalizeResponsavel(r) {
    const resp = (r.responsavel || '').trim();
    return (!resp || resp === '-' || resp === '_') ? 'Não Informado' : resp;
  }

  updateResponsavelChart(records) {
    if (!this.charts.responsavel) return;
    const respMap = {};

    records.forEach(r => {
      const resp = this.normalizeResponsavel(r);
      if (!respMap[resp]) {
        respMap[resp] = { concluidos: 0, analise: 0, redirecionado: 0, total: 0 };
      }
      respMap[resp].total++;
      const s = (r.status || '').trim();
      if (s === 'Concluido' || s === 'Concluído') respMap[resp].concluidos++;
      else if (s === 'Em Analise' || s === 'Em Análise') respMap[resp].analise++;
      else if (s === 'Redirecionado') respMap[resp].redirecionado++;
    });

    // Todos os colaboradores, do maior para o menor volume
    const topResps = Object.entries(respMap)
      .sort((a, b) => b[1].total - a[1].total);

    const chart = this.charts.responsavel;
    const nomes = topResps.map(i => i[0]);
    const foco = this.responsavelFoco;
    const cores = ['#16a34a', '#ca8a04', '#0284c7'];
    chart.data.labels = nomes;
    chart.data.datasets[0].data = topResps.map(i => i[1].concluidos);
    chart.data.datasets[1].data = topResps.map(i => i[1].analise);
    chart.data.datasets[2].data = topResps.map(i => i[1].redirecionado);
    // Colaborador em foco: as barras dos demais ficam esmaecidas
    chart.data.datasets.forEach((ds, i) => {
      ds.backgroundColor = foco ? nomes.map(n => (n === foco ? cores[i] : cores[i] + '40')) : cores[i];
    });
    chart.config.options.scales.x.ticks.font = n => ({
      size: 12,
      weight: foco && chart.data.labels[n.index] === foco ? '900' : '700'
    });
    chart.update();
  }

  // Clique no grafico Carga de Trabalho: somente no nome do colaborador (eixo X), nao nas barras
  onResponsavelClick(evt) {
    const index = this.getResponsavelNoEixo(evt);
    const nome = index !== null ? this.charts.responsavel.data.labels[index] : null;
    if (!nome) return;
    this.setResponsavelFoco(this.responsavelFoco === nome ? null : nome);
  }

  // Indice do colaborador cujo nome (eixo X) esta sob o mouse, ou null
  getResponsavelNoEixo(evt) {
    const chart = this.charts.responsavel;
    const xScale = chart && chart.scales.x;
    if (!xScale || !chart.data.labels.length) return null;
    const rect = chart.canvas.getBoundingClientRect();
    const x = evt.clientX - rect.left;
    const y = evt.clientY - rect.top;
    if (y < xScale.top || y > xScale.bottom || x < xScale.left || x > xScale.right) return null;
    const index = Math.round(xScale.getValueForPixel(x));
    return index >= 0 && index < chart.data.labels.length ? index : null;
  }

  // Define (ou remove, com null) o colaborador em foco na aba Produtividade
  setResponsavelFoco(nome) {
    this.responsavelFoco = nome || null;
    ['timelineProd', 'tipoProd'].forEach(id => {
      const chip = document.getElementById(id + 'Foco');
      const nomeEl = document.getElementById(id + 'FocoNome');
      if (chip) chip.hidden = !this.responsavelFoco;
      if (nomeEl) nomeEl.textContent = this.responsavelFoco || '';
    });
    if (this.lastRecords) {
      this.updateTimelineChart(this.lastRecords);
      this.updateTipoProdChart(this.lastRecords);
      this.updateResponsavelChart(this.lastRecords);
    }
  }

  // Aba Produtividade: tipos de demanda tratados pelo colaborador em foco (ou pela equipe toda)
  initTipoProdChart() {
    const ctx = document.getElementById('chartTipoProd');
    if (!ctx) return;
    this.charts.tipoProd = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [{
          label: 'Demandas da equipe',
          data: [],
          backgroundColor: '#008542',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            beginAtZero: true,
            grace: '18%',
            grid: { color: '#f1f5f9' },
            ticks: { precision: 0 }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 11, weight: '600' }, color: '#334155' }
          }
        }
      }
    });
    document.getElementById('tipoProdFocoLimpar')
      ?.addEventListener('click', () => this.setResponsavelFoco(null));
    document.getElementById('tipoProdMesFocoLimpar')
      ?.addEventListener('click', () => this.setMesFoco(null));
  }

  updateTipoProdChart(records) {
    const chart = this.charts.tipoProd;
    if (!chart) return;
    const foco = this.responsavelFoco;
    const mes = this.mesFoco;
    const countMap = {};
    records.forEach(r => {
      if (foco && this.normalizeResponsavel(r) !== foco) return;
      if (mes && (r.data_recebida || '').substring(0, 7) !== mes) return;
      const t = this.normalizeTipo(r);
      countMap[t] = (countMap[t] || 0) + 1;
    });
    const sorted = Object.entries(countMap).sort((a, b) => b[1] - a[1]);
    chart.data.labels = sorted.map(i => i[0]);
    chart.data.datasets[0].label = foco ? `Demandas de ${foco}` : 'Demandas da equipe';
    chart.data.datasets[0].data = sorted.map(i => i[1]);
    // Muitos tipos: aumenta a altura para os nomes nao se sobreporem
    const wrapper = chart.canvas.parentElement;
    if (wrapper) wrapper.style.height = sorted.length > 10 ? `${sorted.length * 24 + 40}px` : '';
    chart.update();
  }

  updateCategoriaChart(records) {
    this.updateFilteredChart('categoria', records);
  }

  // Periodo padrao da Evolucao Mensal: ano vigente (1o de janeiro ate hoje)
  setTimelinePeriodoPadrao(prefixo) {
    const ini = document.getElementById(prefixo + 'DataIni');
    const fim = document.getElementById(prefixo + 'DataFim');
    const hoje = new Date();
    const pad = n => String(n).padStart(2, '0');
    if (ini) ini.value = `${hoje.getFullYear()}-01-01`;
    if (fim) fim.value = `${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}`;
  }

  // Liga os campos De/Ate e o botao Limpar de um grafico mensal (uma vez)
  bindTimelinePeriodo(prefixo, rerender = () => this.updateTimelineChart(this.lastRecords || [])) {
    this.timelinePeriodoLigado = this.timelinePeriodoLigado || {};
    if (this.timelinePeriodoLigado[prefixo]) return;
    this.timelinePeriodoLigado[prefixo] = true;
    this.setTimelinePeriodoPadrao(prefixo);
    document.getElementById(prefixo + 'DataIni')?.addEventListener('change', rerender);
    document.getElementById(prefixo + 'DataFim')?.addEventListener('change', rerender);
    document.getElementById(prefixo + 'Limpar')?.addEventListener('click', () => {
      this.setTimelinePeriodoPadrao(prefixo);
      rerender();
    });
  }

  // Meses ('AAAA-MM') entre duas datas, em sequencia continua
  mesesEntre(inicio, final) {
    const meses = [];
    if (!inicio || !final || inicio > final) return meses;
    let [a, m] = inicio.split('-').map(Number);
    const [af, mf] = final.split('-').map(Number);
    while ((a < af || (a === af && m <= mf)) && meses.length < 240) {
      meses.push(`${a}-${String(m).padStart(2, '0')}`);
      m++;
      if (m > 12) { m = 1; a++; }
    }
    return meses;
  }

  // Evolucao Mensal: cada grafico tem seu proprio periodo (De/Ate, padrao = ano vigente).
  // Painel: todos os registros. Produtividade: filtra pelo colaborador em foco.
  updateTimelineChart(records) {
    this.lastRecords = records;
    const foco = this.responsavelFoco;
    const alvos = [
      { chart: this.charts.timeline, prefixo: 'timelineFiltro', isProd: false },
      { chart: this.charts.timelineProd, prefixo: 'timelineProdFiltro', isProd: true }
    ].filter(a => a.chart);

    alvos.forEach(({ chart, prefixo, isProd }) => {
      this.bindTimelinePeriodo(prefixo);
      const ini = document.getElementById(prefixo + 'DataIni')?.value || '';
      const fim = document.getElementById(prefixo + 'DataFim')?.value || '';
      const filtrar = foco && isProd;

      const monthMap = {};
      records.forEach(r => {
        const d = (r.data_recebida || '').substring(0, 10);
        if (!/^\d{4}-\d{2}/.test(d)) return;
        if (ini && d < ini) return;
        if (fim && d > fim) return;
        if (filtrar && this.normalizeResponsavel(r) !== foco) return;
        const ym = d.substring(0, 7);
        monthMap[ym] = (monthMap[ym] || 0) + 1;
      });

      // Eixo: todos os meses do periodo (inclusive os sem demandas)
      const presentes = Object.keys(monthMap).sort();
      const meses = this.mesesEntre(
        ini ? ini.substring(0, 7) : presentes[0],
        fim ? fim.substring(0, 7) : presentes[presentes.length - 1]
      );

      if (isProd) this.timelineMonths = meses;
      chart.data.labels = meses.map(ym => this.formatYearMonth(ym));
      chart.data.datasets[0].label = filtrar ? `Demandas de ${foco}` : 'Novas Demandas Recebidas';
      chart.data.datasets[0].data = meses.map(k => monthMap[k] || 0);
      // Mes em foco (somente Produtividade): demais barras ficam esmaecidas
      chart.data.datasets[0].backgroundColor = isProd && this.mesFoco
        ? meses.map(k => (k === this.mesFoco ? '#008542' : '#B7D9C6'))
        : '#008542';
      chart.update();
    });
  }
}

// Exporta instancia global
window.chartsManager = new ChartsManager();
