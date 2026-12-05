# Python + PostgreSQL ToDoアプリ研修

<div class="hero-card" markdown>
<span class="hero-card__eyebrow">Python 文法を終えた人のための実践ガイド</span>

<p class="hero-card__lead">「Python の文法はひととおり学んだ。でも、自分で動く Web アプリを作るイメージがわかない」── そんなところから一歩踏み出すためのテキストです。</p>

<p class="hero-card__sub">手順どおりに手を動かしていけば、FastAPI + PostgreSQL を使った小さな ToDo アプリを自分の手で組み立てて動かし、エラーが出たときに原因をたどれるところまでたどり着けます。</p>

<div class="hero-card__actions" markdown>
[第0章 環境構築からはじめる :material-arrow-right:](00-setup.md){ .md-button .md-button--primary }
[困ったときの用語集（付録B）](appendix-glossary.md){ .md-button }
</div>
</div>

## 始める前のチェック

最初に「いま知っていれば十分なこと」と「これから一緒に覚えること」を分けておきます。右側の言葉に見覚えがなくても、まったく問題ありません。

<div class="grid cards" markdown>

-   :material-check-circle-outline:{ .lg .middle } **これだけ知っていれば大丈夫**

    ---

    - Python の基本文法（変数、`if`、`for`、関数、クラス、`import`）
    - 細かい書き方を忘れていても、調べながら読めれば OK
    - ターミナル（コマンド入力画面）に抵抗がなければ十分

-   :material-book-open-variant:{ .lg .middle } **今は知らなくて OK（本文で解説します）**

    ---

    - 仮想環境やパッケージ管理（`uv`）、Docker の使い方
    - SQL の書き方（第3〜4章と [付録A](appendix-sql.md) でゼロからやり直します）
    - HTTP・サーバー・ポート・Web API の仕組み
    - FastAPI・Jinja2・htmx・pytest の書き方

</div>

## このテキストで作るもの

最終的に、ブラウザからタスクの追加・完了・タグ付け・検索ができる **ToDo Web アプリ** を完成させます。

<div class="todo-mockup">
  <div class="todo-mockup__bar">
    <span class="todo-mockup__dot"></span>
    <span class="todo-mockup__dot"></span>
    <span class="todo-mockup__dot"></span>
    <span class="todo-mockup__url">http://127.0.0.1:8000/</span>
  </div>
  <div class="todo-mockup__body">
    <div class="todo-mockup__title">
      <span>ToDo リスト</span>
      <span class="todo-mockup__btn">+ 追加</span>
    </div>
    <div class="todo-mockup__item">
      <span>☐ 牛乳を買う</span>
      <span class="todo-mockup__meta">
        <span class="todo-mockup__tag">買い物</span>
        <span class="todo-mockup__tag">期限: 5/8</span>
      </span>
    </div>
    <div class="todo-mockup__item todo-mockup__item--done">
      <span>☑ 健康診断の予約</span>
      <span class="todo-mockup__meta">
        <span class="todo-mockup__tag">完了</span>
      </span>
    </div>
    <div class="todo-mockup__item">
      <span>☐ 領収書の整理</span>
      <span class="todo-mockup__meta">
        <span class="todo-mockup__tag todo-mockup__tag--high">優先: 高</span>
        <span class="todo-mockup__tag">期限: 5/10</span>
      </span>
    </div>
  </div>
</div>

見た目はシンプルですが、裏側では本格的な Web アプリと同じ仕組み（データベース・API・HTML 画面・自動テスト）が動いています。派手な装飾よりも、**「データがどこに保存され、Python とデータベースの間をどう行き来しているか」** が自分の目で追える構成を大事にしています。

## 全体のロードマップ（7 つの Part）

全 19 章 + 付録 2 を 7 つのステップに分けています。最初は環境づくりと基礎固めから始まり、後半でアプリ本体を 1 ファイルずつ積み上げていきます。

