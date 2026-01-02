
export class ThermalViewer {
  constructor(plotId, statsId) {
    this.plotId = plotId;
    this.statsId = statsId;
    this.Z = [];
    this.mapType = "heatmap";
    this.rois = [];
    this.roiVisible = true;
    this.colors = ["Viridis","Jet","Hot","Inferno","Plasma","Turbo"];
    this.colorIndex = 0;
    this.alarm = {l1:null,l2:null,hys:0,state:0};
  }

  loadCSV(file){
    const r=new FileReader();
    r.onload=()=>{
      this.Z=r.result.trim().split("\n").map(r=>r.split(",").map(Number));
      this.draw(); this.computeStats();
    };
    r.readAsText(file);
  }

  toggleMap(){this.mapType=this.mapType==="heatmap"?"contour":"heatmap";this.draw();}
  cycleColors(){this.colorIndex=(this.colorIndex+1)%this.colors.length;this.draw();}
  toggleROIs(){this.roiVisible=!this.roiVisible;this.draw();}

  setAlarms(l1,l2,hys){this.alarm={l1,l2,hys,state:this.alarm.state};this.computeStats();}

  draw(){
    Plotly.newPlot(this.plotId,[{
      z:this.Z,type:this.mapType,colorscale:this.colors[this.colorIndex],
      hovertemplate:"X:%{x} Y:%{y}<br>%{z}°C"
    }],{
      dragmode:"drawrect",
      shapes:this.roiVisible?this.rois:[]
    });

    document.getElementById(this.plotId)
      .on('plotly_relayout', e=>{ if(e.shapes) this.rois=e.shapes; });
  }

  computeStats(){
    if(!this.Z.length) return;
    const flat=this.Z.flat();
    const min=Math.min(...flat);
    const max=Math.max(...flat);
    const mean=flat.reduce((a,b)=>a+b)/flat.length;

    let level=0;
    if(max>this.alarm.l2) level=2;
    else if(max>this.alarm.l1) level=1;

    if(level<this.alarm.state && max>(this.alarm.l1-this.alarm.hys))
      level=this.alarm.state;

    this.alarm.state=level;

    let roiStats="";
    this.rois.forEach((r,i)=>{
      let xs=[Math.floor(r.x0),Math.floor(r.x1)];
      let ys=[Math.floor(r.y0),Math.floor(r.y1)];
      let vals=[];
      for(let y=ys[0];y<ys[1];y++)
        for(let x=xs[0];x<xs[1];x++)
          vals.push(this.Z[y][x]);
      if(vals.length){
        roiStats+=`ROI ${i}: min ${Math.min(...vals)} max ${Math.max(...vals)} mean ${(vals.reduce((a,b)=>a+b)/vals.length).toFixed(1)}<br>`;
      }
    });

    document.getElementById(this.statsId).innerHTML=`
      <b>Global</b><br>
      Min ${min} | Max ${max} | Mean ${mean.toFixed(2)}<br>
      <b style="color:${["green","orange","red"][this.alarm.state]}">
        Alarm Level ${this.alarm.state}
      </b><br><br>
      <b>ROIs</b><br>${roiStats}
    `;
  }

  exportJSON(){
    const data={map:this.Z,rois:this.rois,alarm:this.alarm};
    this.download("thermal_state.json",JSON.stringify(data,null,2));
  }

  exportCSV(){
    let csv=this.Z.map(r=>r.join(",")).join("\n");
    this.download("thermal_map.csv",csv);
  }

  download(name,content){
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([content]));
    a.download=name; a.click();
  }
}
