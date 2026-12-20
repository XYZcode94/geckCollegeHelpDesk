"use client";

const listeners = new Set<() => void>();
const historyStack: string[] = [];

function emit() {
  listeners.forEach((fn) => fn());
}

export function recordRouteVisit(pathname: string) {
  if (!pathname) return;
  const last = historyStack[historyStack.length - 1];
  if (last === pathname) return;

  // If the user stepped back to the previous page, pop instead of pushing
  if (historyStack.length >= 2 && historyStack[historyStack.length - 2] === pathname) {
    historyStack.pop();
  } else {
    historyStack.push(pathname);
    if (historyStack.length > 30) {
      historyStack.shift();
    }
  }
  emit();
}

export function getCanGoBack(): boolean {
  return historyStack.length > 1;
}

export function subscribeNavHistory(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
