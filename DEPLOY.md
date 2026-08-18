# 公開手順

GitHub にコードを上げて、Vercel に繋ぐと公開されます。**初回だけ15分くらい**、
2回目以降は `git push` するだけで自動更新されます。

---

## STEP 0. 先に確認

公開する前に、この3つが済んでいるか確認してください。

| 確認 | 方法 |
|---|---|
| Supabase のテーブルが揃っている | Supabase > Table Editor に `events` `tracks` `photos` の3つがある |
| Storage のバケットが揃っている | Supabase > Storage に `photos` `audio` `flyers` がある |
| ローカルで動いている | `npm run dev` で写真・楽曲・予定の追加ができる |

足りなければ `supabase/` の中の SQL を SQL Editor で実行してください。

- `schema.sql` … 最初の1回（events / tracks）
- `002_photos.sql` … 写真
- `003_audio.sql` … 音源

> ⚠️ **ローカルで動かないものは本番でも動きません。** 先にローカルで一通り触ってください。

---

## STEP 1. Git の準備

PowerShell で `C:\Programing\Yuva` を開いて:

```powershell
git --version
```

「認識されません」と出たら [git-scm.com](https://git-scm.com/download/win) からインストールして、
PowerShell を開き直してください。

初回だけ名前とメールの設定が要ります:

```powershell
git config --global user.name "あなたの名前"
git config --global user.email "kohei.sakai@tempestai.co.jp"
```

---

## STEP 2. コードをコミット

```powershell
git init
git add -A
git status
```

`git status` の一覧に **`.env.local` が出ていないこと**を必ず確認してください。
（`.gitignore` で除外済みなので出ないはずです。もし出ていたら止めて相談してください）

確認できたら:

```powershell
git commit -m "Yuva official site"
```

---

## STEP 3. GitHub に上げる

1. [github.com/new](https://github.com/new) を開く
2. **Repository name** に `yuva-site`
3. **Private** を選ぶ（推奨）
4. README や .gitignore の追加は **チェックしない**
5. **Create repository**

作成後の画面に出るコマンドのうち、`…or push an existing repository` の3行をコピーして実行:

```powershell
git remote add origin https://github.com/あなたのID/yuva-site.git
git branch -M main
git push -u origin main
```

初回はブラウザが開いて GitHub のログインを求められます。

---

## STEP 4. Vercel に繋ぐ

1. [vercel.com](https://vercel.com) を開いて **Continue with GitHub**
2. **Add New… > Project**
3. `yuva-site` の **Import**
4. Framework は自動で **Next.js** と判定されます。そのままでOK
5. **Environment Variables** を開いて、下の6つを1つずつ追加

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |
| `SUPABASE_SECRET_KEY` | `sb_secret_...` |
| `ADMIN_PASSWORD` | 管理画面のパスワード |
| `ADMIN_SESSION_SECRET` | 長いランダム文字列 |
| `NEXT_PUBLIC_SITE_URL` | 後で入れるので今は空でOK |

値は `.env.local` と同じです。メモ帳で開いてコピペしてください。

6. **Deploy** を押す → 1〜2分で `https://yuva-site-xxxx.vercel.app` が出ます

---

## STEP 5. 公開後にやること

### 動作確認

1. 発行されたURLを開く
2. 右上 **LOGIN** から管理パスワードでログイン
3. 予定・写真・楽曲がローカルと同じように追加できるか試す

### サイトURLを登録

Vercel の **Settings > Environment Variables** で `NEXT_PUBLIC_SITE_URL` に
発行されたURL（または独自ドメイン）を入れて、**Deployments > 最新のを Redeploy**。

これでSNSにリンクを貼ったときのOGPと、検索エンジン向けのsitemapが正しくなります。

### 独自ドメイン（任意）

Vercel の **Settings > Domains** から追加できます。
ドメインを取っていなければ お名前.com / Cloudflare Registrar などで取得してください。

---

## 2回目以降の更新

コードを変えたら:

```powershell
git add -A
git commit -m "何を変えたか"
git push
```

これだけで自動的に本番に反映されます。

> **予定・写真・楽曲の追加に `git push` は不要です。** それらは Supabase に入るので、
> サイト上のミニタブから追加すればすぐ反映されます。

---

## 気をつけること

- **`.env.local` は絶対にGitHubに上げない**（除外済みですが、`git status` で毎回確認する癖を）
- **`sb_secret_` のキーは人に見せない。** 画面共有・スクショにも注意
- 管理パスワードはメンバー間だけで共有
- 漏れたと思ったら Supabase の API Keys でキーを作り直し、`.env.local` と Vercel の両方を更新すれば無効化できます
- リポジトリを Public にすると、`src/config/site.ts` の中身（メンバー紹介文など）は誰でも読めます。気になるなら Private のままで

---

## うまくいかないとき

| 症状 | 対処 |
|---|---|
| Vercel のビルドが失敗する | ログの赤い行を見る。ローカルで `npm run build` が通るか先に確認 |
| サイトは出るが予定・写真が空 | Vercel の環境変数の入れ忘れ。追加後に Redeploy が必要 |
| ログインできない | `ADMIN_PASSWORD` が Vercel 側に入っているか確認 |
| ログインしてもすぐ切れる | `ADMIN_SESSION_SECRET` が未設定か、値がローカルと違う |
| 写真・音源が上がらない | Supabase の Storage に `photos` / `audio` バケットがあるか確認 |
