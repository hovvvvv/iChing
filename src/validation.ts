export interface CastInput {
  name: string;
  question: string;
  num1: string;
  num2: string;
  num3: string;
}

export interface ValidCastInput {
  name: string;
  question: string;
  num1: number;
  num2: number;
  num3: number;
}

export interface FieldErrors {
  name?: string;
  question?: string;
  num1?: string;
  num2?: string;
  num3?: string;
}

const THREE_DIGIT = /^[1-9]\d{2}$/;

export function parseThreeDigit(raw: string): number | null {
  const value = raw.trim();
  if (!THREE_DIGIT.test(value)) {
    return null;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 100 || parsed > 999) {
    return null;
  }
  return parsed;
}

export function threeDigitError(raw: string, label: string): string | undefined {
  const value = raw.trim();
  if (value.length === 0) {
    return `請填寫${label}。`;
  }
  if (value.startsWith("-")) {
    return `${label}須為三位正整數，不可為負數。`;
  }
  if (!/^\d+$/.test(value)) {
    return `${label}須為數字，請輸入 100 至 999 的三位正整數。`;
  }
  if (value.startsWith("0")) {
    return `${label}不可用 0 開頭，請輸入 100 至 999 的三位正整數。`;
  }
  if (value.length !== 3) {
    return `${label}須剛好三位，範圍為 100 至 999。`;
  }
  if (parseThreeDigit(value) === null) {
    return `${label}須為 100 至 999 的三位正整數。`;
  }
  return undefined;
}

export function validateCastInput(input: CastInput): {
  ok: true;
  value: ValidCastInput;
} | {
  ok: false;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  const question = input.question.trim();

  if (name.length === 0) {
    errors.name = "請寫下閣下姓名。";
  }
  if (question.length === 0) {
    errors.question = "請寫下所問何事。";
  }

  const num1Error = threeDigitError(input.num1, "第一個數");
  const num2Error = threeDigitError(input.num2, "第二個數");
  const num3Error = threeDigitError(input.num3, "第三個數");
  if (num1Error) errors.num1 = num1Error;
  if (num2Error) errors.num2 = num2Error;
  if (num3Error) errors.num3 = num3Error;

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name,
      question,
      num1: parseThreeDigit(input.num1) as number,
      num2: parseThreeDigit(input.num2) as number,
      num3: parseThreeDigit(input.num3) as number,
    },
  };
}
