import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.env.DREAMSCAPE_BASE_URL || 'http://localhost:3000';
const outDir = '/home/ubuntu/verification-artifacts/dreamscape';
const viewports = [
  { name: 'desktop', width: 1440, height: 1000, isMobile: false },
  { name: 'mobile', width: 390, height: 844, isMobile: true },
];

async function evaluatePage(page) {
  return await page.evaluate(() => {
    const text = document.body?.innerText ?? '';
    const metrics = {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
    };
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const visibleButtons = Array.from(document.querySelectorAll('button')).map((button) => {
      const rect = button.getBoundingClientRect();
      const label = button.textContent?.trim() ?? '';
      return {
        label,
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        clipped: rect.left < -2 || rect.right > viewport.width + 2 || rect.top < -2 || rect.bottom > viewport.height + 2,
      };
    }).filter((button) => Boolean(button.label)).slice(0, 20);
    const canvas = document.querySelector('canvas');
    const canvasRect = canvas?.getBoundingClientRect();
    return {
      textPreview: text.slice(0, 500),
      hasDashboardBuilder: text.includes('새 갤러리 방 만들기') || text.includes('첫 번째 방 입장'),
      hasGalleryThemeStudio: text.includes('샘플 테마와 작품 업로드') || text.includes('Theme Studio') || text.includes('테마 미리보기') || visibleButtons.some((button) => button.label.includes('테마 미리보기')) || text.includes('ARTWORK TRANSLATION'),
      hasNavigationGuide: text.includes('탐색 방법') || text.includes('방 안의 세계를 걸어 다니며 둘러보세요'),
      loadingStillVisible: text.includes('꿈의 방을 여는 중'),
      canvasCount: document.querySelectorAll('canvas').length,
      canvasRect: canvasRect ? { x: canvasRect.x, y: canvasRect.y, width: canvasRect.width, height: canvasRect.height } : null,
      buttonTexts: visibleButtons.map((button) => button.label),
      clippedButtons: visibleButtons.filter((button) => button.clipped),
      metrics,
      viewport,
      horizontalOverflow: metrics.scrollWidth > metrics.clientWidth + 4,
    };
  });
}

async function clickButtonByText(page, labelFragment) {
  return await page.evaluate((fragment) => {
    const button = Array.from(document.querySelectorAll('button')).find((candidate) => candidate.textContent?.includes(fragment));
    if (!button) return false;
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true }));
    button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', isPrimary: true }));
    button.click();
    return true;
  }, labelFragment);
}

async function exerciseGalleryInteractions(page, viewport) {
  const before = await evaluatePage(page);
  const canvas = before.canvasRect;
  const interactions = {
    canvasTap: false,
    pointerDrag: false,
    themePreviewClick: false,
    saveClick: false,
    afterActionStillUsable: false,
  };

  if (canvas && canvas.width > 20 && canvas.height > 20) {
    const centerX = Math.min(Math.max(canvas.x + canvas.width * 0.5, 8), viewport.width - 8);
    const centerY = Math.min(Math.max(canvas.y + canvas.height * 0.5, 8), viewport.height - 8);
    if (viewport.isMobile) {
      await page.touchscreen.tap(centerX, centerY).catch(() => null);
      interactions.canvasTap = true;
    }
    interactions.pointerDrag = await page.evaluate(({ x, y }) => {
      const target = document.querySelector('canvas');
      if (!target) return false;
      const common = { bubbles: true, cancelable: true, pointerId: 11, pointerType: 'touch', isPrimary: true };
      target.dispatchEvent(new PointerEvent('pointerdown', { ...common, clientX: x, clientY: y }));
      target.dispatchEvent(new PointerEvent('pointermove', { ...common, clientX: x + 42, clientY: y + 18 }));
      target.dispatchEvent(new PointerEvent('pointerup', { ...common, clientX: x + 42, clientY: y + 18 }));
      return true;
    }, { x: centerX, y: centerY });
  }

  interactions.themePreviewClick = await clickButtonByText(page, '테마 미리보기');
  await page.waitForTimeout(600);
  interactions.saveClick = await clickButtonByText(page, '저장 반영');
  await page.waitForTimeout(900);
  const after = await evaluatePage(page);
  interactions.afterActionStillUsable = after.canvasCount > 0 && after.buttonTexts.length > 0 && !after.horizontalOverflow && after.clippedButtons.length === 0;
  return { interactions, before, after };
}

