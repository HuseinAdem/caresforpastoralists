import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'

type FadeImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  containerClassName?: string
}

const FALLBACK_IMAGE = 'https://picsum.photos/seed/default-image/1200/700'

/**
 * Drop-in replacement for <img> that fades in once loaded instead of
 * popping in abruptly, with a quiet placeholder tone behind it so
 * layout never jumps while the image streams in.
 */
export function FadeImage({ containerClassName = '', className = '', alt = '', src, ...rest }: FadeImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [resolvedSrc, setResolvedSrc] = useState(src)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    setResolvedSrc(src)
    setLoaded(false)
  }, [src])

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    }
  }, [resolvedSrc])

  return (
    <div className={`overflow-hidden bg-mist-200 ${containerClassName}`}>
      <img
        {...rest}
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (resolvedSrc !== FALLBACK_IMAGE) {
            setResolvedSrc(FALLBACK_IMAGE)
          } else {
            setLoaded(true)
          }
        }}
        className={`${className} transition-opacity duration-700 ease-out ${loaded ? 'opacity-100 cfpo-img-slide' : 'opacity-0'}`}
      />
    </div>
  )
}
