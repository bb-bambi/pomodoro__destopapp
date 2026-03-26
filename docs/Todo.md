# ポモドーロタイマー — 開発 ToDo リスト

> **開発方針:** 1ステップ = 1コミット単位。AI支援での開発に最適化した超小刻みな粒度で管理する。

---

## フェーズ 0：プロジェクト初期化 & Hello World

### 0-1. リポジトリ・環境セットアップ
- [ ] `git init` でローカルリポジトリを作成する
- [ ] `.gitignore` を生成する（Node.js + macOS + Electron 用テンプレート）
- [ ] `README.md` を作成する（プロジェクト名・概要・起動方法のみ記載）
- [ ] Node.js バージョンを固定する（`.nvmrc` に `20` を記載）
- [ ] `npm init -y` でプロジェクトを初期化する

### 0-2. Electron + React + TypeScript の雛形作成
- [ ] `electron-vite` で雛形プロジェクトを生成する
  ```bash
  npm create @quick-start/electron pomodoro-app -- --template react-ts
  ```
- [ ] 生成されたファイル構成を確認し、不要なサンプルコードを削除する
- [ ] `npm install` で依存関係をインストールする
- [ ] `npm run dev` で開発サーバーが起動することを確認する

### 0-3. Hello World の表示
- [ ] `src/renderer/App.tsx` を「Hello Pomodoro 🍅」とだけ表示する最小構成に書き換える
- [ ] `npm run dev` でウィンドウに文字が表示されることを確認する
- [ ] ここで最初の `git commit` を行う（`feat: initial hello world`）

### 0-4. CI/CD のセットアップ（GitHub Actions）
- [ ] GitHub にリモートリポジトリを作成して `git push` する
- [ ] `.github/workflows/ci.yml` を作成する（`npm install` + `npm run build` を実行するだけ）
- [ ] GitHub Actions が緑になることを確認する
- [ ] `docs/ci.md` に CI/CD の概要を記載する

### 0-5. ビルド & 配布の疎通確認
- [ ] `electron-builder` を `devDependencies` に追加する
- [ ] `package.json` に `build` セクションを追加する（最小構成：appId・productName・mac ターゲット dmg）
- [ ] `npm run build` で `.dmg` が生成されることを確認する（内容は Hello World のまま）
- [ ] 生成された `.dmg` をダブルクリックしてアプリが起動することを確認する

### 0-6. セキュリティ基盤の設定
- [ ] `src/main/index.ts` で `webSecurity: true`・`nodeIntegration: false`・`contextIsolation: true` を明示的に設定する
- [ ] `src/preload/index.ts` に空の `contextBridge` を用意する（後で拡張する雛形）
- [ ] `docs/security.md` にセキュリティ方針（contextIsolation・IPC設計）を記載する

---

## フェーズ 1：モックデータで UI を作る

### 1-1. スタイリング基盤
- [ ] Tailwind CSS をインストールして設定する（`tailwind.config.js`・`postcss.config.js`）
- [ ] `src/renderer/index.css` に Tailwind のベーススタイルを追加する
- [ ] ダーク / ライトテーマ用の CSS 変数を定義する（`--color-bg`・`--color-text` など）
- [ ] macOS システムのダーク / ライトに追従する設定を `main/index.ts` に追加する

### 1-2. メインウィンドウの固定レイアウト
- [ ] `BrowserWindow` のサイズを `width: 360, height: 480, resizable: false` に設定する
- [ ] `frame: false` でネイティブフレームを非表示にする
- [ ] `src/renderer/components/TitleBar.tsx` を作成する（ドラッグ可能な `-` `×` ボタン付きカスタムタイトルバー）
- [ ] ウィンドウが正しいサイズ・外観で表示されることを確認する

### 1-3. タイマー表示コンポーネント（モック）
- [ ] `src/renderer/components/TimerDisplay.tsx` を作成する
  - ハードコードで `24:58` を大きく中央表示
  - セッション名ラベル（「作業セッション」）を表示
- [ ] `src/renderer/components/CycleIndicator.tsx` を作成する
  - ●●●○ のようなサイクル進捗ドットをモック表示
- [ ] 2 つのコンポーネントを `App.tsx` に配置して表示確認する

### 1-4. コントロールボタンコンポーネント（モック）
- [ ] `src/renderer/components/Controls.tsx` を作成する
  - 「⏸ 一時停止」「⏭ スキップ」ボタンを配置（クリックしても何も起きない）
- [ ] ボタンのホバー・アクティブスタイルを定義する
- [ ] `App.tsx` に追加して表示確認する

