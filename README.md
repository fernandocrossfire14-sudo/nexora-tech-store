# NEXORA TECH STORE

Loja virtual demonstrativa construída com Python, Flask, HTML, CSS e JavaScript.

## Executar localmente
1. Instale Python 3.10 ou superior.
2. No terminal, dentro desta pasta, execute: `pip install -r requirements.txt`
3. Execute: `python app.py`
4. Abra: http://127.0.0.1:5000

## Estrutura
- `app.py`: servidor Flask e rota da API de produtos.
- `products.json`: catálogo demonstrativo.
- `templates/index.html`: página da loja.
- `static/css/style.css`: identidade visual e layout responsivo.
- `static/js/app.js`: busca, filtros, carrinho e checkout pelo WhatsApp.

## Observações
- O carrinho fica salvo no navegador usando LocalStorage.
- A finalização abre uma conversa no WhatsApp de suporte configurado.
- Os produtos e preços são fictícios para apresentação; atualize `products.json` antes de usar comercialmente.
- Esta primeira versão não inclui pagamento real, autenticação nem painel administrativo.
- As imagens são carregadas do Unsplash e exigem conexão com a internet.

## Publicação no Render
Este projeto inclui `render.yaml` para criar um Web Service Flask no plano gratuito.
- Build: `pip install -r requirements.txt`
- Start: `gunicorn app:app`
- Região: Virginia
