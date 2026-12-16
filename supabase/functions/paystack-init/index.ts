// Starts a Paystack payment for a registration. The amount is read from the database, never from the browser.
import { createClient } from 'npm:@supabase/supabase-js@2'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { ref } = await req.json()
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: r } = await sb.from('registrations').select('id,ref,email,payment_status,events(fee_ngn)').eq('ref', ref).single()
    const fee = (r as any)?.events?.fee_ngn
    if (!r || r.payment_status === 'paid' || !(fee > 0)) return json({ error: 'This registration cannot be paid online' }, 400)
    const reference = `${r.ref}-${Date.now()}`
    const res = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: r.email, amount: Math.round(fee * 100), currency: 'NGN', reference, callback_url: Deno.env.get('SITE_URL'), metadata: { reg_ref: r.ref } }),
    })
    const j = await res.json()
    if (!j.status) return json({ error: j.message }, 502)
    await sb.from('registrations').update({ paystack_reference: reference }).eq('id', r.id)
    return json({ url: j.data.authorization_url })
  } catch (_) { return json({ error: 'Server error' }, 500) }
})
