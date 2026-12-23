import test from 'node:test';
import assert from 'node:assert/strict';
import { blockedAt, clearYaw, viewBlocks } from '../src/clear-view.js';

const hall = { id: 'hall', x: 0, z: 10, w: 16, d: 12, h: 12 };
const door = { x: 0, z: 1.5 };

test('a building behind the camera line is found and the camera swings to the nearest clear side', () => {
  const blocks = viewBlocks([hall, { ...hall, kind: 'field' }]);
  assert.equal(blocks.length, 1);
  assert.ok(blockedAt(door, 0, 1.05, 22, blocks));
  const yaw = clearYaw(door, 0, 1.05, 22, blocks);
  assert.notEqual(yaw, 0);
  assert.ok(Math.abs(yaw) < Math.PI);
  assert.ok(!blockedAt(door, yaw, 1.05, 22, blocks));
});

test('a clear view is left alone', () => {
  const blocks = viewBlocks([hall]);
  assert.equal(clearYaw(door, Math.PI, 1.05, 22, blocks), Math.PI);
  assert.equal(clearYaw({ x: 60, z: 60 }, .4, 1.05, 22, blocks), .4);
});
