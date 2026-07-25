import Link from 'next/link';
import { useEffect, useState } from 'react';

type StoryMeta = { id: string; slug: string; title: string; description?: string };

export default function Home() {
  const [stories, setStories] = useState<StoryMeta[]>([]);

  useEffect(() => {
    // For MVP we read static story list from public/stories/index.json or hardcode one entry
    setStories([
      { id: 'story1', slug: 'story1', title: '示例：迷雾旅馆', description: '一个分支式的互动短篇' }
    ]);
  }, []);

  return (
    <main style={{ padding: 24 }}>
      <h1>文游 — 文字互动示例（MVP）</h1>
      <p>玩家为主 · 文字互动 · 集成付费章节</p>

      <section>
        <h2>故事</h2>
        <ul>
          {stories.map((s) => (
            <li key={s.id}>
              <Link href={`/story/${s.slug}`}>
                <a>{s.title}</a>
              </Link>
              <div>{s.description}</div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
