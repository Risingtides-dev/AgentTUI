/**
 * FocusManager - Custom focus management for OpenTUI
 *
 * OpenTUI does not have built-in focus navigation, so we implement
 * our own focus management system for keyboard navigation.
 */

import type { Renderable } from '@opentui/core';

// ============================================================================
// Types
// ============================================================================

export interface Focusable {
  renderable: Renderable;
  id: string;
  onFocus?: () => void;
  onBlur?: () => void;
  onActivate?: () => void;
}

// ============================================================================
// FocusManager
// ============================================================================

export class FocusManager {
  private focusables: Focusable[] = [];
  private currentIndex = -1;
  private _enabled = true;

  get enabled(): boolean {
    return this._enabled;
  }

  set enabled(value: boolean) {
    this._enabled = value;
  }

  get currentFocused(): Focusable | null {
    if (this.currentIndex < 0 || this.currentIndex >= this.focusables.length) {
      return null;
    }
    return this.focusables[this.currentIndex] ?? null;
  }

  /**
   * Register a focusable element
   */
  register(focusable: Focusable): void {
    this.focusables.push(focusable);
    // Auto-focus first registered element
    if (this.focusables.length === 1) {
      this.focusFirst();
    }
  }

  /**
   * Unregister a focusable element by ID
   */
  unregister(id: string): void {
    const index = this.focusables.findIndex((f) => f.id === id);
    if (index !== -1) {
      this.focusables.splice(index, 1);
      if (this.currentIndex >= this.focusables.length) {
        this.currentIndex = this.focusables.length - 1;
      }
    }
  }

  /**
   * Focus the first element
   */
  focusFirst(): void {
    if (this.focusables.length > 0) {
      this.focusIndex(0);
    }
  }

  /**
   * Focus the last element
   */
  focusLast(): void {
    if (this.focusables.length > 0) {
      this.focusIndex(this.focusables.length - 1);
    }
  }

  /**
   * Focus the next element (wraps around)
   */
  focusNext(): void {
    if (!this._enabled || this.focusables.length === 0) return;
    const nextIndex = (this.currentIndex + 1) % this.focusables.length;
    this.focusIndex(nextIndex);
  }

  /**
   * Focus the previous element (wraps around)
   */
  focusPrev(): void {
    if (!this._enabled || this.focusables.length === 0) return;
    const prevIndex =
      this.currentIndex <= 0
        ? this.focusables.length - 1
        : this.currentIndex - 1;
    this.focusIndex(prevIndex);
  }

  /**
   * Focus an element by ID
   */
  focusById(id: string): void {
    const index = this.focusables.findIndex((f) => f.id === id);
    if (index !== -1) {
      this.focusIndex(index);
    }
  }

  /**
   * Activate the currently focused element
   */
  activate(): void {
    const current = this.currentFocused;
    if (current) {
      current.onActivate?.();
    }
  }

  /**
   * Clear all focusables
   */
  clear(): void {
    this.focusables = [];
    this.currentIndex = -1;
  }

  /**
   * Get count of focusable elements
   */
  get count(): number {
    return this.focusables.length;
  }

  /**
   * Internal method to change focus index
   */
  private focusIndex(index: number): void {
    // Blur current
    const current = this.focusables[this.currentIndex];
    if (current) {
      current.onBlur?.();
    }

    // Focus new
    this.currentIndex = index;
    const next = this.focusables[index];
    if (next) {
      next.onFocus?.();
    }
  }
}
