import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { supabaseAdmin } from '../../lib/supabaseServer';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-11-15' });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  // 前端发来 story_id, to_node, price_cents
  const { story_id, to_node, price_cents } = req.body;
  // 在真实场景中需要验证用户（同上 progress 逻辑）
  // 这里我们 allow anonymous checkout but recommend require login before checkout.
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'cny',
            unit_amount: price_cents,
            product_data: {
              name: `解锁：${to_node}���故事 ${story_id}）`
            }
          },
          quantity: 1
        }
      ],
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/story/${story_id}?checkout=success&to=${to_node}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/story/${story_id}?checkout=cancel`,
      metadata: {
        story_id,
        to_node
      }
    });
    res.json({ url: session.url });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
