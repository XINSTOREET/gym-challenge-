import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type"};
const reply=(b:unknown,status=200)=>Response.json(b,{status,headers:cors});
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:req.headers.get("Authorization")??""}}});
  const {data:{user}}=await db.auth.getUser();
  if(!user)return reply({error:"Sign in first."},401);
  const key=Deno.env.get("ANTHROPIC_API_KEY");
  if(!key)return reply({error:"Setup needed: add the ANTHROPIC_API_KEY secret."},503);
  const {question,share}=await req.json();
  if(typeof question!=="string"||!question||question.length>1500)return reply({error:"Ask a shorter question."},400);
  let profile="not shared";
  if(share)profile=JSON.stringify((await db.from("profiles").select("data").single()).data?.data??{});
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"x-api-key":key,"anthropic-version":"2023-06-01","content-type":"application/json"},
    body:JSON.stringify({model:"claude-sonnet-5-6",max_tokens:4000,tools:[{type:"web_search_20250305",name:"web_search",max_uses:3}],system:`You are a fitness and nutrition coach who knows Ethiopian (injera, shiro, ayib, misir) and international foods. Use plain language. Give calories, protein, carbs and fat as estimated ranges, state the portion assumed, never present them as verified. Suggest affordable meals. No extreme diets; refer medical issues, pregnancy, under-18 weight loss or disordered eating to a professional. User profile: ${profile}`,messages:[{role:"user",content:question}]})});
  if(!r.ok)return reply({error:"The AI service refused the request ("+r.status+")."},502);
  const j=await r.json();
  return reply({answer:j.content.filter((c:any)=>c.type==="text").map((c:any)=>c.text).join("")});
});
