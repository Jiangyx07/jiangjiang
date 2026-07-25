import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { supabaseAdmin } from '../../lib/supabaseServer';

export const config = {
  api: {
    bodyParser: false
  }
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-11-15' });
import { buffer } from 'micro';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const sig = req.headers['stripe-signature'] as string | undefined;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
  const buf = await buffer(req);
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(buf.toString(), sig!, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const story_id = session.metadata?.story_id || null;
    const to_node = session.metadata?.to_node || null;
    const price_cents = session.amount_total || 0;
    const stripe_session_id = session.id;

    // 这里示例中没有绑定用户；在实际环境中请在 Checkout 时把用户 id 传入 metadata 或要求登录
    // 如果有 customer email，可以尝试从 Supabase 找到对应用户并记录 purchase
    const email = (session.customer_details && session.customer_details.email) || null;

    // 尝试从 Supabase 找到 user_id (需要你在注册时同步 email 到 profile)
    let user_id: string | null = null;
    if (email) {
      const { data, error } = await supabaseAdmin.from('auth.users').select('id').eq('email', email).limit(1).maybeSingle();
      if (data && (data as any).id) user_id = (data as any).id;
    }

    // 插入 purchases
    await supabaseAdmin.from('purchases').insert({
      user_id: user_id || '00000000-0000-0000-0000-000000000000',
      story_id: story_id,
      to_node: to_node,
      price_cents: price_cents,
      stripe_session_id
    });

    // 你可以在这里把权限写入某张表，说明用户已解锁 to_node。
  }

  res.json({ received: true });
}
