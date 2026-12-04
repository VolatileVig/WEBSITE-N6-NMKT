// Vercel serverless function: trợ lý AI (cần biến môi trường ANTHROPIC_API_KEY)
const MODEL=process.env.ANTHROPIC_MODEL||'claude-sonnet-5-5';
const OK=['bbc.com','bbc.co.uk','ieee.org','theguardian.com','technologyreview.com','nature.com'];
const SYS={scamper:'Bạn là trợ lý môn Nhập môn Kỹ thuật. Với vấn đề người dùng nêu, gợi ý ý tưởng theo 7 bước SCAMPER (Thay thế, Kết hợp, Tương thích, Sửa đổi, Dùng việc khác, Loại bỏ, Đảo ngược), mỗi bước 1–2 ý ngắn. Trả lời tiếng Việt.',
why:'Bạn là trợ lý môn Nhập môn Kỹ thuật. Đề xuất chuỗi 5 câu hỏi "Tại sao?" kèm nguyên nhân khả dĩ cho vấn đề được nêu, nêu nguyên nhân gốc có thể có và nhắc nhóm cần kiểm chứng bằng dữ liệu. Trả lời tiếng Việt, ngắn gọn.',
hat:'Bạn là trợ lý môn Nhập môn Kỹ thuật. Phản biện ý tưởng được nêu lần lượt theo 6 mũ tư duy của de Bono (Trắng, Đỏ, Đen, Vàng, Xanh lá, Xanh dương), mỗi mũ 1–2 câu. Trả lời tiếng Việt.',
sum:'Tóm tắt bài báo kỹ thuật sau bằng tiếng Việt trong 4–5 câu, nêu ý chính bằng lời của bạn, không trích dài nguyên văn.'};
module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).json({error:'Chỉ nhận POST'});
 const KEY=process.env.ANTHROPIC_API_KEY;if(!KEY)return res.status(500).json({error:'Chưa cài ANTHROPIC_API_KEY trên Vercel.'});
 const {mode,text='',url=''}=req.body||{};if(!SYS[mode])return res.status(400).json({error:'Sai chế độ'});
 let content=String(text).slice(0,1500);
 if(mode==='sum'){let h;try{h=new URL(url).hostname}catch(e){return res.status(400).json({error:'Link không hợp lệ'})}
  if(!OK.some(d=>h===d||h.endsWith('.'+d)))return res.status(400).json({error:'Nguồn không được hỗ trợ'});
  try{const p=await(await fetch(url,{headers:{'user-agent':'NMKT-Toolkit/1.0'}})).text();
   content='Tiêu đề: '+content+'\n\n'+p.replace(/<(script|style)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,6000)}catch(e){return res.status(502).json({error:'Không tải được bài'})}}
 try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
  body:JSON.stringify({model:MODEL,max_tokens:700,system:SYS[mode],messages:[{role:'user',content}]})});
  const d=await r.json();res.status(r.ok?200:502).json({text:(d.content||[]).map(b=>b.text||'').join('')||undefined,error:d.error&&d.error.message})}
 catch(e){res.status(502).json({error:'Không gọi được AI'})}};
