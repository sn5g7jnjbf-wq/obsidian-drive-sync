---
title: Drive Sync 引き継ぎ
tags:
  - obsidian
  - drive-sync
updated: 2026-12-15
---

# Drive Sync 引き継ぎ

ObsidianのノートをGoogle Driveと同期するための手順です。iPhone・iPadではDrive Sync、Windowsでは必要に応じてGoogle Drive for desktopを使います。

## 最初に確認すること

- iPhoneでは普段使っている保管庫を開き、設定 → Drive Sync の同期先フォルダIDを確認します。
- 既存の同期先は、Drive Syncの設定に表示されるフォルダIDと照合します。同名フォルダがある場合もIDで区別できます。
- Google Cloudで個人モードのデスクトップ用クライアントを作成し、対象プロジェクトでDrive APIを有効にします。[Googleの設定手順](https://support.google.com/cloud/answer/15544987)
- 個人モードへの切り替え後は、以下の手順で往復同期を確認します。

## 既存の保管庫で認証をやり直す

1. Windowsでプロジェクトの outputs フォルダにある Open-Drive-Sync-Auth.cmd を開きます。PC上にファイルがない場合は、配布物の Start-Auth.cmd と google-auth-helper.mjs を同じフォルダに置いて起動します。Node.js 22以上が必要です。
2. 認証画面で個人モード作成時に保存したクライアントJSONを選び、推奨権限で認証します。同じDriveフォルダを新しいOAuthクライアントから使うため、同期先にアクセスできるGoogleアカウントを使います。個人モードの認証を許可できるのは作成者本人です。
3. 今の保管庫の設定 → Drive Sync → Windowsの接続設定を取り込む、で新しい接続設定と解除コードを10分以内に入力します。接続解除は不要です。
4. 同期先IDを照合し、「今すぐ同期」を実行します。保管庫の再作成やフォルダの新規作成は不要です。
5. テスト用のMarkdownに短い本文を入れて、Driveのブラウザー表示とiPhoneの両方で本文を確認します。Windowsで編集する場合はDrive for desktopのアップロード完了後にiPhoneで同期します。

JSON、接続設定、解除コード、トークンは本人が管理し、ノートやGitHubに貼りません。別の人が自分のDriveで使う場合は、その人自身の個人モードのプロジェクトを作成します。

## つまずいたとき

- 起動時に The system cannot find the path specified が出る場合は、古いランチャーがNode.jsの消えた場所を参照している可能性があります。修正版か、インストール済みのNode.jsを使う配布版の Start-Auth.cmd を使います。
- 127.0.0.1 の画面は認証ツールを起動したWindowsで開きます。認証が終わるまで起動ウィンドウを開いたままにします。
- HTTP 400だけでは原因を特定できません。外部・テスト中のOAuthプロジェクトでは、Driveの更新トークンに7日制限があります。[Googleの説明](https://support.google.com/cloud/answer/15549945)
- 競合はファイルごとに本文や更新日時を確認し、採用する版を選びます。削除同期は0.3.4以降で設定から有効にできます。既存ファイルを使う前にテスト保管庫で動作を確認します。

## 開発と配布

- [ソースコードとREADME](https://github.com/sn5g7jnjbf-wq/obsidian-drive-sync) / [公開リリース一覧](https://github.com/sn5g7jnjbf-wq/obsidian-drive-sync/releases)
- 0.3.4は移動・削除同期、0.3.5は400の診断改善を追加したローカルビルドです。配布するときは公開リリースと手元のZIPの版を照合してください。
- ソースは作業フォルダの outputs/obsidian-ai-drive-sync にあります。開発環境で npm ci、npm run build、npm test を実行し、実機確認の結果を記録します。
- 手動更新では main.js、manifest.json、styles.css を既存プラグインに差し替え、data.json は保持します。
