# JWM Theme Builder

# JWM Theme Builder — Editor Visual para Joe's Window Manager

    14 de junho de 2025

  O [JWM (Joe's Window Manager)](https://joewing.net/programs/jwm/) é leve, rápido e configurável via XML — mas editar `~/.jwmrc` à mão é tedioso: 100+ propriedades de cor, fonte, borda, keymap... O **JWM Theme Builder** é um editor visual WYSIWYG que gera `theme.jwm` XML válido com live preview simulado.

## Arquitetura: SPA 3 Arquivos, Zero Build

    - **index.html** (~800 linhas) — estrutura, accordion panels, iframe sandbox preview

    - **app.js** (~2000 linhas, IIFE) — state management, color picker sync, XML generation, html2canvas, localStorage

    - **style.css** — CSS Custom Properties para o builder (não pro JWM), grid layout responsivo

  Zero npm, zero bundler. CDN apenas: Bootstrap 5.3, Font Awesome 6, Google Fonts, html2canvas.

## Live Preview: Iframe Sandbox + CSS-in-JS

  O diferencial: **preview em tempo real**. A cada mudança (debounced 300ms), o JS monta um objeto CSS simulando o que o JWM renderizaria e injeta no `iframe` sandbox via `contentDocument.write()`.

```
// Simplificação do updatePreview()
function updatePreview() {
  const css = generateJWMCSS(themeState); // converte theme object → CSS rules
  const html = `...`;
  previewIframe.contentDocument.write(html);
  previewIframe.contentDocument.close();
}

// generateJWMCSS mapeia:
// theme.colors.background → body { background }
// theme.colors.menu → .jwm-menu { background, color }
// theme.fonts.menu → .jwm-menu { font-family, font-size }
// theme.border → .jwm-window { border }
// ...etc
```

  Tabs no preview: Desktop, Tray, Menu, Pager, Tasklist — cada um renderiza o subset relevante. Não é JWM real (rodaria num X server), mas cobre 90% das decisões visuais.

## Schema JWM 2.4+ Completo: 10 Seções

      SeçãoPropriedadesControles

      Colorsbackground, foreground, focus, border, active, inactive, tray, clock, menu, pager, tasklist (12+)Color picker + hex input sync
      Fontsmenu, clock, tray, pager, tasklistfamily, size, weight, style, variant
      Borderwidth, style, color, radiusnumber, select, color, number
      Trayautohide, position, layer, width, height, clock formatcheckbox, select, number, input
      Clockformat (strftime), timezone, font, colorinput, select, font picker, color
      Menustyle (root/sub), font, colors, icon theme, separatorselect, font, colors, input
      Pagerstyle, colors, font, labeled, outlinedselect, colors, font, checkboxes
      Taskliststyle, colors, font, max width, ellipsisselect, colors, font, number
      Keymapbindings: key, action, modifierTabela add/remove rows
      Clientborder, focus, buttons (close, max, min, shade)colors, font, button styles

## Color Picker Sync: Hex ↔ Picker Bidirecional

  Cada cor tem dois inputs ligados:

```

// app.js
$('#color-bg').on('input', e => {
  $('#color-bg-hex').val(e.target.value);
  updateStateAndPreview('colors.background', e.target.value);
});
$('#color-bg-hex').on('blur', e => {
  if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
    $('#color-bg').val(e.target.value);
    updateStateAndPreview('colors.background', e.target.value);
  }
});
```

## Export: XML JWM Válido + JSON + Screenshot

```

    #1a1a2e
    #e0e0e0
    #00ffff
    ...

  ...
  ...
  ...
  ...
  ...
  ...
  ...
  ... (keymap bindings)
  ...
```

    - `theme.jwm` — XML pronto pra copiar pra `~/.jwmrc` (indentação 4 spaces, DOCTYPE, header comentado)

    - `theme.json` — backup completo do state (importável, restaura tudo + preview)

    - `screenshot.png` — `html2canvas` do iframe preview (CDN jsdelivr)

## Keymap Editor: Tabela Editável

  Bindings JWM (``) editados numa tabela Bootstrap:

    - Colunas: Key (ex: `F1`, `Return`, `space`), Action (menu, close, maximize...), Modifier (A=Alt, C=Control, S=Shift, 4=Super)

    - Botão "+" adiciona linha vazia, "🗑" remove

    - Validação: key obrigatório, action deve ser conhecida (lista fixa JWM)

## Persistência: localStorage Auto-Save

  Chave `jwm-theme-builder-state` salva objeto `theme` completo com debounce 1s. Ao abrir, restaura automaticamente. Botão "Reset to defaults" zera pra tema base JWM.

## Deploy

    1. Servir 3 arquivos estáticos (`index.html`, `app.js`, `style.css`) — Apache, Nginx, Netlify, Vercel, GitHub Pages, `python -m http.server`

    2. HTTPS recomendado (html2canvas em iframe cross-origin pode falhar em HTTP)

    3. Abrir no browser — funciona

## Limitações Conhecidas

    - Preview é simulação CSS — não JWM real (rendering de fonts, hinting, X11 quirks não replicados)

    - Keymap actions limitadas a lista conhecida hardcoded — JWM aceita actions custom via scripts

    - Google Fonts no preview não vêm no export (usuário precisa instalar localmente ou usar fontconfig)

    - `html2canvas` screenshot pode falhar se iframe sandbox bloquear (políticas CSP/COOP)

    - Single-file JS ~2000 linhas — manutenção densa

    - Não valida XML contra DTD/JWM schema — apenas gera estrutura conhecida

  Para criar temas JWM pessoais, resolve. Para ferramenta comunitária, precisaria: validação schema real, preview via Xvfb + JWM headless (Docker), gallery de temas compartilhados, export para `.tar.gz` com fonts inclusas.

    Autor: Keven Castilho (kevencastilho.github.io). Jun/2025. Vanilla JS IIFE + Bootstrap 5 CDN + html2canvas CDN. Zero build, zero npm. Target: JWM 2.4+ XML config.

