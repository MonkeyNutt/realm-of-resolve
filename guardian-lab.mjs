// Loopback only. No connection to a player account or external API.
import {fresh} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import {templates} from "./monthly.mjs";
import {transition,project} from "./guardian-service.mjs";
export function lab(){
  const accounts=new Map();
  function account(id){
    const game=upgrade(fresh());
    game.name=id==="alder"?"Alder":"Briar";game.zone="UTC";
    game.share=[false,false,true];game.progressGeneration=1;
    game.monthly={history:[{...templates[2],id:"valley",completed:Date.now()-1000,eligible:true}]};
    return {game,rev:0,actions:[]};
  }
  return async(req,res)=>{
    const end=(data,code=200)=>{res.writeHead(code,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data))};
    if(req.method!=="POST"||req.headers.origin!=="http://"+req.headers.host||req.headers["content-type"]!=="application/json")return end({},403);
    let raw="";
    for await(const part of req){raw+=part;if(raw.length>15000)return end({},413)}
    try{
      const {actor,command}=JSON.parse(raw);
      if(!["alder","briar"].includes(actor))return end({},403);
      let row=accounts.get(actor)||account(actor);
      if(command?.op==="share"){
        if(command.rev!==row.rev)throw Error("Refresh the saved hero");
        row=structuredClone(row);row.game.share[2]=command.enabled===true;row.rev++;
      }else if(command)row=transition(row,command);
      accounts.set(actor,row);
      const friend=accounts.get(actor==="alder"?"briar":"alder");
      end({rev:row.rev,game:row.game,friend:friend?project(friend.game,"friend"):null});
    }catch(e){end({error:e.message},409)}
  };
}
