import StoryPlayer from '../../components/StoryPlayer';
import fs from 'fs';
import path from 'path';

export async function getStaticPaths() {
  // MVP: only one static story
  return { paths: [{ params: { slug: 'story1' } }], fallback: false };
}

export async function getStaticProps({ params }: any) {
  const p = path.join(process.cwd(), 'public', 'stories', `${params.slug}.json`);
  const raw = fs.readFileSync(p, 'utf-8');
  const story = JSON.parse(raw);
  return { props: { story } };
}

export default function StoryPage({ story }: any) {
  return (
    <main>
      <StoryPlayer story={story} />
    </main>
  );
}
