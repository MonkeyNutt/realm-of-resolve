export async function bake(id,n){
  const img=new Image();
  img.src="art/"+id+".png";
  await img.decode();
  return [0,1].map(side=>{
    const c=document.createElement("canvas"),s=side?256:n;
    c.width=c.height=s;
    const ctx=c.getContext("2d"),p=side?2:Math.round(s*.04);
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(img,887*side,0,887,887,p,p,s-p*2,s-p*2);
    const pix=ctx.getImageData(0,0,s,s),d=pix.data;
    for(let i=0;i<d.length;i+=4){
      const white=id==="kronvek"&&Math.min(d[i],d[i+1],d[i+2])>174&&Math.abs(d[i]-d[i+2])<28;
      const stray=(!side&&((id==="solkaris"&&i/4%s>152)||(id==="ghoruun"&&i/4%s>155)))||id==="valthor"&&(!side&&i/4%s>105 || d[i]>166&&d[i+2]>140&&Math.abs(d[i]-d[i+2])<48&&d[i+3]<249);
      d[i+3]=stray||white||d[i+3]<114?0:255;
    }
    ctx.putImageData(pix,0,0);
    return c.toDataURL().split(",")[1];
  });
}
