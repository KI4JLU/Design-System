---
id: FBK-01
title: A file refused on upload is a toast
status: accepted
rule: A file the user chose or dropped that is not taken gets one `toast.error` per choice, never an `Alert` above the drop area.
why: The refused file is not in the list, so there is nothing to find again once the toast is gone; every upload in the app then says it the same way.
enforcement: review-only
enforcementNote: Which feedback an upload handler gives is in the app's logic, not in its markup.
decided: 2026-12-10
decidedIn: "#211"
---

**A file refused on upload is a toast.** A file the user chose or dropped that is
not taken (wrong type, too large, already in the list) gets **one `toast.error`
per choice**: the first file's reason („Das Dateiformat von „x.dmg" wird nicht
unterstützt."), then how many more were refused. Every upload in the app says it
the same way, never an `Alert` above the drop area. The refused file is not in
the list, so there is nothing to find again once the toast is gone.
