import "./style.css";
import { castHexagram, describeFigure, type CastResult } from "./casting";
import { copyPlainText, selectPreviewText } from "./clipboard";
import { escapeHtml } from "./escape";
import { formatTrigram } from "./trigrams";
import { renderHexagramSvg } from "./hexagram-svg";
import { buildGrokPrompt, linePlace } from "./prompt";
import { validateCastInput, type FieldErrors } from "./validation";

type Step = "reverence" | "input" | "result";
type FieldName = keyof FieldErrors;

interface AppState {
  step: Step;
  name: string;
  question: string;
  num1: string;
  num2: string;
  num3: string;
  errors: FieldErrors;
  result: CastResult | null;
  promptExpanded: boolean;
  copyStatus: string;
}

const FIELD_ORDER: FieldName[] = ["name", "question", "num1", "num2", "num3"];

const state: AppState = {
  step: "reverence",
  name: "",
  question: "",
  num1: "",
  num2: "",
  num3: "",
  errors: {},
  result: null,
  promptExpanded: false,
  copyStatus: "",
};

let copyStatusTimer: number | undefined;

const appElement = document.querySelector<HTMLDivElement>("#app");
if (!appElement) {
  throw new Error("Missing #app root");
}
const app: HTMLDivElement = appElement;

function stepIndex(step: Step): string {
  if (step === "reverence") return "01  /  03";
  if (step === "input") return "02  /  03";
  return "03  /  03";
}

function render(focus: "step" | "first-error" | "none" = "none"): void {
  app.innerHTML = `
    <div class="page">
      <header class="masthead">
        <p class="brand">數字卦</p>
        <p class="step-label">${stepIndex(state.step)}</p>
      </header>
      ${state.step === "reverence" ? renderReverence() : ""}
      ${state.step === "input" ? renderInput() : ""}
      ${state.step === "result" && state.result ? renderResult(state.result) : ""}
    </div>
  `;
  bindEvents();
  if (focus === "first-error") {
    focusFirstError();
  } else if (focus === "step") {
    focusCurrentStep();
  }
}

function renderReverence(): string {
  return `
    <section class="panel" data-step="reverence">
      <p class="kicker">起卦之前</p>
      <h1 tabindex="-1" data-step-heading>如臨父母</h1>
      <p class="lead">無有師保，如臨父母。此程式意在閣下困惑時，以易經義理提供善意的啟示。</p>
      <p class="lead">占筮並非心理測驗，占筮者必須心存敬畏，並謹守以下三個原則：</p>
      <ol class="principle-list">
        <li><span>1</span>不誠不占</li>
        <li><span>2</span>不義不占</li>
        <li><span>3</span>不惑不占</li>
      </ol>
      <div class="actions">
        <button type="button" data-action="begin">謹記，開始起卦</button>
      </div>
    </section>
  `;
}

function fieldAttrs(name: FieldName): string {
  const error = state.errors[name];
  if (!error) {
    return "";
  }
  return ` aria-invalid="true" aria-describedby="${name}-error"`;
}

function renderField(
  name: FieldName,
  label: string,
  value: string,
  extra = "",
): string {
  const error = state.errors[name] ?? "";
  return `
    <div class="field">
      <label for="${name}">${label}</label>
      <input id="${name}" name="${name}" value="${escapeHtml(value)}"${extra}${fieldAttrs(name)} />
      <p class="error" id="${name}-error" data-error="${name}">${escapeHtml(error)}</p>
    </div>
  `;
}

function renderInput(): string {
  return `
    <section class="panel" data-step="input">
      <p class="kicker">誠心發問</p>
      <h1 tabindex="-1" data-step-heading>寫下姓名、<br class="mobile-break" />所問、與三個數</h1>
      <p class="note">請先想妥問題，再寫下三個三位正整數。第一個數成內卦，第二個數成外卦，第三個數定動爻。</p>
      <form class="form" data-form="cast" novalidate>
        ${renderField("name", "閣下姓名", state.name, ' autocomplete="name"')}
        ${renderField("question", "所問何事", state.question)}
        <fieldset class="numbers">
          <legend class="sr-only">三個三位正整數</legend>
          ${renderField("num1", "第一數 · 內卦", state.num1, ' inputmode="numeric"')}
          ${renderField("num2", "第二數 · 外卦", state.num2, ' inputmode="numeric"')}
          ${renderField("num3", "第三數 · 動爻", state.num3, ' inputmode="numeric"')}
        </fieldset>
        <div class="actions">
          <button type="submit">起卦</button>
          <button type="button" class="secondary" data-action="back">返回</button>
        </div>
      </form>
    </section>
  `;
}