### 1-5. 統計表示コンポーネント（モック）
- [ ] `src/renderer/components/Stats.tsx` を作成する
  - 「🍅×3　集中時間: 75分」をハードコードで表示
- [ ] `App.tsx` に追加して全体レイアウトを確認する

### 1-6. フルスクリーン割り込み画面（モック）
- [ ] `src/renderer/components/FullscreenOverlay.tsx` を作成する
  - 画面全体を覆う背景（半透明ブラー）
  - セッション終了メッセージ
  - 「休憩を開始」「+5分延長」「今日はここまで」の 3 ボタン（クリックしても何も起きない）
- [ ] `App.tsx` に `showOverlay` フラグを追加してモーダルの表示 / 非表示を切り替えられるようにする
- [ ] ボタンでモーダルが閉じることを確認する（フロントのみ）

### 1-7. 設定画面コンポーネント（モック）
- [ ] `src/renderer/components/Settings.tsx` を作成する
  - 作業時間・短休憩・長休憩・サイクル数のスライダー（値はハードコード）
  - 「デフォルトに戻す」ボタン
  - サウンド ON / OFF トグル
- [ ] 歯車ボタン `⚙ 設定` から設定画面をモーダルで開けるようにする
- [ ] UI が一通りモックで揃ったら `git commit`（`feat: add mock UI components`）

---

## フェーズ 2：状態管理とタイマーロジック

### 2-1. Zustand ストアの雛形
- [ ] `zustand` をインストールする
- [ ] `src/renderer/store/timerStore.ts` を作成する（空のストア雛形のみ）
- [ ] 型定義ファイル `src/types/timer.ts` を作成する
  ```typescript
  type SessionType = 'work' | 'shortBreak' | 'longBreak'
  interface TimerState { ... }
  interface TimerSettings { ... }
  ```

### 2-2. タイマー設定の状態
- [ ] `timerStore` に `settings` スライスを追加する（デフォルト値を定義）
- [ ] `Settings.tsx` の各スライダーを `settings` に接続する（値の読み取りのみ）
- [ ] スライダーを動かすと Zustand の値が変わることを React DevTools で確認する

### 2-3. タイマーコアロジック（`useTimer` フック）
- [ ] `src/renderer/hooks/useTimer.ts` を作成する
- [ ] 経過時間ベースのカウントダウンを実装する（`Date.now()` を使用、`setInterval` は補助のみ）
- [ ] 状態：`idle` / `running` / `paused` / `finished` を定義する
- [ ] `start()`・`pause()`・`reset()`・`skip()` 関数を実装する
- [ ] セッション遷移ロジックを実装する（work → shortBreak → work → … → longBreak）
- [ ] `TimerDisplay.tsx` を `useTimer` フックに接続する（実際のカウントダウンを表示）

### 2-4. コントロールボタンを実際に動作させる
- [ ] 「⏸ / ▶ 開始」ボタンを `start()` / `pause()` に接続する
- [ ] 「⏭ スキップ」ボタンを `skip()` に接続する
- [ ] セッション名・サイクルインジケーターをリアルタイムで更新する
- [ ] タイマーが正確に動作することを手動で確認する（25 分 → 5 分 → … の遷移）

### 2-5. セッション終了検知 → フルスクリーントリガー
- [ ] タイマーが `finished` 状態になったら `FullscreenOverlay` を表示するロジックを追加する
- [ ] 「休憩を開始」ボタンで次のセッションが自動スタートすることを確認する
- [ ] 「+5分延長」ボタンで作業タイマーが 5 分延長されることを確認する
- [ ] `git commit`（`feat: implement core timer logic`）

---

## フェーズ 3：Electron フルスクリーン割り込みの実装

### 3-1. IPC チャンネルの設計と実装
- [ ] `src/preload/index.ts` に IPC チャンネルを定義する
  ```typescript
  'timer:session-finished'  // main → renderer
  'overlay:close'           // renderer → main
  'overlay:extend'          // renderer → main
  ```
- [ ] `contextBridge.exposeInMainWorld` で安全に公開する
- [ ] `docs/ipc.md` に IPC チャンネル一覧と用途を記載する

### 3-2. フルスクリーンウィンドウの生成（メインプロセス）
- [ ] `src/main/overlayWindow.ts` を作成する
- [ ] `BrowserWindow` を以下の設定で生成する関数を実装する
  ```typescript
  {
    frame: false,
    alwaysOnTop: true,
    level: 'screen-saver',
    fullscreen: true,
    visibleOnAllWorkspaces: true,
    skipTaskbar: true,
  }
  ```
