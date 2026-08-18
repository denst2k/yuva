# Yuva — オフィシャルサイト

`yuva-B-backstage.html`（BACKSTAGE モック）をベースに、Next.js + Supabase で本実装したものです。

- フレームワーク : **Next.js 16 (App Router) / TypeScript**
- データベース・ファイル置き場 : **Supabase**
- デプロイ : **Vercel**
- スタイル : 素の CSS（`src/styles/globals.css` 1枚）。UIライブラリなし

**管理専用ページはありません。** ふつうのサイト上で右上の `LOGIN` を押すと、
予定・写真・楽曲の追加ボタンがその場に出てきます。

---

## 目次

- はじめて触る場合 → **[SETUP.md](./SETUP.md)**（画面ごとの手順）
- 公開したい場合 → **[DEPLOY.md](./DEPLOY.md)**

---

## 1. セットアップ

```bash
npm install
cp .env.example .env.local   # 中身を埋める
npm run dev                  # http://localhost:3000
```

Supabase が未設定でもサイトは起動します（写真は仮表示、予定・楽曲は空になります）。

### 環境変数

| 変数 | 取得元 | 用途 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Settings > Data API | 接続先 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase > Settings > API Keys | 閲覧用（公開されてOK） |
| `SUPABASE_SECRET_KEY` | 同上 | **書き込み用。絶対に公開しない** |
| `ADMIN_PASSWORD` | 自分で決める | ログイン用パスワード |
| `ADMIN_SESSION_SECRET` | ランダムな長い文字列 | ログインcookieの署名鍵 |
| `NEXT_PUBLIC_SITE_URL` | 公開後のURL | OGP と sitemap 用（任意） |

旧形式の `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` でも動きます
（ただし旧キーは 2026年末で廃止予定）。

---

## 2. Supabase の準備

**SQL Editor** で、`supabase/` の中身を上から順に実行してください。

| ファイル | 作られるもの |
|---|---|
| `schema.sql` | `events`（予定）/ `tracks`（楽曲）/ `photos`、`flyers` バケット |
| `002_photos.sql` | `photos` テーブル、`photos` バケット、初期表示の写真7枚 |
| `003_audio.sql` | `audio` バケット（音源置き場） |

すでに `schema.sql` を実行済みなら、`002` と `003` だけ足せば大丈夫です。
どれも既存データを消しません。

### セキュリティの考え方

- 閲覧は publishable キー ＋ RLS。`published = true` の行しか見えません
- 書き込みは **サーバー側でのみ** secret キーを使用（RLSをバイパス）
- 管理パスワードは環境変数。ブラウザに送られるJSには含まれません
- ログイン状態は HMAC 署名付きの httpOnly cookie（有効期限12時間）

> 旧モックはパスワードが HTML に直書きでしたが、その問題は解消されています。

---

## 3. 使い方

サイト右上の **LOGIN** → `ADMIN_PASSWORD` を入力。
ログインすると各所に追加ボタンが出ます。追加・編集・削除はすべて画面中央のミニタブです。

### 予定（SCHEDULE）

- カレンダーの**日付をクリック** → その日付が入った状態でフォームが開く
- 既存の**予定をクリック** → 編集（削除もここから）
- 種別で **LIVE** を選ぶと、会場・OPEN/START・料金・チケットURL・共演・告知文・
  フライヤー画像の欄が増え、保存すると **`/live` の一覧と `/live/[id]` の詳細ページに自動で載ります**
- `RELEASE` / `OTHER` はカレンダーとトップのスケジュールにだけ載ります

**「サイトに公開する」を外すと下書き**になります。訪問者には見えず、ログイン中だけ
カレンダーに `□` 付きのグレーで表示されます。解禁日まで伏せておくのに使えます。

### 写真（PHOTO）

- **＋ 写真を追加** で画像をアップロード。長辺1600pxに自動で縮小してから上げます
- 写真は**誰でもドラッグで動かせます**。ただし**位置が保存されるのはログイン中だけ**で、
  訪問者が動かしたぶんはリロードで元に戻ります