function renderResult(result: CastResult): string {
  return `
    <section class="panel" data-step="result">
      <p class="kicker">卦成</p>
      <h1 tabindex="-1" data-step-heading>${escapeHtml(result.primary.hexagram.name)} 之 ${escapeHtml(result.relating.hexagram.name)}</h1>
      <blockquote class="prayer">${escapeHtml(result.prayer)}</blockquote>
      <p class="moving">動爻　<strong>${escapeHtml(result.movingLineName)}</strong>　${escapeHtml(linePlace(result.movingLine))}（${escapeHtml(result.movingLineChange)}）</p>
      <div class="compare">
        ${renderFigure("本卦", result, true)}
        ${renderFigure("變卦 · 之卦", result, false)}
      </div>
      <div class="summary" data-summary>
        <p>計算摘要</p>
        <p>第一數 ${result.numbers.num1} % 8 = ${result.remainders.inner}　內卦 ${formatTrigram(result.primary.inner)}</p>
        <p>第二數 ${result.numbers.num2} % 8 = ${result.remainders.outer}　外卦 ${formatTrigram(result.primary.outer)}</p>
        <p>第三數 ${result.numbers.num3} % 6 = ${result.remainders.moving}　動爻 ${linePlace(result.movingLine)}</p>
        <p>本卦 ${describeFigure(result.primary)}</p>
        <p>變卦 ${describeFigure(result.relating)}</p>
      </div>
      ${renderPromptSection(result)}
      <div class="actions">
        <button type="button" data-action="reset">重新起卦</button>
      </div>
      <p class="footer-note">卦辭與義理請自行閱讀所附易學網原文。此處只呈現起卦結果；如需解讀，可複製解卦 Prompt 至 Grok 或 Gemini。</p>
    </section>
  `;
}

function currentPrompt(result: CastResult): string {
  return buildGrokPrompt(result, state.question);
}

function renderPromptSection(result: CastResult): string {
  const prompt = currentPrompt(result);
  const expanded = state.promptExpanded;
  return `
      <section class="prompt-panel" data-prompt-panel>
        <p class="kicker">AI 解卦 Prompt</p>
        <p class="prompt-lead">以下 Prompt 已鎖定本次本卦、動爻與變卦。複製後可貼到 Grok 或 Gemini，請其依卦象作克制解讀。</p>
        <div class="actions prompt-actions">
          <button type="button" data-action="copy-prompt">複製解卦 Prompt</button>
          <button
            type="button"
            class="secondary"
            data-action="toggle-prompt"
            aria-expanded="${expanded ? "true" : "false"}"
            aria-controls="prompt-preview"
          >${expanded ? "收合預覽" : "展開預覽"}</button>
          <a class="prompt-link" href="https://grok.com" target="_blank" rel="noopener noreferrer">前往 Grok</a>
          <a class="prompt-link" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">前往 Gemini</a>
        </div>
        <p class="copy-status" data-copy-status aria-live="polite">${escapeHtml(state.copyStatus)}</p>
        <pre
          id="prompt-preview"
          class="prompt-preview"
          data-prompt-preview
          ${expanded ? "" : "hidden"}
        >${escapeHtml(prompt)}</pre>
      </section>
  `;
}

function renderFigure(label: string, result: CastResult, primary: boolean): string {
  const figure = primary ? result.primary : result.relating;
  const movingLine = primary ? result.movingLine : undefined;
  return `
    <article class="figure" data-figure="${primary ? "primary" : "relating"}">
      <p class="kicker">${label}</p>
      <h2 class="hexagram-name">${escapeHtml(figure.hexagram.name)}</h2>
      <p class="image-name">${escapeHtml(figure.hexagram.imageName)}　周易第 ${String(figure.hexagram.number).padStart(2, "0")} 卦</p>
      <p class="trigrams">上卦 ${escapeHtml(formatTrigram(figure.outer))}　下卦 ${escapeHtml(formatTrigram(figure.inner))}</p>
      ${renderHexagramSvg({
        lines: figure.lines,
        movingLine,
        title: `${figure.hexagram.name}${figure.hexagram.imageName}`,
      })}
      <a href="${figure.hexagram.url}" target="_blank" rel="noopener noreferrer">易學網 · ${escapeHtml(figure.hexagram.name)}</a>
    </article>
  `;
}

