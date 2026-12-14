// Measure frame intervals, including alternating fast and late callbacks.
// Don't oscillate between settings when the device can just sustain 30 fps.
export function motionBudget(){
  let level=0,debt=0,headroom=0
  return delta=>{
    if(delta===null){
      level=debt=headroom=0
    }else if(delta>0){
      debt=Math.max(0,debt+Math.min(90,delta)-34)
      headroom=delta<22?headroom+delta:0
      if(debt>=100){
        level=Math.min(2,level+1)
        debt=headroom=0
      }else if(headroom>3500){
        level=Math.max(0,level-1)
        headroom=0
      }
    }
    return level
  }
}

// Smooth isolated missed frames, preserving real time over the next frames.
// Discard most of a long stall rather than jumping past a corner or caption.
export function playbackClock(){
  let owed=0
  return elapsed=>{
    if(elapsed===null){owed=0;return 0}
    const due=Math.min(160,owed+Math.max(0,elapsed))
    const step=Math.min(due,Math.max(1000/30,due*.68),100)
    owed=due-step
    return step
  }
}
