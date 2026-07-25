import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/router';

type Choice = { text: string; to: string; price_cents?: number };
type Node = { text: string; choices?: Choice[] };
type Story = { id: string; title: string; start_node: string; nodes: Record<string, Node> };

export default function StoryPlayer({ story }: { story: Story }) {
  const router = useRouter();
  const [current, setCurrent] = useState<string>(story.start_node);
  const [node, setNode] = useState<Node | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setNode(story.nodes[current]);
    // load saved progress
    (async () => {
      const user = supabase.auth.getUser ? (await supabase.auth.getUser()).data.user : null;
      if (!user) return;
      try {
        const res = await axios.get(`/api/progress?story_id=${story.id}`);
        if (res.data?.current_node) {
          setCurrent(res.data.current_node);
        }
      } catch (e) {}
    })();
  }, [current, story]);

  async function saveProgress(nodeKey: string) {
    try {
      await axios.post('/api/progress', { story_id: story.id, current_node: nodeKey });
    } catch (e) {
      console.error('save progress err', e);
    }
  }

  async function choose(choice: Choice) {
    if (choice.price_cents && choice.price_cents > 0) {
      // 需要付费 -> 发起 Checkout
      setLoading(true);
      try {
        const res = await axios.post('/api/create-checkout-session', {
          story_id: story.id,
          to_node: choice.to,
          price_cents: choice.price_cents
        });
        window.location.href = res.data.url;
      } catch (err) {
        console.error(err);
        alert('创建支付失败');
      } finally {
        setLoading(false);
      }
      return;
    }
    // 免费选择
    setCurrent(choice.to);
    await saveProgress(choice.to);
  }

  if (!node) return <div>载入中…</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>{story.title}</h2>
      <div style={{ whiteSpace: 'pre-wrap', margin: '16px 0' }}>{node.text}</div>

      <div>
        {node.choices && node.choices.length > 0 ? (
          node.choices.map((c, i) => (
            <div key={i} style={{ margin: '8px 0' }}>
              <button onClick={() => choose(c)} disabled={loading}>
                {c.text} {c.price_cents && c.price_cents > 0 ? `（付费：¥${(c.price_cents/100).toFixed(2)}）` : ''}
              </button>
            </div>
          ))
        ) : (
          <div>故事结束。<button onClick={() => { setCurrent(story.start_node); saveProgress(story.start_node); }}>重玩</button></div>
        )}
      </div>
    </div>
  );
}
