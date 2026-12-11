import assert from 'node:assert/strict';
import test from 'node:test';
import {locationId,sameLocation,destinationRooms,requireChangedLocation} from '../src/deviceTransfer.js';
const rooms=[{id:101,name:'A',active:true},{id:102,name:'B',active:true},{id:103,name:'C',active:false}];
test('null, undefined and empty mean the warehouse',()=>{
  for(const v of [null,undefined,''])assert.equal(locationId(v),null);
  assert.equal(sameLocation(null,''),true);
});
test('current room is not offered as a destination',()=>{
  assert.deepEqual(destinationRooms(rooms,102).map(r=>r.id),[101]);
});
test('only active rooms are offered from the warehouse',()=>{
  assert.deepEqual(destinationRooms(rooms,null).map(r=>r.id),[101,102]);
});
test('stock -> stock is rejected with a Vietnamese message',()=>{
  assert.throws(()=>requireChangedLocation(null,''),/đang ở kho/);
});
test('room -> same room is rejected with a Vietnamese message',()=>{
  assert.throws(()=>requireChangedLocation(102,'102'),/đang ở phòng này/);
});
test('room -> warehouse is allowed',()=>{
  assert.doesNotThrow(()=>requireChangedLocation(102,''));
});
test('stock -> room and room -> different room are allowed',()=>{
  assert.doesNotThrow(()=>requireChangedLocation(null,102));
  assert.doesNotThrow(()=>requireChangedLocation('102',101));
});
