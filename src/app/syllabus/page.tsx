// src/app/syllabus/page.tsx
// Server component — fetches syllabus data at render time so crawlers and
// AdSense see real content in the initial HTML response.

import { Metadata } from 'next';
import { getPublicPosts } from '@/lib/data';
import SyllabusClient, { type SyllabusItem } from '@/components/SyllabusClient';
import { BookOpen } from 'lucide-react';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Syllabus Hierarchy | Phyziks.space',
  description:
    'Browse the complete Physics syllabus organised by Subject, Chapter, Topic and Concept. Find notes, solved examples and past-paper questions for every topic.',
  keywords: 'physics syllabus, chapter wise, topic wise, concept wise, Maharashtra Board, IIT JEE',
  openGraph: {
    title: 'Syllabus Hierarchy | Phyziks.space',
    description:
      'Complete Physics syllabus organised by Subject → Chapter → Topic → Concept.',
    type: 'website',
  },
};

// ─── data helpers ────────────────────────────────────────────────────────────

interface Post {
  id: string;
  title: string;
  slug: string;
  category: string;
  description?: string;
  subject?: string;
  chapters?: string[];
  topics?: string[];
  concepts?: string[];
  year?: number;
  tags?: string[];
  isSyllabus?: boolean;
  isHidden?: boolean;
}

function buildSyllabusStructure(posts: Post[]): SyllabusItem[] {
  // subject → chapter → topic → [posts]
  type TopicMap   = Map<string, Post[]>;
  type ChapterMap = Map<string, TopicMap>;
  type SubjectMap = Map<string, ChapterMap>;

  const subjectMap: SubjectMap = new Map();

  for (const post of posts) {
    const subject  = post.subject  || 'Uncategorized';
    const chapters = post.chapters?.length ? post.chapters : ['_none'];
    const topics   = post.topics?.length   ? post.topics   : ['_none'];

    if (!subjectMap.has(subject)) subjectMap.set(subject, new Map());
    const chapterMap = subjectMap.get(subject)!;

    for (const chapter of chapters) {
      if (!chapterMap.has(chapter)) chapterMap.set(chapter, new Map());
      const topicMap = chapterMap.get(chapter)!;

      for (const topic of topics) {
        if (!topicMap.has(topic)) topicMap.set(topic, []);
        // avoid duplicating a post under the same topic
        const existing = topicMap.get(topic)!;
        if (!existing.find((p) => p.id === post.id)) existing.push(post);
      }
    }
  }

  const structure: SyllabusItem[] = [];
  let si = 0;

  for (const [subject, chapterMap] of subjectMap) {
    const subjectId = `s${si++}`;
    const subjectItem: SyllabusItem = {
      id: subjectId,
      title: subject,
      slug: subject.toLowerCase().replace(/\s+/g, '-'),
      level: 'subject',
      children: [],
    };

    let ci = 0;
    for (const [chapter, topicMap] of chapterMap) {
      const chapterId = `${subjectId}c${ci++}`;
      const chapterItem: SyllabusItem = {
        id: chapterId,
        title: chapter === '_none' ? 'General' : chapter,
        slug: chapter.toLowerCase().replace(/\s+/g, '-'),
        level: 'chapter',
        children: [],
      };

      let ti = 0;
      for (const [topic, posts] of topicMap) {
        const topicId = `${chapterId}t${ti++}`;
        const topicItem: SyllabusItem = {
          id: topicId,
          title: topic === '_none' ? 'General' : topic,
          slug: topic.toLowerCase().replace(/\s+/g, '-'),
          level: 'topic',
          children: posts.map((p, pi) => ({
            id: `${topicId}p${pi}`,
            title: p.title,
            slug: p.slug,
            category: p.category,
            level: 'concept' as const,
            postId: p.id,
            description: p.description,
            year: p.year,
            tags: p.tags,
            subject: p.subject,
          })),
        };

        if (topicItem.children!.length > 0) {
          chapterItem.children!.push(topicItem);
        }
      }

      if (chapterItem.children!.length > 0) {
        subjectItem.children!.push(chapterItem);
      }
    }

    structure.push(subjectItem);
  }

  return structure;
}

// ─── static content rendered into initial HTML ───────────────────────────────

