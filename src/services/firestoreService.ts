import {

  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  increment,
  onSnapshot,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import type { FirebaseApp } from 'firebase/app';
import type {

  UserProfile,
  UserSettings,
  Conversation,
  Message,
  Document as FSDocument,
} from '../types/firestore';

class FirestoreService {
  private db: Firestore | null = null;
  private sanitizeData<T>(data: T): T {
    const sanitized: Record<string, unknown> = {};
    Object.entries(data as Record<string, unknown>).forEach(([key, value]) => {
      if (value !== undefined) {
        sanitized[key] = value;
      }
    });
    return sanitized as T;
  }
  initialize(firebaseApp: FirebaseApp): void {
    if (!this.db) {
      this.db = getFirestore(firebaseApp);
    }
  }
  private getDb(): Firestore {
    if (!this.db) {
      throw new Error('Firestore not initialized. Call initialize() first.');
    }
    return this.db;
  }
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  }
  async createUserProfile(
    uid: string,
    email: string,
    displayName: string
  ): Promise<void> {
    const db = this.getDb();
    const profile: UserProfile = {
      uid,
      email,
      displayName,
      avatar: null as any,
      bio: null as any,
      themePreference: 'auto',
      language: 'en',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      emailVerified: true,
    };
    await setDoc(doc(db, 'users', uid), profile);
  }
  async updateUserProfile(
    uid: string,
    updates: Partial<UserProfile>
  ): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Date.now(),
    });
  }
  async getUserSettings(uid: string): Promise<UserSettings> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'settings', 'preferences');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserSettings;
    }
    return {
      uid,
      notificationsEnabled: true,
      emailNotifications: true,
      aiModel: 'gpt-3.5',
      maxTokens: 2048,
      temperature: 0.7,
      responseFormat: 'detailed',
      autoSave: true,
      updatedAt: Date.now(),
    };
  }
  async updateUserSettings(
    uid: string,
    updates: Partial<UserSettings>
  ): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'settings', 'preferences');
    await setDoc(
      docRef,
      {
        ...updates,
        uid,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  }
  async getUserConversations(uid: string): Promise<Conversation[]> {
    const db = this.getDb();
    const q = query(
      collection(db, 'users', uid, 'conversations'),
      where('archived', '==', false),
      orderBy('updatedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as Conversation);
  }
  async getConversation(uid: string, conversationId: string): Promise<Conversation | null> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'conversations', conversationId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as Conversation;
    }
    return null;
  }
  async createConversation(
    uid: string,
    title: string,
    description?: string,
    topic?: string
  ): Promise<string> {
    const db = this.getDb();
    const now = Date.now();
    const conversation: Conversation = {
      id: '', 
      userId: uid,
      title,
      description,
      topic,
      messageCount: 0,
      createdAt: now,
      updatedAt: now,
      archived: false,
      pinned: false,
    };
    const docRef = await addDoc(
      collection(db, 'users', uid, 'conversations'),
      conversation
    );
    await updateDoc(docRef, { id: docRef.id });
    return docRef.id;
  }
  async updateConversation(
    uid: string,
    conversationId: string,
    updates: Partial<Conversation>
  ): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'conversations', conversationId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Date.now(),
    });
  }
  async deleteConversation(uid: string, conversationId: string): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'conversations', conversationId);
    await deleteDoc(docRef);
  }
  async archiveConversation(uid: string, conversationId: string): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'conversations', conversationId);
    await updateDoc(docRef, {
      archived: true,
      updatedAt: Date.now(),
    });
  }
  async togglePinConversation(uid: string, conversationId: string, pinned: boolean): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'conversations', conversationId);
    await updateDoc(docRef, {
      pinned,
      updatedAt: Date.now(),
    });
  }
  async getMessages(uid: string, conversationId: string): Promise<Message[]> {
    const db = this.getDb();
    const q = query(
      collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as Message);
  }
  async addMessage(
    uid: string,
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    sources?: string[],
    metadata?: Record<string, unknown>
  ): Promise<string> {
    const db = this.getDb();
    const now = Date.now();
    const message: Message = {
      id: '', 
      conversationId,
      userId: uid,
      role,
      content,
      createdAt: now,
      edited: false,
      sources,
      metadata,
    };
    const docRef = await addDoc(
      collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
      message
    );
    await updateDoc(docRef, { id: docRef.id });
    const conversationRef = doc(db, 'users', uid, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      messageCount: increment(1),
      lastMessagePreview: content.substring(0, 100),
      updatedAt: now,
    });
    return docRef.id;
  }
  async updateMessage(
    uid: string,
    conversationId: string,
    messageId: string,
    content: string
  ): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'conversations', conversationId, 'messages', messageId);
    await updateDoc(docRef, {
      content,
      edited: true,
      editedAt: Date.now(),
    });
  }
  async deleteMessage(
    uid: string,
    conversationId: string,
    messageId: string
  ): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'conversations', conversationId, 'messages', messageId);
    await deleteDoc(docRef);
    const conversationRef = doc(db, 'users', uid, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      messageCount: increment(-1),
    });
  }
  async getUserDocuments(uid: string): Promise<FSDocument[]> {
    const db = this.getDb();
    const q = query(
      collection(db, 'users', uid, 'documents'),
      orderBy('uploadedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as FSDocument);
  }
  async addDocument(
    uid: string,
    options: {
      name: string;
      size: number;
      type: string;
      tags?: string[];
      storagePath?: string;
      backendDocId?: string;
      downloadUrl?: string;
      totalPages?: number;
      totalChunks?: number;
      uploading?: boolean;
      uploadError?: string | null;
      needsSync?: boolean;
    }
  ): Promise<string> {
    const db = this.getDb();
    const now = Date.now();
    const document: FSDocument = {
      id: '', 
      userId: uid,
      name: options.name,
      size: options.size,
      type: options.type,
      uploadedAt: now,
      indexed: false,
      tags: options.tags,
      storagePath: options.storagePath,
      backendDocId: options.backendDocId,
      syncedAt: options.backendDocId ? now : undefined,
      needsSync: options.needsSync ?? !options.backendDocId,
      uploading: options.uploading ?? !options.storagePath,
      uploadError: options.uploadError,
      totalPages: options.totalPages,
      totalChunks: options.totalChunks,
      downloadUrl: options.downloadUrl,
    };
    const docRef = await addDoc(
      collection(db, 'users', uid, 'documents'),
      this.sanitizeData(document)
    );
    await updateDoc(docRef, { id: docRef.id });
    return docRef.id;
  }
  async markDocumentIndexed(uid: string, documentId: string): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'documents', documentId);
    await updateDoc(docRef, {
      indexed: true,
      indexedAt: Date.now(),
    });
  }
  async updateDocument(
    uid: string,
    documentId: string,
    updates: Partial<FSDocument>
  ): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'documents', documentId);
    await updateDoc(docRef, this.sanitizeData(updates as Record<string, unknown>));
  }
  async deleteDocument(uid: string, documentId: string): Promise<void> {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'documents', documentId);
    await deleteDoc(docRef);
  }
  onUserDocuments(
    uid: string,
    callback: (documents: FSDocument[]) => void
  ): Unsubscribe {
    const db = this.getDb();
    const q = query(
      collection(db, 'users', uid, 'documents'),
      orderBy('uploadedAt', 'desc')
    );
    return onSnapshot(q, (querySnapshot) => {
      const documents = querySnapshot.docs.map((docItem) => docItem.data() as FSDocument);
      callback(documents);
    });
  }
  onUserConversations(
    uid: string,
    callback: (conversations: Conversation[]) => void
  ): Unsubscribe {
    const db = this.getDb();
    const q = query(
      collection(db, 'users', uid, 'conversations'),
      where('archived', '==', false),
      orderBy('updatedAt', 'desc')
    );
    return onSnapshot(q, (querySnapshot) => {
      const conversations = querySnapshot.docs.map((doc) => doc.data() as Conversation);
      callback(conversations);
    });
  }
  onConversationMessages(
    uid: string,
    conversationId: string,
    callback: (messages: Message[]) => void
  ): Unsubscribe {
    const db = this.getDb();
    const q = query(
      collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    return onSnapshot(q, (querySnapshot) => {
      const messages = querySnapshot.docs.map((doc) => doc.data() as Message);
      callback(messages);
    });
  }
  onUserProfile(uid: string, callback: (profile: UserProfile | null) => void): Unsubscribe {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as UserProfile);
      } else {
        callback(null);
      }
    });
  }
  onUserSettings(uid: string, callback: (settings: UserSettings) => void): Unsubscribe {
    const db = this.getDb();
    const docRef = doc(db, 'users', uid, 'settings', 'preferences');
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as UserSettings);
      } else {
        callback({
          uid,
          notificationsEnabled: true,
          emailNotifications: true,
          aiModel: 'gpt-3.5',
          maxTokens: 2048,
          temperature: 0.7,
          responseFormat: 'detailed',
          autoSave: true,
          updatedAt: Date.now(),
        });
      }
    });
  }
}

export default new FirestoreService();
