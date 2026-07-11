import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  increment,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: "published" | "draft";
  authorId: string;
  authorName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  publishedAt: Timestamp | null;
  likes?: number;
}

const COLLECTION = "posts";

// ─── READ ─────────────────────────────────────────────────────────────────────

export async function getPosts(
  status: "published" | "draft" | "all" = "published",
  authorId?: string
): Promise<Post[]> {
  const col = collection(db, COLLECTION);
  let q;
  if (status === "all") {
    if (authorId) {
      q = query(col, where("authorId", "==", authorId));
    } else {
      q = query(col);
    }
    const snap = await getDocs(q);
    const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Post));
    return docs.sort((a, b) => {
      const timeA = a.createdAt?.toMillis() ?? 0;
      const timeB = b.createdAt?.toMillis() ?? 0;
      return timeB - timeA;
    });
  } else {
    q = query(
      col,
      where("status", "==", status),
      orderBy("publishedAt", "desc")
    );
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Post));
}

export async function getPostBySlug(slug: string, requirePublished = false): Promise<Post | null> {
  const col = collection(db, COLLECTION);
  // When requirePublished=true, include status filter so Firestore rules
  // can validate that anonymous users only receive published documents.
  const q = requirePublished
    ? query(col, where("slug", "==", slug), where("status", "==", "published"))
    : query(col, where("slug", "==", slug));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  const post = { id: d.id, ...d.data() } as Post;
  // Extra safety check in code
  if (requirePublished && post.status !== "published") return null;
  return post;
}

export async function getPostById(id: string): Promise<Post | null> {
  const ref = doc(db, COLLECTION, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Post;
}

// ─── CREATE ───────────────────────────────────────────────────────────────────

export async function createPost(
  data: Omit<Post, "id" | "createdAt" | "updatedAt" | "publishedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    publishedAt: data.status === "published" ? serverTimestamp() : null,
  });
  return ref.id;
}

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export async function updatePost(
  id: string,
  data: Partial<Omit<Post, "id" | "createdAt">>
): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  const current = await getDoc(ref);
  const wasPublished = current.data()?.status === "published";
  const nowPublishing = data.status === "published" && !wasPublished;

  await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp(),
    ...(nowPublishing ? { publishedAt: serverTimestamp() } : {}),
  });
}

export async function incrementPostLikes(id: string): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  await updateDoc(ref, {
    likes: increment(1)
  });
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

export async function deletePost(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
