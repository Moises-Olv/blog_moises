# 📁 Assets Folder

Esta pasta contém todos os arquivos de mídia do site.

## 🗂️ Estrutura

```
assets/
├── images/          # Imagens do site
│   └── wallpapers/  # Papéis de parede aleatórios
├── music/           # Arquivos de áudio
├── videos/          # Arquivos de vídeo
└── README.md        # Este arquivo
```

## 🖼️ Wallpapers (assets/images/wallpapers/)

### Sistema automático:
- **Carregamento aleatório**: O site escolhe um wallpaper aleatório a cada carregamento
- **Troca automática**: Wallpaper muda a cada 30 segundos
- **Suporte automático**: Detecta wallpapers adicionais automaticamente

### Para adicionar wallpapers:
- **Formatos suportados**: JPG, PNG, WebP
- **Tamanho recomendado**: 1920x1080px ou maior
- **Local**: Coloque na pasta `assets/images/wallpapers/`

### Wallpapers atuais:
- `abstrato.jpg` - Wallpaper abstrato
- `mapa.jpg` - Wallpaper de mapa
- `ps2_bios.jpg` - Wallpaper temático PS2

### Para adicionar mais wallpapers:
- Adicione novos arquivos JPG/PNG na pasta `assets/images/wallpapers/`
- Atualize a lista no arquivo `script.js` se necessário

## �� Images (assets/images/)

### Para usar no site:
- **Avatar pessoal**: `avatar.jpg` ou `avatar.png`
- **Fotos de projetos**: `project-1.jpg`, `project-2.jpg`, etc.
- **Capas de álbuns**: `album-1.jpg`, `album-2.jpg`, etc.
- **Covers de jogos**: `game-1.jpg`, `game-2.jpg`, etc.
- **Screenshots**: `screenshot-1.png`, etc.

### Formatos recomendados:
- **Imagens**: JPG, PNG, WebP
- **Tamanho máximo**: 2MB por arquivo
- **Dimensões**: 
  - Avatar: 200x200px
  - Capas: 300x300px (música) ou 200x280px (jogos)
  - Projetos: 800x600px

## 🎵 Music (assets/music/)

### Para usar no site:
- **Músicas favoritas**: `track-1.mp3`, `track-2.mp3`, etc.
- **Samples**: Pode usar para demonstrações

### Formatos recomendados:
- **Áudio**: MP3, OGG
- **Tamanho máximo**: 5MB por arquivo
- **Qualidade**: 128-192 kbps

## 🎬 Videos (assets/videos/)

### Para usar no site:
- **Demos de projetos**: `demo-1.mp4`, etc.
- **Apresentações**: `presentation-1.mp4`, etc.
- **Gameplays**: Pode usar para seção de jogos

### Formatos recomendados:
- **Vídeo**: MP4, WebM
- **Tamanho máximo**: 20MB por arquivo
- **Resolução**: 1080p ou 720p

## 🔄 Como atualizar o site

### Para substituir placeholders:

1. **Avatar**: Substitua o link em `index.html`:
   ```html
   <img src="assets/images/avatar.jpg" alt="Avatar" class="avatar">
   ```

2. **Músicas**: Atualize os links em `music.html`:
   ```html
   <img src="assets/images/album-1.jpg" alt="Album">
   ```

3. **Jogos**: Atualize em `games.html`:
   ```html
   <img src="assets/images/game-1.jpg" alt="Game">
   ```

4. **Projetos**: Atualize em `projects.html`:
   ```html
   <img src="assets/images/project-1.jpg" alt="Project">
   ```

## 📝 Dicas

- Use nomes descritivos para os arquivos
- Mantenha os arquivos otimizados para web
- Faça backup dos arquivos originais
- Teste todos os links após atualizar

## 🚀 Próximo passo

1. Adicione seus arquivos nas pastas correspondentes
2. Atualize os links no HTML
3. Teste o site localmente
4. Faça o deploy quando estiver pronto