```mermaid
flowchart LR
  P1["Part 1<br/>環境・Python・SQL<br/>(第0〜4章)"] --> P2["Part 2<br/>Python×DB<br/>(第5〜7章)"]
  P2 --> P3["Part 3<br/>アプリ設計<br/>(第8〜9章)"]
  P3 --> P4["Part 4<br/>データ層とテスト<br/>(第10〜12章)"]
  P4 --> P5["Part 5<br/>Web API<br/>(第13〜14章)"]
  P5 --> P6["Part 6<br/>画面づくり<br/>(第15〜16章)"]
  P6 --> P7["Part 7<br/>仕上げと公開<br/>(第17〜18章)"]
```

<div class="grid cards" markdown>

-   **Part 1: 復習と基礎固め**（第0〜4章）

    ---

    Docker・uv の準備と、実用コードで使う Python の機能（型ヒント・`dataclass`・`with`・pytest）、そして SQL の基礎をやり直します。

    [:octicons-arrow-right-24: 第0章へ](00-setup.md)

-   **Part 2: Python と DB をつなぐ**（第5〜7章）

    ---

    `psycopg` を使って、Python から PostgreSQL にデータを読み書きします。セキュリティ（SQL インジェクション対策）や接続の使い回しも学びます。

    [:octicons-arrow-right-24: 第5章へ](05-psycopg-basics.md)

-   **Part 3: ToDo アプリの設計**（第8〜9章）

    ---

    いきなり書き始めず、画面・URL・テーブル設計を先に整理します。テーブルを安全に育てる「マイグレーション」もここで体験します。

    [:octicons-arrow-right-24: 第8章へ](08-design-app.md)

-   **Part 4: データアクセス層**（第10〜12章）

    ---

    ここから写経パートです。自分のフォルダ `mytodo/` に、DB の読み書きを担当するコードと自動テストを作っていきます。

    [:octicons-arrow-right-24: 第10章へ](10-data-read.md)

-   **Part 5: Web API**（第13〜14章）

    ---

    FastAPI を使って、外部からデータをやり取りできる Web API（`/api/todos` など）を組み立てます。自動生成されるドキュメント画面も使います。

    [:octicons-arrow-right-24: 第13章へ](13-api-fastapi.md)

-   **Part 6: 画面づくり**（第15〜16章）

    ---

    Jinja2 で HTML 画面を作り、htmx を足して「ページ全体を再読み込みせずにサクッと更新できる UI」に仕上げます。

    [:octicons-arrow-right-24: 第15章へ](15-ui-jinja2.md)

-   **Part 7: 仕上げと公開**（第17〜18章）

    ---

    設定の外出し（環境変数）・ログ・エラー処理を整え、インターネットに公開するときの選択肢と最終課題に取り組みます。

    [:octicons-arrow-right-24: 第17章へ](17-finishing.md)

-   **付録: いつでも引ける辞書**（付録A・B）

    ---

    「あの SQL どう書くんだっけ？」「このカタカナ語なんだっけ？」と迷ったら、いつでも開いて確認できます。

    [:octicons-arrow-right-24: SQL チートシート](appendix-sql.md) / [:octicons-arrow-right-24: 用語集](appendix-glossary.md)

</div>

## このテキストの上手な進め方

### 1. 第10章以降は「自分のフォルダに写経」します

第10章からのアプリ構築パートでは、リポジトリ直下に自分で **`mytodo/`** フォルダを作り、コードを 1 ファイルずつ書き写して進めます。

- 本文には**省略なしの全文**を載せているので、「どこをどう変えるのかわからない」と迷いません
- リポジトリ内の `sample/todo-app/` が**答え合わせ用の完成版**です
- 動かないときは、自分のコードと完成版の差分を比べて原因を探します（Windows / macOS 両方の比べ方を各章で案内します）

!!! tip "写経のコツ"
    最初は少し手間に感じるかもしれませんが、自分の指で打つと「あ、ここでカンマが抜けた」「この変数名がズレてる」といったエラー直しの勘がつきやすくなります。もしタイプミスで詰まったら、遠慮なく `sample/todo-app/` と見比べて大丈夫です。

### 2. 「やってみよう」と「つまずきポイント」を活用する

各章の後半には、よくあるエラーをまとめた **つまずきポイント** と、解答例つきの練習問題 **やってみよう** があります。解答例はクリックすると開く仕組みなので、少し考えてから答え合わせしてみてください。

