// Whole-cube rotations and the inverse cube, by facelet geometry.
// A rotation permutes facelet positions and relabels face letters (centres move
// with the cube, so a sticker of colour f becomes colour R(f)). A move found on
// the rotated cube maps back through the inverse face map, same power.
// The inverse cube solves to the reverse-inverted move sequence.
// Pure, deterministic, no I/O.
export const FACES = 'URFDLB';
const NORMALS = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
export function faceletCoord(face, row, col) {
  let pos; const n = NORMALS[face];
  if (face===0) pos=[col-1, 1, row-1];
  else if (face===3) pos=[col-1, -1, 1-row];
  else if (face===1) pos=[1, 1-row, 1-col];
  else if (face===4) pos=[-1, 1-row, col-1];
  else if (face===2) pos=[col-1, 1-row, 1];
  else pos=[1-col, 1-row, -1];
  return {pos, n};
}
export function indexFrom(face, pos) {
  const [x,y,z]=pos; let row,col;
  if (face===0){ row=z+1; col=x+1; }
  else if (face===3){ row=1-z; col=x+1; }
  else if (face===1){ row=1-y; col=1-z; }
  else if (face===4){ row=1-y; col=z+1; }
  else if (face===2){ row=1-y; col=x+1; }
  else { row=1-y; col=1-x; }
  return face*9+row*3+col;
}
function normalToFace(n){ return NORMALS.findIndex(a=>a[0]===n[0]&&a[1]===n[1]&&a[2]===n[2]); }
export function allRotations(){
  const rots=[]; const axes=[[1,0,0],[0,1,0],[0,0,1]];
  const perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  for (const p of perms) {
    let inv=0; for(let i=0;i<3;i++)for(let j=i+1;j<3;j++) if(p[i]>p[j]) inv++;
    for (const s of [[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]]) {
      if (s[0]*s[1]*s[2]*(inv%2===0?1:-1)!==1) continue;
      rots.push(p.map((ax,i)=> axes[ax].map(v=>v*s[i])));
    }
  }
  return rots;
}
const applyR=(R,v)=>[0,1,2].map(k=> v[0]*R[0][k]+v[1]*R[1][k]+v[2]*R[2][k]);
export function rotPerm(R){
  const perm=new Array(54);
  for(let face=0;face<6;face++) for(let row=0;row<3;row++) for(let col=0;col<3;col++){
    const {pos,n}=faceletCoord(face,row,col);
    perm[face*9+row*3+col]=indexFrom(normalToFace(applyR(R,n)), applyR(R,pos));
  }
  return perm;
}
export function faceMap(R){ const m=[]; for(let f=0;f<6;f++) m.push(normalToFace(applyR(R,NORMALS[f]))); return m; }
export function rotateFacelets(s,R){
  const perm=rotPerm(R); const fm=faceMap(R); const out=new Array(54);
  for(let i=0;i<54;i++) out[perm[i]]=FACES[fm[FACES.indexOf(s[i])]];
  return out.join('');
}
export function remapMoves(moves, map){ return moves.map(m=> map[(m/3)|0]*3 + (m%3)); }
export function invertMoves(moves){ return moves.slice().reverse().map(m=> ((m/3)|0)*3 + (m%3===0?2:m%3===2?0:1)); }
export function inverseCube(c){
  const cp=new Array(8), co=new Array(8), ep=new Array(12), eo=new Array(12);
  for(let i=0;i<8;i++){ cp[c.cp[i]]=i; co[c.cp[i]]=(3-c.co[i])%3; }
  for(let i=0;i<12;i++){ ep[c.ep[i]]=i; eo[c.ep[i]]=c.eo[i]; }
  return {cp,co,ep,eo};
}
