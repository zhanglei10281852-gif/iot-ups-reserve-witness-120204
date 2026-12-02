import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = async name => JSON.parse(await readFile(new URL('../fixtures/' + name, import.meta.url), 'utf8'));

const room = await read('room.json');
const ops = await read('witness.json');
test('两种试验格式对应所用的电源设备', () => {
  const devices = new Map(room.ups.map(d => [d.id, d]));
  for (const run of ops.tests) assert.equal(devices.get(run.ups).format, run.kind);
  const actual = new Set(room.ups.find(d => d.id === 'ua').strings);
  assert(ops.tests.some(run => run.ups === 'ua' && run.strings.some(s => !actual.has(s))));
  assert(ops.tests.some(run => run.ups === 'ua' && run.strings.every(s => actual.has(s))));
});
test('检修请求与已有时段相交且试验期间有另一侧掉电', () => {
  const [a, b] = ops.schedule;
  assert(a.t0 < b.t1 && b.t0 < a.t1);
  const [start, grid, stop] = ops.signals;
  assert(start.at < grid.at && grid.at < stop.at);
  assert.notEqual(grid.ups, start.ups);
});
const extra = await read('mobile-ups.json');
test('附加运行资料中的设备和时间可相互核对', () => {
  assert(extra.trace.every(trace => extra.mobile.cellSets.some(set => set.join() === trace.cellSet.join())));
  assert.notEqual(extra.trace[0].cellSet.join(), extra.trace[1].cellSet.join());
  const [first, second] = extra.maintenance;
  assert(first.t0 < second.t1 && second.t0 < first.t1);
  assert(extra.records.find(e => e.kind === 'grid-drop').t < extra.records.find(e => e.kind === 'unload').t);
});
test('南房机柜允许同一个移动接点，但可接受的切换空档不同', () => {
  const south=extra.rooms.find(room => room.id === 'south');
  assert(south.racks.every(rack => rack.eligible.includes(south.dock)));
  assert(south.racks[0].maxTransferMs !== south.racks[1].maxTransferMs);
});