function bindEvents(): void {
  app.querySelector("[data-action='begin']")?.addEventListener("click", () => {
    state.step = "input";
    render("step");
  });

  app.querySelector("[data-action='back']")?.addEventListener("click", () => {
    captureForm();
    state.step = "reverence";
    render("step");
  });

  app.querySelector("[data-action='reset']")?.addEventListener("click", () => {
    state.step = "input";
    state.num1 = "";
    state.num2 = "";
    state.num3 = "";
    state.errors = {};
    state.result = null;
    state.promptExpanded = false;
    state.copyStatus = "";
    window.clearTimeout(copyStatusTimer);
    render("step");
  });

  app.querySelector("[data-action='toggle-prompt']")?.addEventListener("click", () => {
    state.promptExpanded = !state.promptExpanded;
    render();
    app.querySelector<HTMLButtonElement>("[data-action='toggle-prompt']")?.focus();
  });

  app.querySelector("[data-action='copy-prompt']")?.addEventListener("click", () => {
    void copyCurrentPrompt();
  });

  const form = app.querySelector<HTMLFormElement>("[data-form='cast']");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    captureForm();
    const checked = validateCastInput({
      name: state.name,
      question: state.question,
      num1: state.num1,
      num2: state.num2,
      num3: state.num3,
    });
    if (!checked.ok) {
      state.errors = checked.errors;
      render("first-error");
      return;
    }
    state.errors = {};
    state.result = castHexagram(
      {
        num1: checked.value.num1,
        num2: checked.value.num2,
        num3: checked.value.num3,
      },
      checked.value.name,
      checked.value.question,
    );
    state.step = "result";
    state.promptExpanded = false;
    state.copyStatus = "";
    window.clearTimeout(copyStatusTimer);
    render("step");
    window.scrollTo({ top: 0, behavior: "auto" });
  });
}

function setCopyStatus(message: string, persist = false): void {
  state.copyStatus = message;
  const status = app.querySelector<HTMLElement>("[data-copy-status]");
  if (status) {
    status.textContent = message;
  }
  window.clearTimeout(copyStatusTimer);
  if (!persist && message) {
    copyStatusTimer = window.setTimeout(() => {
      state.copyStatus = "";
      const live = app.querySelector<HTMLElement>("[data-copy-status]");
      if (live) {
        live.textContent = "";
      }
    }, 4000);
  }
}

async function copyCurrentPrompt(): Promise<void> {
  if (!state.result) {
    return;
  }
  const prompt = currentPrompt(state.result);
  const outcome = await copyPlainText(prompt);
  if (outcome === "copied") {
    setCopyStatus("已複製");
    return;
  }

  if (!state.promptExpanded) {
    state.promptExpanded = true;
    render();
  }
  const preview = app.querySelector<HTMLElement>("[data-prompt-preview]");
  if (preview) {
    preview.hidden = false;
    selectPreviewText(preview);
  }
  setCopyStatus("請手動複製已選取的預覽文字", true);
}

function captureForm(): void {
  const form = app.querySelector<HTMLFormElement>("[data-form='cast']");
  if (!form) return;
  const data = new FormData(form);
  state.name = String(data.get("name") ?? "");
  state.question = String(data.get("question") ?? "");
  state.num1 = String(data.get("num1") ?? "");
  state.num2 = String(data.get("num2") ?? "");
  state.num3 = String(data.get("num3") ?? "");
}

function focusFirstError(): void {
  const first = FIELD_ORDER.find((field) => state.errors[field]);
  if (!first) {
    focusCurrentStep();
    return;
  }
  app.querySelector<HTMLInputElement>(`#${first}`)?.focus();
}

function focusCurrentStep(): void {
  if (state.step === "input") {
    app.querySelector<HTMLInputElement>("#name")?.focus();
    return;
  }
  app.querySelector<HTMLElement>("[data-step-heading]")?.focus();
}

render();
