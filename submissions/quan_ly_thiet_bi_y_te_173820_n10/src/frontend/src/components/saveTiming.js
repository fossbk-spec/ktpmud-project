// Hiệu ứng lưu #438: chỉ thời lượng hiển thị; không trì hoãn gửi API.
export const MIN_BUSY_MS=550;
export const SUCCESS_MS=1050;
export const timeNow=()=>Date.now();
export const showMinimumBusy=async(start)=>{
  const remaining=Math.max(0,MIN_BUSY_MS-(timeNow()-start));
  if(remaining>0)await new Promise(resolve=>setTimeout(resolve,remaining));
};
