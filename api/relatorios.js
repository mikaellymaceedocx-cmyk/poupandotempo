const crypto = require("crypto");
const API_URL = "https://open-api.affiliate.shopee.com.br/graphql";
module.exports = async (req, res) => {
  const appId = process.env.SHOPEE_APP_ID, secret = process.env.SHOPEE_SECRET;
  if (!appId || !secret) return res.status(503).json({ ok:false, mensagem:"API da Shopee nao conectada no servidor." });
  const dias = Math.min(90, Math.max(1, Number(req.query?.dias || 30)));
  const fim = Math.floor(Date.now()/1000), inicio = fim - dias*86400;
  const payload = JSON.stringify({ query:
    "query { conversionReport(purchaseTimeStart: "+inicio+", purchaseTimeEnd: "+fim+", limit: 500) { " +
    "nodes { conversionId purchaseTime clickTime conversionStatus totalCommission estimatedTotalCommission utmContent referrer device " +
    "orders { orderId orderStatus shopType items { shopId shopName itemId itemName itemPrice actualAmount qty imageUrl " +
    "itemTotalCommission categoryLv1Name fraudStatus channelType } } } " +
    "pageInfo { scrollId hasNextPage } } }"
  });
  const ts = Math.floor(Date.now()/1000);
  const assinatura = crypto.createHash("sha256").update(String(appId)+ts+payload+String(secret)).digest("hex");
  try {
    const r = await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json",
      Authorization:"SHA256 Credential="+appId+", Timestamp="+ts+", Signature="+assinatura},body:payload});
    const dados = await r.json().catch(()=>({}));
    if (!r.ok || dados.errors) {
      const detalhe = dados.errors?.[0]?.message || "";
      return res.status(502).json({ ok:false, mensagem:"A Shopee nao devolveu o relatorio agora."+(detalhe?" Detalhe: "+detalhe:"") });
    }
    const pedidos = [];
    for (const n of dados.data?.conversionReport?.nodes || [])
      for (const o of n.orders || [])
        for (const i of o.items || [])
          pedidos.push({ ...n, orderId:o.orderId, orderStatus:o.orderStatus, ...i,
            totalCommission: i.itemTotalCommission ?? n.totalCommission });
    return res.status(200).json({ ok:true, pedidos });
  } catch { return res.status(502).json({ ok:false, mensagem:"Nao foi possivel falar com a Shopee agora." }); }
};