- 写真の ✎ でキャプション編集（空にすれば何も表示しません）、× で削除
- スマホ幅では自由配置をやめて普通のグリッドになります

### 楽曲（MUSIC）

- **＋ 楽曲を追加** で音源をアップロード。**サイト上でフル尺で流れます**
- 曲の長さはファイルを選んだ時点で自動で入ります。曲名もファイル名から推測します
- カセットの ▶ / シークバー / リールの回転が、実際の再生とそのまま連動します
- 音源はブラウザから Supabase へ直接アップロードします
  （サーバー経由だと Vercel の 4.5MB 制限に引っかかるため）

> 320kbps だと1曲8〜10MB、Supabase の無料枠は 1GB です。
> Web試聴なら 192kbps 程度でも十分で、容量は半分で済みます。

---

## 4. 公開（デプロイ）

**[DEPLOY.md](./DEPLOY.md)** を見てください。GitHub に上げて Vercel に繋ぐだけです。
2回目以降は `git push` で自動更新されます。

**予定・写真・楽曲の追加に `git push` は不要です。** Supabase に入るので即反映されます。

---

## 5. ディレクトリ

```
src/
  app/
    page.tsx                トップ（HERO / PHOTO / MEMBER / MUSIC / SCHEDULE / STORE / LINKS）
    live/page.tsx           ライブ情報一覧（UPCOMING / PAST）
    live/[id]/page.tsx      ライブ詳細
    store/page.tsx          STORE（準備中）
    actions.ts              サーバーアクション（認証・保存・削除・アップロード）
    api/session/            ログイン状態を返すだけのAPI
    api/admin/events/       下書きも含む予定の取得（ログイン中のみ）
  components/
    SiteHeader / SiteFooter
    Hero                    ステッカーは飾り
    PhotoWall               写真の壁（ドラッグ配置・アップロード）
    Cassette                自前ホスト音源のプレイヤー
    Calendar                カレンダー（予定の追加編集）
    EventModal / TrackModal / PhotoUploader / LoginModal / Dialog
    AdminContext            ログイン状態を全体に配る
  config/site.ts            バンド情報・メンバー・リンク ← ここを書き換える
  lib/                      Supabaseクライアント / 認証 / 取得系 / 日付
  styles/globals.css        全スタイル
public/assets/              画像・ロゴ
supabase/                   DBスキーマ（上から順に実行）
```

---

## 6. これから差し替えるところ

`src/config/site.ts` を書き換えるだけです。

| 項目 | 変数 | 状態 |
|---|---|---|
| SNS・配信のURL | `LINKS` | 反映済み（Spotify / Apple / YouTube / Instagram / X） |
| メンバー名・パート・写真 | `MEMBERS` | 確定済み |
| メンバーのプロフィール文 | `MEMBERS[].bio` | **仮。要差し替え** |
| 連絡先メール | `SITE.contact` | **仮。要差し替え** |
| キャッチコピー | `SITE.tagline` / `SITE.note` | 仮 |
| ステッカーの文言 | `STICKERS` | 仮 |
| 初期表示の写真 | `DEFAULT_PHOTOS` | DBに写真が入るまでの仮表示 |
| ストアURL | `SITE.storeUrl` | BASE / STORES を使うならここを外部URLに |

---

## 7. 今後の候補

- **落書き壁** — 旧モックにあった訪問者の書き込み機能は廃止しました。
  復活させるなら Supabase に `scribbles` テーブルを足しますが、荒らし対策
  （承認制か NG ワードフィルタ）とセットで実装する必要があります。
- **画像の最適化** — 現状 `<img>` 直書きです。`next/image` に変えると自動でWebP化されます。
- **メンバーごとのログイン** — いまは共有パスワード1つ。個別アカウントにするなら Supabase Auth へ。
- **サインアップ** — ヘッダーにボタンだけあって中身は未実装です。

---

## 8. コマンド

```bash
npm run dev        # 開発サーバー
npm run build      # 本番ビルド
npm start          # ビルド結果を起動
npm run typecheck  # 型チェック
```
