// Paystack calls this after every successful charge, even if the visitor closes the page. Deploy with: --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2'
const secret = Deno.env.get('PAYSTACK_SECRET_KEY') ?? ''
async function sign(body: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign'])
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(body))
  return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
Deno.serve(async (req) => {
  const raw = await req.text()
  if (!secret || (await sign(raw)) !== req.headers.get('x-paystack-signature')) return new Response('Invalid signature', { status: 401 })
  const ev = JSON.parse(raw)
  if (ev.event === 'charge.success') {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    // Re-verify with Paystack and compare the amount to our own price before marking paid (safe to run twice).
    const v = await (await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ev.data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } })).json()
    if (v.status && v.data.status === 'success' && v.data.currency === 'NGN') {
      const { data: r } = await sb.from('registrations').select('id,payment_status,events(fee_ngn)').eq('ref', v.data.metadata?.reg_ref).single()
      if (r && v.data.amount === Math.round((r as any).events.fee_ngn * 100) && r.payment_status !== 'paid')
        await sb.from('registrations').update({ payment_status: 'paid', amount_paid: v.data.amount / 100, paystack_reference: ev.data.reference }).eq('id', r.id).neq('payment_status', 'paid')
    }
  }
  return new Response('ok', { status: 200 })
})
