// Coordinates are relative to the centre, in units of the pad's radius.
export function readStick(x,y,previous){
  const distance=Math.hypot(x,y)
  const scale=distance>.5 ? .5/distance : 1
  // Use separate thresholds for starting and stopping, and keep the current
  // axis near diagonals so a steady thumb doesn't zigzag across the grid.
  let key=null
  if(distance>=(previous ? .14 : .2)){
    const horizontal=previous==='left'||previous==='right'
    const bias=previous?(horizontal ? .8 : 1.25):1
    key=Math.abs(x)>Math.abs(y)*bias ? (x<0?'left':'right') : (y<0?'up':'down')
  }
  return {key,x:x*scale,y:y*scale}
}
