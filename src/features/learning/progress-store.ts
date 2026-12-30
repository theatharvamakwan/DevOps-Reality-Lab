"use client";

import { useSyncExternalStore } from "react";
import { type ItemProgress, type LearningItem } from "../../domain/learning/progress";
import { readLearningSnapshot, snapshotProgress, updateSnapshot } from "../../domain/learning/snapshot";

const storageKey = "devops-reality-lab.learning.v1";
const eventName = "devops-lab-progress";
let memory = "{}";
let storageUnavailable = false;

function read() {
  if (typeof window === "undefined") return "{}";
  try {
    if (!storageUnavailable) memory = window.localStorage.getItem(storageKey) ?? "{}";
  } catch { storageUnavailable = true; }
  return memory;
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(eventName, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(eventName, listener);
  };
}

export function useLearningProgress() {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  return snapshotProgress(readLearningSnapshot(raw));
}

export function useLearningHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function saveLearningProgress(key: LearningItem, update: Partial<ItemProgress>) {
  if (typeof window === "undefined") return;
  memory = JSON.stringify(updateSnapshot(readLearningSnapshot(read()), key, update));
  try {
    if (!storageUnavailable) window.localStorage.setItem(storageKey, memory);
  } catch { storageUnavailable = true; }
  window.dispatchEvent(new Event(eventName));
}
