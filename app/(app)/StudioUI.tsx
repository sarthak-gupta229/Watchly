import { CloudUpload, LoaderCircle } from 'lucide-react';
import type { ChangeEventHandler } from 'react';
import s from './studio.module.css';

export function Intro({
  title,
  detail,
  art,
}: {
  title: string;
  detail: string;
  art: 'library' | 'upload' | 'social';
}) {
  return (
    <div className={s.intro}>
      <div>
        <h1>
          {title}
          <span>.</span>
        </h1>
        <p>{detail}</p>
      </div>
      <div className={s.art} data-art={art} aria-hidden="true" />
    </div>
  );
}
export function FilePicker({
  kind,
  busy,
  onChange,
  file,
}: {
  kind: 'video' | 'image';
  busy: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  file?: string;
}) {
  return (
    <label className={s.picker}>
      <input
        type="file"
        accept={kind + '/*'}
        onChange={onChange}
        required
        disabled={busy}
        aria-label={'Choose a ' + kind + ' file'}
      />
      {busy ? <LoaderCircle className={s.spin} /> : <CloudUpload />}
      <span>
        {busy
          ? 'Uploading…'
          : file || 'Choose ' + (kind === 'video' ? 'a video' : 'an image')}
      </span>
      <small>
        {kind === 'video'
          ? 'Video file · 70 MB maximum'
          : 'Upload an image to preview the crop'}
      </small>
    </label>
  );
}
