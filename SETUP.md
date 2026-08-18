# セットアップ手順（Supabase 初めての人向け）

上から順にやれば動きます。全部で30分くらい。
つまずいたら、その時点の画面のスクショを送ってください。

---

## そもそも Supabase って何？

**データの保管庫**です。

いまのサイトは、ライブ情報をどこにも保存していません。管理画面で入力した予定を
「どこかに置いておいて、サイトを開いた人に見せる」ための置き場が必要です。それが Supabase。

旧モックは `localStorage`（＝自分のブラウザの中）に保存していたので、
**自分のPCでしか見えず、他の人には空っぽに見える**状態でした。
Supabase に置けば、誰がどこから見ても同じ情報が出ます。

無料枠で十分足ります（お金はかかりません）。

---

## STEP 0. 必要なもの

- **Node.js** … [nodejs.org](https://nodejs.org/) から LTS 版をインストール
  - 確認方法：PowerShell を開いて `node -v` → `v22.x.x` みたいに出ればOK
- **GitHubアカウント** … Supabase と Vercel のログインに使うと楽
- コマンドを打つ場所：`C:\Programing\Yuva` フォルダで、
  エクスプローラーのアドレスバーに `powershell` と打ってEnter → そのフォルダで PowerShell が開きます

---

## STEP 1. Supabase のプロジェクトを作る

1. [supabase.com](https://supabase.com) を開いて右上の **Start your project**
2. GitHub でログイン（アカウント作成もここで）
3. **New project** を押す
4. 入力欄が出るので埋めます

   | 欄 | 入れるもの |
   |---|---|
   | **Name** | `yuva` （何でもOK） |
   | **Database Password** | 自動生成ボタンを押して、**どこかにメモ**（後で使わないけど念のため） |
   | **Region** | `Northeast Asia (Tokyo)` を選ぶ ← 日本からのアクセスが速くなる |
   | **Plan** | Free |

5. **Create new project** → 1〜2分待つとプロジェクトができます

---

## STEP 2. テーブルを作る（`schema.sql` を実行する）

ここが「SQL Editor に schema.sql」の意味です。
**やることは、ファイルの中身をコピーして、画面に貼り付けて、実行ボタンを押すだけ**です。

1. `C:\Programing\Yuva\supabase\schema.sql` を**メモ帳で開く**
   （右クリック > プログラムから開く > メモ帳）
2. `Ctrl + A` で全選択 → `Ctrl + C` でコピー
3. Supabase の画面に戻り、**左サイドバーの `SQL Editor`**（電卓みたいなアイコン）をクリック
4. 右上の **＋ New query**（または真ん中の空白エリア）をクリック
5. 大きな入力欄に `Ctrl + V` で貼り付け
6. 右下の緑の **Run** ボタン（または `Ctrl + Enter`）を押す
7. 下に **Success. No rows returned** と出たら成功 ✅

> ⚠️ エラーが赤字で出たら、その文章をそのまま送ってください。

### 確認

左サイドバーの **Table Editor** を開くと、`events` と `tracks` という2つの表ができています。
中身は空っぽで正解です（ダミーデータは全部消してあるので）。

---

## STEP 3. キーを3つコピーする

サイトから Supabase に繋ぐための「鍵」です。

1. 左サイドバー下の **⚙ Project Settings** をクリック
2. **API Keys** を開く

コピーするのは3つ：

| 何を | どこに書いてある | 見た目 |
|---|---|---|
| **Project URL** | Settings > **Data API** の一番上 | `https://xxxxxxxx.supabase.co` |
| **Publishable key** | Settings > **API Keys** | `sb_publishable_xxxxx...` |
| **Secret key** | Settings > **API Keys**（目のアイコンを押すと見える） | `sb_secret_xxxxx...` |

> **Publishable** はブラウザに出ても平気なキー。
> **Secret** は絶対に人に見せてはいけないキーです。SNSに貼ったりスクショに写したりしないこと。
> もし漏れたら、同じ画面で作り直せます。

> `sb_publishable_` / `sb_secret_` が見当たらず `anon` / `service_role` しか無い場合は、
> そちらでも動きます。`.env.local` の書き方はファイル末尾のコメントを見てください。

---

## STEP 4. `.env.local` を作る

キーをサイトに教えるファイルです。

1. `C:\Programing\Yuva` で PowerShell を開く
2. こう打つ：

   ```powershell
   copy .env.example .env.local
   notepad .env.local
   ```

3. メモ帳が開くので、`=` の右側に STEP 3 でコピーした値を貼っていきます

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxx
   SUPABASE_SECRET_KEY=sb_secret_xxxxx
   ADMIN_PASSWORD=好きなパスワード
   ADMIN_SESSION_SECRET=長いランダムな文字列
   ```

   - `ADMIN_PASSWORD` … 管理画面にログインするパスワード。メンバーに共有するもの
   - `ADMIN_SESSION_SECRET` … 中身は何でもいいので、意味のない長い文字列を。
     これで作れます：

     ```powershell
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```

4. 上書き保存して閉じる

> ⚠️ `=` の後にスペースを入れないこと。クォート（`"`）も不要です。

---

## STEP 5. 動かす

```powershell
npm install
npm run dev
```

ブラウザで **http://localhost:3000** を開く → サイトが出ます。

### 予定を追加してみる

1. http://localhost:3000/admin を開く
2. STEP 4 で決めた `ADMIN_PASSWORD` を入力してログイン
3. カレンダーの適当な日付をクリック
4. 種別で **LIVE** を選び、タイトルと会場を入れて「保存する」
5. http://localhost:3000/live を開く → いま入れたライブが載っています ✅

止めるときは PowerShell で `Ctrl + C`。

---

## STEP 6. ネットに公開する（Vercel）

ここまで来たら、あとは公開するだけです。

### 6-1. GitHub にコードを上げる

```powershell
git init
git add -A
git commit -m "yuva site"
```

[github.com/new](https://github.com/new) で新しいリポジトリを作り（**Private** 推奨）、
表示されたコマンドの `git remote add ...` 以降をコピーして実行します。

### 6-2. Vercel に繋ぐ

1. [vercel.com](https://vercel.com) に GitHub アカウントでログイン
2. **Add New > Project** → さっきのリポジトリを **Import**
3. **Environment Variables** の欄に、`.env.local` に書いた5つを1つずつ登録
   （Name に `NEXT_PUBLIC_SUPABASE_URL`、Value に値、を5回）
4. **Deploy** を押す → 1〜2分で `https://xxxxx.vercel.app` が発行されます

以降は `git push` するだけで自動で更新されます。

### 6-3. 独自ドメイン（任意）

Vercel の **Settings > Domains** で設定できます。
設定したら環境変数に `NEXT_PUBLIC_SITE_URL=https://そのドメイン` を足してください。

---

## よくあるつまずき

| 症状 | 原因と対処 |
|---|---|
| `npm` が見つからない | Node.js が未インストール。[nodejs.org](https://nodejs.org/) から入れて PowerShell を開き直す |
| 管理画面で「Supabase が未設定です」 | `.env.local` の値が空、または `npm run dev` を再起動していない。**環境変数を変えたら必ず再起動** |
| ログインで「パスワードが違います」 | `.env.local` の `ADMIN_PASSWORD` と入力値がずれている。余分なスペースに注意 |
| 保存すると「保存に失敗しました」 | STEP 2 の SQL を実行していない、または `SUPABASE_SECRET_KEY` が間違っている |
| サイトは出るが予定が出ない | 予定の「サイトに公開する」チェックが外れている可能性 |
| Vercel でだけ空っぽ | Vercel 側の Environment Variables を登録し忘れ。登録後は再デプロイが必要 |

---

## セキュリティで気をつけること

- `.env.local` は **絶対に GitHub に上げない**（`.gitignore` で除外済みなので普通は大丈夫）
- `sb_secret_` のキーは人に見せない。画面共有・スクショにも注意
- 管理パスワードはメンバー間でのみ共有。LINE等で送るのは最小限に
- 漏れたと思ったら、Supabase の API Keys 画面でキーを作り直し、
  `.env.local` と Vercel の環境変数を両方書き換えれば無効化できます
