import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '../../lib/supabaseServer';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // 需要用户已登录；此示例假设前端把 supabase access token via header 或 cookie（简化）
  // For real app, validate session properly. Here we accept session from Authorization: Bearer <token>
  const token = req.headers.authorization?.split(' ')[1] || '';
  if (!token) {
    res.status(401).json({ error: '未登录或缺少 token' });
    return;
  }
  // 获取用户 id
  const { data: userResp } = await supabaseAdmin.auth.getUser(token);
  const user = userResp?.user;
  if (!user) {
    res.status(401).json({ error: '无效用户' });
    return;
  }
  const user_id = user.id;

  if (req.method === 'POST') {
    const { story_id, current_node, progress_json } = req.body;
    const up = {
      user_id,
      story_id,
      current_node,
      progress_json: progress_json || {}
    };
    const { error } = await supabaseAdmin
      .from('user_progress')
      .upsert(up, { onConflict: ['user_id', 'story_id'] });
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ status: 'ok' });
  } else if (req.method === 'GET') {
    const story_id = req.query.story_id as string;
    const { data, error } = await supabaseAdmin
      .from('user_progress')
      .select('*')
      .eq('user_id', user_id)
      .eq('story_id', story_id)
      .single();
    if (error && error.code !== 'PGRST116') return res.status(500).json({ error: error.message });
    return res.json(data || {});
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
