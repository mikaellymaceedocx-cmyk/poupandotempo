const crypto = require("crypto");
const API_URL = "https://open-api.affiliate.shopee.com.br/graphql";
async function shopee(query) {
  const appId = process.env.SHOPEE_APP_ID, secret = process.env.SHOPEE_SECRET;
  const payload = JSON.stringify({ query });
  const ts = Math.floor(Date.now()/1000);
  const assinatura = crypto.createHash("sha256").update(String(appId)+ts+payload+String(secret)).digest("hex");
  const r = await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json",
    Authorization:"SHA256 Credential="+appId+", Timestamp="+ts+", Signature="+assinatura},body:payload});
  return r.json().catch(()=>({}));
}
module.exports = async (req, res) => {
  try {
    const d = await shopee('query { __type(name:"ConversionReportOrder") { fields { name type { name ofType { name ofType { name } } } } } }');
    return res.status(200).json({ ok:true, campos:d.data?.__type?.fields || d.errors?.[0]?.message || null });
  } catch { return res.status(502).json({ ok:false, mensagem:"Nao foi possivel falar com a Shopee agora." }); }
};