'use strict';
const pick=a=>a[Math.floor(Math.random()*a.length)];const rating=(c,j,h)=>Math.round(species[c.id].base[j]*(1+(c.wdOpponent?wdAnimalBonus(c.id,c.wdEnemyProgress||{xp:0,evo:0},true)+(c.wdTreeAI||0):wdAnimalBonus(c.id)+(typeof wdTreeBonus==='function'?wdTreeBonus(j):0))/100)*(species[c.id].habitat===h?1.1+(c.wdOpponent?0:wdEffect("habitat")/100):1));
