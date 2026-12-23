import Image, { type ImageProps } from "next/image";

type OptimizedImageProps = ImageProps;

export default function OptimizedImage({
  alt,
  sizes,
  ...props
}: OptimizedImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      sizes={sizes ?? (props.fill ? "(max-width: 768px) 100vw, 50vw" : undefined)}
    />
  );
}
