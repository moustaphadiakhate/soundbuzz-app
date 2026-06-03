# 🎵 SoundBuzz - Créateur de Vidéos Musicales avec Paroles

Application mobile pour créer des montages vidéo stylés avec musique, paroles synchronisées et image de fond.

## ✨ Fonctionnalités

- 🎵 **Import MP3** : Sélectionnez n'importe quel fichier audio
- ⏱️ **Contrôle de lecture** : Définissez quelle portion jouer (start/end)
- 📝 **Paroles synchronisées** : Ajoutez vos paroles ligne par ligne avec timing précis
- 🖼️ **Image de fond personnalisée** : Choisissez votre propre image
- 🎨 **Style visuel magnifique** : Animations fluides, effets visuels, waveform
- 👀 **Prévisualisation en temps réel** : Voyez votre montage instantanément

## 🚀 Démarrage

### Installation des dépendances

```bash
npm install
```

### Lancement de l'app

```bash
npm start
```

Puis scannez le QR code avec Expo Go sur votre téléphone.

## 📱 Utilisation

### 1. Mode Éditeur

L'application démarre en mode éditeur où vous pouvez :

#### 🎵 Section Audio
- Tapez "Sélectionner un MP3" pour choisir votre fichier audio
- Définissez le **début** (en secondes) de la portion à jouer
- Définissez la **fin** (en secondes) de la portion à jouer
- L'audio jouera en boucle entre ces deux points

#### 🖼️ Section Image de fond
- Tapez "Sélectionner une image" pour choisir votre image de fond
- L'image sera affichée avec un overlay sombre pour la lisibilité

#### 📝 Section Paroles
- Tapez "+ Ajouter" pour créer une nouvelle ligne de paroles
- Pour chaque ligne :
  - Entrez le **texte** de la parole
  - Définissez le **Start** (moment où elle apparaît en secondes)
  - Définissez le **End** (moment où elle disparaît en secondes)
- Tapez 🗑️ pour supprimer une ligne

**Exemple de timing :**
```
Ligne 1: "Bonjour" - Start: 0, End: 2
Ligne 2: "Comment ça va" - Start: 2, End: 4.5
Ligne 3: "Très bien merci" - Start: 4.5, End: 7
```

### 2. Mode Prévisualisation

- Tapez le bouton **"▶️ Preview"** en haut à droite
- Votre montage s'affiche avec :
  - Votre image de fond
  - Les paroles qui apparaissent/disparaissent selon le timing
  - Les animations (notes flottantes, icône rotative, waveform)
  - L'audio qui joue automatiquement
- Tapez **"← Éditer"** pour revenir à l'éditeur

## 🎨 Style Visuel

L'app utilise un style moderne avec :
- **Overlay sombre** sur l'image pour contraste
- **Notes musicales flottantes** (♪) qui montent
- **Icône musicale rotative** (🎵)
- **Waveform animée** (barres qui dansent)
- **Transitions fluides** des paroles (FadeIn/FadeOut)
- **Ombres lumineuses** sur le texte des paroles
- **Date en bas à droite**

## 📁 Structure du Projet

```
soundbuzz-app/
├── app/
│   └── index.tsx              # Point d'entrée principal
├── components/
│   ├── ProjectEditor.tsx      # Interface d'édition
│   ├── MusicPlayer.tsx        # Lecteur avec visualisations
│   └── MusicVisualization.tsx # Composants d'animation
├── types/
│   └── project.ts             # Définitions TypeScript
└── package.json
```

## 🛠️ Technologies

- **React Native** - Framework mobile
- **Expo** - Plateforme de développement
- **Expo Router** - Navigation
- **React Native Reanimated** - Animations performantes
- **Expo AV** - Lecture audio
- **Expo Document Picker** - Sélection de fichiers
- **Expo Image Picker** - Sélection d'images
- **TypeScript** - Typage statique

## 💡 Conseils

1. **Synchronisation précise** : Jouez votre audio et notez les timestamps exacts
2. **Paroles courtes** : Les lignes courtes sont plus lisibles
3. **Transitions** : Laissez 0.5-1s entre les lignes pour les transitions
4. **Image de fond** : Choisissez des images pas trop chargées pour la lisibilité
5. **Test** : Prévisualisez souvent pour ajuster les timings

## 🐛 Résolution de problèmes

### L'app ne démarre pas
- Vérifiez que le champ `"main"` dans package.json est `"expo-router/entry"`
- Relancez avec `npm start` puis `c` pour clear cache

### L'audio ne joue pas
- Vérifiez que le fichier est bien un MP3 valide
- Sur iOS, vérifiez les permissions dans Réglages

### Les paroles ne s'affichent pas
- Vérifiez que les timings ne se chevauchent pas
- Vérifiez que startTime < endTime pour chaque ligne

## 📝 Notes

- L'audio joue en boucle entre playbackStart et playbackEnd
- Sans fichier audio, l'app fonctionne en mode démo (paroles changent toutes les 3s)
- Les paroles s'affichent selon la position de lecture de l'audio
- Toutes les données sont en mémoire (non sauvegardées entre les sessions)

## 🚀 Prochaines fonctionnalités possibles

- [ ] Sauvegarde des projets
- [ ] Export vidéo
- [ ] Plus d'effets visuels
- [ ] Filtres pour l'image de fond
- [ ] Import automatique des paroles (LRC)
- [ ] Détection automatique des beats

---

Créé avec ❤️ pour faire de beaux montages musicaux
