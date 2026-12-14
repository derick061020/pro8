function d(t,r){const e=t||[],n=r?r.currency_type_id:null;return n&&e.some(u=>u.id===n)?n:e.length>0?e[0].id:null}export{d};
