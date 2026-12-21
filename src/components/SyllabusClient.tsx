'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getPostUrl } from '@/lib/utils';
import {
  ChevronRight,
  ChevronDown,
  FileText,
  Menu,
  X,
  BookOpen,
  Search,
  Calendar,
  Tag as TagIcon,
} from 'lucide-react';

export interface SyllabusItem {
  id: string;
  title: string;
  slug: string;
  level: 'subject' | 'chapter' | 'topic' | 'concept';
  children?: SyllabusItem[];
  postId?: string;
  description?: string;
  year?: number;
  tags?: string[];
  subject?: string;
  category?: string;
}

interface Props {
  structure: SyllabusItem[];
}

function getLevelColor(level: string) {
  switch (level) {
    case 'subject': return 'text-purple-700 bg-purple-50';
    case 'chapter':  return 'text-blue-700 bg-blue-50';
    case 'topic':    return 'text-green-700 bg-green-50';
    case 'concept':  return 'text-orange-700 bg-orange-50';
    default:         return 'text-gray-700 bg-gray-50';
  }
}

function getLevelIcon(level: string) {
  switch (level) {
    case 'subject': return '📚';
    case 'chapter':  return '📖';
    case 'topic':    return '📝';
    case 'concept':  return '💡';
    default:         return '📄';
  }
}

function filterItems(items: SyllabusItem[], q: string): SyllabusItem[] {
  if (!q) return items;
  const lower = q.toLowerCase();
  return items
    .map((item) => {
      const matches =
        item.title.toLowerCase().includes(lower) ||
        item.description?.toLowerCase().includes(lower) ||
        item.tags?.some((t) => t.toLowerCase().includes(lower)) ||
        item.year?.toString().includes(q);

      const filteredChildren = item.children
        ? filterItems(item.children, q)
        : undefined;

      if (filteredChildren && filteredChildren.length > 0) {
        return { ...item, children: filteredChildren };
      }
      return matches ? item : null;
    })
    .filter((i): i is SyllabusItem => i !== null);
}

function findItem(items: SyllabusItem[], id: string): SyllabusItem | null {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findItem(item.children, id);
      if (found) return found;
    }
  }
  return null;
}

function collectExpandableIds(items: SyllabusItem[], out: Set<string>) {
  for (const item of items) {
    if (item.children && item.children.length > 0) {
      out.add(item.id);
      collectExpandableIds(item.children, out);
    }
  }
}

function getSyllabusItemUrl(item: SyllabusItem): string {
  return getPostUrl({
    id: item.postId ?? item.id,
    slug: item.slug,
    category: item.category ?? 'topic',
  });
}

