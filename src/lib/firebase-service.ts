/**
 * firebase-service.ts
 * ───────────────────
 * Single data-access layer for all Firestore operations.
 * No component should import from firebase/firestore directly.
 */

import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
  serverTimestamp,
  getDocs,
  limit,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";

/* ──────────────────────────────────────────────────────────────
   Types
   ────────────────────────────────────────────────────────────── */

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  allergies: string[];
  allergySeverity: string;
  dietaryPreference: string;
  preferredDeliveryMethod: string;
  createdAt: string;
}

export interface ItineraryLeg {
  id: string;
  type: "flight" | "hotel" | "train";
  title: string;
  from: string;
  to: string;
  departDate: string;
  departTime: string;
  arriveDate?: string;
  arriveTime?: string;
  createdAt: string;
}

export interface MatchedMeal {
  id: number;
  name: string;
  brand: string;
  desc: string;
  price: string;
  tags: string[];
  cal: number;
  protein: number;
  match: number;
  kitchenVerified: boolean;
  suggestedTime: string;
  allergenSafe: boolean;
}

export interface ScheduledMeal {
  time: string;
  title: string;
  place: string;
  venue: string;
  legType: "flight" | "hotel" | "train";
  status: "delivered" | "in-transit" | "scheduled";
  tag: string;
  price: number;
}

export interface AnalysisResult {
  safetyScore: number;
  matchedMeals: MatchedMeal[];
  scheduledMeals: ScheduledMeal[];
  weeklyStats: Array<{ d: string; v: number }>;
  allergenScanCount: number;
  totalMealsDelivered: number;
  activeItineraries: number;
  lastProcessedAt: string;
}

/* ──────────────────────────────────────────────────────────────
   CUSTOM MEALS (user-defined)
   ────────────────────────────────────────────────────────────── */

export interface CustomMeal {
  id: string;
  name: string;
  brand: string;
  desc: string;
  price: string;
  tags: string[];
  cal: number;
  protein: number;
  allergens: string[];
  imageUrl?: string;
  createdAt: string;
  userId: string;
}

export interface Order {
  id: string;
  mealId: number;
  mealName: string;
  mealTags: string[];
  mealPrice: number;
  legId?: string;
  deliveryVenue: string;
  deliveryTime: string;
  status: "scheduled" | "in-transit" | "delivered";
  deliveryMethod: string;
  createdAt: string;
  userId: string;
  allergyInfo: string[];
  safetyPassportId: string;
}

export interface Message {
  id: string;
  from: string;
  type: "hotel" | "kitchen" | "system" | "driver";
  text: string;
  time: string;
  conversationId: string;
  isUser: boolean;
  createdAt: string;
}

/* ──────────────────────────────────────────────────────────────
   USER PROFILE
   ────────────────────────────────────────────────────────────── */

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function saveUserProfile(uid: string, profile: Partial<UserProfile>): Promise<void> {
  await setDoc(doc(db, "users", uid), { ...profile, uid }, { merge: true });
}

/* ──────────────────────────────────────────────────────────────
   ITINERARY LEGS
   ────────────────────────────────────────────────────────────── */

export function subscribeToLegs(
  uid: string,
  callback: (legs: ItineraryLeg[]) => void
) {
  const ref = collection(db, "itineraries", uid, "legs");
  const q = query(ref, orderBy("createdAt", "asc"));
  return onSnapshot(q, (snap) => {
    const legs: ItineraryLeg[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ItineraryLeg, "id">),
    }));
    callback(legs);
  });
}

export async function addLeg(
  uid: string,
  leg: Omit<ItineraryLeg, "id" | "createdAt">
): Promise<string> {
  const ref = collection(db, "itineraries", uid, "legs");
  const docRef = await addDoc(ref, {
    ...leg,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function deleteLeg(uid: string, legId: string): Promise<void> {
  await deleteDoc(doc(db, "itineraries", uid, "legs", legId));
}

export async function getLegs(uid: string): Promise<ItineraryLeg[]> {
  const ref = collection(db, "itineraries", uid, "legs");
  const q = query(ref, orderBy("createdAt", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<ItineraryLeg, "id">),
  }));
}

/* ──────────────────────────────────────────────────────────────
   ANALYSIS RESULTS
   ────────────────────────────────────────────────────────────── */

export async function getAnalysis(uid: string): Promise<AnalysisResult | null> {
  const snap = await getDoc(doc(db, "analysis", uid));
  if (!snap.exists()) return null;
  return snap.data() as AnalysisResult;
}

export async function saveAnalysis(uid: string, result: AnalysisResult): Promise<void> {
  await setDoc(doc(db, "analysis", uid), result);
}

export function subscribeToAnalysis(
  uid: string,
  callback: (result: AnalysisResult | null) => void
) {
  return onSnapshot(doc(db, "analysis", uid), (snap) => {
    if (!snap.exists()) {
      callback(null);
    } else {
      callback(snap.data() as AnalysisResult);
    }
  });
}

/* ──────────────────────────────────────────────────────────────
   ORDERS
   ────────────────────────────────────────────────────────────── */

export async function addOrder(uid: string, order: Omit<Order, "id">): Promise<string> {
  const ref = collection(db, "orders", uid, "items");
  const docRef = await addDoc(ref, order);
  return docRef.id;
}

export async function getOrders(uid: string): Promise<Order[]> {
  const ref = collection(db, "orders", uid, "items");
  const q = query(ref, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Order, "id">),
  }));
}

