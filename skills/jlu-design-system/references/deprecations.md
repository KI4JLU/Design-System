<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Deprecated APIs

Do not write any of these. The lint rule `design-system/no-deprecated` reports them in an app.

| API | Since | Removed in | Use instead |
|---|---|---|---|
| `Notice` | 0.62.0 | 0.150.0 | Use `Alert`: `<Notice tone icon>text</Notice>` is `<Alert tone icon={icon ?? null}><AlertDescription>text</AlertDescription></Alert>`. |
| `NoticeProps` | 0.62.0 | 0.150.0 | Use `AlertProps`. |
| `NoticeTone` | 0.62.0 | 0.150.0 | Use Alert's `tone`. |
| `SpeakerDot` | 0.124.0 | 0.150.0 | Use `ColorSwatch`, the same component under its general name. |
| `SpeakerDotProps` | 0.124.0 | 0.150.0 | Use `ColorSwatchProps`. |
| `<AppShellLayout mobileTabBarLabel>` | 0.83.0 | 0.150.0 | Leave it out: the narrow arrangement has no tab bar. |
| `<AppShellLayout search>` | 0.93.0 | 0.150.0 | Put search into the left column, as a row that opens a search palette; the bar has no search. |
| `<PageHeader actions>` | 0.107.0 | 0.150.0 | Put a page's actions into the `PageToolbar` under the header: filters at the start, actions at the end. |
| `<PreviewDialog actions>` | 0.145.0 | 0.150.0 | Put them in a `DialogToolbar` as the band's `toolbar` (rule DLG-01). |
| `<PreviewHeader actions>` | 0.145.0 | 0.150.0 | Put them in a `DialogToolbar` as the band's `toolbar` (rule DLG-01). |
| `<PreviewHeaderBand actions>` | 0.145.0 | 0.150.0 | Put them in a `DialogToolbar` as the band's `toolbar` (rule DLG-01). |
