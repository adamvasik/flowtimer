<div align="center">
  <img src="public/favicon.svg" alt="FlowTimer Logo" width="84" height="84" />
  <h1>FlowTimer</h1>
  <p>
    <strong>Concurrent desktop timer and parallel routine manager built with Tauri, React, and Rust.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/version-1.0.0-06b6d4?style=flat-square" alt="Version 1.0.0" />
    <img src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Tauri-v2-8b5cf6?style=flat-square&logo=tauri&logoColor=white" alt="Tauri v2" />
    <img src="https://img.shields.io/badge/React-18-06b6d4?style=flat-square&logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5.6-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Rust-2021-f97316?style=flat-square&logo=rust&logoColor=white" alt="Rust" />
    <img src="https://img.shields.io/badge/platform-Windows-0078d6?style=flat-square&logo=windows&logoColor=white" alt="Windows" />
  </p>
</div>

---

## Overview

Most productivity timers force you into a single, sequential countdown loop. **FlowTimer** is designed for real-world workflows and routines where multiple activities happen **in parallel**—for example, running a 45-minute outdoor walk timer alongside a 20-minute red light session, a 15-minute relaxation timer, and untimed checklist items at the same time.

Backed by a timestamp-based monotonic clock engine and local atomic persistence, FlowTimer stays accurate even when backgrounded or paused across app restarts.

---

## Key Features

- **Concurrent Multi-Timer Execution** — Run, pause, reset, and monitor any number of independent countdown timers simultaneously, with batch **Start All**, **Pause All**, and **Reset All** sidebar controls.
- **Zero-Drift Monotonic Timing** — Tracks elapsed time using `start_timestamp_ms` and `accumulated_elapsed_ms` rather than naive interval counters, preventing drift from UI throttling or system sleep.
- **Parallel Routines Library** — Bundle timed tasks and untimed checklist items into reusable routines. Create, edit, duplicate, or load an entire routine onto the active Dashboard in one click.
- **Untimed Checklist Tasks** — Track hydration, supplements, or preparation steps right beside active countdowns.
- **Automated Routine Scheduling** — Schedule routines to trigger **Once**, **Daily**, on **Weekdays**, on **Weekends**, or on **Custom Days**, with optional **Auto-Start** and due-time notifications.
- **Synthesized Web Audio Chimes** — Zero external audio asset dependencies. Choose between `ZenChime`, `DigitalPulse`, `Marimba`, and `SoftGong` presets with adjustable volume and instant in-app preview.
- **Native Desktop Alerts & In-App Toasts** — Receive OS-level push notifications (via Tauri Notification Plugin) and interactive toast banners with quick actions when timers finish or scheduled routines come due.
- **100% Local & Private Persistence** — All active timers, routines, schedules, and preferences are saved atomically to `flowtimer_data.json` on your local machine—no accounts, telemetry, or cloud sync required.
- **Accidental Reset Guard** — Optional confirmation dialog before resetting active or progressed timers.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Desktop Shell & Backend** | [Tauri v2](https://v2.tauri.app/), Rust (Edition 2021), `serde`, `chrono`, `uuid`, `tokio` |
| **Frontend UI** | [React 18](https://react.dev/), TypeScript 5.6, [Vite 5](https://vitejs.dev/), [Tailwind CSS 3](https://tailwindcss.com/), [Lucide Icons](https://lucide.dev/) |
| **Audio & Notifications** | Web Audio API Synthesizer, `@tauri-apps/plugin-notification` |
| **Storage** | Atomic JSON file persistence (`flowtimer_data.json` in Tauri app data directory) |

---

## Installation

### Option 1: Download Pre-built Windows Release

1. Go to the **[Releases](https://github.com/adamvasik/flowtimer/releases)** page on GitHub.
2. Download either:
   - **`FlowTimer_1.0.0_x64-setup.exe`** — Standard Windows installer (recommended).
   - **`FlowTimer-1.0.0-portable.exe`** — Standalone portable executable.
3. Launch FlowTimer.

> [!NOTE]
> FlowTimer requires the **Microsoft Edge WebView2 Runtime**, which is pre-installed on Windows 11 and most Windows 10 systems.

### Option 2: Build from Source

#### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- [Rust & Cargo](https://www.rust-lang.org/tools/install)
- Windows C++ Build Tools (Visual Studio Build Tools with *Desktop development with C++*) and WebView2 Runtime

#### Steps

```bash
# 1. Clone the repository
git clone https://github.com/adamvasik/flowtimer.git
cd FlowTimer

# 2. Install frontend dependencies
npm install

# 3. Run in desktop development mode
npm run tauri dev
```

*(To preview only the web frontend in your browser without the Tauri shell, run `npm run dev`.)*

#### Build Release Executable

```bash
npm run tauri build
```

Compiled binaries will be generated under:
- `src-tauri/target/release/flow-timer.exe` (standalone executable)
- `src-tauri/target/release/bundle/nsis/FlowTimer_1.0.0_x64-setup.exe` (Windows NSIS installer)

---

## Project Structure

```text
FlowTimer/
├── public/
│   └── favicon.svg                 # Vector app emblem
├── src/
│   ├── components/
│   │   ├── AddRoutineModal.tsx     # Create/edit parallel routine modal
│   │   ├── AddScheduleModal.tsx    # Routine scheduler configuration modal
│   │   ├── AddTimerModal.tsx       # Quick timer / checklist task modal
│   │   ├── ConfirmModal.tsx        # Safety confirmation dialog
│   │   ├── Dashboard.tsx           # Active concurrent timers & checklists view
│   │   ├── FlowLogo.tsx            # Bespoke sidebar vector logo
│   │   ├── Navbar.tsx              # Sidebar navigation & batch controls
│   │   ├── RoutinesView.tsx        # Saved parallel routines library
│   │   ├── ScheduleView.tsx        # Automated schedule manager
│   │   ├── SettingsView.tsx        # Audio chimes, notifications & preferences
│   │   └── TimerCard.tsx           # Individual timer/checklist card
│   ├── styles/
│   │   └── index.css               # Tailwind & dark theme base styles
│   ├── App.tsx                     # Root state, 250ms loop & scheduler engine
│   ├── audio.ts                    # Web Audio API chime synthesizer
│   ├── main.tsx                    # React entry point
│   ├── scheduler.ts                # Schedule frequency & due-time evaluation
│   ├── store.ts                    # Tauri IPC bridge & web fallback persistence
│   ├── timerLogic.ts               # Monotonic countdown calculations
│   └── types.ts                    # Shared TypeScript domain interfaces
├── src-tauri/
│   ├── capabilities/               # Tauri v2 capability permissions
│   ├── icons/                      # App icons (.ico / .png)
│   ├── src/
│   │   ├── commands.rs             # Tauri IPC command handlers
│   │   ├── lib.rs                  # App setup, plugins & state registration
│   │   ├── main.rs                 # Windows subsystem entry point
│   │   ├── models.rs               # Rust serde data models
│   │   ├── storage.rs              # Atomic local JSON storage & seed state
│   │   └── timer_engine.rs         # Backend monotonic timer logic & tests
│   ├── Cargo.toml                  # Rust crate manifest
│   └── tauri.conf.json             # Tauri app & bundle configuration
├── LICENSE                         # MIT License
├── package.json                    # Frontend dependencies & scripts
└── README.md
```

---

## Testing

Verify the frontend TypeScript types & production bundle:

```bash
npm run build
```

Run the Rust backend unit test suite (covers monotonic timer accuracy, task state transitions, and atomic JSON storage recovery):

```bash
cd src-tauri
cargo test
```

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
