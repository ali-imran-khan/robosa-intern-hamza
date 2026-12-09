# Robosa 2D Arduino & Electronics Sandbox

An interactive 2D browser-based Arduino Uno and electronics workbench designed for junior and school learners. Build circuits with **73 interactive components**, program visually or in Arduino C++ inside **RoboBrain**, inspect pins up close with **Part Observer**, and run live electrical + microcontroller simulations directly in the browser.

## Highlights

- **73 Interactive Components across 9 Categories:** Arduino Uno R3, full/half/mini breadboards, passives, switches, 16 input sensors, 11 outputs & displays (LED, RGB LED, Servo, DC Motor, LCD 16×2, 7-Segment, 4-Digit Clock), 6 power sources (9V, AA, Coin Cell, Solar, Potato, Lemon), instruments (Multimeter, Bench Power Supply, Oscilloscope), transistors/relays/regulators/L293D, and 15 digital logic ICs.
- **Robosa Studio Art & Real Parts Toggle:** Friendly illustrated vector hardware by default, with a one-click **Part Visual Style** toggle in the top-right menu to switch between **Studio Art** and **Real Parts** (`@wokwi/elements`) with pixel-identical pin alignment.
- **RoboBrain Coding Studio:** Switch smoothly between **`Blocks`** (Blockly Zelos), **`Blocks and Code`** (split view with plain-English C++ line explanations), and **`C++ Code`** (syntax-highlighted CodeMirror 6 editor), plus a live TX/RX **Bot Console** (Serial Monitor).
- **Student-Friendly Guidance:** Starter Essentials (12 parts) vs. All Parts (73) with typo-tolerant `fuse.js` search, `20px` magnetic wire auto-snap, valid-pin spotlighting, one-click **Auto-Fix Wire**, plain-English AVR-GCC error translation, live animated current-flow dots, and Dual Obsidian Dark / Daylight Light themes.
- **7 Ready-Made Starter Examples:** Including Arduino Uno circuits (*Button Light Switch*, *Dimmer Dial & Alarm*, *Smart Distance Alarm*) and standalone boardless labs (*Potato Battery LED Lab*, *AND Logic Gate Lab*, *H-Bridge Motor Reverser*).

---

## Prerequisites

- **Node.js** `18+` (LTS recommended) and **npm** `9+`
- *(Optional, for live Arduino Uno sketch compilation)* A running Robosa Arduino compile backend on port `8080` (or a custom compile endpoint URL).
  - **Note:** Standalone boardless circuits (batteries, switches, LEDs, motors, multimeters, and digital logic ICs) simulate **100% locally in the browser** without needing any backend server.

---

## Running Locally

1. **Navigate into the `sandbox` folder:**

   ```bash
   cd sandbox
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the local development server:**

   ```bash
   npm run dev
   ```

4. **Open the Sandbox Workbench in your browser:**

   ```text
   http://localhost:5173/sandbox
   ```

   > **Important:** Make sure to include `/sandbox` in the URL (`http://localhost:5173/sandbox`) to launch the full-viewport 2D Arduino Sandbox Workbench.

---

## Connecting the Arduino Compile Backend (Optional)

When pressing **Run Circuit** on an Arduino Uno circuit, the sandbox compiles your sketch into an Intel HEX binary and executes it locally on an in-browser ATmega328P emulator (`avr8js`).

- By default, the app posts sketches to `http://localhost:8080/compile` (with a built-in Vite dev proxy on `/compile` → `http://localhost:8080`).
- To point to a different local or hosted compile server, create a `.env.local` file inside `sandbox/`:

  ```env
  VITE_COMPILE_ENDPOINT=http://localhost:8080/compile
  ```

  Then restart `npm run dev`.

---

## Production Build & Preview

To type-check (`tsc`) and build an optimized production bundle:

```bash
cd sandbox
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

Then open `http://localhost:4173/sandbox`.

---

## Folder Structure

```text
sandbox/
├── index.html                  # App entry HTML
├── package.json                # Dependencies & scripts (dev, build, preview)
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite dev server (port 5173) & /compile proxy
└── src/
    ├── App.tsx                 # Route switch (/sandbox -> SandboxPage)
    ├── main.tsx                # React 18 root mount
    ├── sandbox/
    │   ├── SandboxPage.tsx     # Main workbench orchestrator
    │   ├── blockly/            # Custom Arduino Blockly blocks, themes & generator
    │   ├── components/         # Canvas, WireLayer, Palette, RoboBrain, Studio Art SVGs
    │   ├── engine/             # Electrical solver, display decoders & logic IC engine
    │   ├── ui/                 # RoboButton, RobosaBotMascot, CodeMirror, soundFx, error translator
    │   ├── componentRegistry.ts
    │   ├── netlistRunner.ts
    │   ├── pinCoords.ts
    │   ├── presets.ts
    │   └── validateCircuit.ts
    └── simulator/              # AVR8js runner, compileClient & peripheral models
```

---

## Troubleshooting

- **Blank page or wrong workspace at `http://localhost:5173`:** Navigate directly to `http://localhost:5173/sandbox`.
- **"Compiler Server Unavailable" when running an Arduino Uno circuit:** Ensure your Arduino compile backend is listening on port `8080` (or set `VITE_COMPILE_ENDPOINT` in `sandbox/.env.local`). Boardless presets (*Potato Battery LED Lab*, *AND Logic Gate Lab*, *H-Bridge Motor Reverser*) run without a compile server.
- **Clean reinstall if dependencies fail:** Delete `sandbox/node_modules` and re-run `npm install`.
