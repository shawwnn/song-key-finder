# Design System — Dark Studio

## Design direction
A focused, professional music-production-inspired interface. It should feel precise, calm, modern, and usable rather than like a generic file-upload form.

## Experience priorities
1. Make the primary action obvious.
2. Make YouTube-link requirements visible before submission.
3. Make processing status understandable without fake progress.
4. Make the detected key the strongest element on the result screen.
5. Communicate uncertainty without overstating accuracy.
6. Preserve usability on mobile and with keyboard navigation.

## Visual foundations to define during Phase 2
- Background and surface colors.
- Primary/accent color and semantic colors.
- Typography scale and font weights.
- Spacing scale and content widths.
- Border, radius, elevation, and focus treatments.
- Button hierarchy and disabled states.
- Form controls and validation states.
- Loading, success, warning, and error patterns.

## Component candidates
- AppShell / Header / Footer.
- Button.
- FileDropzone / FilePicker.
- FileSummary.
- InlineAlert.
- ProcessingIndicator.
- KeyResult.
- ConfidenceIndicator.
- AlternativeCandidates.
- EmptyState / ErrorState.

## Accessibility
- Maintain readable contrast.
- Visible keyboard focus.
- Proper labels and instructions for file input.
- Do not rely on color alone to communicate status.
- Respect reduced-motion preferences.
- Use semantic headings and accessible status announcements.

## Prototype rule
Builder may use sample content and mocked analysis results during frontend development, but test data must be clearly marked in code and never represented as real analysis.