async function runCase(browser, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.isMobile,
    hasTouch: viewport.isMobile,
    deviceScaleFactor: viewport.isMobile ? 2 : 1,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(10000);
  const consoleMessages = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (['error', 'warning'].includes(msg.type())) consoleMessages.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto(`${baseUrl}/dashboard`, { waitUntil: 'commit', timeout: 10000 });
  await page.waitForTimeout(viewport.isMobile ? 3000 : 1800);
  const dashboard = await evaluatePage(page);

  let clickedEntry = false;
  if (dashboard.hasDashboardBuilder) {
    const entryButton = page.getByRole('button', { name: /첫 번째 방 입장|입장/ }).first();
    if (await entryButton.isVisible({ timeout: 2500 }).catch(() => false)) {
      await entryButton.click({ timeout: 5000 });
      clickedEntry = true;
      await page.waitForTimeout(1800);
    }
  }

  if (!page.url().includes('/gallery/')) {
    await page.goto(`${baseUrl}/gallery/1`, { waitUntil: 'commit', timeout: 10000 });
    await page.waitForTimeout(2400);
  }

  const gallery = await evaluatePage(page);
  const interactionResult = await exerciseGalleryInteractions(page, viewport);
  const finalUrl = page.url();
  await page.close({ runBeforeUnload: false }).catch(() => null);
  await context.close().catch(() => null);

  const actionableErrors = consoleMessages.filter((message) => message.startsWith('error:'));
  const passed = finalUrl.includes('/gallery/')
    && gallery.canvasCount > 0
    && gallery.hasGalleryThemeStudio
    && gallery.hasNavigationGuide
    && !gallery.loadingStillVisible
    && !gallery.horizontalOverflow
    && gallery.clippedButtons.length === 0
    && interactionResult.interactions.pointerDrag
    && interactionResult.interactions.themePreviewClick
    && interactionResult.interactions.saveClick
    && interactionResult.interactions.afterActionStillUsable
    && (!viewport.isMobile || interactionResult.interactions.canvasTap)
    && pageErrors.length === 0;

  return {
    viewport: viewport.name,
    size: `${viewport.width}x${viewport.height}`,
    dashboardAccessible: dashboard.hasDashboardBuilder,
    clickedEntry,
    directGalleryFallbackUsed: !clickedEntry,
    finalUrl,
    dashboard,
    gallery,
    interactionResult,
    consoleMessages,
    actionableErrors,
    pageErrors,
    passed,
  };
}

await fs.mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});
const results = [];
try {
  for (const viewport of viewports) {
    const result = await runCase(browser, viewport);
    results.push(result);
    console.log(`[${viewport.name}] ${result.passed ? 'PASS' : 'FAIL'} ${result.finalUrl}`);
  }
} finally {
  await browser.close().catch(() => null);
}

const summary = {
  baseUrl,
  checkedAt: new Date().toISOString(),
  passed: results.every((result) => result.passed),
  notes: [
    '비로그인 브라우저에서는 /dashboard가 실제 생성 UI 대신 홈/로딩 상태로 제한될 수 있어 /gallery/1 직접 진입 fallback도 함께 검증한다.',
    'mobile/desktop 모두 3D canvas, 테마 미리보기 버튼, 저장 반영 버튼, 오버레이 버튼 clipping, 수평 overflow, pointer/touch 조작 후 상태를 기록한다.',
  ],
  results,
};
const resultPath = path.join(outDir, 'responsive-flow-results.json');
await fs.writeFile(resultPath, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
