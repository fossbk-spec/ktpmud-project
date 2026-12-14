import test from 'node:test';
import assert from 'node:assert/strict';
import { filterStockRows } from '../src/stockFilters.js';
import { filterUsageHistory } from '../src/usageHistoryFilters.js';

const stocks = Object.freeze([
  Object.freeze({id:1,locationKey:'WAREHOUSE',itemId:10,quantity:50}),
  Object.freeze({id:2,locationKey:'ROOM:5',itemId:10,quantity:20}),
  Object.freeze({id:3,locationKey:'ROOM:5',itemId:11,quantity:8}),
  Object.freeze({id:4,locationKey:'ROOM:7',itemId:11,quantity:12}),
]);

test('stock filters default to all rows, including warehouse and rooms', () => {
  assert.deepEqual(filterStockRows(stocks).map(x=>x.id),[1,2,3,4]);
});
test('stock filters combine location and item without altering balances', () => {
  assert.deepEqual(filterStockRows(stocks,{locationKey:'ROOM:5',itemId:'10'}).map(x=>x.id),[2]);
  assert.deepEqual(filterStockRows(stocks,{locationKey:'WAREHOUSE',itemId:'11'}),[]);
  assert.equal(stocks[0].quantity,50);
  assert.equal(stocks.length,4);
});

const lots=[{id:1,itemId:10},{id:2,itemId:10},{id:3,itemId:11}];
const usage=[
  {id:1,workDate:'2026-11-24',roomId:5,shiftId:1,lotId:1},
  {id:2,workDate:'2026-11-24',roomId:5,shiftId:2,lotId:2},
  {id:3,workDate:'2026-11-23',roomId:7,shiftId:1,lotId:3},
];
const empty={workDate:'',roomId:'',shiftId:'',itemId:'',lotId:''};
test('history filters are independent and can be combined', () => {
  assert.deepEqual(filterUsageHistory(usage,empty,lots).map(u=>u.id),[1,2,3]);
  assert.deepEqual(filterUsageHistory(usage,{...empty,roomId:'5',shiftId:'2'},lots).map(u=>u.id),[2]);
  assert.deepEqual(filterUsageHistory(usage,{...empty,workDate:'2026-11-24',itemId:'11'},lots),[]);
  assert.deepEqual(filterUsageHistory(usage,{...empty,itemId:'10',lotId:'1'},lots).map(u=>u.id),[1]);
});
test('history filters do not mutate source data', () => {
  const before=JSON.stringify(usage);
  filterUsageHistory(usage,{...empty,lotId:'1'},lots);
  assert.equal(JSON.stringify(usage),before);
});