export default function SyllabusClient({ structure }: Props) {
  // Auto-expand the first subject on mount
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(structure.length > 0 ? [structure[0].id] : []),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');

  // When search changes, expand everything that matches
  useEffect(() => {
    if (!search) return;
    const filtered = filterItems(structure, search);
    const ids = new Set<string>();
    collectExpandableIds(filtered, ids);
    setExpanded(ids);
  }, [search, structure]);

  const toggle = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const select = useCallback((item: SyllabusItem) => {
    setSelectedId(item.id);
    if (item.children?.length) toggle(item.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, [toggle]);

  const displayed = filterItems(structure, search);
  const selectedItem = selectedId ? findItem(structure, selectedId) : null;

  // ── sidebar tree ────────────────────────────────────────────────────────────
  function TreeItem({ item, depth = 0 }: { item: SyllabusItem; depth?: number }) {
    const hasChildren = !!item.children?.length;
    const isExpanded = expanded.has(item.id);
    const isSelected = selectedId === item.id;

    return (
      <div>
        <div
          role="button"
          tabIndex={0}
          aria-expanded={hasChildren ? isExpanded : undefined}
          className={`flex items-center gap-2 py-2.5 px-3 rounded-md cursor-pointer transition-all select-none
            ${isSelected ? 'bg-pink-100 text-pink-900 font-medium shadow-sm' : 'hover:bg-gray-50 text-gray-700'}`}
          style={{ paddingLeft: `${depth * 16 + 12}px` }}
          onClick={() => select(item)}
          onKeyDown={(e) => e.key === 'Enter' && select(item)}
        >
          {hasChildren && (
            <span className="flex-shrink-0">
              {isExpanded
                ? <ChevronDown className="w-4 h-4" />
                : <ChevronRight className="w-4 h-4" />}
            </span>
          )}
          <span className="text-base">{getLevelIcon(item.level)}</span>
          {!hasChildren && item.postId && (
            <FileText className="w-4 h-4 flex-shrink-0 text-gray-400" />
          )}
          <span className={`flex-1 text-sm
            ${item.level === 'subject' ? 'font-bold text-base' : ''}
            ${item.level === 'chapter' ? 'font-semibold' : ''}`}>
            {item.title}
          </span>
          {item.year && (
            <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-700 rounded-full">
              <Calendar className="w-3 h-3" />{item.year}
            </span>
          )}
          {item.tags && item.tags.length > 0 && (
            <span className="flex items-center gap-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
              <TagIcon className="w-3 h-3" />{item.tags.length}
            </span>
          )}
          {item.postId && (
            <Link
              href={getSyllabusItemUrl(item)}
              className="text-pink-600 hover:text-pink-700 p-1 hover:bg-pink-50 rounded"
              onClick={(e) => e.stopPropagation()}
              title="View post"
              aria-label={`Open ${item.title}`}
            >
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div className="mt-1">
            {item.children!.map((child) => (
              <TreeItem key={child.id} item={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── detail panel ────────────────────────────────────────────────────────────
  function DetailPanel() {
    if (!selectedItem) {
      return (
        <div className="text-center py-16">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome to Syllabus Hierarchy
          </h2>
          <p className="text-gray-600 mb-6">
            Select any item from the sidebar to explore the content.
          </p>
          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mt-8">
            {[
              { icon: '📚', label: 'Subjects',  color: 'purple', count: structure.length },
              { icon: '📖', label: 'Chapters',  color: 'blue',
                count: structure.reduce((a, s) => a + (s.children?.length ?? 0), 0) },
              { icon: '📝', label: 'Topics',    color: 'green',
                count: structure.reduce((a, s) =>
                  a + (s.children?.reduce((b, c) => b + (c.children?.length ?? 0), 0) ?? 0), 0) },
              { icon: '💡', label: 'Concepts',  color: 'orange',
                count: structure.reduce((a, s) =>
                  a + (s.children?.reduce((b, c) =>
                    b + (c.children?.reduce((d, t) => d + (t.children?.length ?? 0), 0) ?? 0), 0) ?? 0), 0) },
            ].map(({ icon, label, color, count }) => (
              <div key={label} className={`bg-${color}-50 p-4 rounded-lg`}>
                <div className="text-3xl mb-2">{icon}</div>
                <div className={`text-2xl font-bold text-${color}-700`}>{count}</div>
                <div className={`text-sm text-${color}-600`}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${getLevelColor(selectedItem.level)}`}>
            {getLevelIcon(selectedItem.level)} {selectedItem.level.toUpperCase()}
          </span>
          {selectedItem.year && (
            <span className="flex items-center gap-1 px-3 py-1 text-sm font-semibold bg-red-100 text-red-700 rounded-full">
              <Calendar className="w-4 h-4" />Year: {selectedItem.year}
            </span>
          )}
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-4">{selectedItem.title}</h2>

        {selectedItem.description && (
          <p className="text-lg text-gray-600 mb-6">{selectedItem.description}</p>
        )}

        {selectedItem.tags && selectedItem.tags.length > 0 && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <TagIcon className="w-4 h-4 text-gray-400" aria-hidden="true" />
            {selectedItem.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {selectedItem.children && selectedItem.children.length > 0 && (
          <section aria-label={`Children of ${selectedItem.title}`}>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              {selectedItem.level === 'subject' ? 'Chapters' :
               selectedItem.level === 'chapter' ? 'Topics' :
               selectedItem.level === 'topic'   ? 'Concepts' : 'Contents'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedItem.children.map((child) => (
                <div
                  key={child.id}
                  role="button"
                  tabIndex={0}
                  className="border border-gray-200 rounded-lg p-4 hover:border-pink-300 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => { setSelectedId(child.id); if (child.children) toggle(child.id); }}
                  onKeyDown={(e) => e.key === 'Enter' && (setSelectedId(child.id), child.children && toggle(child.id))}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{getLevelIcon(child.level)}</span>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                        {child.title}
                        {child.year && (
                          <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">
                            {child.year}
                          </span>
                        )}
                      </h4>
                      {child.description && (
                        <p className="text-sm text-gray-600 mb-2">{child.description}</p>
                      )}
                      {child.tags && child.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {child.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                      {child.postId && (
                        <Link
                          href={getSyllabusItemUrl(child)}
                          className="text-sm text-pink-600 hover:underline inline-block"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View detailed notes →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {selectedItem.postId && (
          <div className="mt-6">
            <Link
              href={getSyllabusItemUrl(selectedItem)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
            >
              <BookOpen className="w-5 h-5" />
              View Complete Notes
            </Link>
          </div>
        )}
      </div>
    );
  }

  // ── render ───────────────────────────────────────────────────────────────────
  return (
    <div className="flex gap-8">
      {/* ── Sidebar ── */}
      <aside
        aria-label="Syllabus navigation"
        className={`${sidebarOpen ? 'fixed inset-0 z-40' : 'hidden'} lg:relative lg:block lg:w-96 flex-shrink-0`}
      >
        <div className={`${sidebarOpen ? '' : 'lg:block'} h-full lg:h-auto`}>
          <div className="bg-white rounded-lg shadow-md p-4 lg:sticky lg:top-4 h-screen lg:h-auto overflow-y-auto">

            {/* Mobile close */}
            <button
              className="lg:hidden mb-3 p-2 rounded hover:bg-gray-100"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Search */}
            <div className="mb-4 relative">
              <input
                type="search"
                placeholder="Search syllabus…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 text-sm"
                aria-label="Search syllabus"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" aria-hidden="true" />
            </div>

            <div className="border-t pt-4">
              <p className="font-semibold text-gray-900 mb-3 px-3 flex items-center gap-2 text-sm">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                Syllabus Structure
              </p>
              {displayed.length === 0 ? (
                <p className="text-center py-8 text-gray-500 text-sm">
                  {search ? 'No results found' : 'No syllabus content yet'}
                </p>
              ) : (
                <nav aria-label="Syllabus tree" className="space-y-1">
                  {displayed.map((item) => (
                    <TreeItem key={item.id} item={item} />
                  ))}
                </nav>
              )}
            </div>
          </div>
        </div>

        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 lg:hidden -z-10"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </aside>

      {/* ── Main panel ── */}
      <main className="flex-1 min-w-0">
        {/* Mobile sidebar trigger */}
        <button
          className="lg:hidden mb-4 flex items-center gap-2 px-4 py-2 bg-pink-600 text-white rounded-lg text-sm"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open syllabus navigation"
        >
          <Menu className="w-4 h-4" />
          Browse Syllabus
        </button>

        <div className="bg-white rounded-lg shadow-md p-8">
          <DetailPanel />
        </div>

        {/* ── AdSense slot ── */}
        {/* <div className="mt-8 bg-white rounded-lg p-8 text-center text-gray-400 border-2 border-dashed border-gray-300">
          <p className="text-sm">Advertisement</p>
        </div> */}

        {/* ── Info box (always-visible static content for crawlers) ── */}
        <aside
          className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-purple-500 p-6 rounded-r-lg"
          aria-label="Hierarchy explanation"
        >
          <h2 className="font-semibold text-purple-900 mb-2 text-lg">
            Hierarchical Organisation
          </h2>
          <p className="text-purple-800 text-sm mb-3">
            All syllabus content is organised in a four-level hierarchy for easy navigation:
          </p>
          <ul className="space-y-2 text-sm list-none">
            <li className="flex items-center gap-2 text-purple-700">
              <span aria-hidden="true">📚</span>
              <strong>Subject</strong> — the main subject area (e.g., Physics, Chemistry)
            </li>
            <li className="flex items-center gap-2 text-blue-700">
              <span aria-hidden="true">📖</span>
              <strong>Chapter</strong> — major divisions within a subject
            </li>
            <li className="flex items-center gap-2 text-green-700">
              <span aria-hidden="true">📝</span>
              <strong>Topic</strong> — specific topics within chapters
            </li>
            <li className="flex items-center gap-2 text-orange-700">
              <span aria-hidden="true">💡</span>
              <strong>Concept</strong> — individual concepts and lessons
            </li>
          </ul>
        </aside>
      </main>
    </div>
  );
}
