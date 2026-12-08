/* Zufall und Rauschen, immer gleiche Ergebnisse für gleiche Eingaben */
export const hash=(x,y,s)=>{let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041))|0;n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return(n>>>0)/4294967296};
export const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const a=hash(xi,yi,7),b=hash(xi+1,yi,7),c=hash(xi,yi+1,7),d=hash(xi+1,yi+1,7);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy};
