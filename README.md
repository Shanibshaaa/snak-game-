# 🐍 Snake Game

A full-screen, smooth Snake game built with pure HTML, CSS, and JavaScript. No libraries or frameworks needed.

---

## 📁 Project Structure

```
snake-game/
├── index.html   ← Game layout
├── style.css    ← Full-screen styles
├── script.js    ← Game logic & rendering
└── README.md    ← This file
```

---

## 🚀 How to Run

1. Put all 4 files in the **same folder**
2. Open `index.html` in your browser (Chrome or Edge recommended)
3. Click **PLAY** or press `Space` / `Enter` to start

> ✅ No internet required. No install needed. Just open the file.

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| `Arrow Up` or `W` | Move Up |
| `Arrow Down` or `S` | Move Down |
| `Arrow Left` or `A` | Move Left |
| `Arrow Right` or `D` | Move Right |
| `Space` or `Enter` | Start / Restart |

---

## ✨ Features

- 🖥️ **True full screen** — covers 100% of the browser window
- 🌈 **Rainbow colors** — snake and food color shifts every apple
- 💨 **Smooth movement** — interpolated animation at 60fps
- 💥 **Particle burst** — explosion effect on every apple eaten
- 📈 **Gets harder** — snake speeds up every apple, brutal by the end
- 🏆 **Score tracking** — live score and best score shown on screen
- 👁️ **Snake eyes** — head always looks in the direction of movement

---

## ⚙️ Difficulty Scaling

| Apples Eaten | Speed | Difficulty |
|---|---|---|
| 0 | 120ms | Normal |
| 5 | 100ms | Medium |
| 10 | 75ms | Fast |
| 15 | 55ms | Very Fast |
| 18+ | 45ms | Brutal |

Speed increases by **4ms per apple** eaten, down to a minimum of **45ms**.

---

## 🛠️ How It Works

### `index.html`
Sets up the canvas, score display, and overlay screen. Links `style.css` and `script.js`.

### `style.css`
Uses `position: fixed` with `100vw / 100vh` to make the canvas cover the full screen. Score floats on top. Overlay centers the title and button.

### `script.js`
- **Grid** — screen divided into `28×28px` cells
- **Game loop** — `requestAnimationFrame` with delta time accumulator
- **Smooth rendering** — snake position interpolated between logic ticks
- **Collision** — checks wall and self on every tick
- **Particles** — burst of 20 glowing dots on each apple eaten
- **Color system** — HSL hue shifts every apple for rainbow effect

---

## 🖥️ Browser Support

| Browser | Works? |
|---------|--------|
| Chrome | ✅ Yes |
| Edge | ✅ Yes |
| Firefox | ✅ Yes |
| Safari | ✅ Yes |

---

## 👨‍💻 Built With

- HTML5 Canvas API
- CSS3 (Flexbox, Fixed Layout)
- Vanilla JavaScript (ES6+)
