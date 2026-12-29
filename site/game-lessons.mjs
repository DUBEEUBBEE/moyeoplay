import { OMOK_COLUMNS, OMOK_EXAMPLES } from './evidence-examples.mjs';
const opening = OMOK_EXAMPLES[0];
function stone(col) {
  const index = opening.moves.findIndex(([r, c]) => r === 7 && c === col);
  return index < 0 ? 'empty' : index % 2 === 0 ? 'black' : 'white';
}
// The initial examples are also readable without scripts. The client uses the game rules.
const options = (labels) =>
  labels.map((label, i) => `<option value="${i}">${label}</option>`).join('');
function range(label, min, max, value, step = 1) {
  return `<label>${label}<input type="range" min="${min}" max="${max}" step="${step}" value="${value}" /></label>`;
}
function choice(label, labels) {
  return `<label>${label}<select>${options(labels)}</select></label>`;
}
function diagram(label, content) {
  return `<svg viewBox="0 0 300 180" role="img" aria-label="${label}">${content}</svg>`;
}
const examples = {
  omok: {
    title: '백돌 한 수로 막을 수 있을까요?',
    intro:
      '백 차례입니다. 흑이 바로 다섯 돌을 이을 수 있는 곳을 찾아보세요. 15줄 중 8행만 펼쳤고, 다른 행에는 당장 승리할 수가 없습니다.',
    visual: `<div class="stone-line" role="img" aria-label="8행 5열 백돌, 6열부터 9열까지 흑돌">${OMOK_COLUMNS.map((col) => `<span><b data-stone="${stone(col)}"></b>${col + 1}열</span>`).join('')}</div>`,
    controls:
      choice(
        '연습 국면',
        OMOK_EXAMPLES.map((example) => example.label),
      ) +
      `<div class="defense">${OMOK_COLUMNS.filter((col) => stone(col) === 'empty')
        .map((col) => `<button type="button" aria-pressed="false">${col + 1}열에 놓기</button>`)
        .join('')}</div>`,
    answer: '첫 국면에서 10열에 백돌을 놓으면 흑은 5열과 10열 양쪽이 막힙니다.',
    keys: '방향키로 이동 · Enter로 착수',
    touch: '교차점 선택 후 놓기 버튼',
  },
  pong: {
    title: '패들 어디에 맞혀야 위로 갈까요?',
    intro:
      '왼쪽 패들에서 튀어나가는 순간만 확대했습니다. 중앙에서 위쪽 절반으로 옮겨 본 뒤, 같은 위치에서 패들을 아래로 움직여 보세요.',
    visual: diagram(
      '정지한 패들 중앙에서 수평으로 나가는 공',
      `<path d="M36 90H288" stroke="#998f7e" stroke-dasharray="4 5"/><rect x="16" y="32" width="14" height="116" rx="7" fill="#164ea9"/><path data-ray="" d="M40 90L270 90" /><circle data-ball="" cx="40" cy="90" r="9"/>`,
    ),
    controls:
      range('맞는 위치 · 위끝에서 아래끝까지', -100, 100, 0, 5) +
      choice('패들 움직임', ['정지', '최고 속도로 위로', '최고 속도로 아래로']),
    answer:
      '정지한 패들의 중앙은 0°입니다. 위끝으로 갈수록 위쪽으로 꺾이며 최대 62°까지 올라갑니다.',
    keys: 'P1   W / S　 P2   ↑ / ↓',
    touch: '가로 화면 양쪽의 위·아래 버튼',
  },
  volleyball: {
    title: '공을 앞으로 보내는 접촉점 찾기',
    intro:
      '왼쪽 선수가 멈춰 있고 공이 수직으로 떨어집니다. 선수의 머리 중앙과 오른쪽 어깨에 맞았을 때를 비교하세요. 점선은 충돌 직후의 방향만 보여 줍니다.',
    visual: diagram(
      '선수 중앙에 떨어진 공이 위로 튀는 모습',
      `<circle cx="150" cy="140" r="38" fill="#164ea9"/><circle cx="150" cy="83" r="20" data-ball=""/><path d="M150 83V14" data-ray=""/>`,
    ),
    controls: range('공이 닿는 쪽 · 왼쪽에서 오른쪽까지', -36, 36, 0, 6),
    answer:
      '머리 중앙에 맞으면 공이 수직으로 올라갑니다. 오른쪽으로 보내려면 공보다 약간 왼쪽에 서 보세요.',
    keys: 'P1   A / D / W　 P2   ← / → / ↑',
    touch: '좌우 이동과 점프 버튼을 함께 사용',
  },
  'pinball-drop': {
    title: '더 늦게 떨어진 공이 왜 졌을까요?',
    intro:
      'P1이 4초에 착지했고 이번 초접전 우선권은 P1에게 있습니다. P2가 얼마나 더 버텨야 확실히 이길지 시간 차이를 바꿔 보세요.',
    controls: range('P2가 더 버틴 시간 · 0~100ms', 0, 100, 40, 10),
    answer:
      '40ms 차이는 초접전입니다. 50ms까지는 우선권을 가진 P1이, 60ms 차이면 더 늦게 도착한 P2가 이깁니다.',
    keys: 'P1   A　 P2   L · 한 라운드에 각 3회',
    touch: '자기 쪽 부스터를 누른 뒤 약 0.36초 대기',
  },
  ladder: {
    title: '가로줄 두 개로 세 사람의 역할 따라가기',
    intro:
      '첫 가로줄은 왼쪽과 가운데, 다음은 가운데와 오른쪽을 잇습니다. 출발점을 바꿔도 각자 다른 칸에 도착합니다. 경로를 익히는 고정 예시입니다.',
    visual: diagram(
      'A에서 출발해 정리 칸에 도착하는 경로',
      `<path d="M50 32V146M150 32V146M250 32V146M50 70H150M150 110H250" stroke="#a59f91" stroke-width="4"/><path d="M50 32V70H150V110H250V146" data-route=""/>${['A', 'B', 'C', '진행', '기록', '정리'].map((s, i) => `<text x="${50 + (i % 3) * 100}" y="${i < 3 ? 21 : 170}" text-anchor="middle">${s}</text>`).join('')}`,
    ),
    controls: choice('경로를 확인할 참가자', ['A', 'B', 'C']),
    answer: 'A는 두 번 오른쪽으로 이동해 정리, B는 진행, C는 기록을 맡습니다.',
    keys: '이름과 역할을 같은 수로 입력',
    touch: '사다리 만들기 → 이름별 공개 또는 전체 보기',
  },
  'reaction-duel': {
    title: '8ms와 9ms는 왜 다른 결과가 될까요?',
    intro:
      'P1이 신호 뒤 200ms에 눌렀습니다. P2의 입력 시각을 1ms씩 바꿔 보세요. 두 입력 모두 판정에 들어온 예시입니다.',
    controls: range('P2 반응 시간 · 189~211ms', 189, 211, 208),
    answer: '208ms라면 차이가 8ms라서 무승부입니다. 209ms가 되면 먼저 누른 P1이 이깁니다.',
    keys: '신호가 켜지면 P1   F　 P2   J',
    touch: '양쪽 버튼을 한 명씩 맡기 · 먼저 3점',
  },
  'tap-battle': {
    title: '경기 시간이 달라도 연타 속도 비교하기',
    intro:
      '5초 동안 22번과 10초 동안 40번 중 어느 쪽이 더 빠를까요? 시간과 횟수를 바꿔 초당 입력 수를 비교해 보세요. 실제 승부는 같은 시간에 누른 총횟수로 결정됩니다.',
    controls:
      choice('경기 시간', ['5초', '10초', '15초']) + range('유효 입력 횟수 · 0~150회', 0, 150, 22),
    answer:
      '5초에 22번이면 초당 4.4회, 10초에 40번이면 초당 4회입니다. 첫 기록이 초당 0.4회 더 빠릅니다.',
    keys: 'P1   F　 P2   J · 누른 뒤 매번 떼기',
    touch: '각자 화면 한쪽을 5초, 10초 또는 15초 연타',
  },
  roulette: {
    title: '같은 메뉴를 두 칸 넣으면 몇 퍼센트일까요?',
    intro:
      '한 줄이 한 칸입니다. 항목을 2~12줄로 바꿔 중복된 문구의 합산 확률을 확인하세요. 빈 줄도 한 칸이며 앞뒤 공백은 제외합니다. 모여PLAY는 이 목록을 저장하거나 게임으로 옮기지 않습니다.',
    controls:
      '<label>추첨 후보<textarea rows="4" autocomplete="off" spellcheck="false" maxlength="1500">김밥\n만두\n김밥\n우동</textarea></label>',
    answer:
      '네 칸 중 김밥이 두 칸이면 김밥 50%, 만두와 우동은 각각 25%입니다. 같은 확률로 뽑으려면 중복된 한 칸을 삭제하세요.',
    keys: '2~12칸 · 같은 문구는 각각 한 칸',
    touch: '항목 편집 → 룰렛 돌리기 → 결과 복사',
  },
};
export function renderLesson(id) {
  const example = examples[id];
  return `<section class="lesson" id="lesson" data-lesson="${id}" aria-labelledby="lesson-heading">
    <div><p class="content-kicker">직접 해보는 규칙 연습</p><h2 id="lesson-heading">${example.title}</h2><p>${example.intro}</p>
    <div class="quick-keys"><strong>${example.keys}</strong><span>${example.touch}</span></div></div>
    <div class="workbench">${example.visual ?? ''}<div class="adjust" hidden>${example.controls}</div>
    <p role="status" aria-atomic="true">${example.answer}</p></div></section>`;
}
