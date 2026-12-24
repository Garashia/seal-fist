// One half second per beat, in step with the 120 BPM victory scores.
// All tally values are views of the settled score. Replaying never pays twice.
export const clamp=v=>Math.max(0,Math.min(1,v))
export const phase=(time,origin,duration)=>clamp((time-origin)/duration)
export function beats(final){
  return final
    ? {impact:5,coins:5.5,hearts:6.5,seal:7.5,loop:8}
    : {impact:2.5,coins:3,hearts:3.75,seal:4.5,loop:5}
}
export function tally(g,t){
  const {coins,hearts,seal}=beats(g.status==='win')
  const seconds=Math.floor(g.clock)
  const timePaid=Math.floor(seconds*phase(t,coins,hearts-coins))
  const lifePaid=Math.floor(g.hp*phase(t,hearts,seal-hearts))
  return {seconds,timePaid,lifePaid,total:g.score-g.bonus+timePaid*20+lifePaid*100}
}
