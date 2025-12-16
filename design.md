# Snow Rider Fitness - Design Document

## App Concept
スノーボーダーに特化した筋トレアプリ。体幹・腰・足のトレーニングを中心に、スノーボードのパフォーマンス向上をサポートする。

---

## Screen List

### 1. Home (ホーム)
- 今日のトレーニング概要
- クイックスタートボタン
- 進捗サマリー（週間統計）
- おすすめトレーニング

### 2. Workouts (トレーニング一覧)
- カテゴリ別フィルター（体幹/腰/足）
- トレーニングカードリスト
- 難易度表示
- 所要時間表示

### 3. Workout Detail (トレーニング詳細)
- トレーニング名・説明
- ターゲット部位
- セット数・回数
- 動画/画像プレビュー
- 開始ボタン

### 4. Active Workout (トレーニング実行)
- タイマー/カウンター
- 現在のエクササイズ表示
- 次のエクササイズプレビュー
- 一時停止/スキップ/終了

### 5. Progress (進捗)
- 週間/月間グラフ
- 完了トレーニング履歴
- 連続日数カウンター
- 部位別トレーニング比率

### 6. Settings (設定)
- 通知設定
- 休憩時間設定
- テーマ設定

---

## Primary Content and Functionality

### トレーニングカテゴリ
1. **体幹 (Core)** - プランク、サイドプランク、バイシクルクランチ等
2. **腰 (Hip/Lower Back)** - ヒップブリッジ、バックエクステンション等
3. **足 (Legs)** - スクワット、ランジ、カーフレイズ等

### 各トレーニングデータ
- ID
- 名前
- カテゴリ
- 説明
- 難易度 (1-3)
- 所要時間
- セット数
- 回数/秒数
- ターゲット筋肉
- スノーボードへの効果説明

---

## Key User Flows

### Flow 1: クイックスタート
Home → クイックスタートタップ → Active Workout → 完了 → 結果表示 → Home

### Flow 2: カテゴリ別トレーニング選択
Workouts Tab → カテゴリフィルター → トレーニングカードタップ → Detail → 開始 → Active Workout

### Flow 3: 進捗確認
Progress Tab → 週間/月間切り替え → グラフ表示 → 履歴スクロール

---

## Color Choices

### Primary Palette (スノーボード/ウィンタースポーツテーマ)

| Role | Color | Hex |
|------|-------|-----|
| **Primary** | Ice Blue | `#00D4FF` |
| **Primary Dark** | Deep Blue | `#0099CC` |
| **Accent** | Snow White | `#F0F8FF` |
| **Background (Dark)** | Night Mountain | `#0D1B2A` |
| **Background (Light)** | Snow | `#F8FAFC` |
| **Surface (Dark)** | Dark Slate | `#1B2838` |
| **Surface (Light)** | Light Gray | `#E8EEF2` |
| **Text Primary (Dark)** | White | `#FFFFFF` |
| **Text Primary (Light)** | Dark | `#1A1A2E` |
| **Text Secondary** | Cool Gray | `#8B9CAF` |
| **Success** | Green | `#00C853` |
| **Warning** | Orange | `#FF9500` |
| **Error** | Red | `#FF3B30` |

### Design Rationale
- **Ice Blue (#00D4FF)**: 雪山の氷や空をイメージした鮮やかなブルー
- **Night Mountain (#0D1B2A)**: 夜のゲレンデをイメージしたダークテーマ
- **クールでスポーティな印象**: スノーボードのエッジの効いたデザイン

---

## Typography

| Type | Size | Weight | Line Height |
|------|------|--------|-------------|
| Title | 32px | Bold | 40px |
| Subtitle | 24px | SemiBold | 32px |
| Heading | 20px | SemiBold | 28px |
| Body | 16px | Regular | 24px |
| Caption | 14px | Regular | 20px |
| Small | 12px | Regular | 16px |

---

## Spacing & Layout

- **Base Unit**: 8px
- **Padding**: 16px (standard), 24px (sections)
- **Card Radius**: 16px
- **Button Radius**: 12px
- **Touch Target**: 44px minimum

---

## Tab Bar Configuration

| Tab | Icon (SF Symbol) | Material Icon |
|-----|------------------|---------------|
| Home | house.fill | home |
| Workouts | dumbbell.fill | fitness-center |
| Progress | chart.bar.fill | bar-chart |
| Settings | gearshape.fill | settings |

---

## Component Styles

### Cards
- 背景: Surface color
- 角丸: 16px
- シャドウ: subtle (dark mode では不要)
- パディング: 16px

### Buttons
- Primary: Ice Blue背景、白テキスト
- Secondary: 透明背景、Ice Blueボーダー
- 角丸: 12px
- 高さ: 48-56px

### Progress Indicators
- 円形プログレスリング
- Ice Blueグラデーション
- アニメーション付き

---

## Animations

- **Page Transitions**: Slide from right
- **Button Press**: Scale down 0.95
- **Progress Ring**: Animated fill
- **Card Tap**: Subtle scale feedback
- **Timer**: Pulsing animation
