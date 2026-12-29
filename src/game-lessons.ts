import { queryRequired } from './core/dom';
import { OMOK_COLUMNS, OMOK_EXAMPLES, LADDER_EXAMPLE } from '../site/evidence-examples.mjs';
import { createRoundState, placeStone } from './games/omok/logic';
import { calculatePaddleBounce, PONG_BASE_SPEED } from './games/pong/logic';
import { createVolleyballState, resolveBallPlayerCollision } from './games/volleyball/logic';
import { traceLadder } from './games/ladder/logic';
import { resolveReaction } from './games/reaction-duel/logic';
import { tapsPerSecond, TAP_DURATION_OPTIONS } from './games/tap-battle/logic';
import {
  normalizeRouletteItems,
  MAX_ROULETTE_ITEMS,
  MIN_ROULETTE_ITEMS,
} from './games/roulette/logic';
import { resolvePinballRound } from './games/pinball-drop/logic';

function setupLesson(root: HTMLElement) {
  const status = queryRequired<HTMLElement>(root, '[role=status]');
  const adjust = queryRequired<HTMLElement>(root, '.adjust');
  const slider = root.querySelector<HTMLInputElement>('input');
  const choice = root.querySelector('select');
  const diagram = root.querySelector('svg');
  const update = (description: string) => {
    status.textContent = description;
    diagram?.setAttribute('aria-label', description);
  };
  function ray(x: number, y: number, dx: number, dy: number) {
    const ball = queryRequired<SVGElement>(root, '[data-ball]');
    ball.setAttribute('cx', String(x));
    ball.setAttribute('cy', String(y));
    queryRequired<SVGElement>(root, '[data-ray]').setAttribute(
      'd',
      `M${String(x)} ${String(y)}l${String(dx)} ${String(dy)}`,
    );
  }
  function renderOmok(initial = false) {
    const example = OMOK_EXAMPLES[choice?.selectedIndex ?? 0];
    if (!example) return;
    let state = createRoundState();
    for (const [row, col] of example.moves) state = placeStone(state, row, col).state;
    const row = queryRequired<HTMLElement>(root, '.stone-line');
    const cells = row.querySelectorAll<HTMLElement>('b');
    const buttons = queryRequired<HTMLElement>(root, '.defense');
    buttons.replaceChildren();
    const describe = (selected?: number) => {
      const stones = Array.from(cells, (cell, i) => {
        const col = OMOK_COLUMNS[i];
        if (col === undefined) throw new RangeError('Unexpected column');
        const color = col === selected ? 2 : state.board[7]?.[col];
        cell.dataset.stone = color === 2 ? 'white' : color === 1 ? 'black' : 'empty';
        return `${String(col + 1)}열 ${color === 2 ? '백' : color === 1 ? '흑' : '빈칸'}`;
      });
      row.setAttribute('aria-label', '8행 ' + stones.join(', '));
    };
    describe();
    if (!initial) update('빈칸을 골라 백돌을 놓아 보세요. 한 수로 양쪽을 모두 막을 수 있을까요?');
    for (const col of OMOK_COLUMNS) {
      if (state.board[7]?.[col]) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `${String(col + 1)}열에 놓기`;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        const defended = placeStone(state, 7, col).state;
        const wins = (defended.board[7] ?? []).flatMap((value, index) =>
          !value && placeStone(defended, 7, index).state.winner === 1 ? [index + 1] : [],
        );
        describe(col);
        for (const candidate of buttons.querySelectorAll('button'))
          candidate.setAttribute('aria-pressed', String(button === candidate));
        update(
          wins.length
            ? `흑이 ${wins.join('열 또는 ')}열에 두면 바로 이깁니다. ${example.winningColumns.length > 1 ? '양끝이 열리기 전 수에서 막아야 합니다.' : '다른 빈칸도 시도해 보세요.'}`
            : `${String(col + 1)}열 방어 성공! 흑이 다음 수에 이 가로줄에서 이길 자리가 없습니다.`,
        );
      });
      buttons.append(button);
    }
  }
  if (root.dataset.lesson === 'omok') renderOmok(true);
  adjust.addEventListener('input', () => {
    const n = slider?.valueAsNumber ?? 0;
    const index = choice?.selectedIndex ?? 0;
    switch (root.dataset.lesson) {
      case 'omok':
        renderOmok();
        break;
      case 'pong': {
        const { angle } = calculatePaddleBounce(
          n / 100,
          [0, -470, 470][index] ?? 0,
          1,
          PONG_BASE_SPEED,
        );
        const y = 90 + (58 * n) / 100;
        const len = Math.min(
          230 / Math.cos(angle),
          (angle < 0 ? y - 8 : 172 - y) / Math.abs(Math.sin(angle)),
        );
        ray(40, y, len * Math.cos(angle), len * Math.sin(angle));
        update(
          `${n === 0 ? '중앙' : (n < 0 ? '중앙 위 ' : '중앙 아래 ') + String(Math.abs(n)) + '%'} 접촉 · ${angle === 0 ? '수평' : angle < 0 ? '위쪽' : '아래쪽'} ${((Math.abs(angle) * 180) / Math.PI).toFixed(1)}°`,
        );
        break;
      }
      case 'volleyball': {
        const { ball, players } = createVolleyballState();
        const player = players[0];
        ball.x = player.x + n;
        ball.y = player.y - Math.sqrt((player.radius + ball.radius - 1) ** 2 - n ** 2);
        ball.velocityY = 300;
        resolveBallPlayerCollision(ball, player);
        const scale = 65 / Math.hypot(ball.velocityX, ball.velocityY);
        ray(
          150 + ball.x - player.x,
          140 + ball.y - player.y,
          scale * ball.velocityX,
          scale * ball.velocityY,
        );
        update(
          n === 0
            ? '정중앙에서 수직으로 튑니다.'
            : `공이 ${ball.velocityX > 0 ? '오른쪽' : '왼쪽'} ${ball.velocityY < 0 ? '위' : '아래'}로 튑니다. ${Math.abs(n) >= 30 ? '옆면에 가까워질수록 위로 뜨는 힘이 줄어듭니다.' : ''}`,
        );
        break;
      }
      case 'ladder': {
        const { steps, end } = traceLadder(index, 3, LADDER_EXAMPLE.rowCount, LADDER_EXAMPLE.rungs);
        let path = `M${String(50 + index * 100)} 32`;
        const turns = [];
        for (const { row, from, to } of steps) {
          if (from === to) continue;
          path += `V${String(70 + (row - 6) * 40)}H${String(50 + to * 100)}`;
          turns.push(to > from ? '오른쪽' : '왼쪽');
        }
        queryRequired<SVGElement>(root, '[data-route]').setAttribute('d', path + 'V146');
        update(
          `${String('ABC'[index])} → ${turns.join(' → ')} → ${String(['진행', '기록', '정리'][end])} (${String(end + 1)}번 칸)`,
        );
        break;
      }
      case 'pinball-drop': {
        const result = resolvePinballRound(4, 4 + n / 1000, 1);
        update(
          `${String(n)}ms 차이 · ${result.decidedByTieBreaker ? '초접전 우선권으로' : '더 늦게 착지한'} P${String(result.winner)} 승리`,
        );
        break;
      }
      case 'reaction-duel': {
        const { winner } = resolveReaction(0, 200, n);
        update(
          `P2 ${String(n)}ms · ${String(Math.abs(200 - n))}ms 차이 · ${winner ? 'P' + String(winner) + ' 승리' : '무승부'}`,
        );
        break;
      }
      case 'tap-battle': {
        const seconds = TAP_DURATION_OPTIONS[index] ?? 10;
        update(
          `${String(seconds)}초에 ${String(n)}회 · 초당 ${tapsPerSecond(n, seconds * 1000).toFixed(2)}회`,
        );
        break;
      }
      case 'roulette': {
        const lines = queryRequired<HTMLTextAreaElement>(adjust, 'textarea').value.split('\n');
        if (lines.length < MIN_ROULETTE_ITEMS || lines.length > MAX_ROULETTE_ITEMS) {
          update(`현재 ${String(lines.length)}칸입니다. 2~12줄을 입력하세요.`);
          break;
        }
        const counts = new Map<string, number>();
        for (const item of normalizeRouletteItems(lines))
          counts.set(item, (counts.get(item) ?? 0) + 1);
        update(
          Array.from(
            counts,
            ([name, count]) =>
              `${name} · ${String(count)}/${String(lines.length)}칸 (${String(Number(((100 * count) / lines.length).toFixed(2)))}%)`,
          ).join('\n'),
        );
        break;
      }
    }
  });
  adjust.hidden = false;
}
const lesson = document.querySelector<HTMLElement>('[data-lesson]');
if (lesson) setupLesson(lesson);
