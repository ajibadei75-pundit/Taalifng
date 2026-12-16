// Called when the visitor returns from Paystack. Verifies the payment with Paystack, then marks the registration paid.
import { createClient } from 'npm:@supabase/supabase-js@2'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })
async function settle(sb: any, secret: string, reference: string) {
  const v = await (await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${secret}` } })).json()
  if (!v.status || v.data.status !== 'success' || v.data.currency !== 'NGN') return 'failed'
  const { data: r } = await sb.from('registrations').select('id,payment_status,events(fee_ngn)').eq('ref', v.data.metadata?.reg_ref).single()
  if (!r || v.data.amount !== Math.round(r.events.fee_ngn * 100)) return 'mismatch'
  if (r.payment_status !== 'paid') await sb.from('registrations').update({ payment_status: 'paid', amount_paid: v.data.amount / 100, paystack_reference: reference }).eq('id', r.id).neq('payment_status', 'paid')
  return 'paid'
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { reference } = await req.json()
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    return json({ status: await settle(sb, Deno.env.get('PAYSTACK_SECRET_KEY')!, String(reference)) })
  } catch (_) { return json({ status: 'error' }, 500) }
})
