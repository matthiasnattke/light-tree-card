<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/light-tree-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Light Tree Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=light-tree-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/light-tree-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/light-tree-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/light-tree-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

A decorated tree for your dashboard that **glows like the real one**: same colour, same brightness, and it sparkles when your light plays an effect. Tap the tree to switch it.

![Preview](images/preview.png)

- **Live drawing:** colour and brightness follow the light, effects make the tree sparkle in many colours.
- **Controls:** brightness, mode or effect, and six quick colours. Only what your light supports is shown.
- **Little extras:** a television next to the tree that is on when yours is on, and presents from 24 to 26 December.
- **Twinkly:** the mode selector of the tree is found by itself. Every other light works too, from an LED strip to a plain socket with fairy lights set up as a light.
- Texts in **all languages of Home Assistant**, following the user's language.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Light Tree Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Light Tree Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=light-tree-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/light-tree-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`light-tree-card.js`](https://github.com/matthiasnattke/light-tree-card/raw/main/light-tree-card.js) and, for languages other than English and German, [`light-tree-card-lang.js`](https://github.com/matthiasnattke/light-tree-card/raw/main/light-tree-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/light-tree-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick a Twinkly light.

| Option | Description |
|---|---|
| `entity` | The light (required) |
| `title` | Card title. Without it, the name of the light; `''` hides it |
| `compact` | `true` shows the tree without controls |
| `mode_entity` | Selector for the mode, found by itself for Twinkly |
| `tv` | Media player for the television next to the tree |
| `presents` | `false` leaves out the presents from 24 to 26 December |

```yaml
type: custom:light-tree-card
entity: light.christmas_tree
tv: media_player.living_room
```

## Deutsch

Ein geschmückter Baum fürs Dashboard, der leuchtet wie der echte: gleiche Farbe, gleiche Helligkeit, und bei Effekten funkelt er. Antippen schaltet ihn. Bei Twinkly findet die Karte die Modus-Auswahl selbst. Einrichten lässt sich alles im grafischen Editor.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- The tree has a text for screen readers with its state, brightness and mode.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
