export default function Tag({ children, onImage = false }: { children: string; onImage?: boolean }) {
  return <span className={`tag ${onImage ? "tag-dark" : ""}`}>{children}</span>;
}
