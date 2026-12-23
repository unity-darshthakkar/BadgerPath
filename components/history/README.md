/* Generated with the assistance of Codex */

# Location History

- `LocationHistoryPage.tsx` is the View: it renders recent destinations and shows platform-specific clear confirmations.
- `LocationHistoryViewModel.ts` holds entries, loading state, and messages, and handles loading and clearing history.
- `../../lib/locationHistory.ts` is the shared Model: it defines history entries and handles local persistence, deduplication, and the 20-entry limit.

`AppViewModel.ts` at the app root records selected destinations from Schedule and History and switches to navigation.
