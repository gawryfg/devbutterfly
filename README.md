# O relógio térmico das borboletas

Site de divulgação científica do artigo **“Developmental plasticity of butterflies: A meta-analysis of temperature effects”**, publicado no *Journal of Animal Ecology* (2026).

## Executar localmente

O site é estático e não exige instalação de dependências. Na pasta do projeto, inicie um servidor local:

```bash
python3 -m http.server 4173
```

Depois, abra `http://localhost:4173`. O servidor é necessário para que o navegador possa carregar o arquivo `metadata.csv` usado no gráfico interativo.

## Estrutura

- `index.html` — narrativa e conteúdo do site
- `styles.css` — identidade visual e responsividade
- `app.js` — animações, simulador térmico e explorador dos dados
- `assets/lifecycle/` — ilustrações PNG transparentes do ciclo de vida
- `metadata.csv` — 673 estimativas de efeito da meta-análise
- PDF do artigo — disponibilizado na seção final

## Referência

Coradini Schirmer, S., & Malheiros Gawryszewski, F. (2026). Developmental plasticity of butterflies: A meta-analysis of temperature effects. *Journal of Animal Ecology*, 95(4), 618–632. https://doi.org/10.1111/1365-2656.70217
