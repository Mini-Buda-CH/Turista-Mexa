// Nombre legible de un bloque
function nombreBloque(b) {
  const texto = b.replace('-', ' ').replace('cafe', 'café');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Menú de construcción
function openBuildMenu(pid = G.turn) {
  if (G.over) {
    return;
  }
  const p = byId(pid);
  let html = selectorJugador('openBuildMenu', pid);
  const grupos = [...new Set(p.props.map(i => G.board[i].pd.grupo))]
    .filter(g => {
      const c = G.board.find(b => b.pd && b.pd.grupo === g);
      return esConstruible(c.pd) && tieneBloque(p, g);
    })
    .sort(
      (a, b) =>
        BLOQUE_ORDER.indexOf(G.board.find(c => c.pd && c.pd.grupo === a).pd.bloque) -
        BLOQUE_ORDER.indexOf(G.board.find(c => c.pd && c.pd.grupo === b).pd.bloque)
    );

  if (p.inIslas) {
    html +=
      '<p>Está en las Islas Marías: no puede comprar ni vender hasta arreglar su situación.</p>';
  } else if (!grupos.length) {
    html += '<p>No tiene ningún bloque completo de estados.</p>';
  } else {
    html += `<p><small>Casas en el Banco: ${G.casasBanco} · Hoteles: ${G.hotelesBanco}</small></p><table class="mtable">`;
    grupos.forEach(g => {
      const cells = G.board.map((c, i) => ({ c, i })).filter(x => x.c.pd && x.c.pd.grupo === g);
      const bloque = cells[0].c.pd.bloque;
      const hipotecado = cells.some(x => x.c.mortgaged);
      const minCasas = Math.min(...cells.map(x => (x.c.hotel ? 5 : x.c.houses)));
      const todas4 = cells.every(x => x.c.houses === 4 || x.c.hotel);
      const btns = cells
        .map(({ c, i }) => {
          let estado;
          let costo;
          let ok;
          if (c.hotel) {
            estado = '🏨';
            costo = 'Hotel (máximo)';
            ok = false;
          } else if (c.houses < 4) {
            estado = c.houses + ' 🏠';
            ok = c.houses === minCasas;
            costo = ok ? `Casa $${fmt(c.pd.casa)}` : 'Construye parejo ⚠️';
          } else {
            estado = '4 🏠';
            ok = todas4;
            costo = ok ? `Hotel $${fmt(c.pd.hotel)}` : 'Faltan 4 casas en el bloque ⚠️';
          }
          return `<td><button class="btn btn-buy mcell" ${ok && !hipotecado ? '' : 'disabled'} onclick="doBuild(${i},${pid})">${c.n}<br><small>${estado} | ${costo}</small></button></td>`;
        })
        .join('');
      const vender = cells.some(x => x.c.houses || x.c.hotel)
        ? `<td><button class="btn btn-mort mcell" onclick="venderEdificiosBloque(${cells[0].i},${pid})">Vender edificios<br><small>a mitad de precio</small></button></td>`
        : '<td></td>';
      html += `<tr><td class="mbloque" style="background:var(--color-bloque-${bloque})">${nombreBloque(bloque)}${hipotecado ? '<br><small>hipotecado</small>' : ''}</td>${btns}${vender}</tr>`;
    });
    html += '</table>';
  }
  showModal(
    'Construir 🛠️',
    desc(
      'Construye parejo en todo el bloque. Con 4 casas en cada estado puedes cambiar a hotel (las 4 casas regresan al Banco). No se puede construir si algún estado del bloque está hipotecado.'
    ) + html,
    btnCerrar
  );
}

// Menú de hipotecas
function openMortgageMenu(pid = G.turn) {
  if (G.over) {
    return;
  }
  const p = byId(pid);
  let html = selectorJugador('openMortgageMenu', pid);
  const hipotecables = p.inIslas
    ? []
    : p.props.filter(i => {
        const c = G.board[i];
        return !c.mortgaged && !c.hotel && c.houses === 0;
      });
  const liberables = p.props.filter(i => G.board[i].mortgaged);
  if (p.inIslas) {
    html += '<p>Está en las Islas Marías: no puede hipotecar.</p>';
  }
  if (!hipotecables.length && !liberables.length) {
    html += '<p>No tiene propiedades para hipotecar o liberar.</p>';
  } else {
    html += '<table class="mtable"><tr><th>Propiedad</th><th>Acción</th></tr>';
    hipotecables.forEach(i => {
      const c = G.board[i];
      html += `<tr><td>${c.n}<br><small>Recibe: $${fmt(c.pd.hipoteca)}</small></td>
          <td><button class="btn btn-mort" onclick="doMortgage(${i},${pid})">🏦 Hipotecar</button></td></tr>`;
    });
    liberables.forEach(i => {
      const c = G.board[i];
      const costo = costoLiberar(c);
      html += `<tr><td>${c.n}<br><small>Liberar: $${fmt(costo)}</small></td>
          <td><button class="btn btn-buy" ${p.money >= costo ? '' : 'disabled'} onclick="doUnmortgage(${i},${pid})">💸 Liberar</button></td></tr>`;
    });
    html += '</table>';
  }
  showModal(
    'Hipoteca / Liberación 🏦',
    desc(
      'Sólo se hipotecan propiedades sin casas ni hotel; el Banco presta la mitad de su valor. Para liberarla se paga la hipoteca + 10%.'
    ) + html,
    btnCerrar
  );
}

// Menú de venta
function openSellMenu(pid = G.turn) {
  if (G.over) {
    return;
  }
  const p = byId(pid);
  let html = desc(
    'Transacción privada al precio que acuerden. Las casas y hoteles no se venden a otro jugador; si el bloque tiene edificios, primero se venden al Banco. Una propiedad hipotecada se vende hipotecada.'
  );
  html += '<div class="mlabel">Vendedor</div>' + selectorJugador('openSellMenu', pid);
  const compradores = G.players.filter(o => !o.bankrupt && !o.inIslas && o.id !== pid);
  const vendibles = p.props.filter(i => !bloqueConEdificios(G.board[i]));
  let puedeVender = false;
  if (p.inIslas) {
    html += '<p>Está en las Islas Marías: no puede vender.</p>';
  } else if (!p.props.length) {
    html += '<p>No tiene propiedades.</p>';
  } else if (!compradores.length) {
    html += '<p>No hay jugadores que puedan comprar.</p>';
  } else if (!vendibles.length) {
    html += '<p>Primero vende al Banco los edificios de sus bloques.</p>';
  } else {
    puedeVender = true;
    const opciones = p.props
      .map(i => {
        const c = G.board[i];
        const bloqueado = bloqueConEdificios(c);
        return `<option value="${i}" ${bloqueado ? 'disabled' : ''}>${c.n}${c.mortgaged ? ' (hipotecada)' : ''}${bloqueado ? ' — tiene edificios en el bloque' : ''}</option>`;
      })
      .join('');
    html += `<div class="mform">
        <div><label for="sell-prop">Propiedad</label><select id="sell-prop" onchange="sellPrecioSugerido()">${opciones}</select></div>
        <div><label for="sell-buyer">Comprador</label><select id="sell-buyer" onchange="sellResumen()">${compradores.map(o => `<option value="${o.id}">${esc(o.name)} ${o.ficha} · $${fmt(o.money)}</option>`).join('')}</select></div>
        <div class="mfull"><label for="sell-price">Precio acordado</label>
          <div class="mprice"><span>$</span><input id="sell-price" type="number" min="0" step="500" value="0" oninput="sellResumen()"></div></div>
        <div class="msummary" id="sell-summary"></div>
      </div>`;
  }
  showModal(
    'Venta de propiedades 🤝',
    html,
    `<button class="btn btn-pass btn-lg" onclick="closeModal()">Cancelar</button>
       ${puedeVender ? `<button class="btn btn-buy btn-lg btn-primary" onclick="confirmSale(${pid})">Vender 🤝</button>` : ''}`
  );
  if (puedeVender) {
    document.getElementById('sell-prop').value = String(vendibles[0]);
    sellPrecioSugerido();
  }
}

function sellPrecioSugerido() {
  const c = G.board[parseInt(document.getElementById('sell-prop').value, 10)];
  document.getElementById('sell-price').value = String(c.pd.precio);
  sellResumen();
}

// Resumen de la venta
function sellResumen() {
  const c = G.board[parseInt(document.getElementById('sell-prop').value, 10)];
  const buyer = byId(parseInt(document.getElementById('sell-buyer').value, 10));
  const price = parseInt(document.getElementById('sell-price').value, 10) || 0;
  const el = document.getElementById('sell-summary');
  const falta = buyer.money < price;
  el.classList.toggle('falta', falta);
  el.innerHTML = falta
    ? `⚠️ ${esc(buyer.name)} sólo tiene $${fmt(buyer.money)}`
    : `<b>${c.n}</b> pasa a <b>${esc(buyer.name)}</b> por <b>$${fmt(price)}</b> <small>(valor en título $${fmt(c.pd.precio)})</small>`;
}
