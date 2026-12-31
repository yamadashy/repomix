---
title: "腳本與 CI"
description: "在 shell 腳本、Git hook 和 CI 工作中執行 Repomix：標準輸出與標準錯誤、結束狀態碼、用 jq 處理 JSON 輸出、固定版本、GitLab CI 和 token 上限。"
---

# 腳本與 CI

下面的指令執行時不會詢問任何問題，只輸出錯誤，而且一律使用同一個版本的 Repomix：

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

檔案寫入成功時結束狀態碼為 0，發生問題時為 1，腳本或 CI 工作可以據此停止。在 GitHub 上，請參閱 [GitHub Actions 頁面](/zh-tw/guide/github-actions)。

為求簡潔，本頁其餘範例只寫 `repomix`。在腳本中，請使用包含 `npx` 的完整寫法，或是[安裝固定版本](#固定版本)。

## 標準輸出和標準錯誤的內容

| 指令 | 標準輸出 | 標準錯誤 | 輸出檔案 |
|------|----------|----------|----------|
| `repomix` | 進度和摘要 | 錯誤 | 寫入 |
| `repomix --quiet` | 無 | 錯誤 | 寫入 |
| `repomix --stdout` 或 `repomix -o -` | 打包結果 | 錯誤 | 不寫入 |

使用 `--stdout` 時不會混入日誌，因此可以直接用管線把輸出傳給其他指令：

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

如果打包失敗，標準輸出不會有打包結果，錯誤訊息會寫到標準錯誤。shell 通常只回傳管線中最後一個指令的狀態碼，所以很容易忽略打包時發生的錯誤。在 Bash 中，請啟用 `pipefail`：

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

用 `>` 重新導向時，請寫到儲存庫以外的位置，或使用以 `repomix-output.` 開頭的檔名，Repomix 預設會忽略這類檔案。shell 會在 Repomix 啟動之前建立該檔案，因此若使用其他名稱，它可能會以空檔案的形式被打包進去。

若要在腳本中挑選檔案，請透過 [`--stdin`](/zh-tw/guide/usage#文件列表輸入-stdin) 傳入路徑。它可以搭配 `--stdout` 使用：

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

符合設定檔中 `include` 的檔案也會加入清單。

## 結束狀態碼

| 結果 | 狀態碼 | 輸出 |
|------|--------|------|
| 打包成功 | 0 | 寫入 |
| 失敗，例如目錄不存在、選項不明或設定檔有誤 | 1 | 不寫入 |
| 超過 `--token-budget` | 1 | 寫入檔案。使用 `--stdout` 時，輸出的結尾可能不完整 |
| 沒有符合的檔案 | 0 | 寫入，但不含任何檔案 |

打包失敗和超過上限都會回傳 1，可以從標準錯誤的訊息分辨。如果超過上限時仍需要輸出，請用 `-o` 寫入檔案。

使用 `--stdin` 時，不存在的路徑會直接略過，不會回報錯誤。若清單為空，則會回報錯誤。

## 用 jq 讀取 JSON 輸出

不含任何檔案的結果也算成功。若希望在未打包任何檔案時停止，請用 [jq](https://jqlang.org/) 檢查 JSON 輸出：

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

結果為 `false` 時，`jq -e` 會以狀態碼 1 結束。這項檢查只會讀取一個檔案，因此請不要在設定檔中設定 `output.splitOutput`。

若要把檔案逐一交給其他程式，可以轉換成每行一個 JSON 物件：

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

JSON 欄位和更多 `jq` 指令請參閱[輸出格式](/zh-tw/guide/output#json-格式)。

## 固定版本

新版本可能會改變輸出，因此請指定你測試過的版本：

- **npx**：`npx --yes repomix@1.20.0`
- **Node.js 專案**：先執行 `npm install --save-dev --save-exact repomix@1.20.0`，再執行 `npx repomix`
- **Docker**：`ghcr.io/yamadashy/repomix:1.20.0`，用法見[安裝](/zh-tw/guide/installation#docker-安裝)，但要拿掉需要終端機的 `-it`

## 避免互動式詢問

在終端機中，`npx` [下載套件之前會先詢問](https://docs.npmjs.com/cli/v11/commands/npx)。加上 `--yes` 就能略過。

打包目錄時，Repomix 不會詢問任何問題，但有以下例外：

- `--init` 一定會提問。請在自己的電腦上執行一次，然後提交設定檔。
- `--skill-generate` 會詢問 skill 的儲存位置。[請指定 `--skill-output`](/zh-tw/guide/agent-skills-generation#非互動式使用)。如果該目錄已經存在，指令會失敗；加上 `--force` 則會先刪除該目錄。
- `--remote-trust-config` 可能會要求你確認設定。請參閱[提示會被跳過的情況](/zh-tw/guide/security#提示會被跳過的情況)。
- 如果還留有 Repopack（Repomix 的舊名稱）的檔案，Repomix 會詢問是否遷移。請在終端機中處理一次。

## GitLab CI

這個工作會打包儲存庫，並把結果儲存為一週後到期的 artifact。請將它加入 `.gitlab-ci.yml`：

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

指令中沒有使用 `--quiet`，好讓摘要留在工作日誌裡。儲存庫中的設定檔同樣會生效，可能指定其他格式和檔名，所以這裡在指令中明確指定了這兩項。

Repomix 會排除[安全檢查](/zh-tw/guide/security)發現機密資訊的檔案，但在分享 artifact 之前，仍請檢查輸出內容。

GitLab 預設會保留每個分支最新 pipeline 的 artifact，即使已經到期也一樣。GitLab 文件的 [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) 頁面說明了這項行為和其他設定。

## 輸出過大時讓指令失敗

使用 `--token-budget` 時，如果輸出的 token 數超過你允許的上限，指令就會失敗。若只想檢查大小而不保留檔案，請捨棄標準輸出：

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

這適用於任何使用 Unix shell 的 CI 工作。放在 Git `pre-push` hook 的最後一行，就能在超過上限時阻止推送。由於 `--stdout` 不能與分割輸出同時使用，進行這項檢查時請不要在設定檔中設定 `output.splitOutput`。

若要在上面的 GitLab 工作中檢查大小，請在該工作的指令中加上這個選項。GitLab 預設只會在工作成功時上傳 artifact，因此如果想查看超過上限的輸出，也要設定 `when: always`：

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

除非你[選擇其他編碼](/zh-tw/guide/command-line-options#權杖計數選項)，否則 token 會以 `o200k_base` 計算。縮小輸出的方法請參閱[常見問題](/zh-tw/guide/faq#減少-token-使用量)。

## 相關資源

- [命令列選項](/zh-tw/guide/command-line-options) - 集中查看所有選項
- [設定](/zh-tw/guide/configuration) - 把選項存在自己的電腦和 CI 共用的檔案中
- [GitHub Actions](/zh-tw/guide/github-actions) - 適用於 GitHub 的 Repomix Action