- [ ] セッション終了時に `overlayWindow.ts` の関数を呼び出す
- [ ] フルスクリーンウィンドウが他のアプリの上に表示されることを確認する

### 3-3. 3 秒カウントダウン（誤操作防止）
- [ ] `FullscreenOverlay.tsx` に 3 秒カウントダウンタイマーを追加する
- [ ] カウントダウン中はボタンを `disabled` にして視覚的にグレーアウトする
- [ ] 「休憩を開始 (3)」→「休憩を開始 (2)」→「休憩を開始 (1)」→「休憩を開始」と変化することを確認する

### 3.4 フルスクリーン解除ロジック
- [ ] 「休憩を開始」ボタン → `overlay:close` IPC を送信 → メインプロセスでウィンドウを閉じる
- [ ] 「+5分延長」ボタン → `overlay:extend` IPC を送信 → タイマーに 5 分追加してウィンドウを閉じる（1 回限り制限も実装）
- [ ] 「今日はここまで」ボタン → タイマーリセット → ウィンドウを閉じる
- [ ] フルスクリーン中に `Cmd+Q` でアプリが終了しないよう `before-quit` イベントで制御する
- [ ] `git commit`（`feat: implement fullscreen interruption`）

---

## フェーズ 4：メニューバー常駐

### 4-1. メニューバーアイコンの設置
- [ ] `src/main/tray.ts` を作成する
- [ ] `Tray` クラスでメニューバーにアイコンを表示する
- [ ] アイコン画像（16x16 / 32x32 PNG、テンプレート画像）を `resources/` に追加する
- [ ] アプリ起動時にトレイが表示されることを確認する

### 4-2. メニューバーに残り時間を表示
- [ ] IPC チャンネル `timer:tick` を追加してレンダラー → メイン方向に残り時間を送信する
- [ ] `tray.setTitle()` で `🍅 18:43` のように残り時間をリアルタイム表示する
- [ ] セッション種別によって絵文字を変える（作業: 🍅 / 短休憩: ☕ / 長休憩: 🛏）
- [ ] タイマー停止時は `🍅 --:--` と表示する

### 4-3. メニューバーのコンテキストメニュー
- [ ] クリックでメインウィンドウの表示 / 非表示を切り替える
- [ ] 右クリックメニューに「開始 / 一時停止」「リセット」「終了」を追加する
- [ ] メインウィンドウを閉じてもトレイからアプリが操作できることを確認する
- [ ] `git commit`（`feat: implement menu bar tray`）

---

## フェーズ 5：設定の永続化

### 5-1. `electron-store` のセットアップ
- [ ] `electron-store` をインストールする
- [ ] `src/main/store.ts` を作成して `Settings` 型のスキーマを定義する
- [ ] バリデーション（最小値・最大値のチェック）をスキーマに含める

### 5-2. 設定の読み書き IPC
- [ ] IPC チャンネルを追加する
  ```
  'settings:get'   // renderer → main → renderer（設定を取得）
  'settings:set'   // renderer → main（設定を保存）
  'settings:reset' // renderer → main（デフォルトに戻す）
  ```
- [ ] `Settings.tsx` のスライダー変更を `settings:set` に接続する
- [ ] アプリ再起動後も設定が保持されることを確認する
- [ ] `git commit`（`feat: persist settings with electron-store`）

---

## フェーズ 6：統計機能

### 6-1. 当日統計の記録
- [ ] `electron-store` に `stats` スキーマを追加する（`date`・`completedPomodoros`・`totalFocusMinutes`）
- [ ] 作業セッションが正常完了したとき（スキップでなく自然終了）にカウントを +1 する
- [ ] 日付が変わった場合は自動リセットするロジックを追加する

### 6-2. 統計の表示
- [ ] `Stats.tsx` を `electron-store` の実データに接続する
- [ ] 当日の統計がリアルタイムで更新されることを確認する
- [ ] `git commit`（`feat: add daily statistics`）

---

## フェーズ 7：サウンド通知

### 7-1. サウンドの実装
- [ ] セッション終了音（短いチャイム）を `resources/sounds/` に追加する（ロイヤリティフリー）
- [ ] `FullscreenOverlay` 表示時に `Audio` API でサウンドを再生する
- [ ] macOS ネイティブ通知（`new Notification()`）も同時に発火させる

### 7-2. サウンド設定の接続
- [ ] 設定の `soundEnabled` フラグに応じてサウンドの ON / OFF を切り替える
- [ ] `git commit`（`feat: add sound notification`）

