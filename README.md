# Smart Reporting – Excel to Power BI

**Turn any Excel file into a complete, client-ready analysis in one click.**
An [n8n](https://n8n.io) workflow that reads any Excel workbook, checks the quality of the data, lets Google **Gemini** choose the right KPIs and charts, and generates:

- a **Power BI report** (`.pbip` project) with DAX measures, charts, filters and brand colors,
- a **written report** in **Word and PDF** (5–10 pages) with native charts, an executive summary, conclusions and recommendations,
- a **data quality review** with the impact of anomalies on the results.

The report is automatically branded with the company **logo, colors and fonts**, and can follow the style of a **reference report**.

<p align="center">
  <img src="docs/images/cover.png" width="31%" alt="Cover page"/>
  <img src="docs/images/executive_summary.png" width="31%" alt="Executive summary"/>
  <img src="docs/images/analysis.png" width="31%" alt="Detailed analysis"/>
</p>

> All company names, logos and figures in this repository are **fictional** and used for demonstration only.

---

## Why this project?

Analysts spend a lot of time on the same steps: cleaning an Excel file, building a dashboard, then writing a report. This workflow automates the whole chain while keeping the numbers **reliable**:

- **Numbers are computed by code, not by the AI.** Gemini decides *what* to analyse and *writes* the interpretation, but every figure in the reports is calculated by the workflow from the source file. This prevents hallucinated numbers.
- **Every AI decision is validated.** DAX measures are checked (existing columns, allowed functions, balanced parentheses) before they reach Power BI. Invalid choices are dropped and listed in the report.
- **Data quality comes first.** Duplicates, missing values, outliers, negative amounts, impossible percentages, inconsistent dates and broken links between sheets are detected and their impact on the KPIs is quantified.

## Features

| Area | What it does |
|---|---|
| **Input** | Any `.xlsx` file, **multiple sheets** supported; column types (date, category, number) detected automatically; links between sheets detected automatically |
| **Context** | Form with objective (overview, risks, comparison, trend, management presentation), free question, audience (manager, CFO, risk committee, client) and a confidentiality option |
| **AI analysis** | Gemini identifies the type of data, creates **business KPIs as DAX measures** (rates, ratios, weighted averages, expected loss…) and chooses 3–7 relevant charts |
| **Data quality** | 9 automatic checks + KPIs recomputed **with and without suspicious rows** |
| **Power BI** | Generated `.pbip` project: dashboard page, slicer, "AI analysis" page, "Data quality" page, brand color theme |
| **Written report** | Word + PDF, cover page, table of contents, KPI cards, one interpretation per chart, alerts, conclusions, prioritised recommendations, DAX appendix |
| **Branding** | Logo (auto-cropped), colors extracted from the logo by Gemini, font, 4 cover styles (creative, banner, side band, minimal), style adapted to the company's sector, optional **reference PDF** to imitate |
| **Delivery** | ZIP downloaded at the end of the form **and** sent by e-mail (Gmail) |
| **Robustness** | Automatic retries and a second attempt if Gemini is overloaded; fallbacks for every AI step |

## How it works

```mermaid
flowchart LR
    A[Form page 1<br/>Excel + objective + audience] --> B[Form page 2<br/>logo, reference PDF, style]
    B --> C[Gemini<br/>brand theme]
    C --> D[Read all sheets<br/>types, links, data quality]
    D --> E[Gemini<br/>KPIs DAX + charts]
    E --> F[Generate Power BI .pbip<br/>+ compute all figures]
    F --> G[Gemini<br/>write the report text]
    G --> H[Build Word + PDF<br/>native charts, branding]
    H --> I[ZIP]
    I --> J[Download]
    I --> K[E-mail]
```

| Step | n8n node | Role |
|---|---|---|
| 1 | `Formulaire de dépôt Excel` | Upload the Excel file and describe the need |
| 2 | `Personnaliser le rapport` | Optional logo, reference report (PDF), style and layout instructions |
| 3 | `Préparer la charte` → `Gemini : charte graphique` | Gemini reads the logo / reference and proposes colors, font and layout; the workflow enforces readability |
| 4 | `Ouvrir l'Excel` → `Lire et profiler l'Excel` | Unzips the `.xlsx`, reads every sheet, detects types and links, runs the data quality checks |
| 5 | `Gemini : indicateurs et graphiques` | Gemini proposes DAX measures, a structured equivalent of each calculation, and the charts |
| 6 | `Générer le rapport Power BI` | Validates the plan, computes every figure, builds the `.pbip` project (TMDL model + PBIR report) |
| 7 | `Gemini : rédaction du rapport` | Gemini writes the report using **only** the computed figures |
| 8 | `Rédiger le rapport Word et PDF` | Builds the `.docx` (native Word charts) and the `.pdf` (vector charts) |
| 9 | `Créer le ZIP` → `Télécharger` / `Envoyer par e-mail` | Delivers the results |

The JavaScript of every Code node is also available, commented, in [`src/nodes/`](src/nodes).

## Repository structure

```
├── workflow/
│   └── smart-reporting-excel-to-powerbi.json   # n8n workflow to import
├── src/nodes/                                   # Code nodes, readable version
├── examples/
│   ├── input/                                   # Test Excel files + fictional logo
│   └── output/                                  # Sample Word and PDF reports
└── docs/images/                                 # Screenshots
```

## Installation

**Requirements:** an n8n instance (n8n Cloud or self-hosted), a free [Google AI Studio](https://aistudio.google.com) API key, Power BI Desktop (to open the `.pbip`), and optionally a Gmail account for e-mail delivery.

1. **Import the workflow**: in n8n, *Create workflow* → *⋯* → *Import from File* → `workflow/smart-reporting-excel-to-powerbi.json`.
2. **Add your Gemini API key** in the 5 Gemini nodes (header `x-goog-api-key`, replace `YOUR_GEMINI_API_KEY`).
3. **(Optional) Connect Gmail** in the node `Envoyer le rapport par e-mail` (*Sign in with Google*).
4. Click **Execute workflow** (test) or activate the workflow to get a permanent form URL.

> ⚠️ Never commit your API key. If you export your workflow again, replace the key with a placeholder before pushing.

## Usage

1. Open the form and upload an Excel file (try `examples/input/Test4_Banque_Multi_Feuilles.xlsx`).
2. Choose the objective and the audience, and optionally ask a precise question.
3. On page 2, add a logo (`examples/input/logo_fictional.png`), a reference PDF and a style.
4. After 1–3 minutes, the ZIP is downloaded and e-mailed. It contains:
   - `Rapport_IA.pbip` + folders → open in Power BI Desktop and click **Refresh**,
   - `Rapport_ecrit.docx` and `Rapport_ecrit.pdf` → the written report.

> Keep the form tab open until the download starts. Extract the ZIP before opening the `.pbip`.

### Test files

| File | Case |
|---|---|
| `Test4_Banque_Multi_Feuilles.xlsx` | Credit portfolio, 3 linked sheets (clients, loans, ratings), with deliberate anomalies |
| `Test5_Budget_Realise_Groupe_Industriel.xlsx` | Budget vs actual for an industrial group, 2 linked sheets |
| `Test1` to `Test3`, `exemple_portefeuille.xlsx` | Budget comparison, HR headcount, credit risk, investment portfolio |

## Tech stack

- **n8n** – orchestration (forms, HTTP, Code nodes in JavaScript, compression, Gmail)
- **Google Gemini API** – multimodal analysis (data profile, logo, reference PDF) and report writing
- **Power BI** – generated `.pbip` project: **TMDL** semantic model, **PBIR** report definition, **DAX** measures
- **Office Open XML** – `.docx` generated from scratch with native charts (no library)
- **PDF** – generated from scratch with vector charts, logo embedding (custom PNG decoder) and table of contents

## Data privacy

With the **"Confidential data"** option, Gemini receives no sample rows, no original sheet names and no identifiers: only column statistics and short categories. Calculations always run on the full data inside n8n.
With the free Gemini tier, data sent to the API may be used by Google to improve its models: for real company data, use a paid API plan or an enterprise AI provider.

## Limitations

- Excel `.xlsx` only (no `.xls` / `.csv`), up to 20,000 rows in total.
- Gemini chooses among predefined chart types and layouts (by design, to guarantee that the files always open).
- The free Gemini tier can be temporarily overloaded (handled by automatic retries).
- The logo appears in Word and PDF, not inside the Power BI report.

## Author

**Ilyass Sabri** – MSc Finance & Risk Management, ISC Paris
[LinkedIn](https://linkedin.com/in/ilyass-sabri)

## License

[MIT](LICENSE)
