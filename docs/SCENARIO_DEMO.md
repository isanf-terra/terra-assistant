# 🎬 Real Case Scenario: Charger Callback Error

This demo simulates how **Terra Assistant** handles the incident from your screenshot.

## 1. The Incident Begins (Slack Thread)

**Context:** `#charger-ops` channel. Mention-based translation is used (`@Terra Assistant tolong translate ini: ...`).

**Risa Chiba (Business):** :jp:
> 施工会社より、以下1基がコールバックエラーになってしまい試験が進められないとのお問い合わせいただいております。
> すでに何度か電源オンオフを試していただいているようですが、状態変わらないそうです。
> コールバックエラーの解消は可能でしょうか。
>
> 宇都宮市大谷観光周遊拠点施設(大谷コネクト)
> TCC-04Q2J-N5LC78

**🤖 Terra Assistant (Bot):** :us:
> *[🇺🇸 Translation]*
> The construction company reported that the following unit has a callback error and testing cannot proceed.
> They tried power cycling multiple times, but the status hasn't changed.
> Is it possible to resolve the callback error?
> (Charger ID: TCC-04Q2J-N5LC78)

---

**Masataka Ogai (Dev):** :us:
> @server-side-team [oncall] Could you change the status to Available?

**🤖 Terra Assistant (Bot):**
> *(Ignored: Short message & English-to-English context is clear to devs)*

---

**Huaira (Dev):** :us:
> Checked the logs. It seems stuck in `Finishing`.
> Changed back to `Available`. @Masataka Ogai

**🤖 Terra Assistant (Bot):** :jp:
> *[🇯🇵 Translation]*
> ログを確認しました。`Finishing` で止まっていたようです。
> `Available` に戻しました。

---

**Masataka Ogai:** :jp:
> 遅れてすいません。解消しました。
> ありがとうございました。

**🤖 Terra Assistant (Bot):** :us:
> *[🇺🇸 Translation]*
> Sorry for the delay. It is resolved.
> Thank you.

## 2. The Resolution (Summary)

**Masataka Ogai:**
> `/summarize`

**🤖 Terra Assistant (Bot):**
> **📝 Incident Summary**
>
> **🇯🇵 ビジネス向け (Business Context)**
> *   **課題:** 宇都宮（大谷コネクト）の充電器1基がコールバックエラーで試験不可。
> *   **対応:** サーバーサイドチームがログを確認し、ステータスを強制的に「利用可能 (Available)」に戻しました。
> *   **結果:** エラー解消。復旧済み。
>
> **🇺🇸 For Developers (Technical Context)**
> *   **Root Cause:** Charger stuck in `Finishing` state, causing callback error.
> *   **Action:** Manually reset status to `Available` via Admin panel/DB.
> *   **Status:** Resolved.
