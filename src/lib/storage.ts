// src/lib/storage.ts
import fs from 'fs';
import path from 'path';
import { revalidatePath, revalidateTag } from 'next/cache';
import { Post, Comment } from '@/types';
import { readPostsFromGitHub, writePostsToGitHub } from './github-storage';

export const POSTS_CACHE_TAG = 'posts';

const DATA_DIR = path.join(process.cwd(), 'data');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');

export interface PostWriteStatus {
  savedLocally: boolean;
  syncedToGitHub: boolean;
}

// Ensure data directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function revalidatePosts() {
  revalidateTag(POSTS_CACHE_TAG);
  revalidatePath('/', 'layout');
}

// Development reads local data; deployed environments use GitHub when configured.
export async function readPosts(): Promise<Post[]> {
  if (process.env.NODE_ENV !== 'development' && process.env.GITHUB_TOKEN) {
    const githubPosts = await readPostsFromGitHub();
    if (githubPosts !== null) return githubPosts;
  }

  // Fallback to local file
  ensureDataDir();
  if (!fs.existsSync(POSTS_FILE)) return [];
  return JSON.parse(fs.readFileSync(POSTS_FILE, 'utf-8'));
}

// Development uses the local file first, then syncs the same dataset to GitHub.
export async function writePosts(posts: Post[]): Promise<PostWriteStatus> {
  if (process.env.NODE_ENV === 'development') {
    ensureDataDir();
    fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2));
    revalidatePosts();

    if (!process.env.GITHUB_TOKEN) {
      console.log('Saved posts locally; GitHub sync is not configured');
      return { savedLocally: true, syncedToGitHub: false };
    }

    const success = await writePostsToGitHub(posts);
    if (!success) {
      console.warn('Posts saved locally, but GitHub sync failed');
      return { savedLocally: true, syncedToGitHub: false };
    }

    console.log('Successfully synced posts to GitHub');
    revalidatePosts();
    return { savedLocally: true, syncedToGitHub: true };
  }

  if (process.env.GITHUB_TOKEN) {
    const success = await writePostsToGitHub(posts);
    if (!success) {
      throw new Error('Could not save posts to GitHub. Check the server logs and token permissions.');
    }

    revalidatePosts();
    return { savedLocally: false, syncedToGitHub: true };
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Post storage is not configured for production. Configure GitHub credentials.');
  }

  ensureDataDir();
  fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2));
  console.log('Saved posts to local file');
  revalidatePosts();
  return { savedLocally: true, syncedToGitHub: false };
}

// Read comments from file
export function readComments(): Comment[] {
  ensureDataDir();
  if (!fs.existsSync(COMMENTS_FILE)) {
    fs.writeFileSync(COMMENTS_FILE, JSON.stringify([]));
    return [];
  }
  const data = fs.readFileSync(COMMENTS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write comments to file
export function writeComments(comments: Comment[]): void {
  ensureDataDir();
  fs.writeFileSync(COMMENTS_FILE, JSON.stringify(comments, null, 2));
}

// Generate unique ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
