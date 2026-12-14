<p align="center">
  <img src="docs/images/logo.png" width="110" alt="Smart Reporting logo"/>
</p>

# Smart Reporting – Excel to Power BI

**Turn any Excel file into a complete, management-ready analysis in one click.**
A local web app built with [n8n](https://n8n.io) and Google **Gemini**. You drop an Excel workbook, the workflow checks the quality of the data, Gemini chooses the right KPIs and charts, and you get:

- an **interactive dashboard** (HTML, opens in any browser: KPIs, charts, tooltips, sorting, tabs),
- a **Power BI report** (`.pbip` project) with DAX measures, a date table, year-over-year comparisons and conditional formatting,
- a **written report** in **PDF and Word** with native charts, an executive summary, conclusions and recommendations,
- a **PowerPoint deck** for management (one message per slide, native editable charts, action plan),
- a **data quality review** with the impact of anomalies on the results.

Every output is branded with the company **logo and colors**.

<p align="center">
  <img src="docs/images/interface.png" width="49%" alt="App interface"/>
  <img src="docs/images/dashboard.png" width="49%" alt="Interactive dashboard"/>
</p>
<p align="center">
  <img src="docs/images/cover.png" width="24%" alt="Report cover"/>
  <img src="docs/images/executive_summary.png" width="24%" alt="Executive summary"/>
  <img src="docs/images/data_quality.png" width="24%" alt="Data and data quality"/>
  <img src="docs/images/analysis.png" width="24%" alt="Detailed analysis"/>
</p>

> All company names, logos and figures in this repository are **fictional** and used for demonstration only.

---

## Why this project?

Analysts spend a lot of time on the same steps: cleaning an Excel file, building a dashboard, then writing a report and a presentation. This project automates the whole chain while keeping the numbers **reliable**:

- **Numbers are computed by code, not by the AI.** Gemini decides *what* to analyse and *writes* the interpretation, but every figure is calculated by the workflow from the source file. This prevents hallucinated numbers.
- **Every AI decision is validated.** DAX measures are checked (existing columns, allowed functions, balanced parentheses) and the calculation is recomputed from the DAX formula. Invalid choices are dropped and listed in the report.
- **Data quality comes first.** Duplicates, missing values, outliers, negative amounts, impossible percentages, impossible dates and orphan references between sheets are detected, and their impact on the KPIs is quantified.
- **Tested like a user acceptance test.** The test datasets include deliberate anomalies with an **answer key**, to check that the tool finds them.

## Features

| Area | What it does |
|---|---|
| **App** | Local web page served by n8n: drag and drop the Excel file, choose the objective and the audience, ask a question, add a logo; results are downloaded from the page. A desktop shortcut starts n8n and opens the app |
| **Input** | Any `.xlsx` file, **multiple sheets** supported; column types (date, category, number) and links between sheets detected automatically |
| **AI analysis** | Gemini identifies the type of data, creates **business KPIs as DAX measures** and chooses up to 10 relevant charts; missing charts are completed automatically |
| **Data quality** | Automatic checks + KPIs recomputed **with and without suspicious rows** |
| **Interactive dashboard** | Self-contained HTML file: KPI cards with year-over-year change, SVG charts, tooltips, sort and table views, tabs (overview, analyses, data quality, action plan) |
| **Power BI** | `.pbip` project: overview, detailed analysis, evolution (YTD and prior year), AI analysis and data quality pages; date table; waterfall charts sorted by value; conditional formatting (favorable in green, unfavorable in red, data bars); year slicer; brand theme |
| **Written report** | PDF + Word: cover page, table of contents, KPI cards, a direct answer to the user's question, one interpretation per chart, growth vs prior year, alerts, conclusions, recommendations with owner and follow-up indicator |
| **PowerPoint** | Management deck with native charts, one key message per slide and an action plan |
| **Branding** | Logo (PNG or JPG, format checked from the file content), colors extracted from the logo by Gemini, optional reference PDF to imitate |
| **Robustness** | Automatic retry if Gemini is overloaded; fallback titles and charts; dates outside a realistic range are ignored in time analyses |

## How it works

```mermaid
flowchart LR
    A[Web app<br/>Excel + objective + logo] --> C[Gemini<br/>brand theme]
    C --> D[Read all sheets<br/>types, links, data quality]
    D --> E[Gemini<br/>KPIs DAX + charts]
    E --> F[Validate plan, compute figures<br/>generate Power BI .pbip]
    F --> G[Gemini<br/>write the analysis]
    G --> H[Build PDF, Word,<br/>PowerPoint, dashboard]
    H --> I[Files returned<br/>to the web app]
```

| Step | n8n node | Role |
|---|---|---|
| 1 | `Page de l'interface` → `Afficher l'interface` | Serves the web app at `http://localhost:5678/webhook/smart-reporting` |
| 2 | `Réception de l'interface` → `Formulaire de dépôt Excel` → `Personnaliser le rapport` | Receives the files and options from the app |
| 3 | `Préparer la charte` → `Gemini : charte graphique` | Gemini reads the logo / reference and proposes colors and layout; the workflow enforces readability |
| 4 | `Préparer l'Excel` → `Ouvrir l'Excel` → `Lire et profiler l'Excel` | Unzips the `.xlsx`, reads every sheet, detects types and links, runs the data quality checks |
| 5 | `Gemini : indicateurs et graphiques` | Gemini proposes DAX measures and charts |
| 6 | `Générer le rapport Power BI` | Validates the plan, computes every figure, builds the `.pbip` project (TMDL model + PBIR report) |
| 7 | `Gemini : rédaction du rapport` | Gemini writes the analysis using **only** the computed figures |
| 8 | `Rédiger le rapport Word et PDF` | Builds the PDF, Word, PowerPoint and HTML dashboard |
| 9 | `Préparer la réponse` → `Renvoyer les fichiers à l'interface` | Sends a ZIP and the documents back to the app |

The JavaScript of every Code node is available in [`src/nodes/`](src/nodes) and [`src/app/`](src/app).

## Repository structure

```
├── app/                         # Web page, desktop launcher and icon (Windows)
├── workflow/
│   ├── smart-reporting-app.json   # Recommended: local web app version
│   └── smart-reporting-form.json  # Alternative: n8n form version (download + Gmail)
├── src/
│   ├── nodes/                   # Code nodes shared by both versions
│   └── app/                     # Code nodes specific to the web app
├── examples/
│   ├── input/                   # Test datasets, answer keys, fictional logo
│   └── output/                  # Sample PDF, Word, PowerPoint and dashboard
└── docs/images/                 # Logo and screenshots
```

## Installation (local, Windows)

**Requirements:** Node.js 24 LTS, a free [Google AI Studio](https://aistudio.google.com) API key, and Power BI Desktop to open the `.pbip`.

1. **Install n8n**: `npm install -g n8n@2.49.0` (n8n currently supports Node.js 20.19 to 24.x), then run `n8n` and open `http://localhost:5678`.
2. **Import the workflow**: *Create workflow* → *⋯* → *Import from File* → `workflow/smart-reporting-app.json`.
3. **Add your Gemini API key** in the 5 Gemini nodes (header `x-goog-api-key`, replace `YOUR_GEMINI_API_KEY`).
4. **Save and publish** the workflow, then open `http://localhost:5678/webhook/smart-reporting`.
5. *(Optional)* Copy the `app/` folder to your PC and double-click `Creer_raccourci_bureau.bat` to create a **Smart Reporting** desktop shortcut that starts n8n and opens the app.

> ⚠️ Never commit your API key. If you export your workflow again, replace the key with a placeholder before pushing.

The **form version** (`workflow/smart-reporting-form.json`) works the same way inside n8n forms, and can also send the ZIP by e-mail (connect Gmail in the node `Envoyer le rapport par e-mail`).

## Usage

1. Open the app and drop an Excel file (try `examples/input/Test7_Groupe_Industriel_Pilotage_Complet.xlsx`).
2. Choose the objective and the audience, and optionally ask a precise question.
3. Optionally add a logo (`examples/input/logo_fictional.png`) and a reference PDF.
4. After 1–3 minutes, the results appear in the app:
   - **Interactive dashboard** → opens in a new browser tab,
   - **PDF**, **Word** and **PowerPoint** → downloaded,
   - **ZIP** with everything, including the Power BI project → extract it, open `Rapport_IA.pbip` in Power BI Desktop and click **Refresh**.

### Test datasets

| File | Case |
|---|---|
| `Test7_Groupe_Industriel_Pilotage_Complet.xlsx` | Industrial group, 5 linked sheets (entities, products, sales, costs, HR), 2 years, no anomaly |
| `Test8_Groupe_Aurelis_3_ans.xlsx` | Large group over 3 years, many charts |
| `Test9_Company_Interview_Case.xlsx` + `Test9_Answer_Key.xlsx` | Interview case with **19 planted anomalies** and their answer key |
| `Test10_Retail_Interview_Case.xlsx` + `Test10_Answer_Key.xlsx` | Retail case with **5 planted anomalies** and their answer key |
| `Test4_Banque_Multi_Feuilles.xlsx` | Credit portfolio, 3 linked sheets, with deliberate anomalies |
| `Test5_Budget_Realise_Groupe_Industriel.xlsx` | Budget vs actual, waterfall of variances by department |
| `Test6_Retail_Groupe_Multi_Annees.xlsx` | Retail group over several years |
| `Test1` to `Test3`, `exemple_portefeuille.xlsx` | Budget comparison, HR headcount, credit risk, investment portfolio |

Sample outputs generated from `Test7` are in [`examples/output/`](examples/output).

## Tech stack

- **n8n** (self-hosted) – orchestration: webhooks, HTTP, Code nodes in JavaScript, compression
- **Google Gemini API** – multimodal analysis (data profile, logo, reference PDF) and writing
- **Power BI** – generated `.pbip` project: **TMDL** semantic model, **PBIR** report definition, **DAX** measures
- **Office Open XML** – `.docx` and `.pptx` generated from scratch with native charts (no library)
- **PDF** – generated from scratch with vector charts, logo embedding (custom PNG decoder) and table of contents
- **HTML / SVG** – self-contained interactive dashboard, no external dependency

## Data privacy

The calculations run on your PC inside n8n. With the **"Confidential data"** option, Gemini receives no sample rows, no original sheet names and no identifiers: only column statistics and short categories.
With the free Gemini tier, data sent to the API may be used by Google to improve its models: for real company data, use a paid API plan or an enterprise AI provider.

## Limitations

- Excel `.xlsx` only (no `.xls` / `.csv`), up to 20,000 rows in total.
- Gemini chooses among predefined chart types and layouts (by design, so that the files always open).
- The free Gemini tier can be temporarily overloaded (handled by an automatic retry).
- The logo appears in the PDF, Word, PowerPoint and dashboard, not inside the Power BI report.
- Personal project tested on fictional datasets; not used on real company data.

## Author

**Ilyass Sabri** – MSc Finance & Risk Management, ISC Paris
[LinkedIn](https://linkedin.com/in/ilyass-sabri)

## License

[MIT](LICENSE)
