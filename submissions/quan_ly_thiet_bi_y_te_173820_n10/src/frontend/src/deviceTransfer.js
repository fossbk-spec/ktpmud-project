/** A null/empty destination denotes the main equipment store. */
export function locationId(value){
  if(value===null||value===undefined||value==='')return null;
  const id=Number(value);
  return Number.isFinite(id)?id:NaN;
}
export function sameLocation(current,destination){
  return Object.is(locationId(current),locationId(destination));
}
export function destinationRooms(rooms,current){
  return (rooms||[]).filter(room=>room.active&&!sameLocation(current,room.id));
}
export function requireChangedLocation(current,destination){
  if(!sameLocation(current,destination))return;
  throw new Error(locationId(current)===null
    ?'Thiết bị hiện đang ở kho. Vui lòng chọn một phòng nhận.'
    :'Thiết bị hiện đang ở phòng này. Vui lòng chọn phòng khác hoặc chuyển về kho.');
}
