// 只记设备上的地图偏好，不进入角色档或交易存储。
const khMapFilters=(()=>{
  const key='kaihuang05.map.hidden.v1',keys=['me','quest','place','foe','resource'];
  const hidden=new Set();
  try{
    const saved=JSON.parse(localStorage.getItem(key)||'[]');
    if(Array.isArray(saved))for(const k of keys)if(saved.includes(k))hidden.add(k)
  }catch{}
  function persist(){
    try{localStorage.setItem(key,JSON.stringify([...hidden]))}catch{}
  }
  const on=k=>!hidden.has(k);
  function toggle(k){
    if(!keys.includes(k))return;
    if(on(k))hidden.add(k);else hidden.delete(k);
    persist();return on(k)
  }
  function reset(){hidden.clear();persist()}
  return Object.freeze({on,toggle,reset})
})();
