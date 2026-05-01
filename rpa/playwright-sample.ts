import { chromium } from "playwright";

export type RpaStep =
  | { type: "goto"; url: string }
  | { type: "fill"; selector: string; value: string; sensitive?: boolean }
  | { type: "click"; selector: string; finalSubmit?: boolean }
  | { type: "waitForSelector"; selector: string };

export async function runPlaywrightDryRun(steps: RpaStep[]) {
  return {
    mode: "dry_run",
    steps: steps.map((step, index) => ({
      index,
      step,
      status: "planned",
    })),
  };
}

export async function runPlaywrightAssisted(
  steps: RpaStep[],
  options: { confirmFinalSubmit: boolean }
) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  const logs: Array<Record<string, unknown>> = [];

  try {
    for (const [index, step] of steps.entries()) {
      if (step.type === "goto") {
        await page.goto(step.url);
      }
      if (step.type === "fill") {
        await page.fill(step.selector, step.value);
      }
      if (step.type === "waitForSelector") {
        await page.waitForSelector(step.selector);
      }
      if (step.type === "click") {
        if (step.finalSubmit && !options.confirmFinalSubmit) {
          logs.push({ index, step, status: "blocked", reason: "final submit requires approval" });
          continue;
        }
        await page.click(step.selector);
      }
      logs.push({ index, step, status: "succeeded" });
    }
    return { mode: "assisted", status: "succeeded", logs };
  } catch (error) {
    return { mode: "assisted", status: "failed", logs, error: String(error) };
  } finally {
    await browser.close();
  }
}