export function subscribeToOrders(
  uid: string,
  callback: (orders: Order[]) => void
) {
  const ref = collection(db, "orders", uid, "items");
  const q = query(ref, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const orders: Order[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, "id">),
    }));
    callback(orders);
  });
}

export async function updateOrderStatus(
  uid: string,
  orderId: string,
  status: Order["status"]
): Promise<void> {
  await updateDoc(doc(db, "orders", uid, "items", orderId), { status });
}

export async function getLatestOrder(uid: string): Promise<Order | null> {
  const ref = collection(db, "orders", uid, "items");
  const q = query(ref, orderBy("createdAt", "desc"), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...(d.data() as Omit<Order, "id">) };
}

/* ──────────────────────────────────────────────────────────────
   MESSAGES
   ────────────────────────────────────────────────────────────── */

export async function addMessage(uid: string, msg: Omit<Message, "id">): Promise<void> {
  const ref = collection(db, "messages", uid, "items");
  await addDoc(ref, msg);
}

export function subscribeToMessages(
  uid: string,
  callback: (messages: Message[]) => void
) {
  const ref = collection(db, "messages", uid, "items");
  const q = query(ref, orderBy("createdAt", "asc"));
  return onSnapshot(q, (snap) => {
    const messages: Message[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Message, "id">),
    }));
    callback(messages);
  });
}

export async function getMessages(uid: string): Promise<Message[]> {
  const ref = collection(db, "messages", uid, "items");
  const q = query(ref, orderBy("createdAt", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Message, "id">),
  }));
}

/**
 * Generates system messages when an order is placed.
 * Called from checkout after order is confirmed.
 */
export async function generateOrderMessages(
  uid: string,
  orders: Array<{ mealName: string; deliveryVenue: string; deliveryTime: string }>
): Promise<void> {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const systemMessages: Omit<Message, "id">[] = [
    {
      from: "SafeMeal Kitchen (LHR)",
      type: "kitchen",
      text: `Your ${orders[0]?.mealName ?? "meal"} is being prepped. Allergy isolation protocols active.`,
      time: timeStr,
      conversationId: "kitchen",
      isUser: false,
      createdAt: new Date(now.getTime()).toISOString(),
    },
    {
      from: "Global Operations Desk",
      type: "system",
      text: `Order confirmed. ${orders.length} meal(s) scheduled across your itinerary. Kitchen verification in progress.`,
      time: timeStr,
      conversationId: "system",
      isUser: false,
      createdAt: new Date(now.getTime() + 1000).toISOString(),
    },
  ];

  for (const msg of systemMessages) {
    await addMessage(uid, msg);
  }
}

/**
 * Generates a system message when a leg is added to the itinerary.
 */
export async function generateLegAddedMessage(
  uid: string,
  legType: string,
  title: string
): Promise<void> {
  const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  await addMessage(uid, {
    from: "Global Operations Desk",
    type: "system",
    text: `New ${legType} leg added: ${title}. Meal scheduling will update after analysis.`,
    time: timeStr,
    conversationId: "system",
    isUser: false,
    createdAt: new Date().toISOString(),
  });
}

/* ──────────────────────────────────────────────────────────────
   CUSTOM MEALS  (user-defined meals — realtime)
   ────────────────────────────────────────────────────────────── */

/**
 * Uploads a meal image to Firebase Storage and returns the download URL.
 * Path: mealImages/{uid}/{timestamp}-{filename}
 */
export async function uploadMealImage(uid: string, file: File): Promise<string> {
  const timestamp = Date.now();
  const safeFilename = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(storage, `mealImages/${uid}/${timestamp}-${safeFilename}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

export async function addCustomMeal(
  uid: string,
  meal: Omit<CustomMeal, "id" | "createdAt" | "userId">
): Promise<string> {
  const colRef = collection(db, "customMeals", uid, "items");
  // Strip undefined imageUrl to keep Firestore clean
  const data: Record<string, unknown> = {
    ...meal,
    userId: uid,
    createdAt: new Date().toISOString(),
  };
  if (!data.imageUrl) delete data.imageUrl;
  const docRef = await addDoc(colRef, data);
  return docRef.id;
}

export async function deleteCustomMeal(uid: string, mealId: string): Promise<void> {
  await deleteDoc(doc(db, "customMeals", uid, "items", mealId));
}

export function subscribeToCustomMeals(
  uid: string,
  callback: (meals: CustomMeal[]) => void
) {
  const ref = collection(db, "customMeals", uid, "items");
  const q = query(ref, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const meals: CustomMeal[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CustomMeal, "id">),
    }));
    callback(meals);
  });
}

