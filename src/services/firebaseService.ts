import {

  initializeApp,
  type FirebaseApp,
} from 'firebase/app';
import {

  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  applyActionCode,
  confirmPasswordReset,
  type Auth,
  type User,
} from 'firebase/auth';
import firestoreService from './firestoreService';

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

class FirebaseService {
  private app: FirebaseApp | null = null;
  private auth: Auth | null = null;
  initialize(): void {
    if (this.app) return;
    const config: FirebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,

      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,

      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,

      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,

      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,

      appId: import.meta.env.VITE_FIREBASE_APP_ID,

    };
    this.app = initializeApp(config);
    this.auth = getAuth(this.app);
    firestoreService.initialize(this.app);
  }
  getAppInstance(): FirebaseApp {
    if (!this.app) {
      this.initialize();
    }
    return this.app!;
  }
  getAuth(): Auth {
    if (!this.auth) {
      this.initialize();
    }
    return this.auth!;
  }
  async register(email: string, password: string, displayName: string): Promise<User> {
    const auth = this.getAuth();
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(userCredential.user, { displayName });
    }
    await sendEmailVerification(userCredential.user);
    return userCredential.user;
  }
  async login(email: string, password: string): Promise<User> {
    const auth = this.getAuth();
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  }
  async logout(): Promise<void> {
    const auth = this.getAuth();
    await signOut(auth);
  }
  async sendPasswordReset(email: string): Promise<void> {
    const auth = this.getAuth();
    await sendPasswordResetEmail(auth, email);
  }
  async sendVerificationEmail(user: User): Promise<void> {
    await sendEmailVerification(user);
  }
  async verifyEmail(oobCode: string): Promise<void> {
    const auth = this.getAuth();
    await applyActionCode(auth, oobCode);
  }
  async resetPassword(oobCode: string, newPassword: string): Promise<void> {
    const auth = this.getAuth();
    await confirmPasswordReset(auth, oobCode, newPassword);
  }
  async getIdToken(user: User, forceRefresh: boolean = false): Promise<string> {
    return await user.getIdToken(forceRefresh);
  }
  getCurrentUser(): User | null {
    const auth = this.getAuth();
    return auth.currentUser;
  }
  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    const auth = this.getAuth();
    return auth.onAuthStateChanged(callback);
  }
}

export const firebaseService = new FirebaseService();
