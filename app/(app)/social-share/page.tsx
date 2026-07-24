'use client';
import s from '../studio.module.css';
import { Intro, FilePicker } from '../StudioUI';
import { Download, LoaderCircle, ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';

import React, { useState } from 'react';
import { CldImage } from 'next-cloudinary';

const socialFormats = {
  'Instagram Square (1:1)': { width: 1080, height: 1080, aspectRatio: '1:1' },
  'Instagram Portrait (4:5)': { width: 1080, height: 1350, aspectRatio: '4:5' },
  'Twitter Post (16:9)': { width: 1200, height: 675, aspectRatio: '16:9' },
  'Twitter Header (3:1)': { width: 1500, height: 500, aspectRatio: '3:1' },
  'Facebook Cover (205:78)': { width: 820, height: 312, aspectRatio: '205:78' },
};

type SocialFormat = keyof typeof socialFormats;

function SocialShare() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<SocialFormat>(
    'Instagram Square (1:1)'
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [renderedImageSrc, setRenderedImageSrc] = useState<string | null>(null);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await fetch('/api/image-upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Failed to upload image');
      const data = await response.json();
      setRenderedImageSrc(null);
      setIsTransforming(true);
      setUploadedImage(data.publicId);
    } catch (error) {
      console.log(error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = () => {
    if (!renderedImageSrc) return;

    fetch(renderedImageSrc)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.blob();
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${selectedFormat
          .replace(/\s+/g, '_')
          .toLowerCase()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      })
      .catch(() => toast.error('Download failed. Please try again.'));
  };
  const format = socialFormats[selectedFormat];
  return (
    <>
      <Intro
        title="Social share"
        detail="Resize an image for your next post, header, or cover."
        art="social"
      />
      <div className={s.editor}>
        <div className={s.pane}>
          <h2>Image settings</h2>
          <FilePicker
            kind="image"
            busy={isUploading}
            onChange={handleFileUpload}
          />
          <label className={s.field}>
            Social media format
            <select
              value={selectedFormat}
              onChange={(e) => {
                setRenderedImageSrc(null);
                setIsTransforming(!!uploadedImage);
                setSelectedFormat(e.target.value as SocialFormat);
              }}
            >
              {Object.keys(socialFormats).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <button
            disabled={!renderedImageSrc || isTransforming || isUploading}
            className={s.primary}
            onClick={handleDownload}
          >
            Download image <Download size={20} />
          </button>
        </div>
        <div className={s.pane}>
          <h2>
            Preview{' '}
            <small>
              {format.width} × {format.height} px
            </small>
          </h2>
          <div className={s.preview} aria-busy={isTransforming}>
            {!uploadedImage ? (
              <>
                <ImageIcon size={34} />
                Your image will appear here
              </>
            ) : (
              <>
                {isTransforming && (
                  <LoaderCircle
                    aria-label="Preparing preview"
                    className={s.spin}
                  />
                )}
                <CldImage
                  key={uploadedImage + selectedFormat}
                  width={format.width}
                  height={format.height}
                  src={uploadedImage}
                  sizes="100vw"
                  alt="Transformed image"
                  crop="fill"
                  aspectRatio={format.aspectRatio}
                  gravity="auto"
                  onLoad={(e) => {
                    setIsTransforming(false);
                    setRenderedImageSrc(e.currentTarget.src);
                  }}
                  onError={() => {
                    setIsTransforming(false);
                    toast.error('Unable to load preview');
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export default SocialShare;
