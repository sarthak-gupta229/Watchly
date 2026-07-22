import React, { useState, useCallback } from 'react';
import { getCldImageUrl, getCldVideoUrl } from 'next-cloudinary';
import { Download, Clock, FileDown, FileUp } from 'lucide-react';
import Image from 'next/image';
import s from '@/app/(app)/studio.module.css';
import dayjs from 'dayjs';
import realtiveTime from 'dayjs/plugin/relativeTime';
import { filesize } from 'filesize';
import { Video } from '@/types';

dayjs.extend(realtiveTime);

interface VideoCardProps {
  video: Video;
  onDownload: (url: string, title: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onDownload }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const getThumbnailUrl = useCallback((publicId: string) => {
    return getCldImageUrl({
      src: publicId,
      width: 400,
      height: 225,
      crop: 'fill',
      gravity: 'auto',
      format: 'jpg',
      quality: 'auto',
      assetType: 'video',
    });
  }, []);
  const getFullVideoUrl = useCallback((publicId: string) => {
    return getCldVideoUrl({
      src: publicId,
      width: 1920,
      height: 1080,
    });
  }, []);

  const getPreviewVideoUrl = useCallback((publicId: string) => {
    return getCldVideoUrl({
      src: publicId,
      width: 400,
      height: 225,
      rawTransformations: ['e_preview:duration_15:max_seg_9:min_seg_dur_1'],
    });
  }, []);
  const formatSize = useCallback((size: number) => {
    return filesize(size);
  }, []);

  const formatDuration = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  const compressionPercentage = Math.round(
    (1 - Number(video.compressedSize) / Number(video.originalSize)) * 100
  );

  return (
    <article
      className={s.video}
      onMouseEnter={() => {
        setPreviewError(false);
        setIsHovered(true);
      }}
      onMouseLeave={() => setIsHovered(false)}
    >
      <figure>
        {isHovered ? (
          previewError ? (
            <span>Preview not available</span>
          ) : (
            <video
              src={getPreviewVideoUrl(video.publicId)}
              autoPlay
              muted
              loop
              playsInline
              onError={() => setPreviewError(true)}
            />
          )
        ) : (
          <Image
            unoptimized
            width={400}
            height={225}
            src={getThumbnailUrl(video.publicId)}
            alt={video.title}
          />
        )}
        <small>
          <Clock size={14} />
          {formatDuration(video.duration)}
        </small>
      </figure>
      <div className={s.caption}>
        <h2>{video.title}</h2>
        {video.description && <p>{video.description}</p>}
        <small>Uploaded {dayjs(video.createdAt).fromNow()}</small>
      </div>
      <dl>
        <div>
          <dt>
            <FileUp size={15} />
            Original
          </dt>
          <dd>{formatSize(Number(video.originalSize))}</dd>
        </div>
        <div>
          <dt>
            <FileDown size={15} />
            Compressed
          </dt>
          <dd>{formatSize(Number(video.compressedSize))}</dd>
        </div>
      </dl>
      <footer>
        <span>
          Compression <strong>{compressionPercentage}%</strong>
        </span>
        <button
          aria-label={`Download ${video.title}`}
          onClick={() =>
            onDownload(getFullVideoUrl(video.publicId), video.title)
          }
        >
          <Download size={20} />
        </button>
      </footer>
    </article>
  );
};
export default VideoCard;
