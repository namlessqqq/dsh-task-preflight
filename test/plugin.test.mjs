import assert from 'node:assert/strict';
import test from 'node:test';

import { apply, inject, name, TRIGGER_TEXT } from '../index.js';

function createHarness() {
  const registeredSkills = [];
  const registeredSections = [];
  const effects = [];
  const ctx = {
    effect(fn) {
      const dispose = fn();
      effects.push(dispose);
      return dispose;
    },
    skills: {
      register(definition) {
        registeredSkills.push(definition);
        return () => {};
      },
    },
    systemPrompt: {
      section(section) {
        registeredSections.push(section);
        return () => {};
      },
    },
  };
  return { ctx, registeredSkills, registeredSections, effects };
}

test('declares the services needed during activation', () => {
  assert.equal(name, 'dsh-task-preflight');
  assert.deepEqual(inject, ['systemPrompt', 'skills']);
});

test('registers the task-preflight skill with its body and metadata', () => {
  const { ctx, registeredSkills } = createHarness();
  apply(ctx);
  assert.equal(registeredSkills.length, 1);
  const skill = registeredSkills[0];
  assert.equal(skill.name, 'task-preflight');
  assert.match(skill.description, /任务前侦察/);
  assert.equal(skill.source, 'bundled');
  assert.match(skill.content, /^# Task Preflight/);
  assert.doesNotMatch(skill.content, /^---/);
  assert.match(skill.content, /任务语言 \+ 开发者语言 \+ 能力语言/);
  assert.equal(skill.resourceBase.kind, 'directory');
});

test('registers the always-on system-prompt trigger', () => {
  const { ctx, registeredSections, effects } = createHarness();
  apply(ctx);
  assert.equal(registeredSections.length, 1);
  const section = registeredSections[0];
  assert.equal(section.name, 'task-preflight:trigger');
  assert.equal(section.order, 450);
  assert.equal(section.interpolate, false);
  assert.equal(section.text, TRIGGER_TEXT);
  assert.match(section.text, /task-preflight/);
  assert.match(section.text, /不强制走流程/);
  assert.equal(effects.length, 2);
});
