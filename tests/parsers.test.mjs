#!/usr/bin/env node
/**
 * 纯函数回归测试
 *
 * 直接从 www/app.js 抽取解析函数源码在 Node 里执行——**不复制实现**，
 * 避免测试与产品代码漂移（改了 app.js 的解析逻辑，这里会立刻反映）。
 *
 * 运行：node tests/parsers.test.mjs
 * 退出码：0 全过 / 1 有失败
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP_JS = join(ROOT, 'www', 'app.js');
const src = readFileSync(APP_JS, 'utf8');

/**
 * 切出顶层函数源码。
 * 项目代码风格：顶层函数以列 0 的 `}` 结束（内部缩进 2 空格），据此定位结束行。
 */
function extractTopLevelFunction(name) {
  const lines = src.split(/\r?\n/);
  const start = lines.findIndex(l => l.startsWith(`function ${name}(`));
  if (start < 0) throw new Error(`未找到函数 ${name}（app.js 结构变了？）`);
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i] === '}') return lines.slice(start, i + 1).join('\n');
  }
  throw new Error(`未找到函数 ${name} 的结束位置`);
}

const FN_NAMES = [
  'ssExtractSpeedValue',
  'ssParseSpeedText',
  'ssExtractTimerValue',
  'ssParseTimerText',
  'ssExtractDistanceValue',
  'ssParseDistanceText',
];

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(FN_NAMES.map(extractTopLevelFunction).join('\n\n'), sandbox);

let pass = 0;
const failures = [];

function eq(label, actual, expected) {
  const same =
    Object.is(actual, expected) ||
    (typeof actual === 'number' && typeof expected === 'number' && Math.abs(actual - expected) < 1e-9);
  if (same) {
    pass++;
  } else {
    failures.push({ label, actual, expected });
  }
}

// ===== 速度解析（Asphalt 9 HUD 实测值）=====
eq('speed 纯数字 277', sandbox.ssParseSpeedText('277'), 277);
eq('speed 纯数字 327', sandbox.ssParseSpeedText('327'), 327);
eq('speed 带前缀 KMH', sandbox.ssParseSpeedText('KMH 277'), 277);
eq('speed 带空格 314', sandbox.ssParseSpeedText(' 314 '), 314);
eq('speed 下限内 42', sandbox.ssParseSpeedText('42'), 42);
eq('speed 低于范围 5 → null', sandbox.ssParseSpeedText('5'), null);
eq('speed 高于范围 999 → null', sandbox.ssParseSpeedText('999'), null);
eq('speed 空串 → null', sandbox.ssParseSpeedText(''), null);
eq('speed null → null', sandbox.ssParseSpeedText(null), null);
eq('speed 纯字母 → null', sandbox.ssParseSpeedText('KMH'), null);

// ===== 计时器解析（HUD 实测 00:28.016 / 00:25.250 / 00:50.883）=====
eq('timer 00:28.016', sandbox.ssParseTimerText('00:28.016'), 28.016);
eq('timer 00:25.250', sandbox.ssParseTimerText('00:25.250'), 25.25);
eq('timer 00:50.883', sandbox.ssParseTimerText('00:50.883'), 50.883);
eq('timer 前导零超过两位 000:20.20', sandbox.ssParseTimerText('000:20.20'), 20.2);
eq('timer 分:秒 1:05', sandbox.ssParseTimerText('1:05'), 65);
eq('timer 带前缀噪声', sandbox.ssParseTimerText('X 00:12.345'), 12.345);
eq('timer 空串 → null', sandbox.ssParseTimerText(''), null);
eq('timer null → null', sandbox.ssParseTimerText(null), null);

// ===== 路程百分比解析 =====
eq('distance 45%', sandbox.ssParseDistanceText('45%'), 45);
eq('distance 100%', sandbox.ssParseDistanceText('100%'), 100);
eq('distance 中文句号 45。', sandbox.ssParseDistanceText('45。'), 45);
eq('distance 纯数字 60', sandbox.ssParseDistanceText('60'), 60);
eq('distance 超范围 250 → null', sandbox.ssParseDistanceText('250'), null);
eq('distance 空串 → null', sandbox.ssParseDistanceText(''), null);
eq('distance null → null', sandbox.ssParseDistanceText(null), null);

// ===== 输出 =====
if (failures.length === 0) {
  console.log(`✓ 全部通过：${pass} 项`);
  process.exit(0);
}
console.error(`✗ ${failures.length} 项失败（共 ${pass + failures.length} 项）\n`);
for (const f of failures) {
  console.error(`  • ${f.label}\n      期望: ${JSON.stringify(f.expected)}\n      实际: ${JSON.stringify(f.actual)}`);
}
process.exit(1);