---

## フェーズ 8：キーボードショートカット

### 8-1. グローバルショートカットの実装
- [ ] `globalShortcut` モジュールで以下を登録する
  - `Space` → 開始 / 一時停止
  - `Cmd+R` → リセット
  - `Cmd+,` → 設定を開く
- [ ] アプリ終了時に `globalShortcut.unregisterAll()` を呼ぶ
- [ ] `docs/shortcuts.md` にショートカット一覧を記載する
- [ ] `git commit`（`feat: add keyboard shortcuts`）

---

## フェーズ 9：テスト

### 9-1. ユニットテストの環境構築
- [ ] `vitest` をインストールして設定する（`vitest.config.ts`）
- [ ] `src/renderer/hooks/useTimer.test.ts` を作成する

### 9-2. タイマーロジックのテスト
- [ ] テスト: `start()` でタイマーが `running` 状態になる
- [ ] テスト: `pause()` でタイマーが `paused` 状態になる
- [ ] テスト: `reset()` で残り時間が初期値に戻る
- [ ] テスト: `skip()` で次のセッションに遷移する
- [ ] テスト: 作業 × 4 → 長休憩 のサイクル遷移が正しい
- [ ] テスト: タイマーが 0 になったら `finished` になる

### 9-3. 設定バリデーションのテスト
- [ ] テスト: 作業時間が 1〜120 の範囲外の値を拒否する
- [ ] テスト: サイクル数が 2〜10 の範囲外の値を拒否する

### 9-4. E2E テストの環境構築
- [ ] `@playwright/test` + `electron` をインストールする（Playwright for Electron）
- [ ] `e2e/basic.spec.ts` を作成する

### 9-5. E2E テスト
- [ ] テスト: アプリが起動してタイマーが表示される
- [ ] テスト: 開始ボタンを押すとカウントダウンが始まる
- [ ] テスト: 一時停止ボタンを押すと止まる

### 9-6. CI にテストを追加
- [ ] `.github/workflows/ci.yml` に `npm run test` と `npm run test:e2e` を追加する
- [ ] GitHub Actions が全テスト緑になることを確認する
- [ ] `git commit`（`test: add unit and e2e tests`）

---

## フェーズ 10：仕上げ & リリース

### 10-1. UI の最終調整
- [ ] ダーク / ライトテーマの切り替えを全コンポーネントで確認する
- [ ] フォントを SF Pro（`-apple-system`）に統一する
- [ ] フルスクリーンのフェードインアニメーション（0.3 秒）を実装する
- [ ] ボタンのフォーカスリング・アクセシビリティ属性（`aria-label`）を確認する

### 10-2. アプリアイコンの作成
- [ ] アプリアイコン（1024x1024 PNG）を用意する
- [ ] `electron-builder` の `icon` に設定する
- [ ] `.dmg` のボリュームアイコンも設定する

### 10-3. セキュリティ最終チェック
- [ ] `npm audit` を実行して脆弱性がないことを確認する
- [ ] `contextIsolation`・`webSecurity`・`nodeIntegration` の設定を再確認する
- [ ] IPC チャンネルに不正な値が来た場合のバリデーションを確認する
- [ ] `docs/security.md` を最終更新する

### 10-4. ドキュメントの最終整備
- [ ] `README.md` を完成させる（インストール方法・使い方・開発環境構築手順）
- [ ] `docs/requirement.md` を最終仕様に合わせて更新する
- [ ] `CHANGELOG.md` を作成する（v1.0.0 の変更内容を記載）

### 10-5. v1.0.0 リリース
- [ ] `package.json` のバージョンを `1.0.0` に設定する
- [ ] `npm run build` で `.dmg` を生成する
- [ ] 生成された `.dmg` でフルシナリオを手動テストする
  - [ ] アプリ初回起動・設定変更・再起動後の設定保持
  - [ ] タイマー完走 → フルスクリーン表示 → 休憩開始
  - [ ] メニューバーの残り時間表示
  - [ ] キーボードショートカット
- [ ] GitHub に `v1.0.0` タグを打って Release を作成する
- [ ] `git commit` & `git tag v1.0.0` & `git push --tags`

---

## バックログ（v1.0 以降の候補）

- [ ] 全ディスプレイ対応フルスクリーン（マルチモニター）
- [ ] 統計の履歴表示（週 / 月単位のグラフ）
- [ ] タスク名の入力（セッションにメモを添付）
- [ ] カスタムサウンドのアップロード
- [ ] 自動アップデート（`electron-updater`）