### 3. 3 つの問いを頭の片隅に置く

コードを書くとき、ときどき次の 3 つを思い出してみてください。Web アプリの全体像が一気につながります。

1. **いま、データはどこにあるか？**（Python のメモリ？ PostgreSQL のテーブル？ ブラウザの画面？）
2. **誰が書いて、誰が読んでいるか？**
3. **失敗したらどうなるか？**（入力がおかしい、DB が止まっている、など）

## 使う道具の一覧

どれも名前だけ見たことがあれば十分です。使い方は登場する章で 1 つずつ説明します。

| 役割 | 使う道具 | ひとこと説明 |
|---|---|---|
| 言語 | Python 3.12+ | 型ヒントと `dataclass` を活用します |
| パッケージ管理 | [uv](https://docs.astral.sh/uv/) | `pip` の代わりになる高速なツール。仮想環境も自動で作ります |
| データベース | PostgreSQL 16 | Docker を使って全員おなじ環境を簡単に立てます |
| DB ドライバ | [psycopg](https://www.psycopg.org/psycopg3/) v3 | Python から PostgreSQL に SQL を送る橋渡し役 |
| Web フレームワーク | [FastAPI](https://fastapi.tiangolo.com/) | 型ヒントだけで検証やドキュメント生成までやってくれます |
| テンプレート | Jinja2 | Python のデータから HTML ページを組み立てます |
| 動的 UI | [htmx](https://htmx.org/) | JavaScript をほぼ書かずに画面の一部を更新できます |
| テスト | pytest | 書いたコードが正しく動くか自動で確かめます |

!!! info "なぜ ORM を使わず生 SQL を書くの？"
    SQLAlchemy のような ORM（Python のコードから SQL を自動生成する道具）も便利ですが、この研修では **「実際にどんな SQL が DB に飛んでいるか」** を目で見て理解することを優先しています。SQL を忘れかけている人にとっても、いいリハビリになります。

## おすすめのペース（参考）

1 章あたり **45〜90 分** を目安にしています。週 1 回・1 章ずつ進めると、無理なく完走できます。

??? note "全 19 回のスケジュール目安を開く"

    | 回 | 章 | 内容のめやす |
    |---|---|---|
    | 1 | [第0章](00-setup.md) | 環境構築（Docker・uv・PostgreSQL） |
    | 2 | [第1章](01-python-types.md) | Python① 型ヒントと `dataclass` |
    | 3 | [第2章](02-python-context.md) | Python② `with`・モジュール・pytest |
    | 4 | [第3章](03-postgres-ddl-dml.md) | PostgreSQL① テーブル作成と基本の SQL |
    | 5 | [第4章](04-postgres-join-tx.md) | PostgreSQL② JOIN・集約・トランザクション |
    | 6 | [第5章](05-psycopg-basics.md) | psycopg 入門（接続と CRUD） |
    | 7 | [第6章](06-psycopg-tx.md) | プレースホルダとトランザクション |
    | 8 | [第7章](07-psycopg-pool.md) | `dict_row` とコネクションプール |
    | 9 | [第8章](08-design-app.md) | アプリの要件・画面・API 設計 |
    | 10 | [第9章](09-design-db.md) | テーブル設計とマイグレーション |
    | 11 | [第10章](10-data-read.md) | ドメインモデルとリポジトリ（Read 系） |
    | 12 | [第11章](11-data-write.md) | リポジトリ（Write 系）とタグ |
    | 13 | [第12章](12-data-tests.md) | データアクセス層のテスト |
    | 14 | [第13章](13-api-fastapi.md) | FastAPI 入門（起動と DI） |
    | 15 | [第14章](14-api-crud.md) | CRUD API 実装とテスト |
    | 16 | [第15章](15-ui-jinja2.md) | Jinja2 で HTML 画面を作る |
    | 17 | [第16章](16-ui-htmx.md) | htmx で動的 UI にする |
    | 18 | [第17章](17-finishing.md) | 設定・ログ・例外ハンドリング |
    | 19 | [第18章](18-deploy.md) | 公開先と最終課題 |

準備ができたら、[第0章 環境構築](00-setup.md) から始めましょう！
