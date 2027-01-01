import "./style.css";
import { castHexagram, describeFigure, type CastResult } from "./casting";
import { formatTrigram } from "./trigrams";
import { renderHexagramSvg } from "./hexagram-svg";
import { validateCastInput, type FieldErrors } from "./validation";

type Step = "reverence" | "input" | "result";

interface AppState {
  step: Step;
  name: string;
  question: string;
  num1: string;
  num2: string;
  num3: string;
  errors: FieldErrors;
  result: CastResult | null;
}

const state: AppState = {
  step: "reverence",
  name: "",
  question: "",
  num1: "",
  num2: "",
  num3: "",
  errors: {},
  result: null,
};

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

function render(): void {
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
}

function renderReverence(): string {
  return `
    <section class="panel" data-step="reverence">
      <p class="kicker">起卦之前</p>
      <h1>如臨父母</h1>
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

function renderInput(): string {
  return `
    <section class="panel" data-step="input">
      <p class="kicker">誠心發問</p>
      <h1>寫下姓名、<br class="mobile-break" />所問、與三個數</h1>
      <p class="note">請先想妥問題，再寫下三個三位正整數。第一個數成內卦，第二個數成外卦，第三個數定動爻。</p>
      <form class="form" data-form="cast" novalidate>
        <div class="field">
          <label for="name">閣下姓名</label>
          <input id="name" name="name" autocomplete="name" value="${escapeAttr(state.name)}" />
          <p class="error" data-error="name">${state.errors.name ?? ""}</p>
        </div>
        <div class="field">
          <label for="question">所問何事</label>
          <input id="question" name="question" value="${escapeAttr(state.question)}" />
          <p class="error" data-error="question">${state.errors.question ?? ""}</p>
        </div>
        <fieldset class="numbers">
          <legend class="sr-only">三個三位正整數</legend>
          <div class="field">
            <label for="num1">第一數 · 內卦</label>
            <input id="num1" name="num1" inputmode="numeric" maxlength="4" value="${escapeAttr(state.num1)}" />
            <p class="error" data-error="num1">${state.errors.num1 ?? ""}</p>
          </div>
          <div class="field">
            <label for="num2">第二數 · 外卦</label>
            <input id="num2" name="num2" inputmode="numeric" maxlength="4" value="${escapeAttr(state.num2)}" />
            <p class="error" data-error="num2">${state.errors.num2 ?? ""}</p>
          </div>
          <div class="field">
            <label for="num3">第三數 · 動爻</label>
            <input id="num3" name="num3" inputmode="numeric" maxlength="4" value="${escapeAttr(state.num3)}" />
            <p class="error" data-error="num3">${state.errors.num3 ?? ""}</p>
          </div>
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
      <h1>${escapeHtml(result.primary.hexagram.name)} 之 ${escapeHtml(result.relating.hexagram.name)}</h1>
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
      <div class="actions">
        <button type="button" data-action="reset">重新起卦</button>
      </div>
      <p class="footer-note">卦辭與義理請自行閱讀所附易學網原文。此處只呈現起卦結果，不作解斷。</p>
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

function linePlace(movingLine: number): string {
  return ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"][movingLine - 1] ?? "";
}

function bindEvents(): void {
  app.querySelector("[data-action='begin']")?.addEventListener("click", () => {
    state.step = "input";
    render();
  });

  app.querySelector("[data-action='back']")?.addEventListener("click", () => {
    captureForm();
    state.step = "reverence";
    render();
  });

  app.querySelector("[data-action='reset']")?.addEventListener("click", () => {
    state.step = "input";
    state.num1 = "";
    state.num2 = "";
    state.num3 = "";
    state.errors = {};
    state.result = null;
    render();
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
      render();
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
    render();
    window.scrollTo({ top: 0, behavior: "auto" });
  });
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

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}

render();