function StaticSyllabusContent({ structure }: { structure: SyllabusItem[] }) {
  return (
    <div className="mt-10 space-y-10">
      {structure.map((subject) => (
        <section key={subject.id} aria-labelledby={`subject-${subject.id}`}>
          {/* h2 — subject */}
          <h2
            id={`subject-${subject.id}`}
            className="text-2xl font-bold text-purple-800 mb-4 flex items-center gap-2"
          >
            <span aria-hidden="true">📚</span> {subject.title}
          </h2>

          {subject.children?.map((chapter) => (
            <section key={chapter.id} aria-labelledby={`chapter-${chapter.id}`} className="mb-6 ml-4">
              {/* h3 — chapter */}
              <h3
                id={`chapter-${chapter.id}`}
                className="text-lg font-semibold text-blue-800 mb-3 flex items-center gap-2"
              >
                <span aria-hidden="true">📖</span> {chapter.title}
              </h3>

              {chapter.children?.map((topic) => (
                <section key={topic.id} aria-labelledby={`topic-${topic.id}`} className="mb-4 ml-4">
                  {/* h4 — topic */}
                  <h4
                    id={`topic-${topic.id}`}
                    className="text-base font-semibold text-green-800 mb-2 flex items-center gap-2"
                  >
                    <span aria-hidden="true">📝</span> {topic.title}
                  </h4>

                  <ul className="ml-4 space-y-1">
                    {topic.children?.map((concept) => (
                      <li key={concept.id} className="text-sm text-gray-700 flex items-start gap-2">
                        <span aria-hidden="true" className="mt-0.5">💡</span>
                        {concept.postId ? (
                          <a
                            href={`/${concept.category ?? 'topic'}/${concept.slug}`}
                            className="text-orange-700 hover:text-orange-900 hover:underline"
                          >
                            {concept.title}
                            {concept.year && (
                              <span className="ml-2 text-xs text-red-600">({concept.year})</span>
                            )}
                          </a>
                        ) : (
                          <span>{concept.title}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </section>
          ))}
        </section>
      ))}
    </div>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default async function SyllabusPage() {
  const allPosts = await getPublicPosts();
  const syllabusPosts = allPosts.filter((p) => p.isSyllabus);
  const structure = buildSyllabusStructure(syllabusPosts as Post[]);

  const totalSubjects = structure.length;
  const totalChapters = structure.reduce((a, s) => a + (s.children?.length ?? 0), 0);
  const totalTopics   = structure.reduce((a, s) =>
    a + (s.children?.reduce((b, c) => b + (c.children?.length ?? 0), 0) ?? 0), 0);
  const totalConcepts = structure.reduce((a, s) =>
    a + (s.children?.reduce((b, c) =>
      b + (c.children?.reduce((d, t) => d + (t.children?.length ?? 0), 0) ?? 0), 0) ?? 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">

      {/* ── Hero — h1 always in initial HTML ── */}
      <section className="bg-gradient-to-r from-purple-600 via-pink-600 to-pink-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-3">
            <BookOpen className="w-10 h-10" aria-hidden="true" />
            <h1 className="text-4xl font-bold">Syllabus Hierarchy</h1>
          </div>
          <p className="text-xl text-pink-100">
            Organised by Subject → Chapter → Topic → Concept
          </p>
        </div>
      </section>

      {/* ── Legend ── */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-wrap items-center gap-4 text-sm" role="list" aria-label="Hierarchy levels">
            <span className="font-semibold text-gray-700">Hierarchy Levels:</span>
            {[
              { icon: '📚', label: 'Subject',  color: 'text-purple-700' },
              { icon: '📖', label: 'Chapter',  color: 'text-blue-700'   },
              { icon: '📝', label: 'Topic',    color: 'text-green-700'  },
              { icon: '💡', label: 'Concept',  color: 'text-orange-700' },
            ].map(({ icon, label, color }) => (
              <div key={label} className="flex items-center gap-1" role="listitem">
                <span aria-hidden="true">{icon}</span>
                <span className={color}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Stats strip — SSR, always visible ── */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { icon: '📚', label: 'Subjects',  value: totalSubjects,  color: 'purple' },
              { icon: '📖', label: 'Chapters',  value: totalChapters,  color: 'blue'   },
              { icon: '📝', label: 'Topics',    value: totalTopics,    color: 'green'  },
              { icon: '💡', label: 'Concepts',  value: totalConcepts,  color: 'orange' },
            ].map(({ icon, label, value, color }) => (
              <div key={label} className={`bg-${color}-50 rounded-lg py-3 px-4`}>
                <dt className="text-2xl mb-1" aria-hidden="true">{icon}</dt>
                <dd className={`text-2xl font-bold text-${color}-700`}>{value}</dd>
                <dd className={`text-sm text-${color}-600`}>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── Interactive shell (sidebar + detail panel) ── */}
      <div className="container mx-auto px-4 py-8">
        <SyllabusClient structure={structure} />
      </div>

      {/* ── Static full syllabus listing — always in initial HTML for crawlers ── */}
      <div className="container mx-auto px-4 pb-16">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Complete Syllabus Listing
          </h2>
          <p className="text-gray-600 mb-6 text-sm">
            Every topic and concept available on Phyziks.space, organised by subject and chapter.
          </p>
          <StaticSyllabusContent structure={structure} />
        </div>
      </div>

    </div>
  );
}
