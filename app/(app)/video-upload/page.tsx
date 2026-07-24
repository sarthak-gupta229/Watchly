'use client';
import s from '../studio.module.css';
import { Intro, FilePicker } from '../StudioUI';
import { ArrowUpRight } from 'lucide-react';
import React, { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function VideoUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const router = useRouter();

  const MAX_FILE_SIZE = 70 * 1024 * 1024;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error('File is too large. Maximum size is 70MB.');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('originalSize', file.size.toString());

    try {
      await axios.post('/api/video-upload', formData);
      toast.success('Video uploaded successfully!');
      router.push('/home');
    } catch (error) {
      console.error(error);
      toast.error('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };
  return (
    <>
      <Intro
        title="Upload video"
        detail="Add a video to your library. Compression starts automatically."
        art="upload"
      />
      <form
        onSubmit={handleSubmit}
        className={s.editor}
        aria-busy={isUploading}
      >
        <div className={s.pane}>
          <h2>Video file</h2>
          <FilePicker
            kind="video"
            file={file?.name}
            busy={isUploading}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>
        <div className={s.pane}>
          <h2>Video details</h2>
          <label className={s.field}>
            Title
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Give your video a title"
            />
          </label>
          <label className={s.field}>
            Description (optional)
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What’s in this video?"
            />
          </label>
          <button type="submit" className={s.primary} disabled={isUploading}>
            {isUploading ? 'Uploading…' : 'Upload video'}
            <ArrowUpRight />
          </button>
        </div>
      </form>
    </>
  );
}
