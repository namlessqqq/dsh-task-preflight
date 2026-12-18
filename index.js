import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const name = 'dsh-task-preflight';
export const inject = ['systemPrompt', 'skills'];

const root = dirname(fileURLToPath(import.meta.url));
const skillPath = join(root, 'skill', 'SKILL.md');
const raw = readFileSync(skillPath, 'utf8');
const parsed = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
if (!parsed) throw new Error('task-preflight: skill/SKILL.md is missing YAML frontmatter');

const front = parsed[1];
function frontmatterValue(key) {
  const line = front.split(/\r?\n/).find((entry) => entry.startsWith(`${key}:`));
  if (!line) return undefined;
  let value = line.slice(key.length + 1).trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  return value;
}

const skillName = frontmatterValue('name');
const description = frontmatterValue('description');
if (skillName !== 'task-preflight') {
  throw new Error(`task-preflight: unexpected skill name "${skillName ?? ''}"`);
}
if (!description) throw new Error('task-preflight: skill/SKILL.md has no description');

const skillBody = parsed[2].trim();

export const TRIGGER_TEXT = [
  '## 任务前侦察（常驻触发）',
  '正式开始非简单的执行型任务前（新领域、多步骤实现或修改、方案与工具选型、安装配置、调试、画板、建模、剪片、数据处理等），先调用 `skill` 工具加载并执行 `task-preflight`：盘点本会话已有 skill、tool、插件和 MCP；有实质缺口时再检索外部 skill、工具、MCP 与领域最佳实践，形成带证据的简短侦察结论后再动手。',
  '用户明确要求跳过或直接做，或只是闲聊、单步事实问答、继续已确认方案时，不强制走流程。侦察完成不等于任务完成。',
].join('\n');

export function apply(ctx) {
  ctx.effect(() =>
    ctx.skills.register({
      name: skillName,
      description,
      source: 'bundled',
      path: skillPath,
      resourceBase: { kind: 'directory', path: dirname(skillPath) },
      content: skillBody,
    }),
  );

  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: 'task-preflight:trigger',
      order: 450,
      interpolate: false,
      text: TRIGGER_TEXT,
    }),
  );
}
