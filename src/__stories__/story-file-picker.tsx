import { useState } from 'react';
import { isAcceptedFile, type SourceFile } from '../core';
import type { FilePickerRequest, FilePickerSource } from '../react';
import { TEAM_FILES, type TeamFile } from './host-sources';

/**
 * A host's own picker of its team's files, as plain as a story needs, drawn in
 * the slot the kernel gives it (`FilePickerSource.renderPicker`). The kernel
 * draws no list of files: what this panel shows, how it filters, and where on
 * the page it sits are a host's, and a real host draws its own list here. It
 * shows the request the kernel made (the field it is for, the formats it
 * takes), lists the host's files of those types, and hands the choice back
 * with `onUse`: a click uses a file at once for one file, and toggles it for a
 * list, which Add then adds, held shut while the choice does not fit.
 *
 * Drawn in place, under the field that opened it, rather than over the page,
 * since where it goes is the host's to decide.
 */
export function StoryFilePicker({
  request,
  files,
}: {
  request: FilePickerRequest;
  files: readonly TeamFile[];
}) {
  const [chosen, setChosen] = useState<readonly SourceFile[]>([]);
  // The field's own check, which takes a type a browser reported beside the
  // format's extension: `mediaTypes` names the canonical types alone.
  const offered = files.filter((file) =>
    isAcceptedFile(request.formats, { name: file.name, type: file.mediaType ?? '' }),
  );
  const what = request.recordings ? 'recordings' : request.images ? 'images' : 'files';
  return (
    <section
      data-story-file-picker
      role="dialog"
      aria-label={`Pick from your team’s files for ${request.label}`}
      className="mt-3 grid gap-2 rounded-lg border border-border bg-background p-4 text-foreground"
    >
      <h2 className="text-[15px] font-semibold">Pick from your team’s files</h2>
      <p className="text-[13px] text-muted-foreground">
        {what.charAt(0).toUpperCase() + what.slice(1)} your team has added, for “{request.label}”.
      </p>
      {offered.length === 0 ? (
        <p className="text-[13px]">Your team has no {what} yet</p>
      ) : (
        <ul className="grid gap-1">
          {offered.map((file) => {
            const on = chosen.some((item) => item.id === file.id);
            return (
              <li key={file.id}>
                <button
                  type="button"
                  aria-pressed={request.multiple ? on : undefined}
                  onClick={() => {
                    if (!request.multiple) {
                      request.onUse([file]);
                      return;
                    }
                    setChosen((before) =>
                      on ? before.filter((item) => item.id !== file.id) : [...before, file],
                    );
                  }}
                  className="flex min-h-11 w-full items-center justify-between rounded-md border border-border px-3 text-left text-[13px] aria-pressed:border-primary"
                >
                  <span>{file.name}</span>
                  <span className="text-muted-foreground">{file.origin}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={request.onClose}
          className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-[13px]"
        >
          Cancel
        </button>
        {request.multiple && (
          <button
            type="button"
            disabled={chosen.length === 0 || !request.fits(chosen)}
            onClick={() => request.onUse([...chosen])}
            className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground disabled:opacity-50"
          >
            {chosen.length > 1 ? `Add ${chosen.length} files` : 'Add file'}
          </button>
        )}
      </div>
    </section>
  );
}

/** The host's picker over its team's files, or over none. */
export function fileSourceOf(answer: 'team' | 'none' = 'team'): FilePickerSource {
  const files = answer === 'team' ? TEAM_FILES : [];
  return {
    renderPicker: (request) => <StoryFilePicker request={request} files={files} />,
  };
}
