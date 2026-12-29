import { expect, test } from '@playwright/test';

test('모임 조건을 선택하고 전체 목록으로 복귀한다', async ({ page }) => {
  await page.goto('./');
  const cards = page.locator('[data-card]:visible');
  const group = page.getByRole('button', { name: '3명 이상 모임 추첨' });
  await group.click();
  await expect(group).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(2);
  await expect(page.locator('[data-card="ladder"]')).toBeVisible();
  await expect(page.locator('[data-card="roulette"]')).toBeVisible();
  await page.getByRole('button', { name: '전체 8종' }).press('Enter');
  await expect(cards).toHaveCount(8);
});

test('백돌의 위치에 따라 즉시 이기는 자리와 막힌 자리를 구분한다', async ({ page }) => {
  await page.goto('./games/omok/');
  const box = page.locator('[data-lesson]');
  const status = box.getByRole('status');
  await box.getByRole('button', { name: '10열에 놓기' }).click();
  await expect(status).toContainText('방어 성공');
  await box.locator('select').selectOption('1');
  await box.getByRole('button', { name: '5열에 놓기' }).click();
  await expect(status).toContainText('흑이 10열');
  await box.locator('select').selectOption('2');
  await expect(box.locator('[data-stone="black"]')).toHaveCount(4);
  await box.getByRole('button', { name: '7열에 놓기' }).click();
  await expect(status).toContainText('7열 방어 성공');
});

test('추첨 예시에서 경로와 중복 확률을 확인하고 입력은 문자로 표시한다', async ({ page }) => {
  const box = page.locator('[data-lesson]');
  const status = box.getByRole('status');
  await page.goto('./games/ladder/');
  await box.locator('select').selectOption('1');
  await expect(status).toContainText('진행 (1번 칸)');
  await expect(box.locator('svg')).toHaveAttribute('aria-label', /진행/);
  await page.goto('./games/roulette/');
  const list = box.locator('textarea');
  await list.fill('한 줄');
  await expect(status).toContainText('2~12줄');
  await list.fill(' 김밥 \n김밥\n<img>');
  await expect(status).toContainText('김밥 · 2/3칸 (66.67%)');
  await expect(status).toContainText('<img>');
  await expect(status.locator('img')).toHaveCount(0);
});

test('판정 경계와 경기 시간에 따른 연타 속도를 계산한다', async ({ page }) => {
  const box = page.locator('[data-lesson]');
  const status = box.getByRole('status');
  const slider = box.getByRole('slider');
  await page.goto('./games/reaction-duel/');
  await slider.press('ArrowRight');
  await expect(status).toContainText('9ms 차이 · P1 승리');
  await slider.press('ArrowLeft');
  await expect(status).toContainText('8ms 차이 · 무승부');
  await page.goto('./games/pinball-drop/');
  await slider.press('ArrowRight');
  await expect(status).toContainText('초접전 우선권으로 P1 승리');
  await slider.press('ArrowRight');
  await expect(status).toContainText('더 늦게 착지한 P2 승리');
  await page.goto('./games/tap-battle/');
  await box.locator('select').selectOption('1');
  await expect(status).toContainText('초당 2.20회');
});

test('공의 방향을 바꾸면 그림과 설명도 함께 바뀐다', async ({ page }) => {
  const box = page.locator('[data-lesson]');
  await page.goto('./games/pong/');
  await box.locator('select').selectOption('1');
  await expect(box.getByRole('status')).toContainText('위쪽');
  await expect(box.locator('svg')).toHaveAttribute('aria-label', /위쪽/);
  await page.goto('./games/volleyball/');
  await box.getByRole('slider').press('ArrowRight');
  await expect(box.getByRole('status')).toContainText('오른쪽');
  await expect(box.locator('svg')).toHaveAttribute('aria-label', /오른쪽/);
});
