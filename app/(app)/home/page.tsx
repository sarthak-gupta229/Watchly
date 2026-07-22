'use client';
import s from '../studio.module.css';
import { Intro } from '../StudioUI';
import Link from 'next/link';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import VideoCard from '@/components/VideoCard';
import { Video } from '@/types';

function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    axios
      .get('/api/videos', { signal })
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error('Unexpected response format');
        if (!signal.aborted) setVideos(data);
      })
      .catch((error) => {
        if (signal.aborted) return;
        console.error(error);
        setFailed(true);
        toast.error('Failed to fetch videos. Please try again.');
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  const handleDownload = useCallback((url: string, title: string) => {
    const toastId = toast.loading('Preparing download...');
    try {
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title}.mp4`);
      link.setAttribute('target', '_blank');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Download started!', { id: toastId });
    } catch {
      toast.error('Download failed. Please try again.', { id: toastId });
    }
  }, []);

  return (
    <>
      <Intro
        title="Video library"
        detail="Preview your videos, compare file sizes, and download a copy."
        art="library"
      />
      <div className={s.toolbar}>
        <h2>
          All videos {!loading && !failed && <small>({videos.length})</small>}
        </h2>
        <Link href="/video-upload" className={s.primary}>
          Upload video <ArrowUpRight />
        </Link>
      </div>
      {loading ? (
        <div className={s.empty} role="status">
          <LoaderCircle className={s.spin} />
          Loading videos…
        </div>
      ) : failed ? (
        <div className={s.empty} role="alert">
          Couldn’t load videos.
          <button
            className={s.primary}
            onClick={() => {
              setLoading(true);
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : videos.length === 0 ? (
        <div className={s.empty}>
          <h2>No videos yet</h2>
          <p>Upload a video to see it here.</p>
        </div>
      ) : (
        <div className={s.library}>
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}
    </>
  );
}
export default Home;
