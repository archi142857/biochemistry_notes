// 처리방침 버전: 시행 시각(KST 0시)을 기준으로 동의 기록에 적을 버전이 바뀐다
import { test } from "node:test";
import assert from "node:assert/strict";
import { policyAt, POLICIES } from "../src/store.js";

test("시행일 전에는 이전 버전, 시행일 0시(KST)부터는 새 버전", () => {
  assert.equal(policyAt(Date.UTC(2026, 10, 30, 0)), "2026-11-29");
  assert.equal(policyAt(Date.UTC(2026, 11, 6, 14, 59, 59)), "2026-11-29");
  assert.equal(policyAt(Date.UTC(2026, 11, 6, 15)), "2026-12-07");
  assert.equal(policyAt(Date.UTC(2027, 0, 1)), "2026-12-07");
});

test("버전은 시행 시각 순서", () => {
  for (let i = 1; i < POLICIES.length; i++) assert.ok(POLICIES[i][1] > POLICIES[i - 1][1]);
});
