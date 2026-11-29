// Position-specific facts for mate-in-one positions. No guessing at intent.
const fs=require('fs');const {Chess}=require('../game/node_modules/chess.js');const {decodeFen}=require('./refine_move_hints.cjs');
const file='game/public/puzzles.json', data=JSON.parse(fs.readFileSync(file));
const names={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
let n=0;
for(const cat of Object.values(data))for(const [url,p] of Object.entries(cat.puzzles)){
 if(p.solutionExplanation||p.answer.includes(','))continue;
 const b=new Chess(decodeFen(url));const mv=b.move(p.answer);if(!b.isCheckmate())continue;
 const king=b.board().flat().find(x=>x&&x.type==='k'&&x.color!==mv.color);const attackers=b.attackers(king.square,mv.color).map(s=>({s,p:b.get(s)}));
 const own=b.board().flat().filter(x=>x&&x.color===king.color&&x.type!=='k'&&Math.max(Math.abs(x.square.charCodeAt(0)-king.square.charCodeAt(0)),Math.abs(Number(x.square[1])-Number(king.square[1])))===1);
 const mover=mv.color==='w'?'White':'Black',defender=mv.color==='w'?'Black':'White';
 let action=mv.flags.includes('k')||mv.flags.includes('q')?`${mover} castles`:`${mover} moves the ${names[mv.piece]} from ${mv.from} to ${mv.to}`;
 if(mv.captured)action+=`, capturing a ${names[mv.captured]}`;if(mv.promotion)action+=` and promoting the pawn to a ${names[mv.promotion]}`;
 const checks=attackers.map(x=>`${names[x.p.type]} on ${x.s}`).join(' and ');
 let detail=`${action}. The ${checks} ${attackers.length===1?'checks':'check'} the ${defender.toLowerCase()} king on ${king.square}.`;
 if(own.length)detail+=` ${defender}'s own ${own.length===1?'piece occupies':'pieces occupy'} ${own.map(x=>x.square).join(', ')}, beside the king.`;
 detail+=' The king cannot escape, and no legal capture or block stops the check, so this is checkmate.';
 p.solutionExplanation={answer:p.answer,steps:[{move:p.answer,text:detail}]};n++;
}
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');console.log(`Added ${n} mate-in-one explanations`);
