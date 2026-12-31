# CLAUDE.md

## このプロダクトについて

- 誰の：（ペルソナを一文で）
- どんな困りごとを：（一文で）
- いくらで：（価格）

## 構成

- apps/web：Next.js（vinext）on Cloudflare Workers。デプロイする Worker はこの1つだけで、worker/index.ts が /api/* を API に、それ以外を Next.js に渡す
- packages/api：Hono + D1 + Better Auth。apps/web の Worker の中で動く
- Worker の設定は apps/web/cloudflare.config.ts に書き、cf で扱う
- プロダクトごとに差し替えるもの：アプリ名は apps/web/src/appName.ts、アイコンは apps/web/public の3つの画像（同じ名前とサイズで上書きする）
- apps/mobile：Expo（Expo Router）
- packages/shared：API の型とバリデーション。web と mobile は必ずここの型を使う
- パッケージ管理は pnpm

## アーキテクチャ（DDD）

- packages/api/src は domain / application / infrastructure / presentation の4層
- 依存は presentation → application → domain の一方向。infrastructure は domain のインターフェースを実装する
- domain は Hono、D1、外部ライブラリに依存しない
- ビジネスルールは domain に書く。ルートやリポジトリには書かない
- ユースケースは1つにつき1ファイル
- web と mobile は src/features/ の下に機能ごとのフォルダを作る
- 集約やドメインイベントは、必要になるまで入れない

## 開発のルール

- 1 Issue = 1 PR。Issue にない変更はしない
- Issue は、単体でユーザーに価値が届く単位。画面・API・DB を縦に薄く切る。層や作業で分けない
- 差分はおよそ200行以内が目安。超えそうなら、実装する前に「価値をさらに小さくする分割」を提案する
- マージ後、Issue の振り返り欄（価値は届いたか、想定と違ったこと）の下書きを PR に書く
- PR の説明には「対応する Issue」「何を変えたか」「どう確認すればいいか」を書く
- PR を出す前に型チェック（strict）、Biome、テストを通す
- DB の変更は必ずマイグレーションファイルで行う
- マイグレーションは本番のデプロイの直前に流れ、その間は古いコードが新しい DB の形で動く。列を消す・名前を変えるときは、先に新しい列を足してコードを切り替え、古い列は別の PR で消す
- 新しいライブラリを入れるときは、理由を PR に書く
- 秘密情報はコードに書かず、環境変数と cf の secret を使う。使う名前は cloudflare.config.ts で宣言する

## Issue の作り方

- Issue は .github/ISSUE_TEMPLATE/value.md に沿って書く
- 「なんのために」は、依頼した人が言ったことを書く。分からないときは推測で埋めず、質問する
- Issue を作る前に下書きを見せて、OK をもらう
- 1 Issue = 1 PR。大きければ、作業ではなく価値で分ける

## セキュリティ

- 認証は presentation 層のミドルウェアで行う
- プレビューではログインできない。必要になったら oAuthProxy を、本番で入口を 404 にする対策と偽造のテストと一緒に入れる
- 粗い認可（ログイン済みか、プラン）は application 層のユースケースの入口で確認する
- 持ち主など業務ルールとしての認可は domain 層に書く（例：entity.canEditBy(userId)）。ユースケースはその結果で処理を止める
- 持ち主がいるデータのリポジトリは、必ず ownerId を引数に取る（例：findById(id, ownerId)）。ownerId なしで取得できるメソッドは作らない
- 「他人の ID で拒否される」テストを必ず書く
- 入力は presentation 層で zod で検証する
- SQL はプレースホルダか Drizzle 経由。文字列連結は禁止
- 秘密情報をコード、ログ、EXPO_PUBLIC_ の変数に入れない
- 価格や課金状態はサーバー側で決め、クライアントの値を信用しない
- Stripe の Webhook は署名を検証する
- 書き込み系の API を追加するときは、レート制限の対象にする

## 書き方

- 関数は短く、1つのことだけをする
- 名前は役割が分かるものにする。省略しない
- コメントは「なぜ」だけ書く
- 同じ処理が2回出たら共通化を検討する

## 優先順位

- 完成度より、早く出して売れるか確かめることを優先する
- 迷ったら、一番小さく実装できる方を選ぶ
