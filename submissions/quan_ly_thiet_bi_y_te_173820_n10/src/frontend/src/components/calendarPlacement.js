// Định vị lịch nổi trong visual viewport (đơn vị CSS pixel). Không thay đổi giá trị ngày.
export function calendarPlacement(rect,desired,{left=0,top=0,width,height},gutter=8,gap=6){
  const w=Math.min(304,Math.max(1,width-2*gutter));
  const x=Math.min(Math.max(rect.left,left+gutter),left+width-w-gutter);
  const below=Math.max(0,top+height-rect.bottom-gap-gutter);
  const above=Math.max(0,rect.top-top-gap-gutter);
  const placeAbove=below<desired&&above>below;
  const room=placeAbove?above:below;
  const maxHeight=Math.max(0,Math.min(desired,room));
  const y=placeAbove?rect.top-gap-maxHeight:rect.bottom+gap;
  return {top:y,left:x,width:w,maxHeight,placement:placeAbove?'top':'bottom'};
}
