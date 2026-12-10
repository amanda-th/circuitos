# gira

Aplicativo web leve de treinos em circuito só com o peso do corpo (ou improvisando com cadeira, livro e parede), com estética **Frutiger Aero / Web 2.0** e layout responsivo para celular e computador.

**[Acessar o aplicativo ao vivo → https://amanda-th.github.io/gira-circuitos/](https://amanda-th.github.io/gira-circuitos/)**

---

## Prévia

<table>
  <tr>
    <td align="center" width="68%">
      <img src="assets/readme/home-desktop.jpg" alt="Tela inicial no computador" />
      <br /><sub><b>Computador</b> — grade estilo catálogo e estatísticas em largura total</sub>
    </td>
    <td align="center" width="32%">
      <img src="assets/readme/home-mobile.jpeg" alt="Tela inicial no celular" />
      <br /><sub><b>Celular</b> — layout compacto pensado para uso com uma mão</sub>
    </td>
  </tr>
</table>

### Animações procedurais em código

Todas as animações dos exercícios são geradas em tempo real em SVG (cinemática inversa/direta com interpolação cúbica suave), sem depender de vídeos ou bibliotecas pesadas:

<p align="center">
  <img src="assets/readme/animacoes.gif" alt="Demonstração das animações procedurais dos exercícios" />
</p>

### Detalhes do treino, player e temas

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/readme/treino-detalhes.jpg" alt="Detalhes do treino com cards dos exercícios e desafio final" />
      <br /><sub><b>Detalhes do treino</b> — cards viráveis, lados direito/esquerdo e desafio final da prancha</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/readme/player-preparo.jpg" alt="Player de treino em modo widescreen" />
      <br /><sub><b>Player guiado</b> — timer circular, bipes e dicas de postura faladas por voz</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/readme/player-dica.png" alt="Card virado mostrando dica durante o treino" />
      <br /><sub><b>Card virável no player</b> — toque para ver a dica e foto de referência a qualquer momento</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/readme/temas.png" alt="Seletor de temas de cores" width="340" />
      <br /><sub><b>4 temas de cores</b> — lagoa, lime, pêssego e chiclete</sub>
    </td>
  </tr>
</table>

---

## Funcionalidades

- **18 treinos organizados por categoria**: corpo todo, superiores, inferiores, cardio, abdominais, glúteo + abs, improvisado em casa e alongamentos pós-treino — além do desafio final de prancha nos circuitos.
- **Animações procedurais em SVG**: bonequinho animado em código (IK/FK com interpolação Hermite monotônica), com cards viráveis mostrando fotos de referência e dicas de execução.
- **Lado direito, esquerdo e alternado explícitos**: exercícios unilaterais divididos em direita e esquerda nos treinos e alongamentos.
- **Player guiado por voz e som**:
  - Pausas fixas de 10 segundos entre exercícios, entre voltas e antes do desafio final nos circuitos.
  - Narração em português (Web Speech API) anunciando o exercício, o próximo passo e **dicas de postura no meio da execução**.
  - Bipes de contagem regressiva e bloqueio de tela ativa (Wake Lock).
- **Estatísticas e calorias**: acompanha treinos na semana, minutos, estimativa de gasto calórico (`~kcal` por treino e acumulado semanal) e total histórico.
- **Login e sincronização na nuvem (Firebase)**: login com Google ou E-mail/Senha via Firebase Authentication e histórico sincronizado por usuário no Cloud Firestore, com funcionamento offline automático em `localStorage`.
- **4 temas de cores**: `lagoa`, `lime`, `pêssego` e `chiclete`.
- **Layout adaptativo**: visual mobile compacto no celular e grade estilo catálogo + player widescreen no computador.

## Estrutura do projeto

```text
circuitos/
├── index.html                    # página principal (entrada do GitHub Pages)
├── firebase.json                 # configuração de Auth e Firestore Rules
├── assets/
│   ├── img/                      # fotos de referência dos exercícios
│   └── readme/                   # prints e GIF de demonstração do README
├── config/
│   ├── firebase-config.js        # configuração pública do app Web no Firebase
│   └── firebase-config.example.js
├── css/
│   └── style.css                 # estilos, temas e responsividade mobile/desktop
├── firebase/
│   └── firestore.rules           # regras de segurança do Cloud Firestore
├── js/
│   ├── app.js                    # motor de animação SVG, telas, player e voz
│   ├── cloud.js                  # integração Firebase Auth + Firestore
│   ├── exercises.js              # catálogo de exercícios, animações e dicas
│   └── workouts.js               # definição dos treinos e cálculo de tempo/kcal
└── tools/
    └── debug.html                # visualizador de frames de todas as animações
```

## Como rodar localmente

Por usar módulos ES (`js/cloud.js`) e Firebase Authentication, abra o projeto com um servidor HTTP local (em vez de `file://`):

```bash
# Exemplo com Node.js
npx serve .

# Ou com Python
python -m http.server 5500
```

Depois acesse `http://localhost:3000` (ou `http://localhost:5500`) no navegador.

Para inspecionar os frames das animações individualmente, abra `/tools/debug.html` (ou `/tools/debug.html?ids=squat,climbers` para filtrar exercícios específicos).

## Configuração do Firebase (opcional)

O aplicativo funciona normalmente sem Firebase salvando o histórico no navegador (`localStorage`). Para ativar login e sincronização na nuvem:

1. Crie um projeto no [Console do Firebase](https://console.firebase.google.com/) (o plano gratuito **Spark** já cobre Auth e Firestore).
2. Ative **Authentication** (provedores *Google* e *E-mail/Senha*) e **Cloud Firestore**.
3. Copie `config/firebase-config.example.js` para `config/firebase-config.js` e preencha com as credenciais públicas do seu app Web.
4. Publique as regras de segurança:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules
   ```
5. Em **Authentication → Settings → Authorized domains**, adicione o domínio onde o site está hospedado (ex.: `amanda-th.github.io` para GitHub Pages, ou `127.0.0.1` se usar Live Server).

> **Segurança**: as chaves em `config/firebase-config.js` são identificadores públicos do SDK Web. A proteção dos dados é garantida pelas regras em `firebase/firestore.rules`, que isolam cada usuário ao próprio histórico (`users/{uid}/history`) com validação estrita de campos e limites. Nunca suba chaves privadas de *Service Account* ou arquivos `.env`.
