document.addEventListener("DOMContentLoaded", () => {
  const mapExp = echarts.init(document.getElementById("map-exp"));
  const mapImp = echarts.init(document.getElementById("map-imp"));
  const mapBal = echarts.init(document.getElementById("map-bal"));

  const chartExp = echarts.init(document.getElementById("chart-exp"));
  const chartImp = echarts.init(document.getElementById("chart-imp"));
  const chartBal = echarts.init(document.getElementById("chart-bal"));

  fetch("BR-exportacoes_importacoes_2025.json")
    .then(res => res.json())
    .then(rawData => {
      const tipos = ["EXP", "IMP", "BAL"];
      const anos = Object.keys(rawData.BAL).sort(); // usa BAL como referência para anos

      function prepareData(tipo) {
        const mapa = {};
        const scatter = [];

        const dataPorAno = rawData[tipo]; // objeto por ano
        for (const ano in dataPorAno) {
          dataPorAno[ano].forEach(d => {
            const pais = d.name;
            const valor = d.us_value;

            if (!mapa[pais]) mapa[pais] = {};
            mapa[pais][ano] = valor;

            scatter.push([ano, valor, pais]);
          });
        }

        return { mapa, scatter };
      }

      function makeMapOption(tipoLabel, mapaData, tipo) {
        const valores = [];
        for (const pais in mapaData) {
          for (const ano in mapaData[pais]) {
            valores.push(mapaData[pais][ano]);
          }
        }

        return {
          title: { text: tipoLabel, left: 'center' },
          tooltip: {
            trigger: "item",
            formatter: params => {
              const pais = params.name;
              const vals = mapaData[pais];
              if (!vals) return `${pais}: sem dados`;
              return `<b>${pais}</b><br/>` +
                Object.entries(vals).map(([ano, v]) => `${ano}: US$ ${v.toLocaleString()}`).join("<br/>");
            }
          },
          visualMap: {
            min: 0,
            max: Math.max(...valores),
            text: ["Alto", "Baixo"],
            calculable: true,
            inRange: { color: ["#fceabb", "#f8b500", "#c21500"] }
          },
          series: [{
            name: tipoLabel,
            type: "map",
            map: "world",
            roam: true,
            emphasis: { label: { show: true } },
            data: Object.entries(mapaData).map(([pais, vals]) => ({
              name: pais,
              value: vals[anos[anos.length - 1]] || 0 // usa último ano
            }))
          }]
        };
      }

      function makeScatterOption(tipoLabel, scatterData) {
        return {
          title: { text: tipoLabel, left: 'center' },
          tooltip: {
            trigger: "item",
            formatter: params => `${params.data[2]}<br/>${params.data[0]}: US$ ${params.data[1].toLocaleString()}`
          },
          xAxis: {
            type: "category",
            data: anos
          },
          yAxis: {
            type: "value",
            axisLabel: { formatter: v => `US$ ${v / 1e9} bi` }
          },
          series: [{
            name: tipoLabel,
            type: "scatter",
            data: scatterData
          }]
        };
      }

      const exp = prepareData("EXP");
      const imp = prepareData("IMP");
      const bal = prepareData("BAL");

      mapExp.setOption(makeMapOption("Exportações", exp.mapa, "EXP"));
      chartExp.setOption(makeScatterOption("Exportações", exp.scatter));

      mapImp.setOption(makeMapOption("Importações", imp.mapa, "IMP"));
      chartImp.setOption(makeScatterOption("Importações", imp.scatter));

      mapBal.setOption(makeMapOption("Balança", bal.mapa, "BAL"));
      chartBal.setOption(makeScatterOption("Balança", bal.scatter));
    })
    .catch(err => console.error("Erro carregando JSON:", err));
});


