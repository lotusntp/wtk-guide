import { useState } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { atPublisher, publisherEmbed, publisherPhotos, publisherPhotoSource, type CardCollection } from '../data/cardMedia'

export function CardPhoto({ src, name, className = '' }: { src: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <span className="my-2 block text-center text-xs muted">โหลดภาพการ์ดไม่สำเร็จ</span>
    : <img src={src} alt={`ภาพหน้าการ์ด ${name}`} loading="lazy" decoding="async" className={`object-contain ${className}`} onError={() => setFailed(true)} />
}

export function FullCardPhoto({ src, name, imageClassName = 'max-h-96' }: { src: string; name: string; imageClassName?: string }) {
  return (
    <a href={src} target="_blank" rel="noreferrer" className="block self-start text-center text-sm underline">
      <CardPhoto src={src} name={name} className={`mx-auto mb-2 w-full rounded-xl ${imageClassName}`} />
      เปิดภาพการ์ดขนาดเต็ม
    </a>
  )
}

export function PublisherCardPhoto({ collection }: { collection: CardCollection }) {
  const photo = publisherPhotos[collection]
  const [failed, setFailed] = useState(false)
  return (
    <figure className="panel mb-5 flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
      {!failed && (
        <a href={photo.src} target="_blank" rel="noreferrer" className="shrink-0">
          <img src={photo.src} alt={photo.alt} width={1200} height={1200} className="h-28 w-28 rounded-lg" decoding="async" onError={() => setFailed(true)} />
        </a>
      )}
      <figcaption className="min-w-0 flex-1">
        <p className="font-bold">{photo.title}</p>
        <p className="my-1 text-sm muted">{photo.note}</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
          <a href={photo.src} target="_blank" rel="noreferrer" className="font-semibold underline">เปิดภาพขนาดเต็ม</a>
          <a href={publisherPhotoSource} target="_blank" rel="noreferrer" className="underline">ที่มา: ลานละเล่น</a>
        </div>
      </figcaption>
    </figure>
  )
}

export function PublisherCardClip({ name, start }: { name: string; start: number }) {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="my-3 rounded-xl border border-gold-500/30 p-3">
      {playing ? (
        <iframe
          src={publisherEmbed(start)}
          title={`หน้าการ์ด ${name} ในคลิปลานละเล่น`}
          className="aspect-video w-full rounded-lg"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" className="btn-gold" onClick={() => setPlaying(true)}>
          <Play size={16} aria-hidden /> ดูหน้าการ์ดในคลิป
        </button>
      )}
      <p className="mt-2 text-sm">
        <a href={atPublisher(start)} target="_blank" rel="noreferrer" className="underline">
          เปิดคลิปลานละเล่นตรงช่วงนี้บน YouTube <ExternalLink size={13} className="inline" aria-hidden />
        </a>
      </p>
    </div>
  )
}
